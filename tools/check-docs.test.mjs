// Regression tests for check-docs.mjs. Run: node --test tools/check-docs.test.mjs
// Fixtures are written to a temporary directory, never to this repository,
// because their deliberately broken links would fail the repository's own check.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const CHECKER = join(dirname(fileURLToPath(import.meta.url)), 'check-docs.mjs');
const ROOT = mkdtempSync(join(tmpdir(), 'check-docs-test-'));

after(() => rmSync(ROOT, { recursive: true, force: true }));

let fixtures = 0;

// Writes the given files into a fresh directory and returns its path.
function fixture(files) {
  fixtures += 1;
  const directory = join(ROOT, `case-${fixtures}`);
  mkdirSync(directory, { recursive: true });
  for (const [path, content] of Object.entries(files)) {
    const full = join(directory, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
  return directory;
}

function check(cwd, ...args) {
  const result = spawnSync(process.execPath, [CHECKER, ...args], { cwd, encoding: 'utf8' });
  return { status: result.status, out: `${result.stdout}${result.stderr}` };
}

// A case-insensitive filesystem finds a file by a name of any letter case.
function caseInsensitive(directory) {
  return existsSync(join(directory, 'INDEX.MD'));
}

test('a clean document set passes', () => {
  const directory = fixture({
    'index.md': '# Index\n\nSee [the guide](guide.md#getting-started).\n',
    'guide.md': '# Guide\n\n## Getting started\n',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 0);
  assert.match(out, /checked 2 Markdown files: 0 errors, 0 warnings/);
});

test('a missing link target fails', () => {
  const directory = fixture({ 'index.md': '# Index\n\n[gone](missing.md)\n' });
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  assert.match(out, /index\.md:3: missing target: missing\.md/);
});

test('heading anchors match a fragment of any case', () => {
  const directory = fixture({
    'index.md': '# Getting Started\n\n[ok](#Getting-Started) [bad](#no-such-heading)\n',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  assert.doesNotMatch(out, /#Getting-Started/);
  assert.match(out, /missing anchor: #no-such-heading/);
});

test('HTML id and name anchors match a fragment as written or lowercased', () => {
  const directory = fixture({
    'index.md':
      '# Items\n\n<a id="REQ-001"></a>Sign-in\n<a name="mixed-name"></a>Search\n\n' +
      '[a](#REQ-001) [b](#Mixed-Name) [c](#req-001) [d](#REQ-002)\n',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  assert.doesNotMatch(out, /#REQ-001|#Mixed-Name/);
  assert.match(out, /missing anchor: #req-001/);
  assert.match(out, /missing anchor: #REQ-002/);
});

test('footnote definitions are not link references', () => {
  const directory = fixture({
    'index.md': '# Notes\n\nText.[^1] See [ref][r].\n\n[^1]: Customer email.\n[r]: missing.md\n',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  assert.doesNotMatch(out, /Customer/);
  assert.match(out, /missing target: missing\.md/);
});

test('links inside code are not checked', () => {
  const directory = fixture({
    'index.md': '# Code\n\n`[x](missing.md)`\n\n```text\n[y](missing.md)\n```\n',
  });
  const { status } = check(directory, '.');
  assert.equal(status, 0);
});

test('a fence on a list marker hides only its own block', () => {
  const directory = fixture({
    'index.md':
      '# Setup\n\n1. ```sh\n   [x](code.md)\n   ```\n2. Open it.\n\n[gone](missing.md)\n\n' +
      '> ```text\n> [y](code.md)\n> ```\n\n## Usage\n\n[ok](#usage)\n',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  assert.match(out, /index\.md:8: missing target: missing\.md/);
  assert.match(out, /1 errors, 0 warnings/);
});

test('a fence indented in a nested list is code, whatever its depth', () => {
  const directory = fixture({
    'index.md': '# List\n\n- item\n  - nested:\n\n    ```js\n    handlers[name](event);\n    ```\n\n[gone](missing.md)\n',
  });
  const { out } = check(directory, '.');
  assert.match(out, /index\.md:10: missing target: missing\.md/);
  assert.match(out, /1 errors, 0 warnings/);
});

test('only a bare fence line at the depth of the block closes it', () => {
  const directory = fixture({
    'info.md': '# Info\n\n```text\n```js\n[x](code.md)\n```\n\n[gone](missing-1.md)\n',
    'deep.md': '# Deep\n\n```md\n1. Step\n\n    ```sh\n    npm ci\n    ```\n\n[x](code.md)\n```\n\n[gone](missing-2.md)\n',
  });
  const { out } = check(directory, '.');
  assert.match(out, /info\.md:8: missing target: missing-1\.md/);
  assert.match(out, /deep\.md:13: missing target: missing-2\.md/);
  assert.match(out, /2 errors, 0 warnings/);
});

test('three backticks around inline code open no fence', () => {
  const directory = fixture({ 'index.md': '# Install\n\n```npm install```\n\n[gone](missing.md)\n' });
  const { out } = check(directory, '.');
  assert.match(out, /index\.md:5: missing target: missing\.md/);
  assert.match(out, /1 errors, 0 warnings/);
});

test('a fence that never closes warns that the rest is unchecked', () => {
  const directory = fixture({ 'index.md': '# Open\n\n```sh\nnpm ci\n\n[x](missing.md)\n' });
  const { status, out } = check(directory, '.');
  assert.equal(status, 0);
  assert.match(out, /warning index\.md:3: code fence never closes: nothing after it was checked/);
});

test('an unclosed fence ends with the list item or quote that holds it', () => {
  const rest = '\nThen read [the guide](missing.md).\n\n```js\n[x](code.md)\n```\n';
  const directory = fixture({
    'list.md': `# List\n\n- \`\`\`sh\n  npm ci\n\n  npm test\n${rest}`,
    'quote.md': `# Quote\n\n> \`\`\`sh\n> npm ci\n${rest}`,
    'deep.md': `# Deep\n\n- a\n  - b\n\n    \`\`\`sh\n    npm ci\n${rest}`,
    'tab.md': '# Tab\n\n-\t```sh\n\t[x](code.md)\n\t```\n\n[gone](missing.md)\n',
  });
  const { out } = check(directory, '.');
  assert.match(out, /list\.md:8: missing target: missing\.md/);
  assert.match(out, /quote\.md:6: missing target: missing\.md/);
  assert.match(out, /deep\.md:9: missing target: missing\.md/);
  assert.match(out, /tab\.md:7: missing target: missing\.md/);
  assert.match(out, /4 errors, 0 warnings/);
});

test('inline code may wrap within a paragraph but not into the next block', () => {
  const directory = fixture({
    'wrap.md': '# Wrap\n\nRun `node x.mjs\n--strict` as in [the guide](missing-1.md), then `npm test`.\n',
    'items.md': '# Items\n\n- a stray ` mark\n- see [the guide](missing-2.md) and `npm test`\n',
  });
  const { out } = check(directory, '.');
  assert.match(out, /wrap\.md:4: missing target: missing-1\.md/);
  assert.match(out, /items\.md:4: missing target: missing-2\.md/);
  assert.match(out, /2 errors/);
});

test('a backslash in a link path fails on every system', () => {
  const directory = fixture({ 'index.md': '# Index\n\n[guide](docs\\guide.md)\n', 'docs/guide.md': '# Guide\n' });
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  assert.match(out, /index\.md:3: backslash in link path: docs\\guide\.md/);
});

test('the image inside a linked image is checked', () => {
  const directory = fixture({ 'index.md': '# Index\n\n[![shot](missing.png)](index.md)\n' });
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  assert.match(out, /index\.md:3: missing target: missing\.png/);
});

test('angle brackets inside code stay in a heading anchor', () => {
  const directory = fixture({
    'index.md':
      '# T\n\n[a](#--max-age-days) [b](#get-usersid) [c](#get-users) [d](#plain)\n\n' +
      '## `--max-age <days>`\n\n## GET `/users/<id>`\n\n## <a id="p"></a>Plain\n',
  });
  const { out } = check(directory, '.');
  assert.match(out, /missing anchor: #get-users\n/);
  assert.match(out, /1 errors/);
});

test('a linked folder is scanned, and a dangling or circular link stops nothing', () => {
  const directory = fixture({ 'index.md': '# Index\n', 'docs/page.md': '# Page\n\n[gone](missing-1.md)\n' });
  const outside = fixture({ 'shared.md': '# Shared\n\n[gone](missing-2.md)\n' });
  // Junctions need no privilege on Windows; other systems ignore the type.
  symlinkSync(join(directory, 'deleted'), join(directory, 'dangling'), 'junction');
  symlinkSync(directory, join(directory, 'docs', 'loop'), 'junction');
  symlinkSync(outside, join(directory, 'linked'), 'junction');
  symlinkSync(outside, join(directory, 'node_modules'), 'junction');
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  assert.match(out, /docs\/page\.md:3: missing target: missing-1\.md/);
  assert.match(out, /linked\/shared\.md:3: missing target: missing-2\.md/);
  assert.match(out, /checked 3 Markdown files: 2 errors, 0 warnings/);
});

test('a link whose letter case differs from the file fails', () => {
  const directory = fixture({
    'index.md': '# Index\n\n[guide](Docs/Guide.md)\n',
    'docs/guide.md': '# Guide\n',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  // A case-insensitive filesystem finds the file; a case-sensitive one does not.
  assert.match(
    out,
    caseInsensitive(directory)
      ? /letter case differs from disk: Docs\/Guide\.md \("Docs" is "docs" on disk\)/
      : /missing target: Docs\/Guide\.md/,
  );
});

test('a letter-case difference reached through .. fails', () => {
  const directory = fixture({
    'index.md': '# Index\n',
    'a/b/page.md': '# Page\n\n[guide](../../Docs/guide.md)\n',
    'docs/guide.md': '# Guide\n',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  assert.match(
    out,
    caseInsensitive(directory)
      ? /letter case differs from disk: \.\.\/\.\.\/Docs\/guide\.md/
      : /missing target: \.\.\/\.\.\/Docs\/guide\.md/,
  );
});

test('a folder that .. cancels out is not compared', () => {
  const directory = fixture({
    'index.md': '# Index\n\n[self](Docs/../index.md)\n',
    'docs/guide.md': '# Guide\n',
  });
  const { status, out } = check(directory, 'index.md');
  assert.equal(status, 0);
  assert.match(out, /0 errors/);
});

test('a stale Last checked date warns without failing', () => {
  const directory = fixture({ 'tool.md': '# Tool\n\nLast checked: 2000-01-01 against the docs.\n' });
  const { status, out } = check(directory, '--max-age', '30', '.');
  assert.equal(status, 0);
  assert.match(out, /tool\.md:3: last checked \d+ days ago \(limit 30\)/);
});

test('ID-named files: duplicate owners fail; a missing body ID warns', () => {
  const directory = fixture({
    'overview/DOC-001.md':
      '# DOC-001\n\n[a](../a/REQ-001.md) [b](../b/REQ-001-login-form.md) ' +
      '[c](../REQ-002-login.md) [d](../REQ-003.md)\n',
    'a/REQ-001.md': '# REQ-001\n',
    'b/REQ-001-login-form.md': '# REQ-001\n',
    'REQ-002-login.md': '# REQ-002\n',
    'REQ-003.md': '# Untitled requirement\n',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  assert.match(out, /error {3}a\/REQ-001\.md:1: ID REQ-001 has another owning file: b\/REQ-001-login-form\.md/);
  assert.match(out, /REQ-003\.md:1: ID REQ-003 from the filename does not appear in the body/);
  assert.match(out, /2 errors, 1 warnings/);
  assert.doesNotMatch(out, /no scanned document links here/);
});

// New documents take semantic paths and established ID names stay valid, so
// the checker gives no advice on how an ID-named file is named.
test('an ID filename is not judged for its description', () => {
  const directory = fixture({
    'overview/DOC-001-project-overview.md':
      '# DOC-001\n\n[a](../requirements/REQ-001.md) [b](../requirements/REQ-002-user-search-export.md) ' +
      '[c](../verifications/CT-API-001-01-search-response.md)\n',
    'requirements/REQ-001.md': '# REQ-001\n',
    'requirements/REQ-002-user-search-export.md': '# REQ-002\n',
    'verifications/CT-API-001-01-search-response.md': '# CT-API-001-01\n',
  });
  const plain = check(directory, '.');
  assert.equal(plain.status, 0);
  assert.match(plain.out, /0 errors, 0 warnings/);
  // The retired flag is still accepted, so older commands keep working.
  const flagged = check(directory, '--allow-bare-ids', '.');
  assert.equal(flagged.status, 0);
  assert.match(flagged.out, /checked 4 Markdown files: 0 errors, 0 warnings/);
});

test('an unlinked ID-named file warns, except the overview', () => {
  const directory = fixture({
    'overview/DOC-001.md': '# DOC-001\n\n[one](../tasks/TASK-001.md) [two](../tasks/TASK-002.md)\n',
    'tasks/TASK-001.md': '# TASK-001\n',
    'tasks/TASK-002.md': '# TASK-002\n',
    'tasks/TASK-003.md': '# TASK-003\n',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 0);
  assert.match(out, /tasks\/TASK-003\.md:1: no scanned document links here/);
  assert.doesNotMatch(out, /DOC-001\.md:1: no scanned/);
});

test('a lone scanned ID-named file is taken as the overview', () => {
  const directory = fixture({
    'tasks/TASK-001-search-count.md': '# TASK-001\n\nCompact work document.\n',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 0);
  assert.match(out, /0 errors, 0 warnings/);
});

test('an ID-named file that other scanned documents do not link still warns', () => {
  const directory = fixture({
    'README.md': '# Project\n\nSee [the guide](guide.md).\n',
    'guide.md': '# Guide\n',
    'tasks/TASK-001.md': '# TASK-001\n\nCompact work document.\n',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 0);
  assert.match(out, /tasks\/TASK-001\.md:1: no scanned document links here/);
});

test('a path that does not exist exits with 2', () => {
  const { status, out } = check(ROOT, 'no-such-path');
  assert.equal(status, 2);
  assert.match(out, /check-docs: path not found/);
});
