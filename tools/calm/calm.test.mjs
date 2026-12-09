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
  bandIndex,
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
  delete env.CLAUDE_CODE_AUTO_COMPACT_WINDOW;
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
  const { config, errors } = validateConfig({});
  assert.deepEqual(errors, []);
  assert.deepEqual(config, DEFAULTS);
});

test('a partial threshold override keeps the other defaults', () => {
  const { config, errors } = validateConfig({ $comment: 'ignored', context: { thresholds: { warning: 65 } } });
  assert.deepEqual(errors, []);
  assert.deepEqual(config.context.thresholds, { normal: 40, warning: 65, critical: 75, replace: 85 });
});

test('unknown keys and invalid values are each reported', () => {
  const { errors } = validateConfig({
    contex: {},
    context: { thresholds: { warning: 30, extreme: 99 }, windowTokens: 12.5, advise: 'yes' },
    failures: { repeatLimit: -1 },
  });
  assert.ok(errors.includes('unknown section "contex"'));
  assert.ok(errors.includes('unknown key "context.thresholds.extreme"'));
  assert.ok(errors.some((e) => e.includes('must rise')));
  assert.ok(errors.some((e) => e.includes('windowTokens')));
  assert.ok(errors.some((e) => e.includes('context.advise')));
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

test('bands change exactly at each threshold', () => {
  const t = DEFAULTS.context.thresholds;
  assert.deepEqual([0, 39.9, 40, 59.9, 60, 75, 84.9, 85, 100].map((p) => bandIndex(p, t)), [0, 0, 1, 1, 2, 3, 3, 4, 4]);
});

test('failures differing only in digits and spacing share their keys', () => {
  const [action1, error1] = failureSignatures('Bash', { command: 'npm test -- --seed 41' }, 'Error: 3 tests failed\n  in 120 ms');
  const [action2, error2] = failureSignatures('Bash', { command: 'npm test -- --seed 7' }, 'Error: 4 tests  failed in 98 ms');
  assert.equal(action1, action2);
  assert.equal(error1, error2);
  const [, readError] = failureSignatures('Read', { file_path: 'a' }, 'Error: 3 tests failed');
  assert.notEqual(error1, readError);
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

test('band advice is given once per rise, from the measured tokens', () => {
  const dir = fixture({ 'calm.config.json': { context: { windowTokens: 200000 } } });
  const stateDir = join(dir, 'state');
  const transcript = join(dir, 't.jsonl');
  const post = { hook_event_name: 'PostToolUse', session_id: 's1', transcript_path: transcript, tool_name: 'Read' };

  writeFileSync(transcript, jsonl([assistant({ id: 'm1', input: 10, cacheRead: 100000, cacheWrite: 19990 })]));
  const warning = runHook(post, { cwd: dir, stateDir });
  assert.match(warning.context, /usage is 60% \(120,000 input tokens.*200,000-token window from calm\.config\.json\); band warning/);
  assert.equal(runHook(post, { cwd: dir, stateDir }).stdout, '');

  writeFileSync(transcript, jsonl([assistant({ id: 'm1', input: 10, cacheRead: 100000 }), assistant({ id: 'm2', input: 10, cacheRead: 160000 })]));
  const critical = runHook(post, { cwd: dir, stateDir });
  assert.match(critical.context, /band critical\. .*deferred checks and their commands/);
  assert.match(critical.context, /unfinished until its checks pass/);

  // Inside a subagent the main transcript does not describe its context.
  assert.equal(runHook({ ...post, agent_id: 'a1' }, { cwd: dir, stateDir: join(dir, 'other') }).stdout, '');
});

test('after compaction the band mark resets and a stale request is not counted', () => {
  const dir = fixture({ 'calm.config.json': { context: { windowTokens: 200000 } } });
  const stateDir = join(dir, 'state');
  const transcript = join(dir, 't.jsonl');
  const post = { hook_event_name: 'PostToolUse', session_id: 's1', transcript_path: transcript };
  writeFileSync(transcript, jsonl([assistant({ id: 'm1', cacheRead: 130000 })]));
  assert.match(runHook(post, { cwd: dir, stateDir }).context, /band warning/);

  writeFileSync(transcript, jsonl([assistant({ id: 'm1', cacheRead: 130000 }), compactBoundary]));
  runHook({ hook_event_name: 'SessionStart', session_id: 's1', source: 'compact' }, { cwd: dir, stateDir });
  assert.equal(runHook(post, { cwd: dir, stateDir }).stdout, '');

  writeFileSync(transcript, jsonl([assistant({ id: 'm1', cacheRead: 130000 }), compactBoundary, assistant({ id: 'm2', cacheRead: 125000 })]));
  assert.match(runHook(post, { cwd: dir, stateDir }).context, /band warning/);
});

test('without a window source no percentage is reported', () => {
  const dir = fixture({ 't.jsonl': jsonl([assistant({ id: 'm1', cacheRead: 190000 })]) });
  const result = runHook({ hook_event_name: 'PostToolUse', session_id: 's1', transcript_path: join(dir, 't.jsonl') }, { cwd: dir });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, '');
});

test('the status line shows the band and supplies the window to later hooks', () => {
  const dir = fixture({ 't.jsonl': jsonl([assistant({ id: 'm1', cacheRead: 160000 })]) });
  const stateDir = join(dir, 'state');
  const line = runHook(
    { session_id: 's1', context_window: { used_percentage: 50, total_input_tokens: 100000, context_window_size: 1000000 } },
    { args: ['--statusline'], cwd: dir, stateDir },
  );
  assert.equal(line.stdout, 'ctx 50% normal\n');
  const advice = runHook({ hook_event_name: 'PostToolUse', session_id: 's1', transcript_path: join(dir, 't.jsonl') }, { cwd: dir, stateDir });
  assert.match(advice.context, /usage is 80% .*200,000-token window from the status line\); band critical/);
  assert.equal(runHook({ session_id: 's2' }, { args: ['--statusline'], cwd: dir, stateDir }).stdout, 'ctx n/a\n');
});

test('Codex usage advice skips subagents and covers work without a checkpoint at every high band', () => {
  for (const [percent, band] of [[60, 'warning'], [75, 'critical'], [85, 'replace']]) {
    const rollout = jsonl([{ type: 'session_meta', payload: {} }, tokenCount(percent * 1000, 100000)]);
    const dir = fixture({ 'rollout.jsonl': rollout });
    const post = { hook_event_name: 'PostToolUse', session_id: 'c1', transcript_path: join(dir, 'rollout.jsonl') };
    const options = { args: ['--tool', 'codex'], cwd: dir, stateDir: join(dir, 'state') };

    const child = runHook({ ...post, agent_id: 'a1' }, options);
    assert.equal(child.status, 0);
    assert.equal(child.stdout, '');

    const main = runHook(post, options);
    assert.equal(main.status, 0);
    assert.match(main.context, new RegExp(`usage is ${percent}% .*from the Codex session record\\); band ${band}\\.`));
    assert.match(main.context, /report-only work, harness policy edits .*cannot keep a checkpoint, report what remains in this session/i);
    assert.match(main.context, /otherwise, (update|secure) the (resumption state|checkpoint)/i);
  }
});

test('a repeated failure is flagged at the configured count', () => {
  const dir = fixture();
  const stateDir = join(dir, 'state');
  const failure = (error) => runHook({ hook_event_name: 'PostToolUseFailure', session_id: 's1', tool_name: 'Bash', error }, { cwd: dir, stateDir });
  assert.equal(failure('Exit code 1: 3 tests failed').stdout, '');
  assert.equal(failure('Exit code 1: unrelated').stdout, '');
  assert.equal(failure('Exit code 1: 4 tests failed').stdout, '');
  assert.match(failure('Exit code 1: 5 tests failed').context, /same failure has now occurred 3 times/);

  const off = fixture({ 'calm.config.json': { failures: { repeatLimit: 0 } } });
  for (let i = 0; i < 3; i += 1) {
    assert.equal(runHook({ hook_event_name: 'PostToolUseFailure', session_id: 's1', tool_name: 'Bash', error: 'x' }, { cwd: off }).stdout, '');
  }
});

test('the same failing action counts even when its output varies', () => {
  const dir = fixture();
  const stateDir = join(dir, 'state');
  const run = (error, extra = {}) => runHook(
    { hook_event_name: 'PostToolUseFailure', session_id: 's1', tool_name: 'Bash', tool_input: { command: 'npm test' }, error, ...extra },
    { cwd: dir, stateDir },
  );
  assert.equal(run('Exit code 1\nFAIL parser: expected list').stdout, '');
  assert.equal(run('Exit code 1\nFAIL lexer: unexpected token').stdout, '');
  assert.match(run('Exit code 1\nFAIL printer: width').context, /occurred 3 times/);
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

test('band marks are kept per transcript within one session', () => {
  const dir = fixture({
    'calm.config.json': { context: { windowTokens: 200000 } },
    'parent.jsonl': jsonl([assistant({ id: 'm1', cacheRead: 130000 })]),
    'child.jsonl': jsonl([assistant({ id: 'c1', cacheRead: 125000 })]),
  });
  const stateDir = join(dir, 'state');
  const post = (file) => runHook({ hook_event_name: 'PostToolUse', session_id: 's1', transcript_path: join(dir, file) }, { cwd: dir, stateDir });
  assert.match(post('parent.jsonl').context, /band warning/);
  assert.match(post('child.jsonl').context, /band warning/);
  assert.equal(post('parent.jsonl').stdout, '');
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

test('an invalid configuration stops the hook with an error and no output', () => {
  const dir = fixture({ 'calm.config.json': { context: { thresholds: { normal: 90 } } } });
  const result = runHook({ hook_event_name: 'SubagentStart', session_id: 's1' }, { cwd: dir });
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /must rise/);
});

test('session end removes the session state, and CALM_LOG records each event', () => {
  const dir = fixture({ 'calm.config.json': { context: { windowTokens: 200000 } }, 't.jsonl': jsonl([assistant({ id: 'm1', cacheRead: 130000 })]) });
  const stateDir = join(dir, 'state');
  const log = join(dir, 'events.jsonl');
  runHook({ hook_event_name: 'PostToolUse', session_id: 's1', transcript_path: join(dir, 't.jsonl') }, { cwd: dir, stateDir, extraEnv: { CALM_LOG: log } });
  assert.ok(existsSync(join(stateDir, 's1.json')));
  runHook({ hook_event_name: 'SessionEnd', session_id: 's1' }, { cwd: dir, stateDir, extraEnv: { CALM_LOG: log } });
  assert.equal(existsSync(join(stateDir, 's1.json')), false);
  const events = readFileSync(log, 'utf8').trim().split('\n').map((line) => JSON.parse(line));
  assert.deepEqual(events.map((e) => [e.event, e.action]), [['PostToolUse', 'band-warning'], ['SessionEnd', 'state-removed']]);
});

test('--check prints the effective configuration and its source', () => {
  const dir = fixture({ 'calm.config.json': { failures: { repeatLimit: 4 } } });
  const result = spawnSync(process.execPath, [HOOK, '--check'], { cwd: dir, encoding: 'utf8' });
  assert.equal(result.status, 0);
  const shown = JSON.parse(result.stdout);
  assert.equal(shown.config.failures.repeatLimit, 4);
  assert.equal(shown.file, join(dir, 'calm.config.json'));
  assert.match(shown.notes[0], /band advice needs/);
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

test('a missing path or an unrecognized file fails the report', () => {
  const dir = fixture({ 'notes.jsonl': jsonl([{ hello: 'world' }]) });
  const result = runUsage([join(dir, 'notes.jsonl'), join(dir, 'absent.jsonl')]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /no recognized session record/);
  assert.match(result.stderr, /missing/);
});
