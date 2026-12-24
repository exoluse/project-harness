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
  COMPACT_INSTRUCTIONS,
  RECOVERY_CHECK,
  SUBAGENT_CONTRACT,
  failureSignatures,
  isMain,
  loadConfig,
  readState,
  removeState,
  repeatedActionAdvice,
  repeatedErrorAdvice,
  writeState,
} from './calm-core.mjs';

// A rebuilt context starts its failure counts again. The main session and each
// subagent compact on their own, so the others keep theirs.
function clearFailures(state, scope) {
  const failures = Object.entries(state.failures ?? {}).filter(([key]) => !key.startsWith(`${scope}|`));
  return { ...state, failures: Object.fromEntries(failures) };
}

function context(event, text) {
  return { stdout: `${JSON.stringify({ hookSpecificOutput: { hookEventName: event, additionalContext: text } })}\n` };
}

// Handles one hook input and returns what to print. Pure apart from the
// per-session state file, so tests can drive it directly.
export function handleHook({ input, tool = 'claude', config, env = process.env }) {
  const event = input?.hook_event_name;
  const session = input?.session_id;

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
      writeState(session, clearFailures(readState(session, env), input.agent_id ?? 'main'), env);
      if (input.source !== 'compact' || !config.compaction.recoveryCheck) return { action: 'reset' };
      return { action: 'recovery-check', ...context(event, RECOVERY_CHECK) };
    }

    case 'SessionEnd':
      removeState(session, env);
      return { action: 'state-removed' };

    case 'PostToolUseFailure':
      return failureCheck({ input, config, env, event });

    default:
      // Includes PostToolUse, which an earlier setup wired for usage advice.
      return { action: 'none' };
  }
}

function failureCheck({ input, config, env, event }) {
  const limit = config.failures.repeatLimit;
  if (!limit) return { action: 'none' };
  const state = readState(input.session_id, env);
  const failures = { ...state.failures };
  const scope = input.agent_id ?? 'main';
  let sameAction = 0;
  let sameError = 0;
  for (const signature of failureSignatures(input.tool_name, input.tool_input, input.error, input.is_interrupt === true)) {
    const key = `${scope}|${signature}`;
    failures[key] = (failures[key] ?? 0) + 1;
    if (failures[key] % limit !== 0) continue;
    if (signature.startsWith('action|')) sameAction = failures[key];
    else sameError = failures[key];
  }
  writeState(input.session_id, { ...state, failures }, env);
  if (!sameAction && !sameError) return { action: 'none' };
  const sample = String(input.error ?? '').replace(/\s+/g, ' ').trim().slice(0, 160);
  // A repeated error is the stronger signal, so it wins when both counts are due.
  const advice = sameError
    ? repeatedErrorAdvice(input.tool_name, sameError, sample)
    : repeatedActionAdvice(input.tool_name, sameAction, sample);
  return { action: 'repeated-failure', ...context(event, advice) };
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
    const { config, errors, notes, file } = loadConfig({ path: options.config, startDir: process.cwd() });
    if (errors.length) {
      for (const error of errors) process.stderr.write(`calm: ${error}\n`);
      return 1;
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

  const result = handleHook({ input, tool: options.tool, config, env });
  if (result.stdout) process.stdout.write(result.stdout);
  if (env.CALM_LOG) {
    const line = { time: new Date().toISOString(), tool: options.tool, event: input.hook_event_name, action: result.action, session: input.session_id };
    try {
      appendFileSync(env.CALM_LOG, `${JSON.stringify(line)}\n`);
    } catch (error) {
      // The log is optional; a failed write must not report the hook as failed.
      process.stderr.write(`calm: CALM_LOG was not written: ${error.message}\n`);
    }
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
