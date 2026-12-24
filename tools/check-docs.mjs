#!/usr/bin/env node
// Deterministic Markdown checks: relative link targets, heading anchors, stale
// "Last checked" dates and ID-named documents (`<ID>.md`, `<ID>-<slug>.md`).
// No dependencies. Its output is evidence for what it checked; it grants no
// authority and replaces no review.
//
// Usage: node tools/check-docs.mjs [--max-age <days>] [path ...]
//   path       Files or directories to scan (default: current directory).
//   --max-age  Warn when a "Last checked: YYYY-MM-DD" date is older (default 90).
//   --allow-bare-ids is accepted and ignored, so that older commands keep working.
// Exit code: 1 when a link or anchor does not resolve, a link's path holds a
// backslash or differs in letter case from the name on disk, or two scanned
// files own the same ID; 2 when the scan itself fails; otherwise 0. Warnings
// never change the exit code.
// Tests: node --test tools/check-docs.test.mjs
//
// ID checks read the ID from the filename, so files with other names, such as
// harness guidance and required-name files, are not examined. They know nothing
// of a project's format table, allocation record or retired IDs, and they do
// not judge how a file is named.

import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import {
  basename,
  dirname,
  extname,
  isAbsolute,
  join,
  normalize,
  relative,
  resolve,
  sep,
} from 'node:path';

const SKIP_DIRS = new Set(['.git', 'node_modules', '.venv', '.harness']);
const LINK = /!?\[((?:[^\[\]]|\[[^\]]*\])*)\]\(\s*(<[^>]*>|[^()\s]+(?:\([^()]*\)[^()\s]*)*)(?:\s+(?:"[^"]*"|'[^']*'))?\s*\)/g;
// Link reference definitions; a footnote definition (`[^1]: text`) is not one.
const REFERENCE = /^ {0,3}\[(?!\^)[^\]]+\]:\s*(<[^>]*>|\S+)/gm;
const HEADING = /^ {0,3}#{1,6}[ \t]+(.*?)[ \t]*#*[ \t]*$/;
// A fence may follow quote marks and list markers, at any depth.
const FENCE = /^((?:[ \t]*(?:>|(?:[-*+]|\d{1,9}[.)])(?=[ \t])))*[ \t]*)(`{3,}|~{3,})(.*)$/;
// Inline code may wrap within its paragraph or list item, not into another block.
const CODE_SPAN = /(?<!`)(`+)(?!`)(?:[^\n]|\n(?![ \t]*(?:\n|$|#|\||>|[-*+][ \t]|\d{1,9}[.)][ \t])))*?(?<!`)\1(?!`)/g;
const EXPLICIT_ID = /<[a-zA-Z][^>]*\s(?:id|name)\s*=\s*["']([^"']+)["']/g;
const LAST_CHECKED = /Last checked:\s*(\d{4})-(\d{2})-(\d{2})/g;
// Uppercase/digit segments ending in a serial: REQ-001, TASK-API-001, OD-012-01.
const ID = '[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*-\\d+';
const ID_FILENAME = new RegExp(`^(${ID})(?:-.+)?\\.md$`);
const ID_ONLY = new RegExp(`^${ID}$`);

function parseArgs(argv) {
  const options = { maxAge: 90, paths: [], scannedDirectory: false };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--max-age') {
      options.maxAge = Number(argv[i + 1]);
      i += 1;
      if (!Number.isFinite(options.maxAge)) {
        throw new Error('--max-age needs a number of days');
      }
    } else if (argv[i] === '--allow-bare-ids') {
      // Silenced a filename warning that no longer exists.
    } else {
      options.paths.push(argv[i]);
    }
  }
  if (options.paths.length === 0) options.paths.push('.');
  return options;
}

function collectMarkdown(path, found, parents = []) {
  let stats;
  try {
    stats = statSync(path);
  } catch (error) {
    // A link whose target is gone, or that leads to itself, holds nothing to scan.
    if (error.code === 'ENOENT' || error.code === 'ELOOP') return;
    throw error;
  }
  if (stats.isFile()) {
    if (extname(path).toLowerCase() === '.md') found.add(resolve(path));
    return;
  }
  const real = realpathSync(path);
  if (parents.includes(real)) return; // A link back to a folder being scanned.
  for (const name of readdirSync(path)) {
    if (!SKIP_DIRS.has(name)) collectMarkdown(join(path, name), found, [...parents, real]);
  }
}

// Columns that spaces, tabs and markers take up at the start of a line.
function columns(text) {
  let width = 0;
  for (const character of text) width += character === '\t' ? 4 - (width % 4) : 1;
  return width;
}

// Whether a line is still in the quote or list item that holds a fence opened
// after `prefix`. A fence on its own line may sit up to three columns deeper
// than the item's text, so only a line further left than that is outside.
function staysInside(prefix, line) {
  const quotes = prefix.split('>').length - 1;
  const text = line.replace(new RegExp(`^(?:[ \\t]*>){${quotes}}`), '');
  if (quotes > 0 && text === line) return false;
  if (text.trim() === '') return true;
  const own = prefix.slice(prefix.lastIndexOf('>') + 1);
  return columns(text.match(/^[ \t]*/)[0]) >= columns(own) - (/\S/.test(own) ? 0 : 3);
}

// Tells for each line whether it belongs to a fenced block, fence lines
// included, and gives the index of a fence that never closes, or -1.
function findFences(lines) {
  const fenced = [];
  let open = null;
  for (const [index, line] of lines.entries()) {
    const [, prefix, marker, info] = line.match(FENCE) ?? [];
    if (open && !staysInside(open.prefix, line)) open = null;
    fenced[index] = open !== null;
    if (open) {
      // The closing line holds only the fence, no deeper than the block's own.
      const bare = marker?.startsWith(open.marker) && /^[ \t>]*$/.test(prefix) && info.trim() === '';
      if (bare && prefix.length <= open.prefix.length + 3) open = null;
    } else if (marker && !(marker[0] === '`' && info.includes('`'))) {
      open = { marker, prefix, index };
      fenced[index] = true;
    }
  }
  return { fenced, unclosed: open ? open.index : -1 };
}

// Blank out fenced blocks and inline code so that examples are not checked,
// keeping every newline and offset so reported line numbers stay accurate.
function blankCode(text) {
  const lines = text.split('\n');
  const { fenced } = findFences(lines);
  return lines
    .map((line, index) => (fenced[index] ? ' '.repeat(line.length) : line))
    .join('\n')
    .replace(CODE_SPAN, (span) => span.replace(/[^\n]/g, ' '));
}

// GitHub heading anchors: lowercase, drop punctuation, spaces to hyphens and a
// numeric suffix for repeated headings. Inside code, `<name>` is text, not a tag.
function slugify(heading, seen) {
  const plain = heading
    .replace(/!?\[((?:[^\[\]]|\[[^\]]*\])*)\]\([^)]*\)/g, '$1')
    .replace(/(`+)(.*?)\1|<[^>]+>/g, (all, ticks, code) => code ?? '')
    .replace(/[`*]/g, '');
  const base = plain
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
    .replace(/ /g, '-');
  const count = seen.get(base) ?? 0;
  seen.set(base, count + 1);
  return count === 0 ? base : `${base}-${count}`;
}

// Heading text and 1-based line of every heading outside fenced blocks.
function headingsOf(raw) {
  const lines = raw.split('\n');
  const { fenced } = findFences(lines);
  const headings = [];
  for (const [index, line] of lines.entries()) {
    const heading = fenced[index] ? null : line.match(HEADING);
    if (heading) headings.push([heading[1], index + 1]);
  }
  return headings;
}

function anchorsOf(file, cache) {
  if (cache.has(file)) return cache.get(file);
  const raw = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const anchors = new Set();
  const seen = new Map();
  for (const [heading] of headingsOf(raw)) anchors.add(slugify(heading, seen));
  for (const match of blankCode(raw).matchAll(EXPLICIT_ID)) anchors.add(match[1]);
  cache.set(file, anchors);
  return anchors;
}

function lineAt(text, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) if (text[i] === '\n') line += 1;
  return line;
}

function decode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

// Paths compare case-insensitively where the filesystem does.
function pathKey(path) {
  return process.platform === 'win32' ? path.toLowerCase() : path;
}

const entriesCache = new Map();

function entriesOf(directory) {
  if (!entriesCache.has(directory)) {
    let names = [];
    try {
      names = readdirSync(directory);
    } catch {
      // An unreadable directory leaves nothing to compare.
    }
    entriesCache.set(directory, names);
  }
  return entriesCache.get(directory);
}

// A case-insensitive filesystem resolves a link whose letter case differs from
// the file name, and the link then breaks on GitHub or Linux. Resolve `..` as
// a browser does, then compare each segment the link names with the names on
// disk. Returns the first differing segment and its name on disk, or null.
function caseMismatch(fromDirectory, pathPart) {
  if (isAbsolute(pathPart)) return null;
  let current = fromDirectory;
  for (const segment of normalize(pathPart).split(/[\\/]/)) {
    if (segment === '' || segment === '.') continue;
    if (segment === '..') {
      current = dirname(current);
      continue;
    }
    const names = entriesOf(current);
    if (!names.includes(segment)) {
      const actual = names.find((name) => name.toLowerCase() === segment.toLowerCase());
      return actual === undefined ? null : [segment, actual];
    }
    current = join(current, segment);
  }
  return null;
}

// Returns what the ID checks need: the file's ID, the Markdown files it links
// to and its ID-only headings, which mark item definitions.
function checkFile(file, cache, options, report) {
  const raw = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const text = blankCode(raw);
  const linked = new Set();
  const targets = [];
  for (const match of text.matchAll(LINK)) {
    targets.push([match[2], match.index]);
    // The text of a link may hold an image with its own target.
    for (const inner of match[1].matchAll(LINK)) targets.push([inner[2], match.index]);
  }
  for (const match of text.matchAll(REFERENCE)) targets.push([match[1], match.index]);

  for (const [rawTarget, index] of targets) {
    const target = rawTarget.replace(/^<|>$/g, '');
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(target) || target.startsWith('//')) continue;
    const hash = target.indexOf('#');
    const pathPart = decode(hash === -1 ? target : target.slice(0, hash));
    const anchor = hash === -1 ? '' : decode(target.slice(hash + 1));
    const destination = pathPart === '' ? file : resolve(dirname(file), pathPart);

    // Windows resolves a backslash; GitHub and other systems do not.
    if (pathPart.includes('\\')) {
      report.errors.push([file, lineAt(text, index), `backslash in link path: ${target}`]);
      continue;
    }
    if (!existsSync(destination)) {
      report.errors.push([file, lineAt(text, index), `missing target: ${target}`]);
      continue;
    }
    const mismatch = pathPart === '' ? null : caseMismatch(dirname(file), pathPart);
    if (mismatch) {
      report.errors.push([
        file,
        lineAt(text, index),
        `letter case differs from disk: ${target} ("${mismatch[0]}" is "${mismatch[1]}" on disk)`,
      ]);
    }
    if (extname(destination).toLowerCase() !== '.md') continue;
    if (!statSync(destination).isFile()) continue;
    linked.add(pathKey(destination));
    if (anchor === '') continue;
    // A fragment matches as written or lowercased. Heading slugs are lowercase;
    // an explicit id or name is kept as written.
    const anchors = anchorsOf(destination, cache);
    if (!anchors.has(anchor) && !anchors.has(anchor.toLowerCase())) {
      report.errors.push([file, lineAt(text, index), `missing anchor: ${target}`]);
    }
  }

  const { unclosed } = findFences(raw.split('\n'));
  if (unclosed !== -1) {
    report.warnings.push([file, unclosed + 1, 'code fence never closes: nothing after it was checked']);
  }

  for (const match of text.matchAll(LAST_CHECKED)) {
    const checked = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    const age = Math.floor((options.now - checked) / 86400000);
    if (age > options.maxAge) {
      report.warnings.push([
        file,
        lineAt(text, match.index),
        `last checked ${age} days ago (limit ${options.maxAge}): recheck the dated facts here`,
      ]);
    }
  }

  const definitions = [];
  for (const [heading, line] of headingsOf(raw)) {
    const plain = heading.replace(/[`*]/g, '').trim();
    if (ID_ONLY.test(plain)) definitions.push([plain, line]);
  }

  const named = basename(file).match(ID_FILENAME);
  if (!named) return { id: null, linked, definitions };
  const id = named[1];
  if (!new RegExp(`(?<![A-Za-z0-9-])${id}(?!-?[A-Za-z0-9])`).test(raw)) {
    report.warnings.push([file, 1, `ID ${id} from the filename does not appear in the body`]);
  }
  return { id, linked, definitions };
}

function showPath(file) {
  return relative(process.cwd(), file).split(sep).join('/');
}

// One owning file and one definition per ID, and an incoming link for every
// ID-named file.
function checkIds(scanned, options, report) {
  const owners = new Map();
  const headings = new Map();
  for (const [file, { id, definitions }] of scanned) {
    if (id) owners.set(id, [...(owners.get(id) ?? []), file]);
    for (const [defined, line] of definitions) {
      if (defined === id) continue;
      headings.set(defined, [...(headings.get(defined) ?? []), [file, line]]);
    }
  }
  for (const [id, files] of owners) {
    if (files.length < 2) continue;
    for (const file of files) {
      const others = files.filter((other) => other !== file).map(showPath).join(', ');
      report.errors.push([file, 1, `ID ${id} has another owning file: ${others}`]);
    }
  }
  for (const [id, sites] of headings) {
    const all = [
      ...(owners.get(id) ?? []).map(showPath),
      ...sites.map(([file, line]) => `${showPath(file)}:${line}`),
    ];
    if (all.length < 2) continue;
    for (const [file, line] of sites) {
      const others = all.filter((site) => site !== `${showPath(file)}:${line}`).join(', ');
      report.warnings.push([file, line, `ID-only heading ${id} is also defined at ${others}`]);
    }
  }

  // Incoming links are only known when a directory was scanned. The unlinked
  // document that links to the most items is taken as the project overview.
  if (!options.scannedDirectory) return;
  // A lone scanned file has no document that could link it: it is the
  // overview, such as a compact work document serving that role.
  if (scanned.size === 1) return;
  const idFiles = new Set();
  const incoming = new Set();
  for (const [file, { id, linked }] of scanned) {
    if (id) idFiles.add(pathKey(file));
    for (const target of linked) if (target !== pathKey(file)) incoming.add(target);
  }
  const unlinked = [];
  for (const [file, { id, linked }] of scanned) {
    if (!id || incoming.has(pathKey(file))) continue;
    const items = [...linked].filter((target) => idFiles.has(target) && target !== pathKey(file));
    unlinked.push([file, items.length]);
  }
  const most = Math.max(0, ...unlinked.map(([, count]) => count));
  const overviews = unlinked.filter(([, count]) => most > 0 && count === most);
  for (const [file] of unlinked) {
    if (overviews.length === 1 && overviews[0][0] === file) continue;
    report.warnings.push([
      file,
      1,
      'no scanned document links here: link it from its overview or owning plan',
    ]);
  }
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  options.now = Date.now();
  const files = new Set();
  for (const path of options.paths) {
    if (!existsSync(path)) throw new Error(`path not found: ${path}`);
    if (statSync(path).isDirectory()) options.scannedDirectory = true;
    collectMarkdown(path, files);
  }

  const report = { errors: [], warnings: [] };
  const cache = new Map();
  const scanned = new Map();
  for (const file of [...files].sort()) scanned.set(file, checkFile(file, cache, options, report));
  checkIds(scanned, options, report);

  const show = ([file, line, message]) => `${showPath(file)}:${line}: ${message}`;
  for (const entry of report.warnings) console.log(`warning ${show(entry)}`);
  for (const entry of report.errors) console.log(`error   ${show(entry)}`);
  console.log(
    `checked ${files.size} Markdown files: ${report.errors.length} errors, ${report.warnings.length} warnings`,
  );
  process.exit(report.errors.length > 0 ? 1 : 0);
}

try {
  main();
} catch (error) {
  console.error(`check-docs: ${error.message}`);
  process.exit(2);
}
