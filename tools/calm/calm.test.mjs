// Regression tests for the context lifecycle hooks and usage report.
// Run: node --test tools/calm/calm.test.mjs
// Fixtures, hook state and logs go to a temporary directory that is removed
// when the run ends. Transcript fixtures follow the entry shapes observed in
// Claude Code 2.1.267 and 2.1.357 and in Codex CLI 0.153.4 and 0.177.1; both
// formats are tool-internal.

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

// --- usage a record does not hold ------------------------------------------

const COMPLETE = { input: 100, cacheRead: 1000, cacheWrite: 50, output: 20 };
const ZERO = { input: 0, cacheRead: 0, cacheWrite: 0, output: 0 };
const NO_CONTEXT = { peakContext: null, lastContext: null };

const complete = (id) => assistant({ id, ...COMPLETE });

// A model message with exactly these usage fields.
function withUsage(id, usage, options) {
  const entry = assistant({ id, ...options });
  return { ...entry, message: { ...entry.message, usage } };
}

// Both ways a response without usage was recorded: Claude Code wrote four zeros
// into the main record, and 2.1.267 left the field out of a subagent record.
const withoutUsage = (id, options) => withUsage(id, undefined, options);
const zeroFilled = (id) => assistant({ id, ...ZERO });

// A message Claude Code wrote itself, such as an API error.
function ownMessage(id) {
  const entry = zeroFilled(id);
  return { ...entry, isApiErrorMessage: true, message: { ...entry.message, model: '<synthetic>' } };
}

// Writes a Claude Code session with its subagent records by id; returns its path.
function claudeRecord(entries, subagents = {}) {
  const files = { 'session.jsonl': jsonl(entries) };
  for (const [id, list] of Object.entries(subagents)) {
    files[`session/subagents/agent-${id}.jsonl`] = jsonl(list.map((entry) => ({ ...entry, isSidechain: true })));
  }
  return join(fixture(files), 'session.jsonl');
}

const codexCompaction = { type: 'compacted', payload: {} };

// Writes a Codex rollout with one token_count event per info, and compactions
// where they are given; returns its path.
function codexRecord(...items) {
  const events = items.map((item) => (item === codexCompaction ? item : { type: 'event_msg', payload: { type: 'token_count', info: item } }));
  return join(fixture({ 'rollout.jsonl': jsonl([{ type: 'session_meta', payload: {} }, ...events]) }), 'rollout.jsonl');
}

const CODEX_TOTALS = { input_tokens: 1100, cached_input_tokens: 1000, cache_write_input_tokens: 0, output_tokens: 30 };
const codexInfo = (totals, lastInput) => ({ total_token_usage: totals, last_token_usage: { input_tokens: lastInput } });

function measure(...args) {
  const { status, stdout } = runUsage(['--json', ...args]);
  assert.equal(status, 0);
  return JSON.parse(stdout);
}

const sessionOf = (file) => measure(file).sessions[0];
const groupOf = (...files) => measure('--group', `g=${files.join(',')}`).groups[0];
const contexts = ({ peakContext, lastContext }) => ({ peakContext, lastContext });

test('model messages without usage are requests whose tokens are unavailable, not zero', () => {
  const session = sessionOf(claudeRecord([withoutUsage('m1', { toolUseId: 't1' }), withoutUsage('m2')]));
  assert.equal(session.requests, 2);
  assert.equal(session.tokens, null);
  assert.equal(session.totalTokens, null);
  assert.deepEqual(contexts(session), NO_CONTEXT);
  assert.deepEqual(session.models, ['claude-test']);
  assert.equal(session.toolCalls, 1);
});

test('a recorded zero stays zero', () => {
  const session = sessionOf(claudeRecord([assistant({ id: 'm1', input: 100 })]));
  assert.equal(session.requests, 1);
  assert.deepEqual(session.tokens, { input: 100, cacheRead: 0, cacheWrite: 0, output: 0 });
  assert.deepEqual(contexts(session), { peakContext: 100, lastContext: 100 });
});

test('a session without any model request used zero tokens', () => {
  const session = sessionOf(claudeRecord([ownMessage('e1')]));
  assert.equal(session.requests, 0);
  assert.deepEqual(session.tokens, ZERO);
  assert.deepEqual(session.totalTokens, ZERO);
  assert.deepEqual(contexts(session), NO_CONTEXT);
});

test('the zeros of a model message without any input are unavailable', () => {
  const session = sessionOf(claudeRecord([zeroFilled('m1')]));
  assert.equal(session.requests, 1);
  assert.equal(session.tokens, null);
  assert.deepEqual(contexts(session), NO_CONTEXT);
  const answered = sessionOf(claudeRecord([assistant({ id: 'm1', output: 40 })]));
  assert.deepEqual(answered.tokens, { input: null, cacheRead: null, cacheWrite: null, output: 40 });
});

test('a missing token field leaves that figure and the context unavailable', () => {
  for (const cache of [{}, { cache_read_input_tokens: null, cache_creation_input_tokens: null }]) {
    const partial = withUsage('m1', { input_tokens: 100, output_tokens: 20, ...cache });
    const alone = sessionOf(claudeRecord([partial]));
    assert.equal(alone.requests, 1);
    assert.deepEqual(alone.tokens, { input: 100, cacheRead: null, cacheWrite: null, output: 20 });
    assert.deepEqual(contexts(alone), NO_CONTEXT);
    const beside = sessionOf(claudeRecord([complete('m0'), partial]));
    assert.deepEqual(beside.tokens, { input: 200, cacheRead: null, cacheWrite: null, output: 40 });
  }
});

for (const [kind, missing] of [['without usage', withoutUsage('m2')], ['with four zeros', zeroFilled('m2')]]) {
  test(`a model message ${kind} after a complete one makes the totals unavailable and keeps the rest`, () => {
    const session = sessionOf(claudeRecord([complete('m1'), toolResult('t1', true), compactBoundary, missing]));
    assert.equal(session.requests, 2);
    assert.equal(session.tokens, null);
    assert.equal(session.totalTokens, null);
    assert.deepEqual(contexts(session), NO_CONTEXT);
    assert.deepEqual([session.compactions, session.toolErrors, session.elapsedMs], [1, 1, 300000]);
    const uncompacted = sessionOf(claudeRecord([complete('m1'), missing]));
    assert.deepEqual(contexts(uncompacted), NO_CONTEXT);
  });

  test(`a model message ${kind} before a complete one leaves the last context known`, () => {
    const session = sessionOf(claudeRecord([missing, complete('m3')]));
    assert.equal(session.requests, 2);
    assert.equal(session.tokens, null);
    assert.deepEqual(contexts(session), { peakContext: null, lastContext: 1150 });
  });
}

test('a message Claude Code wrote itself is no request and makes nothing unavailable', () => {
  const session = sessionOf(claudeRecord([complete('m1'), ownMessage('e1')]));
  assert.equal(session.requests, 1);
  assert.deepEqual(session.tokens, COMPLETE);
  assert.deepEqual(contexts(session), { peakContext: 1150, lastContext: 1150 });
});

test('repeated entries of one message count once, whichever of them holds the usage', () => {
  // The output of 1 is what an entry holds before the response has ended.
  for (const other of [withoutUsage('m1'), zeroFilled('m1'), assistant({ id: 'm1', ...COMPLETE, output: 1 })]) {
    for (const entries of [[complete('m1'), other], [other, complete('m1')]]) {
      const session = sessionOf(claudeRecord(entries));
      assert.equal(session.requests, 1);
      assert.deepEqual(session.tokens, COMPLETE);
      assert.deepEqual(contexts(session), { peakContext: 1150, lastContext: 1150 });
    }
  }
});

test('a later entry of one message changes only the figures it holds', () => {
  const inputs = withUsage('m1', { input_tokens: 100, cache_read_input_tokens: 1000, cache_creation_input_tokens: 50 });
  const output = withUsage('m1', { output_tokens: 20 });
  for (const entries of [[inputs, output], [output, inputs]]) {
    const session = sessionOf(claudeRecord(entries));
    assert.equal(session.requests, 1);
    assert.deepEqual(session.tokens, COMPLETE);
    assert.deepEqual(contexts(session), { peakContext: 1150, lastContext: 1150 });
  }
});

test('a main agent without usage makes the common total unavailable and keeps its subagent', () => {
  const session = sessionOf(claudeRecord([withoutUsage('m1')], { a: [complete('s1')] }));
  assert.equal(session.tokens, null);
  assert.deepEqual(session.subagents.map((a) => [a.requests, a.tokens, a.peakContext]), [[1, COMPLETE, 1150]]);
  assert.equal(session.totalTokens, null);
});

test('a subagent without usage makes the common total unavailable and keeps the others', () => {
  const session = sessionOf(claudeRecord([complete('m1')], { a: [withoutUsage('s1')], b: [complete('s2')] }));
  assert.deepEqual(session.tokens, COMPLETE);
  assert.deepEqual(session.subagents.map((a) => [a.requests, a.tokens, a.peakContext]), [[1, null, null], [1, COMPLETE, 1150]]);
  assert.equal(session.totalTokens, null);
});

test('a subagent record without any response gives no requests and no tokens', () => {
  const session = sessionOf(claudeRecord([complete('m1')], { a: [{ type: 'user', message: { role: 'user', content: 'go' } }] }));
  assert.deepEqual(session.tokens, COMPLETE);
  assert.deepEqual(session.subagents.map((a) => [a.requests, a.tokens, a.peakContext]), [[null, null, null]]);
  assert.equal(session.totalTokens, null);
});

test('a group with a session without usage has no token total and keeps its other figures', () => {
  const group = groupOf(claudeRecord([complete('m1')]), claudeRecord([withoutUsage('m1'), withoutUsage('m2')]));
  assert.equal(group.sessions, 2);
  assert.equal(group.totalTokens, null);
  assert.equal(group.peakContextMax, null);
  assert.deepEqual([group.compactions, group.subagents, group.toolCalls, group.toolErrors], [0, 0, 0, 0]);
});

test('a group total lacks only the figures one of its sessions lacks', () => {
  const group = groupOf(claudeRecord([complete('m1')]), claudeRecord([withUsage('m1', { input_tokens: 100, output_tokens: 20 })]));
  assert.deepEqual(group.totalTokens, { input: 200, cacheRead: null, cacheWrite: null, output: 40 });
});

test('Claude Code and Codex sessions add up in one group', () => {
  const claude = claudeRecord([complete('m1')]);
  const group = groupOf(claude, codexRecord(codexInfo(CODEX_TOTALS, 1100)));
  assert.deepEqual(group.totalTokens, { input: 200, cacheRead: 2000, cacheWrite: 50, output: 50 });
  assert.equal(group.peakContextMax, 1150);
  assert.deepEqual([group.subagents, group.toolErrors], [null, null]);
  assert.equal(groupOf(claude, codexRecord(null)).totalTokens, null);
});

test('a Claude Code session without usage makes the total of a group with Codex unavailable', () => {
  const group = groupOf(claudeRecord([withoutUsage('m1')]), codexRecord(codexInfo(CODEX_TOTALS, 1100)));
  assert.equal(group.totalTokens, null);
  assert.equal(group.peakContextMax, null);
});

for (const [count, totals, tokens] of [
  ['cached', { input_tokens: 10, output_tokens: 2 }, { input: null, cacheRead: null, cacheWrite: null, output: 2 }],
  ['output', { input_tokens: 10, cached_input_tokens: 4 }, { input: 6, cacheRead: 4, cacheWrite: null, output: null }],
  ['input', { cached_input_tokens: 4, output_tokens: 2 }, { input: null, cacheRead: 4, cacheWrite: null, output: 2 }],
]) {
  test(`a missing ${count} count leaves only the Codex figures that need it unavailable`, () => {
    assert.deepEqual(sessionOf(codexRecord(codexInfo(totals, 10))).tokens, tokens);
  });
}

test('zeros in the Codex totals stay zero, and missing totals stay unavailable', () => {
  const zeros = { input_tokens: 0, cached_input_tokens: 0, cache_write_input_tokens: 0, output_tokens: 0 };
  assert.deepEqual(sessionOf(codexRecord(codexInfo(zeros, 0))).tokens, ZERO);
  const none = sessionOf(codexRecord(null));
  assert.equal(none.tokens, null);
  assert.deepEqual(contexts(none), NO_CONTEXT);
});

test('a Codex event without the last input count makes the peak context unavailable', () => {
  const last = sessionOf(codexRecord(codexInfo({ ...CODEX_TOTALS, input_tokens: 1010 }, 1010), codexInfo(CODEX_TOTALS, undefined)));
  assert.deepEqual(contexts(last), NO_CONTEXT);
  assert.deepEqual(last.tokens, { input: 100, cacheRead: 1000, cacheWrite: 0, output: 30 });
  const first = sessionOf(codexRecord(codexInfo(CODEX_TOTALS, undefined), codexInfo(CODEX_TOTALS, 80)));
  assert.deepEqual(contexts(first), { peakContext: null, lastContext: 80 });
});

test('a Codex event without usage or with a last input of zero is no request', () => {
  const session = sessionOf(codexRecord(null, codexInfo(CODEX_TOTALS, 1100), codexInfo(CODEX_TOTALS, 0)));
  assert.deepEqual(contexts(session), { peakContext: 1100, lastContext: 1100 });
});

test('a compaction clears the last context until the next request', () => {
  const claude = sessionOf(claudeRecord([complete('m1'), compactBoundary]));
  assert.deepEqual(contexts(claude), { peakContext: 1150, lastContext: null });
  // Codex writes an event with a last input of 0 after its compaction.
  const codex = fixture({
    'rollout.jsonl': jsonl([{ type: 'session_meta', payload: {} }, tokenCount(1100, 258000), { type: 'compacted', payload: {} }, tokenCount(0, 258000)]),
  });
  assert.deepEqual(contexts(sessionOf(join(codex, 'rollout.jsonl'))), { peakContext: 1100, lastContext: null });
});

// Reads printed figures back into the values the JSON holds.
const printed = (text) => (text === 'unavailable' ? null : Number(text.replaceAll(',', '')));

function printedTokens(text) {
  const figures = /^input (\S+), cache read (\S+), cache write (\S+), output (\S+)$/.exec(text);
  if (!figures) return printed(text);
  const [input, cacheRead, cacheWrite, output] = figures.slice(1).map(printed);
  return { input, cacheRead, cacheWrite, output };
}

test('the text report says unavailable exactly where the JSON holds null', () => {
  const files = [
    claudeRecord([complete('m1')], { a: [complete('s1')] }),
    claudeRecord([withoutUsage('m1')]),
    claudeRecord([withUsage('m1', { input_tokens: 100, output_tokens: 20 })]),
    claudeRecord([complete('m1'), zeroFilled('m2')]),
    claudeRecord([complete('m1')], { a: [withoutUsage('s1')], b: [{ type: 'user', message: { role: 'user', content: 'go' } }] }),
    codexRecord(codexInfo({ input_tokens: 10, output_tokens: 2 }, undefined)),
    codexRecord(null),
  ];
  const args = [...files, '--group', `none=${files[0]},${files[1]}`, '--group', `partial=${files[0]},${files[2]}`];
  const json = measure(...args);
  const { status, stdout: text } = runUsage(args);
  assert.equal(status, 0);

  for (const session of json.sessions) {
    const block = text.slice(text.indexOf(session.file)).split('\n  cost ')[0];
    const line = (label) => new RegExp(`^  ${label} +(.+)$`, 'm').exec(block)[1];
    assert.equal(printed(line('requests')), session.requests);
    assert.deepEqual(printedTokens(line('main tokens')), session.tokens);
    assert.equal(printed(line('peak context').split(' ')[0]), session.peakContext);
    assert.deepEqual(printedTokens(line('all tokens')), session.totalTokens);
    for (const agent of session.subagents ?? []) {
      const [, requests, peak, tokens] = new RegExp(`^    ${agent.id}  .*, requests (\\S+), peak context (\\S+), (.+)$`, 'm').exec(block);
      assert.deepEqual([printed(requests), printed(peak), printedTokens(tokens)], [agent.requests, agent.peakContext, agent.tokens]);
    }
  }
  for (const [label, pick] of [
    ['input', (g) => g.totalTokens?.input ?? null],
    ['cache read', (g) => g.totalTokens?.cacheRead ?? null],
    ['cache write', (g) => g.totalTokens?.cacheWrite ?? null],
    ['output', (g) => g.totalTokens?.output ?? null],
    ['peak context max', (g) => g.peakContextMax],
  ]) {
    const row = new RegExp(`^${label} +(\\S+) +(\\S+)$`, 'm').exec(text);
    assert.deepEqual(row.slice(1).map(printed), json.groups.map(pick));
  }

  // Agreement alone would also hold for two reports with the same wrong figure.
  assert.match(text, /^  main tokens +input 100, cache read unavailable, cache write unavailable, output 20$/m);
  assert.match(text, /^input +unavailable +300$/m);
});

// --- figures from whole requests -------------------------------------------
// The report must not rely on the habits of one version. Claude Code 2.1.267
// and 2.1.358 write the same usage into every entry of a message. They neither
// mix the entries of two messages nor repeat one after a compaction. Codex
// 0.177.1 leaves no count out, but it sets its totals back to 0 when a request
// exceeds the context window. Of the records here that calm-usage.mjs misread at
// 04d2352, these versions write only the ones with such totals.

const figures = (input, cacheRead, cacheWrite, output) => ({ input, cacheRead, cacheWrite, output });

// An entry without cached input, so that its input is the whole context.
const plain = (id, input, output) => assistant({ id, input, output });

const OLDER = plain('a', 900, 20);
const NEWER = plain('b', 300, 5);
// Only the last entry of this message holds the figures its request had.
const IN_PARTS = [
  withUsage('a', { input_tokens: 1000, cache_creation_input_tokens: 0 }),
  withUsage('a', { cache_read_input_tokens: 1000 }),
  assistant({ id: 'a', input: 10, cacheRead: 1000, output: 20 }),
];
const REPEATED = [plain('a', 100, 20), compactBoundary, withoutUsage('a')];

for (const [record, entries, requests, tokens, peakContext, lastContext] of [
  ['one message whose entries each hold a part', IN_PARTS, 1, figures(10, 1000, 0, 20), 1010, 1010],
  ['one message whose input shrinks', [plain('a', 5000, 1), assistant({ id: 'a', input: 100, cacheRead: 1000, output: 20 })], 1, figures(100, 1000, 0, 20), 1100, 1100],
  ['a message whose input shrinks below that of the next', [plain('a', 9000, 1), plain('a', 100, 20), plain('b', 3000, 5)], 2, figures(3100, 0, 0, 25), 3000, 3000],
  ['one message three times', [complete('a'), complete('a'), complete('a')], 1, COMPLETE, 1150, 1150],
  ['one message whose input grows', [plain('a', 100, 1), plain('a', 5000, 20)], 1, figures(5000, 0, 0, 20), 5000, 5000],
  ['one message whose missing field a later entry fills', [withUsage('a', { input_tokens: 100, cache_creation_input_tokens: 50, output_tokens: 1 }), complete('a')], 1, COMPLETE, 1150, 1150],
  ['a message repeated without usage after a compaction', REPEATED, 1, figures(100, 0, 0, 20), 100, null],
  ['a message repeated with its usage after a compaction', [plain('a', 100, 20), compactBoundary, plain('a', 100, 20)], 1, figures(100, 0, 0, 20), 100, null],
  ['a message repeated with four zeros after a compaction', [plain('a', 100, 20), compactBoundary, zeroFilled('a')], 1, figures(100, 0, 0, 20), 100, null],
  ['an older message repeated without usage after a new one', [OLDER, compactBoundary, NEWER, withoutUsage('a')], 2, figures(1200, 0, 0, 25), 900, 300],
  ['an older message repeated with its usage after a new one', [OLDER, compactBoundary, NEWER, OLDER], 2, figures(1200, 0, 0, 25), 900, 300],
  ['two messages repeated after a second compaction', [OLDER, compactBoundary, NEWER, compactBoundary, withoutUsage('b'), withoutUsage('a')], 2, figures(1200, 0, 0, 25), 900, null],
  ['a message whose usage follows after the compaction', [withoutUsage('a'), compactBoundary, plain('a', 100, 20)], 1, figures(100, 0, 0, 20), 100, null],
  ['the entries of one message around another', [plain('a', 5000, 1), plain('b', 2000, 5), plain('a', 300, 20)], 2, figures(2300, 0, 0, 25), 2000, 2000],
  ['a message whose usage follows after another', [withoutUsage('a'), plain('b', 2000, 5), plain('a', 300, 20)], 2, figures(2300, 0, 0, 25), 2000, 2000],
  ['an older message repeated without a compaction', [OLDER, NEWER, withoutUsage('a')], 2, figures(1200, 0, 0, 25), 900, 300],
  ['a new message after a compaction', [OLDER, compactBoundary, NEWER], 2, figures(1200, 0, 0, 25), 900, 300],
  ['a new message after a compaction and a repeated one', [OLDER, compactBoundary, NEWER, compactBoundary, withoutUsage('a'), plain('c', 200, 3)], 3, figures(1400, 0, 0, 28), 900, 200],
  ['nothing after a compaction', [OLDER, compactBoundary], 1, figures(900, 0, 0, 20), 900, null],
  ['only a message Claude Code wrote itself after a compaction', [OLDER, compactBoundary, ownMessage('e')], 1, figures(900, 0, 0, 20), 900, null],
  ['a new message without usage after a compaction', [OLDER, compactBoundary, withoutUsage('b')], 2, null, null, null],
]) {
  test(`contexts come from whole requests: ${record}`, () => {
    const session = sessionOf(claudeRecord(entries));
    assert.deepEqual(contexts(session), { peakContext, lastContext });
    assert.equal(session.requests, requests);
    assert.deepEqual(session.tokens, tokens);
  });
}

test('contexts come from whole requests in a session of 10,000 messages', () => {
  const entries = Array.from({ length: 10000 }, (_, i) => [plain(`m${i}`, 90000, 1), plain(`m${i}`, 10000 - i, 1)]).flat();
  const session = sessionOf(claudeRecord(entries));
  assert.deepEqual(contexts(session), { peakContext: 10000, lastContext: 1 });
  assert.equal(session.requests, 10000);
});

// Counts left undefined are missing from the record.
const totals = (input, cached, cacheWrite, output) => ({ input_tokens: input, cached_input_tokens: cached, cache_write_input_tokens: cacheWrite, output_tokens: output });

const FIRST = codexInfo(totals(10, 4, 0, 2), 10);
const NO_TOTALS = codexInfo(undefined, 20);
const SOME_TOTALS = codexInfo(totals(30, undefined, undefined, 5), 20);
const SET_BACK = codexInfo(totals(0, 0, 0, 0), 0);
const HIGHER = totals(60, 24, 0, 9);
const COUNTED_ON = [FIRST, SET_BACK, SET_BACK, codexInfo(HIGHER, 60)];

for (const [record, items, tokens, peakContext, lastContext] of [
  ['a request without totals', [FIRST, NO_TOTALS], null, 20, 20],
  ['a request whose totals are null', [FIRST, codexInfo(null, 20)], null, 20, 20],
  ['a request whose totals are empty', [FIRST, codexInfo({}, 20)], null, 20, 20],
  ['a request with some totals', [FIRST, SOME_TOTALS], figures(null, null, null, 5), 20, 20],
  ['a request with the cached count only', [FIRST, codexInfo(totals(undefined, 4), 20)], figures(null, 4, null, null), 20, 20],
  ['an event without info', [FIRST, null], figures(6, 4, 0, 2), 10, 10],
  ['empty totals after a compaction', [FIRST, codexCompaction, codexInfo({}, 0)], figures(6, 4, 0, 2), 10, null],
  ['totals of four nulls after a compaction', [FIRST, codexCompaction, codexInfo(totals(null, null, null, null), 0)], figures(6, 4, 0, 2), 10, null],
  ['one of the same totals after a compaction', [FIRST, codexCompaction, codexInfo(totals(10), 0)], figures(6, 4, 0, 2), 10, null],
  ['the same totals after a compaction', [FIRST, codexCompaction, codexInfo(totals(10, 4, 0, 2), 0)], figures(6, 4, 0, 2), 10, null],
  ['no totals after a compaction', [FIRST, codexCompaction, codexInfo(undefined, 0)], figures(6, 4, 0, 2), 10, null],
  ['higher totals after a compaction', [FIRST, codexCompaction, codexInfo(HIGHER, 0)], figures(36, 24, 0, 9), 10, null],
  ['neither totals nor a last input', [FIRST, codexInfo(undefined, undefined)], null, null, null],
  ['a request without totals, then new totals', [FIRST, NO_TOTALS, codexInfo(HIGHER, 30)], figures(36, 24, 0, 9), 30, 30],
  ['a first request without totals, then new totals', [NO_TOTALS, codexInfo(HIGHER, 30)], figures(36, 24, 0, 9), 30, 30],
  ['a request without totals, then new totals after a compaction', [FIRST, NO_TOTALS, codexCompaction, codexInfo(HIGHER, 0)], figures(36, 24, 0, 9), 20, null],
  ['a request with some totals, then all of them', [FIRST, SOME_TOTALS, codexInfo(totals(30, 4, 0, 5), 0)], figures(26, 4, 0, 5), 20, 20],
  ['a request without totals, then a compaction without them', [FIRST, NO_TOTALS, codexCompaction, codexInfo(undefined, 0)], null, 20, null],
  ['a request without totals, then the old totals', [FIRST, NO_TOTALS, FIRST], null, 20, 10],
  ['a request without totals, then one and then all of the old totals', [FIRST, NO_TOTALS, codexCompaction, codexInfo(totals(10), 0), codexInfo(totals(10, 4, 0, 2), 0)], null, 20, null],
  ['totals set back to 0', [FIRST, SET_BACK, SET_BACK], figures(6, 4, 0, 2), 10, 10],
  ['totals set back to 0 without any request', [codexInfo(totals(10, 4, 0, 2), 0), SET_BACK, SET_BACK], figures(6, 4, 0, 2), null, null],
  ['totals set back to 0 and counted on', COUNTED_ON, figures(42, 28, 0, 11), 60, 60],
  ['totals set back to 0, then the same totals as before', [FIRST, SET_BACK, FIRST], figures(12, 8, 0, 4), 10, 10],
  ['totals set back to 0, then lower ones than before', [codexInfo(HIGHER, 60), SET_BACK, FIRST], figures(42, 28, 0, 11), 60, 10],
  ['totals set back to 0 without a cache write count', [codexInfo(totals(10, 4, undefined, 2), 10), codexInfo(totals(0, 0, undefined, 0), 0)], figures(6, 4, null, 2), 10, 10],
  ['a request without totals before they are set back', [FIRST, NO_TOTALS, SET_BACK, codexInfo(HIGHER, 60)], null, 60, 60],
  ['a first request without totals before they are set back', [NO_TOTALS, SET_BACK, codexInfo(HIGHER, 60)], null, 60, 60],
  ['a request without its cached count before the totals are set back', [FIRST, codexInfo(totals(30, undefined, 0, 5), 20), SET_BACK, codexInfo(HIGHER, 60)], figures(null, null, 0, 14), 60, 60],
  ['a request without totals after they are set back, then new ones', [FIRST, SET_BACK, NO_TOTALS, codexInfo(HIGHER, 60)], figures(42, 28, 0, 11), 60, 60],
  ['totals that fall, but not to 0', [codexInfo(HIGHER, 60), codexInfo(totals(30, 12, 0, 5), 10), codexInfo(totals(40, 14, 0, 6), 10)], null, 60, 10],
  ['totals that fall, but not to 0, after a request without them', [codexInfo(HIGHER, 60), NO_TOTALS, codexInfo(totals(30, 12, 0, 5), 10), codexInfo(totals(40, 14, 0, 6), 10)], null, 60, 10],
  ['totals that fall, but not to 0, and then rise above the old ones', [codexInfo(HIGHER, 60), codexInfo(totals(30, 12, 0, 5), 10), codexInfo(totals(80, 26, 0, 10), 50)], null, 60, 50],
  ['totals that fall to 0, except for the cache write count', [FIRST, codexInfo(totals(0, 0, 5, 0), 0)], null, 10, 10],
  ['a count that returns below its last known value', [FIRST, SOME_TOTALS, codexInfo(totals(40, 2, 0, 6), 10)], null, 20, 10],
]) {
  test(`Codex totals cover every request or are unavailable: ${record}`, () => {
    const session = sessionOf(codexRecord(...items));
    assert.deepEqual(session.tokens, tokens);
    assert.deepEqual(session.totalTokens, tokens);
    assert.deepEqual(contexts(session), { peakContext, lastContext });
  });
}

test('subagents take their contexts from whole requests, and the common total counts each request once', () => {
  const file = claudeRecord([complete('m')], { parts: IN_PARTS, repeated: REPEATED });
  const session = sessionOf(file);
  assert.deepEqual(session.subagents.map((a) => [a.id, a.peakContext, a.lastContext]), [['parts', 1010, 1010], ['repeated', 100, null]]);
  assert.deepEqual(session.totalTokens, figures(210, 2000, 50, 60));
  const text = runUsage([file]).stdout;
  assert.match(text, /^    parts  .*, requests 1, peak context 1,010, input 10, cache read 1,000, cache write 0, output 20$/m);
  assert.match(text, /^  all tokens +input 210, cache read 2,000, cache write 50, output 60$/m);
});

for (const [record, write, tokens, peakContextMean] of [
  ['a message whose entries each hold a part', () => claudeRecord(IN_PARTS), figures(3010, 1000, 0, 27), 2005],
  ['a Codex request without totals', () => codexRecord(FIRST, NO_TOTALS), null, 1510],
  ['Codex totals set back to 0', () => codexRecord(...COUNTED_ON), figures(3042, 28, 0, 18), 1530],
]) {
  test(`a group takes over the figures of ${record}, in the JSON and in the text`, () => {
    const files = `g=${write()},${claudeRecord([plain('x', 3000, 7)])}`;
    const [group] = measure('--group', files).groups;
    assert.deepEqual(group.totalTokens, tokens);
    assert.deepEqual([group.peakContextMax, group.peakContextMean], [3000, peakContextMean]);
    const text = runUsage(['--group', files]).stdout;
    const row = (label) => printed(new RegExp(`^${label} +(\\S+)$`, 'm').exec(text)[1]);
    assert.deepEqual(['input', 'cache read', 'cache write', 'output'].map(row), Object.values(tokens ?? figures(null, null, null, null)));
    assert.deepEqual(['peak context max', 'peak context mean'].map(row), [3000, peakContextMean]);
  });
}

for (const [record, write, tokens, peakContext] of [
  ['a message whose entries each hold a part', () => claudeRecord(IN_PARTS), figures(10, 1000, 0, 20), '1,010'],
  ['a Codex request without totals', () => codexRecord(FIRST, NO_TOTALS), null, '20'],
  ['a Codex request with some totals', () => codexRecord(FIRST, SOME_TOTALS), figures(null, null, null, 5), '20'],
  ['empty Codex totals after a compaction', () => codexRecord(FIRST, codexCompaction, codexInfo({}, 0)), figures(6, 4, 0, 2), '10'],
  ['Codex totals set back to 0', () => codexRecord(...COUNTED_ON), figures(42, 28, 0, 11), '60'],
]) {
  test(`the text report shows the figures of ${record}`, () => {
    const { status, stdout: text } = runUsage([write()]);
    assert.equal(status, 0);
    const line = (label) => new RegExp(`^  ${label} +(.+)$`, 'm').exec(text)[1];
    assert.deepEqual(printedTokens(line('main tokens')), tokens);
    assert.deepEqual(printedTokens(line('all tokens')), tokens);
    assert.equal(line('peak context'), `${peakContext} tokens`);
  });
}
