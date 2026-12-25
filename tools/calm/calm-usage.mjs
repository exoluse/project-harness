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
// estimated. A total or peak is too when a request, subagent or session it
// covers lacks the figure. Cost is never in these records: take it from the
// tool, such as `claude -p --output-format json`.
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

// The report's token figures, with the field Claude Code records each one in.
const CLAUDE_FIELDS = {
  input: 'input_tokens',
  cacheRead: 'cache_read_input_tokens',
  cacheWrite: 'cache_creation_input_tokens',
  output: 'output_tokens',
};

// A figure is known only when the record holds a number for it.
const figure = (value) => (Number.isFinite(value) ? value : null);

// The figures one transcript entry holds. Claude Code (2.1.267 and 2.1.357)
// writes 0 for a figure the model's response did not hold. Every request has
// input, so in an entry without any, a 0 was not measured.
function readUsage(usage) {
  const tokens = {};
  for (const [key, field] of Object.entries(CLAUDE_FIELDS)) tokens[key] = figure(usage?.[field]);
  if (tokens.input > 0 || tokens.cacheRead > 0 || tokens.cacheWrite > 0) return tokens;
  for (const key of Object.keys(tokens)) tokens[key] ||= null;
  return tokens;
}

// Entries of one message: a later one changes only the figures it holds, and
// the output keeps its largest value.
function mergeUsage(earlier, later) {
  const merged = {};
  for (const key of Object.keys(later)) merged[key] = later[key] ?? earlier?.[key] ?? null;
  if (earlier?.output > merged.output) merged.output = earlier.output;
  return merged;
}

// The context a request filled is all of its input.
const contextOf = (tokens) => add([tokens?.input, tokens?.cacheRead, tokens?.cacheWrite]);

// Claude Code writes one transcript entry per content block, each repeating
// the message's usage, so requests are counted once per message id. A later
// entry can still correct a request, so no figure is taken before the last one.
export function summarizeClaude(entries) {
  const requests = new Map(); // In the order the requests began.
  const toolUses = new Set();
  const models = new Set();
  let answered = false;
  let toolErrors = 0;
  let compactions = 0;
  let begunAtCompaction = 0; // How many requests had begun by the last compaction.

  for (const entry of entries) {
    if (entry?.type === 'system' && entry.subtype === 'compact_boundary') {
      compactions += 1;
      begunAtCompaction = requests.size;
    } else if (entry?.type === 'assistant' && entry.message) {
      answered = true;
      for (const block of Array.isArray(entry.message.content) ? entry.message.content : []) {
        if (block?.type === 'tool_use' && block.id) toolUses.add(block.id);
      }
      // A message Claude Code wrote itself, such as an API error, is no request.
      if (entry.message.model?.startsWith('<')) continue;
      if (entry.message.model) models.add(entry.message.model);
      const id = entry.message.id ?? entry.requestId ?? entry.uuid;
      requests.set(id, mergeUsage(requests.get(id), readUsage(entry.message.usage)));
    } else if (entry?.type === 'user' && Array.isArray(entry.message?.content)) {
      for (const block of entry.message.content) {
        if (block?.type === 'tool_result' && block.is_error === true) toolErrors += 1;
      }
    }
  }

  // Without any response, as when a subagent was stopped before its first one,
  // the record cannot tell what was used. The peak needs every request's input,
  // and the last context a request that began after the last compaction.
  const usages = [...requests.values()];
  const contexts = usages.map(contextOf);
  return {
    models: [...models],
    elapsedMs: timeSpan(entries),
    requests: answered ? usages.length : null,
    tokens: answered ? addTokens(usages) : null,
    peakContext: contexts.length && !contexts.includes(null) ? contexts.reduce((a, b) => Math.max(a, b)) : null,
    lastContext: contexts.length > begunAtCompaction ? contexts.at(-1) : null,
    contextWindow: null,
    compactions,
    toolCalls: toolUses.size,
    toolErrors,
  };
}

// The same figures in Codex's totals. Its input count includes cached input.
const CODEX_FIELDS = {
  input: 'input_tokens',
  cacheRead: 'cached_input_tokens',
  cacheWrite: 'cache_write_input_tokens',
  output: 'output_tokens',
};

// The input of an event's request. Codex writes 0 after a compaction and after
// a request that exceeded the context window; such an event is no request.
const lastInputOf = (info) => figure(info.last_token_usage?.input_tokens);

// Codex keeps running totals in its token_count events. The last ones hold the
// session's usage, unless a request's event lacks them or Codex has set them
// back to 0, as it does after a request that exceeded the context window. The
// first condition that fits an event says what it does to the figures.
function codexTokens(infos) {
  const zero = addTokens([]);
  let earlier = zero; // The usage before the totals were last set back.
  let current = null; // The usage since then, or null while it is unknown.
  let last = null; // The counts `current` was taken from.
  let known = zero; // The last known value of each count, 0 before any.
  let begun = false; // Whether an earlier event was a request or held usage.

  for (const info of infos) {
    const isRequest = lastInputOf(info) !== 0;
    const counts = {};
    for (const [key, field] of Object.entries(CODEX_FIELDS)) counts[key] = figure(info.total_token_usage?.[field]);
    const { input, cacheRead, cacheWrite, output } = counts;
    const keys = Object.keys(counts);

    if (keys.every((key) => counts[key] === null)) {
      if (isRequest) current = null;
    } else if (begun && input === 0 && cacheRead === 0 && output === 0 && !cacheWrite) {
      earlier = addTokens([earlier, current]);
      current = zero;
      last = zero;
      known = zero;
    } else if (last && keys.every((key) => counts[key] === last[key] || (counts[key] === null && !isRequest))) {
      // The last totals again, or a part of them without a request: nothing new.
    } else if (keys.some((key) => counts[key] !== null && counts[key] < known[key])) {
      earlier = null; // They fell, so what they cover cannot be told any more.
    } else {
      current = { ...counts, input: input === null || cacheRead === null ? null : input - cacheRead };
      last = counts;
      known = mergeUsage(known, counts);
    }
    begun ||= isRequest || keys.some((key) => counts[key] > 0);
  }
  return addTokens([earlier, current]);
}

export function summarizeCodex(entries) {
  const models = new Set();
  const infos = [];
  let contextsKnown = true;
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
      infos.push(info);
      const context = lastInputOf(info);
      if (context !== 0) {
        if (context === null) contextsKnown = false;
        peakContext = Math.max(peakContext ?? 0, context ?? 0);
        lastContext = context;
      }
      if (info.model_context_window) contextWindow = info.model_context_window;
    }
  }

  return {
    models: [...models],
    elapsedMs: timeSpan(entries),
    requests: null,
    tokens: codexTokens(infos),
    peakContext: contextsKnown ? peakContext : null,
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

// Adds one figure of every part; a part that lacks it makes the sum
// unavailable instead of silently counting it as zero.
function add(values) {
  let sum = 0;
  for (const value of values) {
    if (value === null || value === undefined) return null;
    sum += value;
  }
  return sum;
}

// Adds the token figures of requests, agents or sessions, each figure by
// itself. No parts add up to 0; a sum without any known figure is null.
function addTokens(parts) {
  const sum = {};
  for (const key of Object.keys(CLAUDE_FIELDS)) sum[key] = add(parts.map((part) => part?.[key]));
  return Object.values(sum).some((value) => value !== null) ? sum : null;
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
  const totalTokens = addTokens([main, ...subagents].map((agent) => agent.tokens));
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
    totalTokens: known.length ? addTokens(known.map((s) => s.totalTokens)) : null,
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
