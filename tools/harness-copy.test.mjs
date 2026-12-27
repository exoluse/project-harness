// Checks the harness copy that other projects receive. Run:
// node --test tools/harness-copy.test.mjs
// The export command in docs/DATA_MODEL.md owns the list of files. A link from
// one of them to a file outside the list works here but breaks in every copy.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

// The paths after `--` in the documented `git archive` command.
function listedFiles() {
  const guide = readFileSync(join(ROOT, 'docs/DATA_MODEL.md'), 'utf8').replace(/\r\n/g, '\n');
  const command = guide.match(/^git [^`]*?\barchive\b[^`]*? -- ([^`]*)^```/m);
  assert.ok(command, 'docs/DATA_MODEL.md holds no export command');
  return command[1].split(/[\s\\]+/).filter(Boolean);
}

test('the harness copy passes its own document check', (t) => {
  const files = listedFiles();
  assert.ok(files.includes('AGENTS.md') && files.includes('tools/check-docs.mjs'), files.join(' '));
  assert.deepEqual(files.filter((file) => !existsSync(join(ROOT, file))), [], 'listed but missing');

  const project = mkdtempSync(join(tmpdir(), 'harness-copy-test-'));
  t.after(() => rmSync(project, { recursive: true, force: true }));
  for (const file of files) {
    const target = join(project, 'harness', file);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(join(ROOT, file), target);
  }
  const command = ['harness/tools/check-docs.mjs', 'harness'];
  const result = spawnSync(process.execPath, command, { cwd: project, encoding: 'utf8' });
  const count = files.filter((file) => file.endsWith('.md')).length;
  assert.match(result.stdout, new RegExp(`checked ${count} Markdown files: 0 errors`), result.stdout);
  assert.equal(result.status, 0, result.stderr);
});
