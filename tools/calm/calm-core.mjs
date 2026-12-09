// Shared logic for the context lifecycle hooks and the usage report:
// configuration, context bands, the policy text the hooks inject, transcript
// reading and per-session hook state. No dependencies.
//
// Transcript formats are tool-internal. Claude Code documents its transcript
// entries as internal and subject to change, and Codex documents no rollout
// format. The readers here are therefore defensive: they skip entries they do
// not recognize, and report a figure they cannot find as unavailable instead
// of estimating it.

import {
  closeSync,
  existsSync,
  fstatSync,
  mkdirSync,
  openSync,
  readFileSync,
  readSync,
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
export const BANDS = ['healthy', 'normal', 'warning', 'critical', 'replace'];
const THRESHOLD_ORDER = ['normal', 'warning', 'critical', 'replace'];

export const DEFAULTS = Object.freeze({
  context: Object.freeze({
    thresholds: Object.freeze({ normal: 40, warning: 60, critical: 75, replace: 85 }),
    windowTokens: null,
    advise: true,
  }),
  compaction: Object.freeze({ preserve: true, recoveryCheck: true }),
  subagents: Object.freeze({ resultContract: true }),
  failures: Object.freeze({ repeatLimit: 3 }),
});

const BOOLEAN_KEYS = [
  ['context', 'advise'],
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
  if (!isObject(raw)) return { config, errors: ['the configuration must be a JSON object'] };

  for (const [section, value] of Object.entries(raw)) {
    if (section.startsWith('$')) continue;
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
      } else if (section === 'context' && key === 'thresholds') {
        if (!isObject(setting)) {
          errors.push('"context.thresholds" must be an object');
          continue;
        }
        for (const [band, percent] of Object.entries(setting)) {
          if (Object.hasOwn(DEFAULTS.context.thresholds, band)) {
            config.context.thresholds[band] = percent;
          } else {
            errors.push(`unknown key "context.thresholds.${band}"`);
          }
        }
      } else {
        config[section][key] = setting;
      }
    }
  }

  const thresholds = config.context.thresholds;
  const inRange = (percent) => typeof percent === 'number' && percent > 0 && percent <= 100;
  if (!THRESHOLD_ORDER.every((band) => inRange(thresholds[band]))) {
    errors.push('each "context.thresholds" value must be a number above 0 and at most 100');
  } else if (THRESHOLD_ORDER.some((band, i) => i > 0 && thresholds[band] <= thresholds[THRESHOLD_ORDER[i - 1]])) {
    errors.push('"context.thresholds" must rise: normal < warning < critical < replace');
  }
  const window = config.context.windowTokens;
  if (window !== null && !(Number.isInteger(window) && window >= 1000)) {
    errors.push('"context.windowTokens" must be null or a whole number of at least 1000');
  }
  for (const [section, key] of BOOLEAN_KEYS) {
    if (typeof config[section][key] !== 'boolean') errors.push(`"${section}.${key}" must be true or false`);
  }
  const limit = config.failures.repeatLimit;
  if (!(Number.isInteger(limit) && limit >= 0)) {
    errors.push('"failures.repeatLimit" must be a whole number; 0 turns the check off');
  }
  return { config, errors };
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
  if (!file) return { config: structuredClone(DEFAULTS), errors: [], file: null };
  let raw;
  try {
    raw = JSON.parse(readFileSync(file, 'utf8').replace(/^﻿/, ''));
  } catch (error) {
    return { config: structuredClone(DEFAULTS), errors: [`cannot read ${file}: ${error.message}`], file };
  }
  return { ...validateConfig(raw), file };
}

export function bandIndex(percent, thresholds) {
  for (let i = THRESHOLD_ORDER.length - 1; i >= 0; i -= 1) {
    if (percent >= thresholds[THRESHOLD_ORDER[i]]) return i + 1;
  }
  return 0;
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

const NO_CHECKPOINT_ADVICE = 'For report-only work, harness policy edits or other work that cannot keep a checkpoint, report what remains in this session.';

const BAND_ACTIONS = [
  '',
  'Keep new material to what the current step needs to be done correctly: read by section and delegate broad searches.',
  `${NO_CHECKPOINT_ADVICE} Otherwise, update the resumption state with the current item, next action, open problems and handoff notes for uncommitted work.`,
  `Finish the current step and its checks while there is room to judge the results. ${NO_CHECKPOINT_ADVICE} \
Otherwise, update the resumption state before compaction or handoff of independent work. Include any deferred checks and their commands in the report or checkpoint, \
or hand the run to a fresh subagent. Keep the step unfinished until its checks pass.`,
  `Start no new broad work in this context. ${NO_CHECKPOINT_ADVICE} Otherwise, secure the checkpoint, then compact or continue in a fresh context from the resumption state.`,
];

const formatNumber = (n) => Number(n).toLocaleString('en-US');

export function bandAdvice(reading, index) {
  return `${PREFIX} context usage is ${reading.percent.toFixed(0)}% (${formatNumber(reading.tokens)} \
input tokens in the latest request, of a ${formatNumber(reading.window)}-token window from \
${reading.windowSource}); band ${BANDS[index]}. ${BAND_ACTIONS[index]}`;
}

export function repeatedFailureAdvice(toolName, count, sample) {
  return `${PREFIX} the same failure has now occurred ${count} times in this context (${toolName}: \
${sample}). Stop repeating the approach. Diagnose the cause from evidence or try a materially \
different approach. If this context keeps failing, checkpoint and continue in a fresh agent whose \
brief lists the failed approaches.`;
}

const normalize = (value) => {
  const text = typeof value === 'string' ? value : JSON.stringify(value ?? '');
  return text.toLowerCase().replace(/\d+/g, '#').replace(/\s+/g, ' ').trim().slice(0, 200);
};

// Two keys for one failure, ignoring digits and spacing so that a rerun that
// differs only in timings, counters or line numbers counts as the same:
// the same action failing again, and the same error from different actions.
// Claude Code marks an abort, as opposed to an error the tool reported, with
// is_interrupt and advises keying on it, so aborts and errors are kept apart.
export function failureSignatures(toolName, toolInput, error, aborted = false) {
  const tool = toolName ?? 'tool';
  const keys = [`${aborted ? 'abort' : 'error'}|${tool}|${normalize(error)}`];
  if (toolInput && typeof toolInput === 'object') {
    const action = toolInput.command ?? toolInput.file_path ?? toolInput.path ?? toolInput.pattern ?? toolInput.url ?? toolInput;
    keys.unshift(`action|${tool}|${normalize(action)}`);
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

// Reads the last maxBytes of a file as JSON lines, dropping a cut first line.
export function readTailEntries(path, maxBytes) {
  const fd = openSync(path, 'r');
  try {
    const { size } = fstatSync(fd);
    const start = Math.max(0, size - maxBytes);
    const buffer = Buffer.alloc(size - start);
    readSync(fd, buffer, 0, buffer.length, start);
    let text = buffer.toString('utf8');
    if (start > 0) text = text.slice(text.indexOf('\n') + 1);
    return { entries: parseJsonLines(text), whole: start === 0 };
  } finally {
    closeSync(fd);
  }
}

// Tokens sent in the latest main-conversation request of a Claude Code
// transcript: input plus cache reads and writes, which is how Claude Code's
// status line defines context usage. Null after a compaction until the next
// request, and when nothing is found.
export function latestClaudeContext(entries) {
  for (let i = entries.length - 1; i >= 0; i -= 1) {
    const entry = entries[i];
    if (entry?.type === 'system' && entry.subtype === 'compact_boundary') return null;
    if (entry?.type !== 'assistant' || entry.isSidechain === true) continue;
    const usage = entry.message?.usage;
    if (!usage) continue;
    const tokens = (usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0);
    if (tokens > 0) return { tokens, window: null };
  }
  return null;
}

// Input tokens of the latest request in a Codex rollout, with the context
// window Codex recorded for the model.
export function latestCodexContext(entries) {
  for (let i = entries.length - 1; i >= 0; i -= 1) {
    const entry = entries[i];
    if (entry?.type === 'compacted') return null;
    const info = entry?.type === 'event_msg' && entry.payload?.type === 'token_count' ? entry.payload.info : null;
    const last = info?.last_token_usage;
    if (last && (last.input_tokens ?? 0) > 0) {
      return { tokens: last.input_tokens, window: info.model_context_window ?? null };
    }
  }
  return null;
}

const TAIL_BYTES = 512 * 1024;
const LARGE_TAIL_BYTES = 64 * 1024 * 1024;

export function latestContext(tool, transcriptPath) {
  if (!transcriptPath || !existsSync(transcriptPath)) return null;
  const find = tool === 'codex' ? latestCodexContext : latestClaudeContext;
  const tail = readTailEntries(transcriptPath, TAIL_BYTES);
  const found = find(tail.entries);
  if (found || tail.whole) return found;
  // The tail held no request, for example after a very large tool result.
  return find(readTailEntries(transcriptPath, LARGE_TAIL_BYTES).entries);
}

// Resolves the window that turns a token count into a percentage. A window
// that no source supplies leaves the percentage unavailable; none is guessed.
export function contextReading({ tool, transcriptPath, config, state = {}, env = process.env }) {
  const latest = latestContext(tool, transcriptPath);
  if (!latest) return null;
  let window = null;
  let windowSource = null;
  const autoCompact = Number.parseInt(env.CLAUDE_CODE_AUTO_COMPACT_WINDOW ?? '', 10);
  if (config.context.windowTokens) {
    window = config.context.windowTokens;
    windowSource = CONFIG_NAME;
  } else if (latest.window) {
    window = latest.window;
    windowSource = 'the Codex session record';
  } else if (state.window?.tokens) {
    window = state.window.tokens;
    windowSource = 'the status line';
  } else if (tool !== 'codex' && autoCompact >= 100000) {
    // Claude Code accepts 100000 or more for this variable.
    window = autoCompact;
    windowSource = 'CLAUDE_CODE_AUTO_COMPACT_WINDOW';
  }
  if (!window) return { tokens: latest.tokens, percent: null, window: null, windowSource: null };
  return { tokens: latest.tokens, window, windowSource, percent: (latest.tokens * 100) / window };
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
