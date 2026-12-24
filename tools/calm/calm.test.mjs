// Regression tests for the context lifecycle hooks and usage report.
// Run: node --test tools/calm/calm.test.mjs
// Fixtures, hook state and logs go to a temporary directory that is removed
// when the run ends. Transcript fixtures follow the entry shapes observed in
// Claude Code 2.1.267 and Codex CLI 0.153.4; both formats are tool-internal.

import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  COMPACT_INSTRUCTIONS,
  DEFAULTS,
  failureSignatures,
  findConfig,
  loadConfig,
  validateConfig,
} from './calm-core.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const HOOK = join(HERE, 'calm-hook.mjs');
const USAGE = join(HERE, 'calm-usage.mjs');
const ROOT = mkdtempSync(join(tmpdir(), 'calm-test-'));

after(() => rmSync(ROOT, { recursive: true, force: true }));

let cases = 0;

// Writes the given files into a fresh directory and returns its path.
function fixture(files = {}) {
  cases += 1;
  const directory = join(ROOT, `case-${cases}`);
  mkdirSync(directory, { recursive: true });
  for (const [path, content] of Object.entries(files)) {
    const full = join(directory, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, typeof content === 'string' ? content : JSON.stringify(content));
  }
  return directory;
}

const jsonl = (entries) => `${entries.map((entry) => JSON.stringify(entry)).join('\n')}\n`;

function assistant({ id, input = 0, cacheRead = 0, cacheWrite = 0, output = 0, toolUseId = null, sidechain = false, time = '2026-12-07T10:00:00Z' }) {
  return {
    type: 'assistant',
    isSidechain: sidechain,
    timestamp: time,
    message: {
      id,
      model: 'claude-test',
      role: 'assistant',
      content: toolUseId ? [{ type: 'tool_use', id: toolUseId, name: 'Read', input: {} }] : [{ type: 'text', text: 'ok' }],
      usage: { input_tokens: input, cache_read_input_tokens: cacheRead, cache_creation_input_tokens: cacheWrite, output_tokens: output },
    },
  };
}

function toolResult(id, isError, time = '2026-12-07T10:00:30Z') {
  return { type: 'user', timestamp: time, message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: id, is_error: isError, content: 'x' }] } };
}

const compactBoundary = { type: 'system', subtype: 'compact_boundary', timestamp: '2026-12-07T10:05:00Z', compactMetadata: { trigger: 'auto', preTokens: 1, postTokens: 1 } };

function tokenCount(input, window, totals = {}) {
  return {
    type: 'event_msg',
    timestamp: '2026-12-07T11:00:00Z',
    payload: {
      type: 'token_count',
      info: {
        total_token_usage: { input_tokens: 0, cached_input_tokens: 0, cache_write_input_tokens: 0, output_tokens: 0, ...totals },
        last_token_usage: { input_tokens: input, cached_input_tokens: 0, output_tokens: 10 },
        model_context_window: window,
      },
    },
  };
}

// Runs the hook command with a controlled environment.
function runHook(input, { args = [], cwd, stateDir, extraEnv = {} } = {}) {
  const env = { ...process.env, CALM_STATE_DIR: stateDir ?? join(ROOT, `state-${cases}`), CLAUDE_PROJECT_DIR: cwd ?? fixture(), ...extraEnv };
  if (!extraEnv.CALM_LOG) delete env.CALM_LOG;
  const result = spawnSync(process.execPath, [HOOK, ...args], { input: JSON.stringify(input), env, encoding: 'utf8' });
  let json = null;
  try {
    json = JSON.parse(result.stdout);
  } catch {
    // Plain text or empty output.
  }
  return { status: result.status, stdout: result.stdout, stderr: result.stderr, context: json?.hookSpecificOutput?.additionalContext ?? null };
}

function runUsage(args) {
  const result = spawnSync(process.execPath, [USAGE, ...args], { encoding: 'utf8' });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

// --- configuration ---------------------------------------------------------

test('defaults apply when no configuration is given', () => {
  const { config, errors, notes } = validateConfig({});
  assert.deepEqual(errors, []);
  assert.deepEqual(notes, []);
  assert.deepEqual(config, DEFAULTS);
});

test('a partial override keeps the other defaults', () => {
  const { config, errors } = validateConfig({ $comment: 'ignored', compaction: { preserve: false } });
  assert.deepEqual(errors, []);
  assert.deepEqual(config.compaction, { preserve: false, recoveryCheck: true });
});

test('a retired context section is ignored with a note, not an error', () => {
  const { config, errors, notes } = validateConfig({ context: { thresholds: { normal: 90 }, windowTokens: 1 }, failures: { repeatLimit: 4 } });
  assert.deepEqual(errors, []);
  assert.match(notes[0], /"context" section is no longer used/);
  assert.equal(config.failures.repeatLimit, 4);
  assert.equal(Object.hasOwn(config, 'context'), false);
});

test('unknown keys and invalid values are each reported', () => {
  const { errors } = validateConfig({
    contex: {},
    compaction: { preserve: 'yes', extra: 1 },
    failures: { repeatLimit: -1 },
  });
  assert.ok(errors.includes('unknown section "contex"'));
  assert.ok(errors.includes('unknown key "compaction.extra"'));
  assert.ok(errors.some((e) => e.includes('compaction.preserve')));
  assert.ok(errors.some((e) => e.includes('repeatLimit')));
});

test('the configuration is found upwards but never above the repository root', () => {
  const outer = fixture({ 'calm.config.json': {}, 'repo/.git/HEAD': 'ref', 'repo/src/a.txt': '' });
  assert.equal(findConfig(join(outer, 'repo', 'src')), null);
  writeFileSync(join(outer, 'repo', 'calm.config.json'), '{}');
  assert.equal(findConfig(join(outer, 'repo', 'src')), join(outer, 'repo', 'calm.config.json'));
});

test('a configuration file saved with a byte order mark still loads', () => {
  const dir = fixture({ 'calm.config.json': '﻿{"failures":{"repeatLimit":5}}' });
  const { config, errors } = loadConfig({ startDir: dir });
  assert.deepEqual(errors, []);
  assert.equal(config.failures.repeatLimit, 5);
});

test('errors differing only in digits and spacing share a key; actions only in spacing', () => {
  const [action1, error1] = failureSignatures('Bash', { command: 'node --test case1.mjs' }, 'Error: 3 tests failed\n  in 120 ms');
  const [action2, error2] = failureSignatures('Bash', { command: 'node --test case2.mjs' }, 'Error: 4 tests  failed in 98 ms');
  const [action3] = failureSignatures('Bash', { command: 'node  --test case1.mjs' }, 'x');
  assert.equal(error1, error2);
  assert.notEqual(action1, action2);
  assert.equal(action1, action3);
  const [, readError] = failureSignatures('Read', { file_path: 'a' }, 'Error: 3 tests failed in 120 ms');
  assert.notEqual(error1, readError);
});

test('failures that share only a long prefix or a search path keep separate keys', () => {
  const prefix = `cd /work/${'a'.repeat(300)} && `;
  const [action1, error1] = failureSignatures('Bash', { command: `${prefix}npm test` }, `${prefix}cart is empty`);
  const [action2, error2] = failureSignatures('Bash', { command: `${prefix}npm run lint` }, `${prefix}order is missing`);
  assert.notEqual(action1, action2);
  assert.notEqual(error1, error2);
  const [search1] = failureSignatures('Grep', { pattern: 'foo(', path: 'src' }, 'x');
  const [search2] = failureSignatures('Grep', { pattern: 'bar(', path: 'src' }, 'x');
  assert.notEqual(search1, search2);
  // Edits of one file count together even when the text to replace differs.
  const [edit1] = failureSignatures('Edit', { file_path: 'a.mjs', old_string: 'x' }, 'x');
  const [edit2] = failureSignatures('Edit', { file_path: 'a.mjs', old_string: 'y' }, 'x');
  assert.equal(edit1, edit2);
});

// --- hooks -----------------------------------------------------------------

test('a subagent receives the result contract unless it is turned off', () => {
  const input = { hook_event_name: 'SubagentStart', session_id: 's1', agent_id: 'a1', agent_type: 'Explore' };
  const on = runHook(input);
  assert.equal(on.status, 0);
  assert.match(on.context, /status \(done, partial, blocked or failed\)/);
  assert.equal(JSON.parse(on.stdout).hookSpecificOutput.hookEventName, 'SubagentStart');

  const off = runHook(input, { cwd: fixture({ 'calm.config.json': { subagents: { resultContract: false } } }) });
  assert.equal(off.status, 0);
  assert.equal(off.stdout, '');
});

test('PreCompact prints the preservation instructions for Claude Code only', () => {
  const input = { hook_event_name: 'PreCompact', session_id: 's1', trigger: 'auto' };
  assert.equal(runHook(input).stdout, `${COMPACT_INSTRUCTIONS}\n`);
  assert.equal(runHook(input, { args: ['--tool', 'codex'] }).stdout, '');
});

test('session start after compaction asks for a recovery check; a plain start adds nothing', () => {
  assert.match(runHook({ hook_event_name: 'SessionStart', session_id: 's1', source: 'compact' }).context, /just compacted/);
  assert.equal(runHook({ hook_event_name: 'SessionStart', session_id: 's1', source: 'startup' }).stdout, '');
  assert.equal(runHook({ hook_event_name: 'SessionStart', session_id: 's1', source: 'resume' }).stdout, '');
});

test('a PostToolUse hook left from an earlier setup injects nothing, even near a full context', () => {
  const dir = fixture({
    'calm.config.json': { context: { windowTokens: 200000 } },
    't.jsonl': jsonl([assistant({ id: 'm1', cacheRead: 190000 })]),
  });
  const post = { hook_event_name: 'PostToolUse', session_id: 's1', transcript_path: join(dir, 't.jsonl') };
  for (const args of [[], ['--tool', 'codex']]) {
    const result = runHook(post, { args, cwd: dir });
    assert.equal(result.status, 0);
    assert.equal(result.stdout, '');
  }
});

test('a repeated failure is flagged at the configured count', () => {
  const dir = fixture();
  const stateDir = join(dir, 'state');
  const failure = (error) => runHook({ hook_event_name: 'PostToolUseFailure', session_id: 's1', tool_name: 'Bash', error }, { cwd: dir, stateDir });
  assert.equal(failure('Exit code 1: 3 tests failed').stdout, '');
  assert.equal(failure('Exit code 1: unrelated').stdout, '');
  assert.equal(failure('Exit code 1: 4 tests failed').stdout, '');
  assert.match(failure('Exit code 1: 5 tests failed').context, /same error has now occurred 3 times/);

  const off = fixture({ 'calm.config.json': { failures: { repeatLimit: 0 } } });
  for (let i = 0; i < 3; i += 1) {
    assert.equal(runHook({ hook_event_name: 'PostToolUseFailure', session_id: 's1', tool_name: 'Bash', error: 'x' }, { cwd: off }).stdout, '');
  }
});

test('an action failing with different errors asks for a progress check, not a new approach', () => {
  const dir = fixture();
  const stateDir = join(dir, 'state');
  const run = (error, extra = {}) => runHook(
    { hook_event_name: 'PostToolUseFailure', session_id: 's1', tool_name: 'Bash', tool_input: { command: 'npm test' }, error, ...extra },
    { cwd: dir, stateDir },
  );
  assert.equal(run('Exit code 1\nFAIL parser: expected list').stdout, '');
  assert.equal(run('Exit code 1\nFAIL lexer: unexpected token').stdout, '');
  const advice = run('Exit code 1\nFAIL printer: width').context;
  assert.match(advice, /same action has now failed 3 times/);
  assert.match(advice, /If each run fixes one problem and reveals the next, carry on/);
  assert.doesNotMatch(advice, /same error/);
});

test('an action failing with one error is reported as the repeated error', () => {
  const dir = fixture();
  const stateDir = join(dir, 'state');
  const run = (ms) => runHook(
    { hook_event_name: 'PostToolUseFailure', session_id: 's1', tool_name: 'Bash', tool_input: { command: 'npm test' }, error: `Exit code 1: failed in ${ms} ms` },
    { cwd: dir, stateDir },
  );
  assert.equal(run(12).stdout, '');
  assert.equal(run(340).stdout, '');
  assert.match(run(7).context, /same error has now occurred 3 times/);
});

test('three different actions failing with different errors add no advice', () => {
  const dir = fixture();
  const stateDir = join(dir, 'state');
  for (const [i, error] of ['cart is empty', 'order is missing', 'payment refused'].entries()) {
    const input = { hook_event_name: 'PostToolUseFailure', session_id: 's1', tool_name: 'Bash', tool_input: { command: `node --test case${i}.mjs` }, error };
    assert.equal(runHook(input, { cwd: dir, stateDir }).stdout, '');
  }
});

test('aborts count as failures but are keyed apart from reported errors', () => {
  const [, abortKey] = failureSignatures('Bash', { command: 'x' }, 'Request timed out', true);
  const [, errorKey] = failureSignatures('Bash', { command: 'x' }, 'Request timed out', false);
  assert.notEqual(abortKey, errorKey);
  const dir = fixture();
  const stateDir = join(dir, 'state');
  const abort = (command) => runHook(
    { hook_event_name: 'PostToolUseFailure', session_id: 's1', tool_name: 'Bash', tool_input: { command }, error: 'Request timed out', is_interrupt: true },
    { cwd: dir, stateDir },
  );
  assert.equal(abort('a').stdout, '');
  assert.equal(abort('b').stdout, '');
  assert.match(abort('c').context, /occurred 3 times/);
});

test('hooks of one session running at once all succeed and leave no temporary files', async () => {
  const dir = fixture();
  const stateDir = join(dir, 'state');
  const env = { ...process.env, CALM_STATE_DIR: stateDir, CLAUDE_PROJECT_DIR: dir };
  delete env.CALM_LOG;
  const one = (i) => new Promise((resolve) => {
    const child = spawn(process.execPath, [HOOK], { env });
    let stderr = '';
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('close', (code) => resolve({ code, stderr }));
    child.stdin.end(JSON.stringify({ hook_event_name: 'PostToolUseFailure', session_id: 's1', tool_name: 'Bash', tool_input: { command: `run ${i}` }, error: 'Exit code 1' }));
  });
  const results = await Promise.all(Array.from({ length: 16 }, (_, i) => one(i)));
  assert.deepEqual(results.filter((r) => r.code !== 0), []);
  assert.deepEqual(readdirSync(stateDir).filter((name) => name.endsWith('.tmp')), []);
  // The session start after compaction still asks for its check while others write.
  const recovery = await Promise.all([
    ...Array.from({ length: 8 }, (_, i) => one(i)),
    new Promise((resolve) => {
      const child = spawn(process.execPath, [HOOK], { env });
      let stdout = '';
      child.stdout.on('data', (chunk) => { stdout += chunk; });
      child.on('close', (code) => resolve({ code, stdout }));
      child.stdin.end(JSON.stringify({ hook_event_name: 'SessionStart', session_id: 's1', source: 'compact' }));
    }),
  ]);
  assert.match(recovery.at(-1).stdout, /just compacted/);
  assert.equal(recovery.at(-1).code, 0);
});

test('a compaction clears only the failure counts of the agent it happened to', () => {
  const dir = fixture();
  const stateDir = join(dir, 'state');
  const run = (input) => runHook({ session_id: 's1', ...input }, { cwd: dir, stateDir });
  const fail = (agent) => run({ hook_event_name: 'PostToolUseFailure', tool_name: 'Bash', error: 'Exit code 1: boom', ...agent });
  const compact = (agent) => run({ hook_event_name: 'SessionStart', source: 'compact', ...agent });
  const sub = { agent_id: 'a1', agent_type: 'general-purpose' };
  for (const agent of [{}, sub, {}, sub]) assert.equal(fail(agent).stdout, '');
  assert.match(compact(sub).context, /just compacted/);
  assert.match(fail({}).context, /same error has now occurred 3 times/);
  assert.equal(fail(sub).stdout, '');
  assert.equal(fail(sub).stdout, '');
  compact({});
  assert.match(fail(sub).context, /same error has now occurred 3 times/);
  assert.equal(fail({}).stdout, '');
});

test('a log that cannot be written does not fail the hook', () => {
  const dir = fixture();
  const result = runHook(
    { hook_event_name: 'SessionStart', session_id: 's1', source: 'compact' },
    { cwd: dir, extraEnv: { CALM_LOG: join(dir, 'absent', 'events.jsonl') } },
  );
  assert.equal(result.status, 0);
  assert.match(result.context, /just compacted/);
  assert.match(result.stderr, /CALM_LOG was not written/);
});

test('an invalid configuration stops the hook with an error and no output', () => {
  const dir = fixture({ 'calm.config.json': { failures: { repeatLimit: 'three' } } });
  const result = runHook({ hook_event_name: 'SubagentStart', session_id: 's1' }, { cwd: dir });
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /repeatLimit/);
});

test('session end removes the session state, and CALM_LOG records each event', () => {
  const dir = fixture();
  const stateDir = join(dir, 'state');
  const log = join(dir, 'events.jsonl');
  runHook({ hook_event_name: 'PostToolUseFailure', session_id: 's1', tool_name: 'Bash', error: 'Exit code 1' }, { cwd: dir, stateDir, extraEnv: { CALM_LOG: log } });
  assert.ok(existsSync(join(stateDir, 's1.json')));
  runHook({ hook_event_name: 'SessionEnd', session_id: 's1' }, { cwd: dir, stateDir, extraEnv: { CALM_LOG: log } });
  assert.equal(existsSync(join(stateDir, 's1.json')), false);
  const events = readFileSync(log, 'utf8').trim().split('\n').map((line) => JSON.parse(line));
  assert.deepEqual(events.map((e) => [e.event, e.action]), [['PostToolUseFailure', 'none'], ['SessionEnd', 'state-removed']]);
});

test('--check prints the effective configuration, its source and any retired section', () => {
  const dir = fixture({ 'calm.config.json': { failures: { repeatLimit: 4 } } });
  const result = spawnSync(process.execPath, [HOOK, '--check'], { cwd: dir, encoding: 'utf8' });
  assert.equal(result.status, 0);
  const shown = JSON.parse(result.stdout);
  assert.equal(shown.config.failures.repeatLimit, 4);
  assert.equal(shown.file, join(dir, 'calm.config.json'));
  assert.deepEqual(shown.notes, []);

  const retired = fixture({ 'calm.config.json': { context: { advise: true } } });
  const old = JSON.parse(spawnSync(process.execPath, [HOOK, '--check'], { cwd: retired, encoding: 'utf8' }).stdout);
  assert.match(old.notes[0], /no longer used/);
});

// --- usage report ----------------------------------------------------------

function claudeSession() {
  const dir = fixture();
  const file = join(dir, 'session-1.jsonl');
  writeFileSync(file, jsonl([
    { type: 'user', timestamp: '2026-12-07T10:00:00Z', message: { role: 'user', content: 'go' } },
    // One message written as two entries: counted once, with its final output.
    assistant({ id: 'm1', input: 5, cacheRead: 1000, cacheWrite: 200, output: 10, toolUseId: 't1', time: '2026-12-07T10:00:10Z' }),
    assistant({ id: 'm1', input: 5, cacheRead: 1000, cacheWrite: 200, output: 40, time: '2026-12-07T10:00:11Z' }),
    toolResult('t1', true),
    assistant({ id: 'm2', input: 3, cacheRead: 3000, cacheWrite: 100, output: 20, time: '2026-12-07T10:01:00Z' }),
    compactBoundary,
    assistant({ id: 'm3', input: 2, cacheRead: 500, output: 5, time: '2026-12-07T10:10:00Z' }),
  ]));
  const subagents = join(dir, 'session-1', 'subagents');
  mkdirSync(subagents, { recursive: true });
  writeFileSync(join(subagents, 'agent-abc.jsonl'), jsonl([assistant({ id: 's1', input: 1, cacheRead: 800, output: 7, sidechain: true })]));
  writeFileSync(join(subagents, 'agent-abc.meta.json'), JSON.stringify({ agentType: 'Explore', spawnDepth: 1 }));
  return file;
}

test('a Claude Code session is measured once per request, with its subagents', () => {
  const result = runUsage(['--json', claudeSession()]);
  assert.equal(result.status, 0);
  const [session] = JSON.parse(result.stdout).sessions;
  assert.equal(session.tool, 'claude-code');
  assert.equal(session.requests, 3);
  assert.deepEqual(session.tokens, { input: 10, cacheRead: 4500, cacheWrite: 300, output: 65 });
  assert.equal(session.peakContext, 3103);
  assert.equal(session.lastContext, 502);
  assert.equal(session.compactions, 1);
  assert.equal(session.toolCalls, 1);
  assert.equal(session.toolErrors, 1);
  assert.equal(session.elapsedMs, 600000);
  assert.deepEqual(session.subagents.map((a) => [a.id, a.type, a.depth, a.peakContext]), [['abc', 'Explore', 1, 801]]);
  assert.deepEqual(session.totalTokens, { input: 11, cacheRead: 5300, cacheWrite: 300, output: 72 });
});

test('a Codex rollout is measured from its last running totals', () => {
  const dir = fixture({
    'rollout-1.jsonl': jsonl([
      { type: 'session_meta', timestamp: '2026-12-07T11:00:00Z', payload: {} },
      { type: 'turn_context', payload: { model: 'gpt-test' } },
      { type: 'response_item', payload: { type: 'function_call' } },
      tokenCount(40000, 258000, { input_tokens: 40000, cached_input_tokens: 30000, output_tokens: 500 }),
      { type: 'compacted', payload: {} },
      tokenCount(9000, 258000, { input_tokens: 49000, cached_input_tokens: 30000, output_tokens: 700 }),
    ]),
  });
  const [session] = JSON.parse(runUsage(['--json', join(dir, 'rollout-1.jsonl')]).stdout).sessions;
  assert.equal(session.tool, 'codex');
  assert.deepEqual(session.tokens, { input: 19000, cacheRead: 30000, cacheWrite: 0, output: 700 });
  assert.equal(session.peakContext, 40000);
  assert.equal(session.contextWindow, 258000);
  assert.equal(session.compactions, 1);
  assert.equal(session.toolCalls, 1);
  assert.equal(session.subagents, null);
  assert.equal(session.toolErrors, null);
});

test('groups are compared side by side and unknown figures stay unavailable', () => {
  const claude = claudeSession();
  const codex = fixture({ 'rollout-2.jsonl': jsonl([{ type: 'session_meta', payload: {} }, tokenCount(100, 1000, { input_tokens: 100 })]) });
  const result = runUsage(['--group', `before=${claude}`, '--group', `after=${join(codex, 'rollout-2.jsonl')}`]);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /^\s+before\s+after$/m);
  assert.match(result.stdout, /^peak context max\s+3,103\s+100$/m);
  assert.match(result.stdout, /^tool errors\s+1\s+unavailable$/m);
});

test('a figure missing from a record or a group member stays unavailable', () => {
  const dir = fixture({
    'rollout-a.jsonl': jsonl([{ type: 'session_meta', payload: {} }, {
      type: 'event_msg',
      payload: { type: 'token_count', info: { total_token_usage: { input_tokens: 10, cached_input_tokens: 4, output_tokens: 2 }, last_token_usage: { input_tokens: 10 } } },
    }]),
    'rollout-b.jsonl': jsonl([{ type: 'session_meta', payload: {} }]),
  });
  const report = JSON.parse(runUsage(['--json', '--group', `g=${join(dir, 'rollout-a.jsonl')},${join(dir, 'rollout-b.jsonl')}`, join(dir, 'rollout-a.jsonl')]).stdout);
  assert.deepEqual(report.sessions[0].tokens, { input: 6, cacheRead: 4, cacheWrite: null, output: 2 });
  assert.equal(report.groups[0].sessions, 2);
  assert.equal(report.groups[0].totalTokens, null);
  assert.equal(report.groups[0].peakContextMax, null);
});

test('a folder without a session record and a group without a path fail the report', () => {
  const dir = fixture({ '2026/12/24/rollout-1.jsonl': jsonl([{ type: 'session_meta', payload: {} }]) });
  for (const args of [[dir], ['--json', dir], ['--group', `g=${dir}`]]) {
    const result = runUsage(args);
    assert.equal(result.status, 1);
    assert.match(`${result.stdout}${result.stderr}`, /no session record in this folder; subfolders are not read/);
  }
  const empty = runUsage(['--group', 'g=']);
  assert.equal(empty.status, 1);
  assert.match(empty.stderr, /--group needs <name>=<path>/);
  assert.equal(empty.stdout, '');
});

test('a missing path or an unrecognized file fails the report', () => {
  const dir = fixture({ 'notes.jsonl': jsonl([{ hello: 'world' }]) });
  const result = runUsage([join(dir, 'notes.jsonl'), join(dir, 'absent.jsonl')]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /no recognized session record/);
  assert.match(result.stderr, /missing/);
});
