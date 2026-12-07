#!/usr/bin/env node
// Context lifecycle hooks for Claude Code and Codex. One command handles
// every wired event; the event name in the hook's JSON input selects the
// action. It injects policy text; it decides nothing and blocks nothing.
// Limits that a tool enforces itself, such as concurrent subagents and
// nesting depth, belong in that tool's settings, not here.
//
// Usage:
//   node tools/calm/calm-hook.mjs [--tool claude|codex] [--config <path>]
//       Hook handler: reads one hook input as JSON on stdin.
//   node tools/calm/calm-hook.mjs --statusline [--config <path>]
//       Claude Code status line segment: prints the context band.
//   node tools/calm/calm-hook.mjs --check [--config <path>]
//       Prints the effective configuration, or its errors.
//
// Without --config, calm.config.json is looked up from the project directory
// upwards to the repository root; without one the defaults apply.
// Environment: CALM_STATE_DIR moves the per-session state (default: the OS
// temporary directory); CALM_LOG names a file that receives one JSON line per
// handled event.
// Exit code: 1 when the configuration is invalid (the hook then does nothing;
// both tools treat it as a non-blocking error), otherwise 0.
// Tests: node --test tools/calm/calm.test.mjs

import { appendFileSync } from 'node:fs';
import {
  BANDS,
  COMPACT_INSTRUCTIONS,
  RECOVERY_CHECK,
  SUBAGENT_CONTRACT,
  bandAdvice,
  bandIndex,
  contextReading,
  failureSignatures,
  isMain,
  loadConfig,
  readState,
  removeState,
  repeatedFailureAdvice,
  writeState,
} from './calm-core.mjs';

function context(event, text) {
  return { stdout: `${JSON.stringify({ hookSpecificOutput: { hookEventName: event, additionalContext: text } })}\n` };
}

// Handles one hook input and returns what to print. Pure apart from the
// per-session state file, so tests can drive it directly.
export function handleHook({ input, tool = 'claude', config, env = process.env }) {
  const event = input?.hook_event_name;
  const session = input?.session_id;
  const inSubagent = Boolean(input?.agent_id);

  switch (event) {
    case 'SubagentStart':
      if (!config.subagents.resultContract) return { action: 'none' };
      return { action: 'result-contract', ...context(event, SUBAGENT_CONTRACT) };

    case 'PreCompact':
      // Claude Code uses the stdout of an exit-0 PreCompact hook as
      // instructions for the compaction summary. Codex documents no such use.
      if (tool !== 'claude' || !config.compaction.preserve) return { action: 'none' };
      return { action: 'compaction-instructions', stdout: `${COMPACT_INSTRUCTIONS}\n` };

    case 'SessionStart': {
      if (input.source !== 'compact' && input.source !== 'clear') return { action: 'none' };
      // The context was rebuilt: earlier bands and failures no longer describe it.
      const state = readState(session, env);
      writeState(session, { window: state.window }, env);
      if (input.source !== 'compact' || !config.compaction.recoveryCheck) return { action: 'reset' };
      return { action: 'recovery-check', ...context(event, RECOVERY_CHECK) };
    }

    case 'SessionEnd':
      removeState(session, env);
      return { action: 'state-removed' };

    case 'PostToolUseFailure':
      return failureCheck({ input, config, env, event });

    case 'PostToolUse':
      // Hook input inside a subagent names the agent. Whether its
      // transcript_path is that agent's own record is not documented, so a
      // reading could describe another context. Bands are judged only without
      // an agent id.
      if (inSubagent || !config.context.advise) return { action: 'none' };
      return bandCheck({ input, tool, config, env, event });

    default:
      return { action: 'none' };
  }
}

// The band mark is kept per transcript: Codex gives subagent hooks the parent's
// session id, so one session can hold several contexts.
function bandCheck({ input, tool, config, env, event }) {
  const state = readState(input.session_id, env);
  const reading = contextReading({ tool, transcriptPath: input.transcript_path, config, state, env });
  if (!reading || reading.percent === null) return { action: 'none' };
  const index = bandIndex(reading.percent, config.context.thresholds);
  const key = input.transcript_path ?? 'main';
  const bands = state.bands ?? {};
  const advised = bands[key] ?? 0;
  if (index === advised) return { action: 'none' };
  writeState(input.session_id, { ...state, bands: { ...bands, [key]: index } }, env);
  // Advise on a rise only; a fall, such as after compaction, just lowers the mark.
  if (index < advised) return { action: 'none' };
  return { action: `band-${BANDS[index]}`, ...context(event, bandAdvice(reading, index)) };
}

function failureCheck({ input, config, env, event }) {
  const limit = config.failures.repeatLimit;
  if (!limit) return { action: 'none' };
  const state = readState(input.session_id, env);
  const failures = { ...state.failures };
  const scope = input.agent_id ?? 'main';
  let repeated = 0;
  for (const signature of failureSignatures(input.tool_name, input.tool_input, input.error, input.is_interrupt === true)) {
    const key = `${scope}|${signature}`;
    failures[key] = (failures[key] ?? 0) + 1;
    if (failures[key] % limit === 0) repeated = Math.max(repeated, failures[key]);
  }
  writeState(input.session_id, { ...state, failures }, env);
  if (!repeated) return { action: 'none' };
  const sample = String(input.error ?? '').replace(/\s+/g, ' ').trim().slice(0, 160);
  return { action: 'repeated-failure', ...context(event, repeatedFailureAdvice(input.tool_name, repeated, sample)) };
}

// Status line: prints the band from the percentage Claude Code reports and
// records the window that percentage implies, so hooks can turn later token
// counts into the same kind of percentage. The status line refreshes often,
// so the state is rewritten only when the implied window moves by over 2%.
export function statusLine({ input, config, env = process.env }) {
  const usage = input?.context_window;
  const percent = usage?.used_percentage;
  if (typeof percent !== 'number') return { stdout: 'ctx n/a\n' };
  if (percent > 0 && usage.total_input_tokens > 0 && input.session_id) {
    const window = Math.round((usage.total_input_tokens * 100) / percent);
    const state = readState(input.session_id, env);
    const known = state.window?.tokens;
    if (!known || Math.abs(window - known) / known > 0.02) {
      writeState(input.session_id, { ...state, window: { tokens: window } }, env);
    }
  }
  return { stdout: `ctx ${percent.toFixed(0)}% ${BANDS[bandIndex(percent, config.context.thresholds)]}\n` };
}

function parseArgs(argv) {
  const options = { tool: 'claude', config: null, mode: 'hook' };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--tool') {
      options.tool = argv[++i];
      if (options.tool !== 'claude' && options.tool !== 'codex') throw new Error('--tool must be claude or codex');
    } else if (arg === '--config') {
      options.config = argv[++i];
      if (!options.config) throw new Error('--config needs a path');
    } else if (arg === '--statusline') {
      options.mode = 'statusline';
    } else if (arg === '--check') {
      options.mode = 'check';
    } else {
      throw new Error(`unknown argument ${arg}`);
    }
  }
  return options;
}

async function readStdin() {
  let text = '';
  for await (const chunk of process.stdin) text += chunk;
  return text;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const env = process.env;

  if (options.mode === 'check') {
    const { config, errors, file } = loadConfig({ path: options.config, startDir: process.cwd() });
    if (errors.length) {
      for (const error of errors) process.stderr.write(`calm: ${error}\n`);
      return 1;
    }
    const notes = [];
    if (!config.context.windowTokens && config.context.advise) {
      notes.push('context.windowTokens is not set: band advice needs the Claude Code status line, '
        + 'CLAUDE_CODE_AUTO_COMPACT_WINDOW or, in Codex, the session record to supply a window, '
        + 'and stays silent without one.');
    }
    process.stdout.write(`${JSON.stringify({ file: file ?? 'defaults', config, notes }, null, 2)}\n`);
    return 0;
  }

  const text = await readStdin();
  let input = {};
  try {
    input = JSON.parse(text);
  } catch {
    process.stderr.write('calm: the hook input is not JSON\n');
    return 1;
  }
  const startDir = env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const { config, errors } = loadConfig({ path: options.config, startDir });
  if (errors.length) {
    for (const error of errors) process.stderr.write(`calm: ${error}\n`);
    return 1;
  }

  const result = options.mode === 'statusline'
    ? statusLine({ input, config, env })
    : handleHook({ input, tool: options.tool, config, env });
  if (result.stdout) process.stdout.write(result.stdout);
  if (env.CALM_LOG && options.mode === 'hook') {
    const line = { time: new Date().toISOString(), tool: options.tool, event: input.hook_event_name, action: result.action, session: input.session_id };
    appendFileSync(env.CALM_LOG, `${JSON.stringify(line)}\n`);
  }
  return 0;
}

if (isMain(import.meta.url)) {
  main().then(
    (code) => { process.exitCode = code; },
    (error) => {
      process.stderr.write(`calm: ${error.message}\n`);
      process.exitCode = 1;
    },
  );
}
