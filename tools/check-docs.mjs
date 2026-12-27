#!/usr/bin/env node
// Deterministic Markdown checks: link and image targets inside the repository,
// heading anchors, stale "Last checked" dates and ID-named documents (`<ID>.md`,
// `<ID>-<slug>.md`).
// No dependencies. Its output is evidence for what it checked; it grants no
// authority and replaces no review.
//
// Usage: node tools/check-docs.mjs [--max-age <days>] [path ...]
//   path       Files or directories to scan (default: current directory).
//   --max-age  Warn when a "Last checked: YYYY-MM-DD" date is older (default 90).
//   --allow-bare-ids is accepted and ignored, so that older commands keep working.
// Exit code: 1 when a link, image or anchor does not resolve, a link's path is
// empty, names a place on one machine, holds a backslash or differs in letter
// case from the name on disk, or two scanned files own the same ID; 2 when the
// scan itself fails; otherwise 0. Warnings never change the exit code.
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
  join,
  normalize,
  relative,
  resolve,
  sep,
} from 'node:path';

const SKIP_DIRS = new Set(['.git', 'node_modules', '.venv', '.harness']);

// Link text holds escapes and pairs of brackets, here up to three deep. A pattern
// that begins with an escape passes over escaped marks, which start nothing.
const ESCAPE = String.raw`\\[\s\S]`;
const TEXT = ['', '', '', ''].reduce(
  (nested) => String.raw`(?:${ESCAPE}|[^\[\]\\]${nested && String.raw`|\[${nested}\]`})*`,
  '',
);
const TARGET = String.raw`<(?:\\.|[^<>\\\n])*>|(?!<)(?:\\.|[^()\s\\]|\((?:\\.|[^()\s\\])*\))*`;
const TITLE = String.raw`"(?:${ESCAPE}|[^"\\])*"|'(?:${ESCAPE}|[^'\\])*'|\((?:${ESCAPE}|[^()\\])*\)`;
const LINK = new RegExp(
  String.raw`${ESCAPE}|(!?)\[(${TEXT})\]\(\s*(${TARGET})(?:\s+(?:${TITLE}))?\s*\)`,
  'g',
);
// Link reference definitions: only a title may follow the target on its line. A
// footnote definition (`[^1]: text`) is not one.
const LABEL = String.raw`(?!\^)((?:${ESCAPE}|[^\[\]\\])+)`;
const DEFINITION = new RegExp(
  String.raw`^[ \t]*\[${LABEL}\]:[ \t]*\n?[ \t]*(<[^<>\n]*>|[^\s<]\S*)(?=[ \t]*$|[ \t]+(?:${TITLE})[ \t]*$)`,
  'gm',
);
const REFERENCE = new RegExp(String.raw`${ESCAPE}|(!?)\[(${TEXT})\]\[${LABEL}\](?!\()`, 'g');
// HTML tags and their attributes, with or without quotes.
const TAG = /\\[\s\S]|<[a-zA-Z](?:"[^"]*"|'[^']*'|[^"'<>])*>/g;
const ATTRIBUTE = /\s([^\s"'<>\/=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
// What a heading does not show: a tag, unlike `Map<a | b>`, a comment or an entity.
const NOT_SHOWN =
  /<\/?[a-z][\w-]*(?:\s+[a-z_:][\w.:-]*(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*\s*\/?>|<!--.*?-->|&(?:#\d+|#x[\da-f]+|[a-z][a-z\d]*);/gi;
// Block starts, matched after the white space that begins a line.
const HEADING = /^#{1,6}(?=[ \t]|$)[ \t]*(.*?)[ \t]*#*[ \t]*$/;
const FENCE = /^(?:(`{3,})[^`]*|(~{3,}).*)$/;
const RULE = /^(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/;
const UNDERLINE = /^(?:=+|-+)[ \t]*$/;
const TABLE_RULE = /^\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/;
const FOOTNOTE = /^\[\^[^\]\s]+\]:/;
const ITEM = /^(?:[-+*]|\d{1,9}[.)])(?=[ \t]|$)/;
// Within a paragraph only an item with text starts a list, numbered from 1.
const ITEM_IN_TEXT = /^(?:[-+*]|0*1[.)])[ \t]+\S/;
// Inline code and comments, or what keeps a backtick from starting code: a
// backslash before it or no partner of the same length.
const INLINE_CODE = /\\.|<!--(?:-?>|[\s\S]*?-->)|(`+)(?!`)[\s\S]*?[^`]\1(?!`)|`+/g;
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

const hide = (text) => text.replace(/[^\n]/g, ' ');
// A comment keeps its words, which may date a fact, but no link, tag or anchor.
const mute = (text) => text.replace(/[\[\]<>]/g, ' ');
const hideCode = (text) =>
  text.replace(INLINE_CODE, (all, ticks) => {
    if (ticks) return hide(all);
    return all.startsWith('<!--') ? mute(all) : all;
  });

// An unescaped pipe divides the cells of a table row, even inside code.
const hideCellCode = (row) => row.replace(/(?:\\.|[^|\\])+/g, (cell) => hideCode(cell));
const countCells = (row) => row.replace(/\\./g, '').trim().replace(/^\||\|$/g, '').split('|').length;

// Passes the white space at a position, at most `limit` columns of it. A tab runs
// to the next multiple of four columns, and the limit may end inside one.
function skipSpace(line, at, limit = Infinity) {
  let { index, column } = at;
  const end = column + limit;
  while (column < end && (line[index] === ' ' || line[index] === '\t')) {
    const next = line[index] === '\t' ? column + 4 - (column % 4) : column + 1;
    if (next <= end) index += 1;
    column = Math.min(next, end);
  }
  return { index, column, width: column - at.column };
}

// The position after a block mark.
const after = (mark, { index, column }) => ({
  index: index + mark.length,
  column: column + mark.length,
});

// Reads the blocks of a document as GitHub does. Quotes and list items hold
// paragraphs, headings, tables and code, and each of these ends with the block
// that holds it. Returns the text with code, comments and block marks blanked
// out, so that examples are not checked and reported line numbers stay accurate,
// every heading, and the kind and 1-based line of a block that never closes.
function scan(raw) {
  const lines = raw.split('\n');
  const headings = [];
  const containers = []; // Open quotes and list items, outermost first.
  // Front matter: its closing mark would underline the lines above it.
  const front = raw.match(/^---[ \t]*\n(?=[\w-]+:)[\s\S]*?\n---[ \t]*(?=\n|$)/);
  const first = front ? front[0].split('\n').length : 0;
  let leaf = null; // The open paragraph, table, comment or code in them.

  // Ends the open leaf before line `end`. Inline code pairs up within one block.
  function close(end) {
    if ((leaf?.kind === 'text' || leaf?.kind === 'comment') && leaf.start < end) {
      const part = lines.slice(leaf.start, end).join('\n');
      const open = leaf.kind === 'comment' && !part.includes('-->');
      const text = open ? mute(part) : hideCode(part);
      for (const [offset, line] of text.split('\n').entries()) lines[leaf.start + offset] = line;
    }
    leaf = null;
  }

  for (const [number, line] of lines.entries()) {
    if (number < first) continue;
    let at = { index: 0, column: 0 };
    let depth = 0; // How many of the open containers hold this line.
    for (const container of containers) {
      const space = skipSpace(line, at);
      if (container.quote) {
        if (space.width > 3 || line[space.index] !== '>') break;
        at = skipSpace(line, after('>', space), 1);
      } else if (space.index === line.length) {
        if (container.empty) break;
      } else {
        if (space.width < container.width) break;
        at = skipSpace(line, at, container.width);
        container.empty = false;
      }
      depth += 1;
    }
    const held = depth === containers.length;
    let space = skipSpace(line, at);
    let rest = line.slice(space.index);

    if (held && leaf?.kind === 'fence') {
      const mark = rest.trimEnd();
      const closes = mark.length >= leaf.mark.length && mark === leaf.mark[0].repeat(mark.length);
      if (closes && space.width < 4) leaf = null;
      lines[number] = hide(line);
      continue;
    }
    if (held && leaf?.kind === 'indented' && (rest === '' || space.width > 3)) {
      lines[number] = hide(line);
      continue;
    }
    if (held && leaf?.kind === 'comment') {
      if (rest.includes('-->')) close(number + 1);
      continue;
    }

    const enter = (container, next) => {
      close(number);
      containers.splice(depth, containers.length, container);
      depth += 1;
      at = next;
    };
    for (;;) {
      space = skipSpace(line, at);
      rest = line.slice(space.index);
      if (space.width > 3) break;
      const inText = held && leaf?.kind === 'text';
      const note = rest.match(FOOTNOTE);
      const item = !RULE.test(rest) && (!inText || ITEM_IN_TEXT.test(rest)) && rest.match(ITEM);
      if (rest[0] === '>') {
        enter({ quote: true }, skipSpace(line, after('>', space), 1));
      } else if (note) {
        enter({ width: 4 }, skipSpace(line, after(note[0], space)));
      } else if (item) {
        const next = after(item[0], space);
        const gap = skipSpace(line, next);
        const empty = gap.index === line.length;
        // Five or more columns after the mark are one space and indented code.
        const padding = empty || gap.width > 4 ? 1 : gap.width;
        const width = space.width + item[0].length + padding;
        enter({ width, empty }, skipSpace(line, next, padding));
      } else {
        break;
      }
    }

    // A line without the marks of its quote or list item may go on with the paragraph.
    const inText = leaf?.kind === 'text';
    const begin = (kind, mark) => {
      close(number);
      containers.length = depth;
      if (kind) leaf = { kind, mark, start: number };
    };
    const heading = rest.match(HEADING);
    const fence = rest.match(FENCE);
    lines[number] = hide(line.slice(0, space.index)) + rest;
    if (rest === '') {
      begin(null);
    } else if (space.width > 3) {
      if (inText) continue;
      begin('indented');
      lines[number] = hide(line);
    } else if (heading) {
      begin(null);
      // A heading after a quote or list mark names no item of its own.
      headings.push({ text: heading[1], line: number + 1, own: /^ {0,3}#/.test(line) });
      lines[number] = hideCode(lines[number]);
    } else if (fence) {
      begin('fence', fence[1] ?? fence[2]);
      lines[number] = hide(line);
    } else if (rest.startsWith('<!--')) {
      begin('comment');
      if (rest.includes('-->')) close(number + 1);
    } else if (held && inText && UNDERLINE.test(rest)) {
      // GitHub joins the lines without a space in the anchor.
      const text = lines.slice(leaf.start, number).map((part) => part.trim()).join('');
      headings.push({ text, line: leaf.start + 1, own: containers.length === 0 });
      begin(null);
    } else if (RULE.test(rest)) {
      begin(null);
    } else if (
      held && inText && TABLE_RULE.test(rest) && countCells(rest) === countCells(lines[number - 1])
    ) {
      close(number - 1);
      lines[number - 1] = hideCellCode(lines[number - 1]);
      leaf = { kind: 'table' };
    } else if (held && leaf?.kind === 'table') {
      lines[number] = hideCellCode(lines[number]);
    } else if (!inText) {
      begin('text');
    }
  }
  const kind = { fence: 'code fence', comment: 'HTML comment' }[leaf?.kind];
  const unclosed = kind ? { kind, line: leaf.start + 1 } : null;
  close(lines.length);
  return { text: lines.join('\n'), headings, unclosed };
}

const labelKey = (label) => label.trim().replace(/\s+/g, ' ').toLowerCase();

// Heading text as a reader sees it: that of a link, but none of an image, a tag
// or an entity. Code is set aside first, because marks inside it are text.
function plainText(heading, defined) {
  const codes = [];
  const restore = (text, show) => text.replace(/\0(\d+)\0/g, (all, number) => show(codes[number]));
  const inner = (text) =>
    text
      .replace(LINK, (all, bang, shown) => (shown === undefined ? all : bang ? '' : inner(shown)))
      .replace(REFERENCE, (all, bang, shown, label) => {
        const known = label !== undefined && defined.has(labelKey(restore(label, (code) => code)));
        return known ? (bang ? '' : inner(shown)) : all;
      });
  const marked = heading.replace(INLINE_CODE, (all, ticks) => (ticks ? `\0${codes.push(all) - 1}\0` : all));
  const text = inner(marked)
    .replace(NOT_SHOWN, '')
    .replace(/(?<![\p{L}\p{N}_\\])(_{1,3})(?![\s_])(.*?[^\s_\\])\1(?![\p{L}\p{N}_])/gu, '$2');
  return restore(text, (code) => code.replace(/^`+|`+$/g, '').replace(/^ (.*[^ ].*) $/, '$1'));
}

// GitHub heading anchors: lowercase, without punctuation, symbols and numbers
// such as a circled one, each space a hyphen, and a numeric suffix for a name
// that is already taken.
function slugify(heading, seen, defined) {
  const base = plainText(heading, defined)
    .toLowerCase()
    .replace(/[^\p{Alphabetic}\p{M}\p{Nd}\p{Pc}\u200c\u200d -]/gu, '')
    .replace(/ /g, '-');
  let slug = base;
  while (seen.has(slug)) {
    seen.set(base, seen.get(base) + 1);
    slug = `${base}-${seen.get(base)}`;
  }
  seen.set(slug, 0);
  return slug;
}

// The values of the named attributes of every HTML tag, with their positions.
function attributesOf(text, names) {
  const found = [];
  for (const tag of text.matchAll(TAG)) {
    if (tag[0][0] !== '<') continue;
    for (const [all, name, ...values] of tag[0].matchAll(ATTRIBUTE)) {
      if (!names.includes(name.toLowerCase())) continue;
      const value = values.find((each) => each !== undefined).trim();
      found.push({ name: name.toLowerCase(), value, index: tag.index + tag[0].indexOf(all) + 1 });
    }
  }
  return found;
}

// Reads a document once: its blocks, link reference definitions and anchors.
function readDocument(file, cache) {
  if (cache.has(file)) return cache.get(file);
  const raw = readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const { text, headings, unclosed } = scan(raw);
  const definitions = [...text.matchAll(DEFINITION)].map(({ index, 0: all, 1: label, 2: target }) => {
    // A label may hold code, which only the raw text still shows.
    const start = index + all.indexOf('[') + 1;
    return { label: labelKey(raw.slice(start, start + label.length)), target, index };
  });
  const defined = new Set(definitions.map(({ label }) => label));
  const anchors = new Set(['top']); // Every page has this one.
  const seen = new Map();
  for (const heading of headings) anchors.add(slugify(heading.text, seen, defined));
  for (const { value } of attributesOf(text, ['id', 'name'])) anchors.add(value);
  const document = { raw, text, headings, unclosed, definitions, defined, anchors };
  cache.set(file, document);
  return document;
}

// Returns a function that gives the 1-based line of a position in the text.
function lineFinder(text) {
  const ends = [...text.matchAll(/\n/g)].map((match) => match.index);
  return (index) => {
    let low = 0;
    let high = ends.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (ends[middle] < index) low = middle + 1;
      else high = middle;
    }
    return low + 1;
  };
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

// The nearest folder above that holds a repository, or null.
function repositoryOf(directory) {
  if (existsSync(join(directory, '.git'))) return directory;
  const parent = dirname(directory);
  return parent === directory ? null : repositoryOf(parent);
}

// Link targets in Markdown text, those inside a link's own text included. A
// linked image has one for the link and one for the image.
function linksIn(text, start = 0) {
  const found = [];
  for (const { index, 1: bang, 2: inner, 3: target } of text.matchAll(LINK)) {
    if (inner === undefined) continue;
    found.push({ target, index: start + index, image: bang === '!' });
    found.push(...linksIn(inner, start + index + bang.length + 1));
  }
  return found;
}

// Every target a document names, as a browser reads it.
function targetsOf({ text, definitions }) {
  const found = [...linksIn(text), ...definitions.map(({ target, index }) => ({ target, index }))];
  for (const each of found) {
    each.target = each.target.replace(/^<|>$/g, '').replace(/\\([!-\/:-@\[-`{-~])/g, '$1');
  }
  for (const { name, value, index } of attributesOf(text, ['href', 'src', 'srcset'])) {
    const values = name === 'srcset' ? value.split(/,\s+/).map((part) => part.split(/\s/)[0]) : [value];
    for (const target of values) found.push({ target, index, image: name !== 'href' });
  }
  for (const each of found) each.target = each.target.replaceAll('&amp;', '&');
  return found;
}

// Says what is wrong with a target, or returns the file it names and its anchor.
// `target` is null for an address outside the repository.
function resolveTarget(file, { target, image }) {
  if (target === '') return { problem: 'empty link target' };
  if (/^(?:[a-zA-Z]|file):/i.test(target)) {
    return { problem: `local path: ${target} (it works on one machine only)` };
  }
  // A dot before the colon belongs to a file name, as in `run.mjs:42`.
  if (/^[a-zA-Z][a-zA-Z0-9+-]*:/.test(target) || target.startsWith('//')) return { target: null };

  const [, address, query = '', fragment = ''] = target.match(/^([^?#]*)(\?[^#]*)?(?:#([\s\S]*))?$/);
  const path = decode(address);
  // A line of the source view, not an anchor.
  const anchor = /[?&]plain=1(?:&|$)/.test(query) ? '' : decode(fragment);
  if (path === '') return { target: file, anchor };
  // Windows resolves a backslash; GitHub and other systems do not.
  if (path.includes('\\')) return { problem: `backslash in link path: ${target}` };

  const base = path.startsWith('/') ? repositoryOf(dirname(file)) : dirname(file);
  const destination = base && resolve(base, `./${path}`);
  const stats = base && existsSync(destination) ? statSync(destination) : null;
  if (!stats || (stats.isFile() && path.endsWith('/'))) return { problem: `missing target: ${target}` };
  if (image && !stats.isFile()) return { problem: `image target is a folder: ${target}` };
  const mismatch = caseMismatch(base, `./${path}`);
  const problem =
    mismatch &&
    `letter case differs from disk: ${target} ("${mismatch[0]}" is "${mismatch[1]}" on disk)`;
  return { problem, target: destination, anchor, isFile: stats.isFile() };
}

// Returns what the ID checks need: the file's ID, the Markdown files it links
// to and its ID-only headings, which mark item definitions.
function checkFile(file, cache, options, report) {
  const document = readDocument(file, cache);
  const { raw, text, headings, unclosed, defined } = document;
  const lineAt = lineFinder(text);
  const linked = new Set();

  for (const link of targetsOf(document)) {
    const { problem, target, anchor, isFile = true } = resolveTarget(file, link);
    if (problem) report.errors.push([file, lineAt(link.index), problem]);
    if (!target || !isFile || extname(target).toLowerCase() !== '.md') continue;
    linked.add(pathKey(target));
    if (anchor === '') continue;
    // A fragment matches as written or lowercased. Heading slugs are lowercase;
    // an explicit id or name is kept as written.
    const { anchors } = readDocument(target, cache);
    if (!anchors.has(anchor) && !anchors.has(anchor.toLowerCase())) {
      report.errors.push([file, lineAt(link.index), `missing anchor: ${link.target}`]);
    }
  }

  for (const { index, 0: all, 3: label } of text.matchAll(REFERENCE)) {
    if (label === undefined) continue;
    const end = index + all.length - 1;
    const name = raw.slice(end - label.length, end);
    if (name.trim() === '' || defined.has(labelKey(name))) continue;
    report.warnings.push([file, lineAt(index), `reference without a definition: [${name}]`]);
  }

  if (unclosed) {
    const message = `${unclosed.kind} never closes: nothing after it was checked`;
    report.warnings.push([file, unclosed.line, message]);
  }

  for (const match of text.matchAll(LAST_CHECKED)) {
    const [, year, month, day] = match;
    const checked = Date.UTC(Number(year), Number(month) - 1, Number(day));
    const age = Math.floor((options.now - checked) / 86400000);
    // A day of tolerance: the local date can be ahead of UTC.
    if (age < -1 || new Date(checked).getUTCDate() !== Number(day)) {
      const message = `not a past date: ${year}-${month}-${day}`;
      report.warnings.push([file, lineAt(match.index), message]);
    } else if (age > options.maxAge) {
      report.warnings.push([
        file,
        lineAt(match.index),
        `last checked ${age} days ago (limit ${options.maxAge}): recheck the dated facts here`,
      ]);
    }
  }

  const definitions = [];
  for (const heading of headings) {
    const plain = heading.text.replace(/[`*]/g, '').trim();
    if (heading.own && ID_ONLY.test(plain)) definitions.push([plain, heading.line]);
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
  // Not process.exit(), which can cut off a long report that is still being written.
  process.exitCode = report.errors.length > 0 ? 1 : 0;
}

try {
  main();
} catch (error) {
  console.error(`check-docs: ${error.message}`);
  process.exitCode = 2;
}
