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
    ...walk('assets'),
  ];
  // assets/<game>/source/ and assets/<game>/previews/ are never loaded by the game, so never precached.
  const skipped = (f) => /^assets\/[^/]+\/(source|previews)\//.test(f);
  for (const f of needed.filter((f) => !skipped(f))) assert.ok(list.includes(f), `not in sw.js PRECACHE: ${f}`);
});

test('precache holds no reference sources or preview sheets', () => {
  for (const p of list) {
    assert.ok(!/^assets\/[^/]+\/(source|previews)\//.test(p), `must not be precached: ${p}`);
  }
});

test('precache paths are relative and unique', () => {
  for (const p of list) {
    assert.ok(!p.startsWith('/') && !/^https?:/i.test(p), `bad path: ${p}`);
  }
  assert.equal(new Set(list).size, list.length, 'duplicate entries');
  assert.ok(list.includes('./'));
});

test('parseRange handles bytes=a-b, a-, -n and out of range', () => {
  const body = src.match(/RANGE-START\n([\s\S]*?)\/\/ RANGE-END/)[1];
  const parseRange = new Function(`${body}; return parseRange;`)();
  assert.deepEqual(parseRange('bytes=0-99', 1000), { start: 0, end: 99 });
  assert.deepEqual(parseRange('bytes=900-', 1000), { start: 900, end: 999 });
  assert.deepEqual(parseRange('bytes=-100', 1000), { start: 900, end: 999 });
  assert.deepEqual(parseRange('bytes=0-5000', 1000), { start: 0, end: 999 });
  assert.deepEqual(parseRange('bytes=-5000', 1000), { start: 0, end: 999 });
  assert.equal(parseRange('bytes=1000-', 1000), null);
  assert.equal(parseRange('bytes=5-2', 1000), null);
  assert.equal(parseRange('bytes=-', 1000), null);
  assert.equal(parseRange('items=0-1', 1000), null);
});

test('update.js: the page reloads for a new version only on the untouched title screen', async () => {
  const { isUntouchedStart, shouldApply } = await import('../js/core/update.js');
  assert.equal(isUntouchedStart({ screen: 'start', touched: false }), true);
  for (const screen of ['home', 'levels', 'loading', 'game', 'celebration']) {
    assert.equal(isUntouchedStart({ screen, touched: false }), false, screen);
    assert.equal(shouldApply({ screen, touched: false, updateReady: true }), false, screen);
  }
  assert.equal(shouldApply({ screen: 'start', touched: true, updateReady: true }), false);
  assert.equal(shouldApply({ screen: 'start', touched: false, updateReady: true }), true);
  assert.equal(shouldApply({ screen: 'start', touched: false, updateReady: false }), false);
});

test('sw.js shouldSkip: install skips for a silent visible page; a request needs every page safe', () => {
  const body = src.match(/DECIDE-START\n([\s\S]*?)\/\/ DECIDE-END/)[1];
  const shouldSkip = new Function(`${body}; return shouldSkip;`)();
  const v3 = (safe, visible = true) => ({ visible, answer: { aware: true, safe } });
  const old = { visible: true, answer: null };
  const frozen = { visible: false, answer: null };
  assert.equal(shouldSkip([], 'install'), false);
  assert.equal(shouldSkip([v3(false)], 'install'), false);
  assert.equal(shouldSkip([v3(true), old], 'install'), true);
  assert.equal(shouldSkip([v3(false), frozen], 'install'), false, 'a hidden silent tab is no proof');
  assert.equal(shouldSkip([v3(true)], 'request'), true);
  assert.equal(shouldSkip([v3(true), v3(false, false)], 'request'), false, 'one page mid-game blocks');
  assert.equal(shouldSkip([v3(true), old], 'request'), false, 'a visible old page blocks');
  assert.equal(shouldSkip([v3(true), frozen], 'request'), true);
});

test('sw.js: skips waiting only on request or for pages that cannot ask; never claims; only in-scope pages', () => {
  assert.ok(/'skip-waiting'/.test(src), 'handles the skip-waiting message');
  assert.ok(/type: 'ping'/.test(src), 'pings open pages');
  assert.ok(/registration\.scope/.test(src), 'filters clients to this scope');
  assert.ok(!/clients\.claim\(/.test(src), 'no clients.claim');
  assert.equal((src.match(/self\.skipWaiting\(\)/g) || []).length, 2, 'skipWaiting only in the message handler and the old-page path');
});

test('update.js ringState: hidden unless a worker was installing; progress fraction; done; failed hides', async () => {
  const { ringState } = await import('../js/core/update.js');
  const base = { hasWorkerInstalling: true, done: 0, total: 0, finished: false, failed: false };
  assert.deepEqual(ringState({ ...base, hasWorkerInstalling: false, done: 5, total: 10 }), { mode: 'hidden', fraction: 0 });
  assert.deepEqual(ringState({ ...base, hasWorkerInstalling: false, finished: true }), { mode: 'hidden', fraction: 0 }, 'already saved: never shows');
  assert.deepEqual(ringState({ ...base, done: 5, total: 10 }), { mode: 'progress', fraction: 0.5 });
  assert.deepEqual(ringState({ ...base, done: 10, total: 10 }), { mode: 'done', fraction: 1 });
  assert.deepEqual(ringState({ ...base, finished: true, done: 3, total: 10 }), { mode: 'done', fraction: 1 });
  assert.deepEqual(ringState({ ...base, done: 5, total: 10, failed: true }), { mode: 'hidden', fraction: 0 });
});

test('update.js ringState: total 0 and out-of-range counts are safe', async () => {
  const { ringState } = await import('../js/core/update.js');
  const base = { hasWorkerInstalling: true, finished: false, failed: false };
  assert.deepEqual(ringState({ ...base, done: 0, total: 0 }), { mode: 'progress', fraction: 0 }, 'not started: empty ring, no division by zero');
  assert.deepEqual(ringState({ ...base, done: 4, total: 0 }), { mode: 'progress', fraction: 0 });
  assert.deepEqual(ringState({ ...base, done: 15, total: 10 }), { mode: 'done', fraction: 1 });
  assert.deepEqual(ringState({ ...base, done: -2, total: 10 }), { mode: 'progress', fraction: 0 });
});

test('sw.js shouldPost: throttled to 250 ms, the final message always goes out', () => {
  const body = src.match(/THROTTLE-START\n([\s\S]*?)\/\/ THROTTLE-END/)[1];
  const shouldPost = new Function(`${body}; return shouldPost;`)();
  assert.equal(shouldPost(1000, 900, 5, 100), false);
  assert.equal(shouldPost(1250, 1000, 5, 100), true);
  assert.equal(shouldPost(1001, 1000, 100, 100), true, 'final message');
  assert.equal(shouldPost(5000, 0, 0, 0), true);
});

test('sw.js install: file by file, all or nothing, answers precache-status; no addAll', () => {
  assert.ok(!/cache\.addAll\(/.test(src.replace(/\/\/.*$/gm, '')), 'no cache.addAll call');
  assert.ok(/cache: 'reload'/.test(src), 'keeps cache: reload');
  assert.ok(/res\.ok/.test(src), 'checks response.ok');
  assert.ok(/caches\.delete\(CACHE\)/.test(src), 'deletes the half-filled cache on failure');
  assert.ok(/'precache-status'/.test(src) && /'precache-progress'/.test(src));
});
