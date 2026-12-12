import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(ROOT, 'sw.js'), 'utf8');
const block = src.match(/const PRECACHE = \[([\s\S]*?)\n\];/);
assert.ok(block, 'PRECACHE list not found in sw.js');
const list = [...block[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);

function walk(dir) {
  const out = [];
  if (!existsSync(join(ROOT, dir))) return out;
  for (const name of readdirSync(join(ROOT, dir))) {
    const rel = `${dir}/${name}`;
    if (statSync(join(ROOT, rel)).isDirectory()) out.push(...walk(rel));
    else if (name !== 'CLAUDE.md' && name !== '.DS_Store' && name !== '.gitkeep') out.push(rel);
  }
  return out;
}

test('every precached file exists', () => {
  for (const p of list) {
    if (p === './') continue;
    assert.ok(existsSync(join(ROOT, p)), `missing: ${p}`);
  }
});

test('every file needed offline is precached', () => {
  const needed = [
    'index.html', 'manifest.webmanifest',
    ...walk('css'), ...walk('js'), ...walk('lang'),
    ...walk('assets/voice/hu'), ...walk('assets/shared'),
  ];
  for (const f of needed) assert.ok(list.includes(f), `not in sw.js PRECACHE: ${f}`);
});

test('precache paths are relative and unique', () => {
  for (const p of list) {
    assert.ok(!p.startsWith('/') && !/^https?:/i.test(p), `bad path: ${p}`);
  }
  assert.equal(new Set(list).size, list.length, 'duplicate entries');
  assert.ok(list.includes('./'));
});
