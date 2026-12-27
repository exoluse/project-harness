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

test('an escaped backtick opens no inline code', () => {
  const directory = fixture({
    'heading.md': '# The \\` symbol\n[Guide](missing-1.md) or `setup`\n',
    'text.md': '# Text\n\nPress \\`, see [the guide](missing-2.md) and run `npm test`.\n',
    // Inside code a backslash is text, so this code ends at the next backtick.
    'path.md': '# Path\n\n`C:\\` as in [the guide](missing-3.md), not `D:\\`.\n',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  assert.match(out, /heading\.md:2: missing target: missing-1\.md/);
  assert.match(out, /text\.md:3: missing target: missing-2\.md/);
  assert.match(out, /path\.md:3: missing target: missing-3\.md/);
  assert.match(out, /3 errors, 0 warnings/);
});

test('inline code ends with its heading, paragraph or table cell', () => {
  const directory = fixture({
    'heading.md': '# A stray ` mark\n[guide](missing-1.md) and `npm test`\n',
    'rule.md': '# Rule\n\na stray ` mark\n***\n[guide](missing-2.md) and `npm test`\n',
    'cell.md': '# Cell\n\n| Key | See |\n|---|---|\n| a ` mark | [guide](missing-3.md) ` |\n| `a\\|b` | `[x](code.md)` |\n',
  });
  const { out } = check(directory, '.');
  assert.match(out, /heading\.md:2: missing target: missing-1\.md/);
  assert.match(out, /rule\.md:5: missing target: missing-2\.md/);
  assert.match(out, /cell\.md:5: missing target: missing-3\.md/);
  assert.match(out, /3 errors, 0 warnings/);
});

test('a quoted fence inside a fence does not close it', () => {
  const directory = fixture({
    'index.md': '# Example\n\n```markdown\n> ```bash\n> echo ok\n> ```\n```\n\n[Guide](missing.md)\n',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  assert.match(out, /index\.md:9: missing target: missing\.md/);
  assert.match(out, /1 errors, 0 warnings/);
});

test('only a fence of the same mark and at least its length closes a block', () => {
  const directory = fixture({
    'index.md':
      '# Fences\n\n````md\n```\n[x](code.md)\n~~~~\n`````\n\n[gone](missing.md)\n\n~~~\n```\n[y](code.md)\n~~~\n',
  });
  const { out } = check(directory, '.');
  assert.match(out, /index\.md:9: missing target: missing\.md/);
  assert.match(out, /1 errors, 0 warnings/);
});

test('a fence in nested quotes and lists hides only its own block', () => {
  const directory = fixture({
    'index.md':
      '# Nested\n\n> - ```sh\n>   [x](code.md)\n>   ```\n> - [one](missing-1.md)\n>\n' +
      '> > 1. ~~~\n> >    [y](code.md)\n> >    ~~~\n> >    [two](missing-2.md)\n\n[three](missing-3.md)\n',
  });
  const { out } = check(directory, '.');
  assert.match(out, /index\.md:6: missing target: missing-1\.md/);
  assert.match(out, /index\.md:11: missing target: missing-2\.md/);
  assert.match(out, /index\.md:13: missing target: missing-3\.md/);
  assert.match(out, /3 errors, 0 warnings/);
});

test('indented code is not checked, and a fence mark in it opens no block', () => {
  const directory = fixture({
    'top.md': '# Top\n\n    ```\n    [x](code.md)\n\n [gone](missing-1.md)\n',
    'item.md': '# Item\n\n- Type this:\n\n      ```\n      [x](code.md)\n\n   [gone](missing-2.md)\n',
    'plain.md': '# Plain\n\n    [x](code.md)\n\t[y](code.md)\n\n[gone](missing-3.md)\n',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  assert.match(out, /top\.md:6: missing target: missing-1\.md/);
  assert.match(out, /item\.md:8: missing target: missing-2\.md/);
  assert.match(out, /plain\.md:6: missing target: missing-3\.md/);
  assert.match(out, /3 errors, 0 warnings/);
});

test('indented text of a list item, a footnote or a wrapped line is not code', () => {
  const directory = fixture({
    'item.md': '# Item\n\n10. Step\n\n    [gone](missing-1.md)\n',
    'note.md': '# Note\n\nText.[^1]\n\n[^1]: Source.\n\n    [gone](missing-2.md)\n',
    'wrap.md': '# Wrap\n\nA long line\n    [gone](missing-3.md)\n',
  });
  const { out } = check(directory, '.');
  assert.match(out, /item\.md:5: missing target: missing-1\.md/);
  assert.match(out, /note\.md:7: missing target: missing-2\.md/);
  assert.match(out, /wrap\.md:4: missing target: missing-3\.md/);
  assert.match(out, /3 errors, 0 warnings/);
});

test('a fence mark in a comment hides nothing after it', () => {
  const directory = fixture({
    'index.md': '# Index\n\n<!-- An old example:\n```\n-->\n[gone](missing.md)\n',
  });
  const { out } = check(directory, '.');
  assert.match(out, /index\.md:6: missing target: missing\.md/);
  assert.match(out, /1 errors, 0 warnings/);
});

test('a reference definition in a quote or list item is checked', () => {
  const directory = fixture({
    'index.md':
      '# Links\n\n> See [one][1].\n>\n> [1]: missing-1.md\n\n' +
      '- See [two][2].\n\n  [2]: missing-2.md "Two"\n- [API]: added search\n',
  });
  const { out } = check(directory, '.');
  assert.match(out, /index\.md:5: missing target: missing-1\.md/);
  assert.match(out, /index\.md:9: missing target: missing-2\.md/);
  // Text after the first word makes the last line a sentence, not a definition.
  assert.match(out, /2 errors, 0 warnings/);
});

test('a heading in a quote or list item has an anchor, one in code has none', () => {
  const directory = fixture({
    'index.md':
      '# Index\n\n[a](#quoted) [b](#in-a-list) [c](#in-code)\n\n> ## Quoted\n\n- ### In a list\n\n***\n\n    ## In code\n',
  });
  const { out } = check(directory, '.');
  assert.match(out, /index\.md:3: missing anchor: #in-code/);
  assert.match(out, /1 errors, 0 warnings/);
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

test('a linked image in a heading, quote or table cell gives both targets', () => {
  const shot = (number) => `[![shot](missing-${number}.png)](missing-${number}.md)`;
  const directory = fixture({
    'index.md': `# ${shot(1)}\n\n> ${shot(2)}\n\n| Shot | Code |\n|---|---|\n| ${shot(3)} | \`${shot(4)}\` |\n`,
  });
  const { out } = check(directory, '.');
  for (const [line, number] of [[1, 1], [3, 2], [7, 3]]) {
    assert.match(out, new RegExp(`index\\.md:${line}: missing target: missing-${number}\\.png`));
    assert.match(out, new RegExp(`index\\.md:${line}: missing target: missing-${number}\\.md`));
  }
  assert.match(out, /6 errors, 0 warnings/);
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

test('a missing image or link target in HTML fails', () => {
  const directory = fixture({
    'index.md':
      '# Index\n\n<p align="center">\n  <img alt="a > b" src="missing-1.png">\n</p>\n\n' +
      "Read <a class=x href='missing-2.md'>the guide</a> or <a href=missing-3.md>this</a>.\n\n" +
      '<source srcset="ok.png 1x, missing-4.png 2x">\n\n`<img src="code.png">` <a href="https://example.com">site</a>\n',
    'ok.png': '',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  assert.match(out, /index\.md:4: missing target: missing-1\.png/);
  assert.match(out, /index\.md:7: missing target: missing-2\.md/);
  assert.match(out, /index\.md:7: missing target: missing-3\.md/);
  assert.match(out, /index\.md:9: missing target: missing-4\.png/);
  assert.match(out, /4 errors, 0 warnings/);
});

test('a link with any title or with brackets in its text is checked', () => {
  const directory = fixture({
    'index.md':
      '# Index\n\n[a](missing-1.md (title))\n\n[b](missing-2.md "a \\"quoted\\" word")\n\n' +
      '[c \\] d](missing-3.md)\n\n[![e [f]](missing-4.png)](missing-5.md)\n',
  });
  const { out } = check(directory, '.');
  for (const name of ['1.md', '2.md', '3.md', '4.png', '5.md']) {
    assert.ok(out.includes(`missing target: missing-${name}\n`), name);
  }
  assert.match(out, /5 errors, 0 warnings/);
});

test('an escaped bracket starts no link, an escaped exclamation mark does', () => {
  const directory = fixture({
    'index.md': '# Index\n\n\\[a](code.md) !\\[b](code.md) \\\\[c](missing-1.md) \\![d](missing-2.md)\n',
  });
  const { out } = check(directory, '.');
  assert.match(out, /missing target: missing-1\.md/);
  assert.match(out, /missing target: missing-2\.md/);
  assert.match(out, /2 errors, 0 warnings/);
});

test('a path that works on one machine only fails, even where the file exists', () => {
  const directory = fixture({ 'guide.md': '# Guide\n', 'run.mjs': '' });
  const path = join(directory, 'guide.md').replaceAll('\\', '/');
  writeFileSync(
    join(directory, 'index.md'),
    `# Index\n\n[a](<file:///${path}>)\n[b](C:/work/guide.md)\n[c](C:\\work\\guide.md)\n[d](run.mjs:42)\n[e](mailto:a@example.com)\n`,
  );
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  assert.match(out, /index\.md:3: local path: file:/);
  assert.match(out, /index\.md:4: local path: C:\/work\/guide\.md/);
  assert.match(out, /index\.md:5: local path: C:\\work\\guide\.md/);
  assert.match(out, /index\.md:6: missing target: run\.mjs:42/);
  assert.match(out, /4 errors, 0 warnings/);
});

test('a target of the wrong kind or without a name fails', () => {
  const directory = fixture({
    'index.md': '# Index\n\n![a](docs)\n[b](guide.md/)\n[c]()\n[d](docs/) [e](docs)\n[f](guide.md/x.md) [g](a%00b.md)\n',
    'guide.md': '# Guide\n',
    'docs/page.md': '# Page\n',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  assert.match(out, /index\.md:3: image target is a folder: docs/);
  assert.match(out, /index\.md:4: missing target: guide\.md\//);
  assert.match(out, /index\.md:5: empty link target/);
  assert.match(out, /index\.md:7: missing target: guide\.md\/x\.md/);
  assert.match(out, /index\.md:7: missing target: a%00b\.md/);
  assert.match(out, /5 errors, 0 warnings/);
});

test('a reference without a definition warns', () => {
  const directory = fixture({
    'index.md':
      '# Index\n\n[a][Known  One] [b][nope] ![c][gone] `[d][code]` \\[e][escaped]\n' +
      'Text.[^1][^2] [f](index.md)[g][]\n\n[known one]: index.md\n[^1]: Note.\n[^2]: Note.\n',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 0);
  assert.match(out, /warning index\.md:3: reference without a definition: \[nope\]/);
  assert.match(out, /warning index\.md:3: reference without a definition: \[gone\]/);
  assert.match(out, /0 errors, 2 warnings/);
});

test('a comment holds no links, headings or anchors', () => {
  const directory = fixture({
    'index.md':
      '# Index\n\n<!-- [a](code.md) <img src="code.png">\n\n## Old\n\n<a id="gone"></a>\n-->\n\n' +
      'Text <!-- [b](code.md) ` --> [c](missing.md) and `code`. [d](#old) [e](#gone)\n',
  });
  const { out } = check(directory, '.');
  assert.match(out, /index\.md:10: missing target: missing\.md/);
  assert.match(out, /index\.md:10: missing anchor: #old/);
  assert.match(out, /index\.md:10: missing anchor: #gone/);
  assert.match(out, /3 errors, 0 warnings/);
});

test('a comment that never closes warns that the rest is unchecked', () => {
  const directory = fixture({ 'index.md': '# Open\n\n<!-- draft\n\n[x](missing.md)\n' });
  const { status, out } = check(directory, '.');
  assert.equal(status, 0);
  assert.match(out, /warning index\.md:3: HTML comment never closes: nothing after it was checked/);
});

test('an underlined heading has an anchor, front matter has none', () => {
  const directory = fixture({
    'index.md':
      '---\nname: x\ntitle: y\n---\n\nMain\ntitle\n=====\n\n> Quoted\n> ---\n\n' +
      '[a](#maintitle) [b](#quoted) [c](#name-x-title-y)\n',
  });
  const { out } = check(directory, '.');
  assert.match(out, /index\.md:13: missing anchor: #name-x-title-y/);
  assert.match(out, /1 errors, 0 warnings/);
});

// The expected anchors are those GitHub's Markdown API returned for these headings.
test('a heading anchor is the one GitHub gives', () => {
  const headings = [
    ['\uFEFF# First', 'first'],
    ['## <a id="p"></a> Beta two', '-beta-two'],
    ['## Alpha <img src="x.png"> one', 'alpha--one'],
    ['## ![logo](x.png) Gamma three', '-gamma-three'],
    ['## Delta [![shot](x.png)](index.md)', 'delta-'],
    ['## [Kap][`r`] seven', 'kap-seven'],
    ['## arr[i][j] eight', 'arrij-eight'],
    ['## _Eps_ four', 'eps-four'],
    ['## \\_lit\\_ nine', '_lit_-nine'],
    ['## foo_bar_ _x_y_ ten', 'foo_bar_-x_y-ten'],
    ['## snake_case and `__init__`', 'snake_case-and-__init__'],
    ['## y `` z ` `` w', 'y-z--w'],
    ['## `[a](b.md)` _`c`_ [`d`](index.md)', 'abmd-c-d'],
    ['## A &amp; B', 'a--b'],
    ['## a <-> b', 'a---b'],
    ['## Theta <task> six', 'theta--six'],
    ['## <https://e.com/a> eleven', 'httpsecoma-eleven'],
    ['## add(Array<string | Foo>)', 'addarraystring--foo'],
    ['## Trail <!-- note -->', 'trail-'],
    ['## ① 한글 제목 · 점', '-한글-제목--점'],
    ['## cⅡd e²f k㉠l', 'cⅱd-ef-kl'],
    ['## Same', 'same'],
    ['## Same', 'same-1'],
    ['## Same 1', 'same-1-1'],
  ];
  const directory = fixture({
    'index.md': `${headings.map(([heading]) => heading).join('\n\n')}\n\n[\`r\`]: index.md\n`,
    'links.md': `# Links\n\n${headings.map(([, anchor]) => `[x](index.md#${anchor})\n`).join('')}[x](index.md#shot)\n`,
    'x.png': '',
  });
  const { out } = check(directory, '.');
  assert.match(out, /missing anchor: index\.md#shot\n/);
  assert.equal(out.match(/missing anchor/g).length, 1, out);
  assert.match(out, /1 errors, 1 warnings/); // The warning is about arr[i][j].
});

test('a definition whose name holds code is checked', () => {
  const directory = fixture({ 'index.md': '# Index\n\n[a][`Name`] [b][`Other`]\n\n[`name`]: missing.md\n' });
  const { out } = check(directory, '.');
  assert.match(out, /index\.md:5: missing target: missing\.md/);
  assert.match(out, /index\.md:3: reference without a definition: \[`Other`\]/);
  assert.match(out, /1 errors, 1 warnings/);
});

test('every form of an HTML anchor counts, and #top always exists', () => {
  const directory = fixture({
    'index.md':
      '# Index\n\n<a id="one" name="two"></a><a id=three></a><p data-id="four">x</p>\n\n' +
      '[a](#one) [b](#two) [c](#three) [d](#four) [e](#top)\n',
  });
  const { out } = check(directory, '.');
  assert.match(out, /missing anchor: #four/);
  assert.match(out, /1 errors, 0 warnings/);
});

test('a query, an escape or an entity in a target is not part of the file name', () => {
  const directory = fixture({
    'index.md':
      '# Index\n\n![a](shot.png?raw=true) [b](a\\_b.md) [c](a&amp;b.md) [d](guide.md?plain=1#L3)\n' +
      '[e](gone.png?raw=true)\n',
    'shot.png': '',
    'a_b.md': '# B\n',
    'a&b.md': '# C\n',
    'guide.md': '# Guide\n',
  });
  const { out } = check(directory, '.');
  assert.match(out, /index\.md:4: missing target: gone\.png\?raw=true/);
  assert.match(out, /1 errors, 0 warnings/);
});

test('a target that starts with a slash is found from the repository root', () => {
  const directory = fixture({
    '.git/HEAD': '',
    'guide.md': '# Guide\n',
    'docs/page.md': '# Page\n\n[a](/guide.md#guide) [b](/docs/page.md)\n[c](/missing.md) [d](/guide.md#gone)\n',
  });
  const { out } = check(directory, 'docs');
  assert.match(out, /docs\/page\.md:4: missing target: \/missing\.md/);
  assert.match(out, /docs\/page\.md:4: missing anchor: \/guide\.md#gone/);
  assert.match(out, /2 errors, 0 warnings/);
});

test('a Last checked date that is impossible or in the future warns', () => {
  const today = new Date().toISOString().slice(0, 10);
  const directory = fixture({
    'tool.md': `# Tool\n\nLast checked: 2099-01-01.\n\nLast checked: 2026-02-31.\n\nLast checked: ${today}.\n`,
    'note.md': '# Note\n\n<!-- Last checked: 2000-01-01 -->\n',
  });
  const { status, out } = check(directory, '.');
  assert.equal(status, 0);
  assert.match(out, /tool\.md:3: not a past date: 2099-01-01/);
  assert.match(out, /tool\.md:5: not a past date: 2026-02-31/);
  assert.match(out, /note\.md:3: last checked \d+ days ago/);
  assert.match(out, /0 errors, 3 warnings/);
});

test('a long report arrives whole', () => {
  const directory = fixture({ 'index.md': `# Index\n\n${'[gone](missing.md)\n'.repeat(20000)}` });
  const { status, out } = check(directory, '.');
  assert.equal(status, 1);
  assert.match(out, /20000 errors, 0 warnings\n$/);
});

test('unpaired marks do not slow the scan down', () => {
  const directory = fixture({
    'index.md': ['[', '![', '`', '<a ', '\\', '(', '[a](', '<!--', '[a][', '> ', "<a '"]
      .map((mark) => `# Marks\n\n${mark.repeat(3000)}\n`)
      .concat(`[a][${'word '.repeat(20000)}\n`)
      .join('\n'),
  });
  const started = Date.now();
  check(directory, '.');
  assert.ok(Date.now() - started < 10000);
});

test('a path that does not exist exits with 2', () => {
  const { status, out } = check(ROOT, 'no-such-path');
  assert.equal(status, 2);
  assert.match(out, /check-docs: path not found/);
});
