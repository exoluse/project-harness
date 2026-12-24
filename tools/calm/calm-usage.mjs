#!/usr/bin/env node
// Token, context and agent figures from the session records Claude Code and
// Codex already write. It reads them only; it keeps no store of its own.
//
// Usage: node tools/calm/calm-usage.mjs [--json] [--group <name>=<path>[,<path>...]]... [path ...]
//   path     A Claude Code session transcript (<session>.jsonl; its
//            <session>/subagents folder is read too), a Codex rollout file
//            (rollout-*.jsonl), or a folder holding either (not recursive).
//   --group  Totals the named paths and prints the groups side by side, to
//            compare runs of one workload, such as before and after a change.
//   --json   Prints the figures as JSON.
// Figures a record does not hold are printed as "unavailable"; none is
// estimated. Cost is never in these records: take it from the tool, such as
// `claude -p --output-format json`.
// Exit code: 1 when a path is missing or holds no recognized session record.
// Tests: node --test tools/calm/calm.test.mjs

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { isMain, readJsonLines } from './calm-core.mjs';

const UNAVAILABLE = 'unavailable';

function timeSpan(entries) {
  let first = null;
  let last = null;
  for (const entry of entries) {
    const time = Date.parse(entry?.timestamp);
    if (Number.isNaN(time)) continue;
    if (first === null || time < first) first = time;
    if (last === null || time > last) last = time;
  }
  return first === null ? null : last - first;
}

// Claude Code writes one transcript entry per content block, each repeating
// the message's usage, so requests are counted once per message id.
export function summarizeClaude(entries) {
  const requests = new Map();
  const toolUses = new Set();
  const models = new Set();
  let toolErrors = 0;
  let compactions = 0;
  let peakContext = 0;
  let lastContext = null;

  for (const entry of entries) {
    if (entry?.type === 'system' && entry.subtype === 'compact_boundary') {
      compactions += 1;
      lastContext = null;
    } else if (entry?.type === 'assistant' && entry.message) {
      for (const block of Array.isArray(entry.message.content) ? entry.message.content : []) {
        if (block?.type === 'tool_use' && block.id) toolUses.add(block.id);
      }
      const usage = entry.message.usage;
      if (!usage) continue;
      const context = (usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0);
      if (context === 0 && !usage.output_tokens) continue;
      const id = entry.message.id ?? entry.requestId ?? entry.uuid;
      const earlier = requests.get(id);
      requests.set(id, {
        input: usage.input_tokens ?? 0,
        cacheRead: usage.cache_read_input_tokens ?? 0,
        cacheWrite: usage.cache_creation_input_tokens ?? 0,
        output: Math.max(earlier?.output ?? 0, usage.output_tokens ?? 0),
      });
      if (entry.message.model && !entry.message.model.startsWith('<')) models.add(entry.message.model);
      peakContext = Math.max(peakContext, context);
      lastContext = context;
    } else if (entry?.type === 'user' && Array.isArray(entry.message?.content)) {
      for (const block of entry.message.content) {
        if (block?.type === 'tool_result' && block.is_error === true) toolErrors += 1;
      }
    }
  }

  const tokens = { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 };
  for (const request of requests.values()) {
    for (const key of Object.keys(tokens)) tokens[key] += request[key];
  }
  return {
    models: [...models],
    elapsedMs: timeSpan(entries),
    requests: requests.size,
    tokens,
    peakContext: requests.size ? peakContext : null,
    lastContext,
    contextWindow: null,
    compactions,
    toolCalls: toolUses.size,
    toolErrors,
  };
}

// Codex keeps running totals in its token_count events; the last one holds
// the session's totals. Its input count includes cached input.
export function summarizeCodex(entries) {
  const models = new Set();
  let total = null;
  let peakContext = null;
  let lastContext = null;
  let contextWindow = null;
  let compactions = 0;
  let toolCalls = 0;

  for (const entry of entries) {
    const payload = entry?.payload;
    if (entry?.type === 'compacted') {
      compactions += 1;
      lastContext = null;
    } else if (entry?.type === 'turn_context' && payload?.model) {
      models.add(payload.model);
    } else if (entry?.type === 'response_item' && ['function_call', 'custom_tool_call', 'local_shell_call'].includes(payload?.type)) {
      toolCalls += 1;
    } else if (entry?.type === 'event_msg' && payload?.type === 'token_count' && payload.info) {
      const { info } = payload;
      if (info.total_token_usage) total = info.total_token_usage;
      const last = info.last_token_usage;
      if (last && (last.input_tokens ?? 0) > 0) {
        peakContext = Math.max(peakContext ?? 0, last.input_tokens);
        lastContext = last.input_tokens;
      }
      if (info.model_context_window) contextWindow = info.model_context_window;
    }
  }

  const cached = total?.cached_input_tokens ?? 0;
  return {
    models: [...models],
    elapsedMs: timeSpan(entries),
    requests: null,
    tokens: total
      ? {
          input: (total.input_tokens ?? 0) - cached,
          cacheRead: cached,
          cacheWrite: total.cache_write_input_tokens ?? null,
          output: total.output_tokens ?? 0,
        }
      : null,
    peakContext,
    lastContext,
    contextWindow,
    compactions,
    toolCalls,
    toolErrors: null,
  };
}

function detect(entries) {
  if (entries.some((entry) => entry?.type === 'session_meta' || entry?.type === 'event_msg')) return 'codex';
  if (entries.some((entry) => entry?.type === 'assistant' && entry.message)) return 'claude-code';
  return null;
}

// Adds token figures; a figure missing from either side makes the sum
// unavailable instead of silently counting it as zero.
function addTokens(target, source) {
  if (!source) return target;
  const sum = target ?? { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 };
  for (const key of Object.keys(sum)) {
    const value = source[key];
    sum[key] = sum[key] === null || value === null || value === undefined ? null : sum[key] + value;
  }
  return sum;
}

export function readSession(file) {
  const entries = readJsonLines(file);
  const tool = detect(entries);
  if (!tool) return { file, tool: null };
  if (tool === 'codex') {
    const main = summarizeCodex(entries);
    return { file, tool, ...main, subagents: null, totalTokens: main.tokens };
  }

  const main = summarizeClaude(entries);
  const subagents = [];
  const folder = join(dirname(file), basename(file, '.jsonl'), 'subagents');
  if (existsSync(folder)) {
    for (const name of readdirSync(folder).filter((n) => n.endsWith('.jsonl')).sort()) {
      let meta = {};
      try {
        meta = JSON.parse(readFileSync(join(folder, name.replace(/\.jsonl$/, '.meta.json')), 'utf8'));
      } catch {
        // No metadata: type and depth stay unavailable.
      }
      subagents.push({
        id: name.replace(/^agent-/, '').replace(/\.jsonl$/, ''),
        type: meta.agentType ?? null,
        depth: meta.spawnDepth ?? null,
        ...summarizeClaude(readJsonLines(join(folder, name))),
      });
    }
  }
  let totalTokens = addTokens(null, main.tokens);
  for (const agent of subagents) totalTokens = addTokens(totalTokens, agent.tokens);
  return { file, tool, ...main, subagents, totalTokens };
}

function expand(path) {
  if (!existsSync(path)) return { problem: `missing: ${path}`, files: [] };
  if (!statSync(path).isDirectory()) return { files: [path] };
  const files = readdirSync(path)
    .filter((name) => name.endsWith('.jsonl'))
    .map((name) => join(path, name))
    .sort();
  if (files.length) return { files };
  return { problem: `no session record in this folder; subfolders are not read: ${path}`, files };
}

// A group figure covers every session in the group or is unavailable; a
// figure from only some sessions would not compare with another group's.
export function summarizeGroup(name, sessions) {
  const known = sessions.filter((session) => session.tool);
  const complete = (pick) => known.length > 0 && known.every((s) => pick(s) !== null && pick(s) !== undefined);
  const peaks = complete((s) => s.peakContext) ? known.map((s) => s.peakContext) : [];
  const sum = (pick) => (complete(pick) ? known.map(pick).reduce((a, b) => a + b, 0) : null);
  return {
    name,
    sessions: known.length,
    totalTokens: complete((s) => s.totalTokens) ? known.reduce((acc, s) => addTokens(acc, s.totalTokens), null) : null,
    peakContextMax: peaks.length ? Math.max(...peaks) : null,
    peakContextMean: peaks.length ? Math.round(peaks.reduce((a, b) => a + b, 0) / peaks.length) : null,
    compactions: sum((s) => s.compactions),
    subagents: sum((s) => (s.subagents ? s.subagents.length : null)),
    toolCalls: sum((s) => s.toolCalls),
    toolErrors: sum((s) => s.toolErrors),
    elapsedMs: sum((s) => s.elapsedMs),
  };
}

const show = (value) => (value === null || value === undefined ? UNAVAILABLE : typeof value === 'number' ? value.toLocaleString('en-US') : String(value));

function duration(ms) {
  if (ms === null || ms === undefined) return UNAVAILABLE;
  const seconds = Math.round(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  if (minutes >= 60) return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  return `${minutes}m ${seconds % 60}s`;
}

function tokenLine(tokens) {
  if (!tokens) return UNAVAILABLE;
  return `input ${show(tokens.input)}, cache read ${show(tokens.cacheRead)}, cache write ${show(tokens.cacheWrite)}, output ${show(tokens.output)}`;
}

function formatSession(session) {
  if (!session.tool) return `${session.file}\n  no recognized session record\n`;
  const lines = [
    session.file,
    `  tool               ${session.tool}`,
    `  models             ${session.models.length ? session.models.join(', ') : UNAVAILABLE}`,
    `  elapsed            ${duration(session.elapsedMs)} (first to last record, idle time included)`,
    `  requests           ${show(session.requests)}`,
    `  main tokens        ${tokenLine(session.tokens)}`,
    `  peak context       ${show(session.peakContext)} tokens${session.contextWindow ? ` of ${show(session.contextWindow)}` : ''}`,
    `  compactions        ${show(session.compactions)}`,
    `  tool calls         ${show(session.toolCalls)} (errors ${show(session.toolErrors)})`,
  ];
  if (session.subagents === null) {
    lines.push(`  subagents          ${UNAVAILABLE} (Codex threads are separate rollout files)`);
  } else {
    lines.push(`  subagents          ${session.subagents.length}`);
    for (const agent of session.subagents) {
      lines.push(`    ${agent.id}  ${agent.type ?? UNAVAILABLE}, depth ${show(agent.depth)}, requests ${show(agent.requests)}, peak context ${show(agent.peakContext)}, ${tokenLine(agent.tokens)}`);
    }
  }
  lines.push(`  all tokens         ${tokenLine(session.totalTokens)}`);
  lines.push(`  cost               ${UNAVAILABLE} (not in the session record)`);
  return `${lines.join('\n')}\n`;
}

function formatGroups(groups) {
  const rows = [
    ['sessions', (g) => show(g.sessions)],
    ['input', (g) => show(g.totalTokens?.input)],
    ['cache read', (g) => show(g.totalTokens?.cacheRead)],
    ['cache write', (g) => show(g.totalTokens?.cacheWrite)],
    ['output', (g) => show(g.totalTokens?.output)],
    ['peak context max', (g) => show(g.peakContextMax)],
    ['peak context mean', (g) => show(g.peakContextMean)],
    ['compactions', (g) => show(g.compactions)],
    ['subagents', (g) => show(g.subagents)],
    ['tool calls', (g) => show(g.toolCalls)],
    ['tool errors', (g) => show(g.toolErrors)],
    ['elapsed', (g) => duration(g.elapsedMs)],
  ];
  const table = [['', ...groups.map((g) => g.name)], ...rows.map(([label, pick]) => [label, ...groups.map(pick)])];
  const widths = table[0].map((_, column) => Math.max(...table.map((row) => row[column].length)));
  return `${table.map((row) => row.map((cell, column) => cell.padEnd(widths[column])).join('  ').trimEnd()).join('\n')}\n`;
}

function parseArgs(argv) {
  const options = { json: false, groups: [], paths: [] };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--json') {
      options.json = true;
    } else if (argv[i] === '--group') {
      const spec = argv[++i] ?? '';
      const split = spec.indexOf('=');
      const paths = spec.slice(split + 1).split(',').filter(Boolean);
      if (split < 1 || !paths.length) throw new Error('--group needs <name>=<path>[,<path>...]');
      options.groups.push({ name: spec.slice(0, split), paths });
    } else {
      options.paths.push(argv[i]);
    }
  }
  if (!options.groups.length && !options.paths.length) throw new Error('give at least one path or --group');
  return options;
}

function collect(paths, problems) {
  const sessions = [];
  for (const path of paths) {
    const { problem, files } = expand(path);
    if (problem) problems.push(problem);
    for (const file of files) {
      const session = readSession(file);
      if (!session.tool) problems.push(`no recognized session record: ${file}`);
      sessions.push(session);
    }
  }
  return sessions;
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const problems = [];
  const sessions = collect(options.paths, problems);
  const groups = options.groups.map(({ name, paths }) => summarizeGroup(name, collect(paths, problems)));

  if (options.json) {
    process.stdout.write(`${JSON.stringify({ sessions, groups, problems }, null, 2)}\n`);
  } else {
    for (const session of sessions) process.stdout.write(formatSession(session));
    if (groups.length) process.stdout.write(formatGroups(groups));
    for (const problem of problems) process.stderr.write(`calm-usage: ${problem}\n`);
  }
  return problems.length ? 1 : 0;
}

if (isMain(import.meta.url)) {
  try {
    process.exitCode = main();
  } catch (error) {
    process.stderr.write(`calm-usage: ${error.message}\n`);
    process.exitCode = 1;
  }
}
