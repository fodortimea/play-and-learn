import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTracker, collectUrls, preload } from '../../js/core/loader.js';

test('tracker counts progress and failures', () => {
  const t = createTracker(4);
  assert.equal(t.progress, 0);
  t.itemDone(true);
  t.itemDone(false);
  assert.equal(t.progress, 0.5);
  assert.equal(t.failed, 1);
  assert.equal(t.finished, false);
  t.itemDone(true);
  t.itemDone(true);
  t.itemDone(true);   // extra completions are ignored
  assert.equal(t.done, 4);
  assert.equal(t.progress, 1);
  assert.equal(t.finished, true);
});

test('an empty tracker is finished', () => {
  const t = createTracker(0);
  assert.equal(t.progress, 1);
  assert.equal(t.finished, true);
});

test('collectUrls merges images and sounds without duplicates or junk', () => {
  assert.deepEqual(collectUrls({ images: ['a.svg', 'b.svg', 'a.svg', ''], sounds: ['s.m4a', 3] }), ['a.svg', 'b.svg', 's.m4a']);
  assert.deepEqual(collectUrls(undefined), []);
  assert.deepEqual(collectUrls({}), []);
});

test('preload with nothing to load resolves at once', async () => {
  const seen = [];
  const result = await preload({}, (p) => seen.push(p));
  assert.deepEqual(result, { total: 0, failed: 0 });
  assert.deepEqual(seen, [1]);
});
