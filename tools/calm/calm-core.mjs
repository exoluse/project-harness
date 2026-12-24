// Shared logic for the context lifecycle hooks and the usage report:
// configuration, the policy text the hooks inject, transcript reading and
// per-session hook state. No dependencies.
//
// Transcript formats are tool-internal. Claude Code documents its transcript
// entries as internal and subject to change, and Codex documents no rollout
// format. The readers here are therefore defensive: they skip entries they do
// not recognize, and report a figure they cannot find as unavailable instead
// of estimating it.

import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// True when the module at moduleUrl is the script Node was started with.
// Compares real paths, ignoring letter case on Windows, where a hook command
// may spell the drive or folders differently from the module's own URL.
export function isMain(moduleUrl) {
  if (!process.argv[1]) return false;
  try {
    const self = realpathSync(fileURLToPath(moduleUrl));
    const entry = realpathSync(resolve(process.argv[1]));
    return process.platform === 'win32' ? self.toLowerCase() === entry.toLowerCase() : self === entry;
  } catch {
    return false;
  }
}

export const CONFIG_NAME = 'calm.config.json';

export const DEFAULTS = Object.freeze({
  compaction: Object.freeze({ preserve: true, recoveryCheck: true }),
  subagents: Object.freeze({ resultContract: true }),
  failures: Object.freeze({ repeatLimit: 3 }),
});

// Sections an earlier version read. A project's file may still hold one after
// a harness sync; it is ignored with a note rather than stopping every hook.
const RETIRED_SECTIONS = new Set(['context']);

const BOOLEAN_KEYS = [
  ['compaction', 'preserve'],
  ['compaction', 'recoveryCheck'],
  ['subagents', 'resultContract'],
];

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

// Merges a parsed configuration over the defaults and reports every problem.
// Keys starting with `$`, such as `$comment`, are ignored.
export function validateConfig(raw) {
  const config = structuredClone(DEFAULTS);
  const errors = [];
  const notes = [];
  if (!isObject(raw)) return { config, errors: ['the configuration must be a JSON object'], notes };

  for (const [section, value] of Object.entries(raw)) {
    if (section.startsWith('$')) continue;
    if (RETIRED_SECTIONS.has(section)) {
      notes.push(`the "${section}" section is no longer used and is ignored; remove it`);
      continue;
    }
    if (!Object.hasOwn(DEFAULTS, section)) {
      errors.push(`unknown section "${section}"`);
      continue;
    }
    if (!isObject(value)) {
      errors.push(`"${section}" must be an object`);
      continue;
    }
    for (const [key, setting] of Object.entries(value)) {
      if (key.startsWith('$')) continue;
      if (!Object.hasOwn(DEFAULTS[section], key)) {
        errors.push(`unknown key "${section}.${key}"`);
      } else {
        config[section][key] = setting;
      }
    }
  }

  for (const [section, key] of BOOLEAN_KEYS) {
    if (typeof config[section][key] !== 'boolean') errors.push(`"${section}.${key}" must be true or false`);
  }
  const limit = config.failures.repeatLimit;
  if (!(Number.isInteger(limit) && limit >= 0)) {
    errors.push('"failures.repeatLimit" must be a whole number; 0 turns the check off');
  }
  return { config, errors, notes };
}

// Looks for calm.config.json from startDir upwards, stopping at the directory
// that holds .git so that a file above the repository is never picked up.
export function findConfig(startDir) {
  let dir = resolve(startDir);
  for (;;) {
    const candidate = join(dir, CONFIG_NAME);
    if (existsSync(candidate)) return candidate;
    if (existsSync(join(dir, '.git'))) return null;
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

export function loadConfig({ path = null, startDir = process.cwd() } = {}) {
  const file = path ? resolve(startDir, path) : findConfig(startDir);
  if (!file) return { config: structuredClone(DEFAULTS), errors: [], notes: [], file: null };
  let raw;
  try {
    raw = JSON.parse(readFileSync(file, 'utf8').replace(/^﻿/, ''));
  } catch (error) {
    return { config: structuredClone(DEFAULTS), errors: [`cannot read ${file}: ${error.message}`], notes: [], file };
  }
  return { ...validateConfig(raw), file };
}

// ---------------------------------------------------------------------------
// Policy text the hooks inject. Each states the rule it applies, so the agent
// can act on it without loading the full policy.

const PREFIX = 'Context lifecycle policy (CALM):';

export const SUBAGENT_CONTRACT = `${PREFIX} you run in your own context for one delegated task. \
Stay within the brief's scope and write scope. End with a compact result: status (done, partial, \
blocked or failed); a short summary; changed files and artifacts; verified facts, each with its \
evidence (command and result, or file:line); decisions you made; checks run and their results; \
unresolved issues and risks; the recommended next action. Leave out raw logs and the exploration \
narrative, but keep the evidence the caller needs to check your result. A short result never \
means less care: meet the brief's acceptance criteria, and report anything you did not finish or \
could not check as such, never as done. Your report is evidence for what you checked, not \
approval or a pass.`;

export const COMPACT_INSTRUCTIONS = `Rebuild the working state instead of retelling the conversation. Keep, as current facts:
- the user's intent, the requested stopping point and any changed requirements;
- requirements, constraints, security and compatibility conditions, and completion criteria;
- decisions in force, with the reason that still governs each;
- the current task and its state, changed files and uncommitted work;
- verified facts and check results, with the command or source behind each;
- known failure causes and approaches that failed, so they are not retried;
- open questions, blockers, risks and the next steps;
- the paths of the owning documents and the resumption state to re-read.
Drop superseded hypotheses, repeated tool output and exploration narrative. Mark anything not verified as unverified.`;

export const RECOVERY_CHECK = `${PREFIX} this context was just compacted. Before relying on the \
summary, re-read the resumption state and the current work item's owning records. Check that the \
summary's requirements, completion criteria, decisions and task state match them. Restore anything \
missing or contradicted from those records, the code or the commit history; do not continue from a guess.`;

// The same error text came back, whichever action produced it.
export function repeatedErrorAdvice(toolName, count, sample) {
  return `${PREFIX} the same error has now occurred ${count} times in this context (${toolName}: \
${sample}). Stop repeating the approach. Diagnose the cause from evidence or try a materially \
different approach. If this context keeps failing, checkpoint and continue in a fresh agent whose \
brief lists the failed approaches.`;
}

// The same action failed again. Its errors can differ and it may have succeeded
// in between, as in an ordinary fix-and-rerun cycle, so this asks for a
// progress check instead of claiming a repeated failure.
export function repeatedActionAdvice(toolName, count, sample) {
  return `${PREFIX} the same action has now failed ${count} times in this context (${toolName}; latest \
error: ${sample}). The errors may differ, and successes in between are not counted. If each run \
fixes one problem and reveals the next, carry on. If there is no progress, stop repeating the \
approach: diagnose the cause from evidence or try a materially different one.`;
}

const digest = (text) => createHash('sha256').update(text).digest('hex').slice(0, 32);
const asText = (value) => (typeof value === 'string' ? value : JSON.stringify(value ?? ''));
const collapse = (text) => text.replace(/\s+/g, ' ').trim();

// Two keys for one failure: the same action failing again, and the same error
// from any action. Each covers the full text, so a long shared prefix does not
// merge different failures. The error key ignores digits, letter case and
// spacing, so that a rerun that differs only in timings, counters or line
// numbers counts as the same error. The action key ignores spacing only:
// `case1` and `case2` are different actions.
// Claude Code marks an abort, as opposed to an error the tool reported, with
// is_interrupt and advises keying on it, so aborts and errors are kept apart.
export function failureSignatures(toolName, toolInput, error, aborted = false) {
  const tool = toolName ?? 'tool';
  const errorText = collapse(asText(error)).toLowerCase().replace(/\d+/g, '#');
  const keys = [`${aborted ? 'abort' : 'error'}|${tool}|${digest(errorText)}`];
  if (toolInput && typeof toolInput === 'object') {
    // A search is identified by its whole input, not by its path alone.
    const action = toolInput.command ?? toolInput.file_path ?? toolInput.url ?? toolInput;
    keys.unshift(`action|${tool}|${digest(collapse(asText(action)))}`);
  }
  return keys;
}

// ---------------------------------------------------------------------------
// Transcript reading.

export function parseJsonLines(text) {
  const entries = [];
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    try {
      entries.push(JSON.parse(line));
    } catch {
      // A partial or foreign line; skip it.
    }
  }
  return entries;
}

export function readJsonLines(path) {
  return parseJsonLines(readFileSync(path, 'utf8'));
}

// ---------------------------------------------------------------------------
// Per-session hook state, kept outside the project in a temporary directory.

export function stateDirectory(env = process.env) {
  return env.CALM_STATE_DIR || join(tmpdir(), 'calm-hooks');
}

function statePath(sessionId, env) {
  const safe = String(sessionId || 'unknown').replace(/[^A-Za-z0-9_.-]/g, '_');
  return join(stateDirectory(env), `${safe}.json`);
}

export function readState(sessionId, env = process.env) {
  try {
    return JSON.parse(readFileSync(statePath(sessionId, env), 'utf8'));
  } catch {
    return {};
  }
}

const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const RETRYABLE = new Set(['EPERM', 'EBUSY', 'EACCES']);

// Replaces the state file atomically. Several hooks of one session can run at
// once, and Windows refuses a rename over a file another process holds, so a
// refused rename is retried briefly. State is advisory: when the write still
// fails, the temporary file is removed and false is returned; nothing throws,
// so a lost update never suppresses the hook's output.
export function writeState(sessionId, state, env = process.env) {
  const path = statePath(sessionId, env);
  const temporary = `${path}.${process.pid}.tmp`;
  try {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(temporary, JSON.stringify(state));
    for (let attempt = 0; ; attempt += 1) {
      try {
        renameSync(temporary, path);
        return true;
      } catch (error) {
        if (!RETRYABLE.has(error.code) || attempt >= 20) throw error;
        pause(5 + Math.floor(Math.random() * 20));
      }
    }
  } catch {
    removeFile(temporary);
    return false;
  }
}

function removeFile(path) {
  try {
    rmSync(path, { force: true, maxRetries: 5, retryDelay: 20 });
  } catch {
    // Another hook holds it; the system temporary directory is cleaned eventually.
  }
}

export function removeState(sessionId, env = process.env) {
  removeFile(statePath(sessionId, env));
}
