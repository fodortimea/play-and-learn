import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSequence, praiseKey, PRAISE_COUNT } from '../../js/core/sequence.js';

test('a perfect run: ask, praise, next ... finish', () => {
  const s = createSequence(3);
  assert.deepEqual(s.begin(), { type: 'ask', round: 0 });
  for (let i = 0; i < 3; i++) {
    assert.deepEqual(s.answer(true), { type: 'praise', round: i, last: i === 2 });
    assert.equal(s.completed, i + 1);
    const next = s.next();
    assert.deepEqual(next, i < 2 ? { type: 'ask', round: i + 1 } : { type: 'finish' });
  }
  assert.equal(s.phase, 'done');
});

test('a wrong answer retries the same round and never fails', () => {
  const s = createSequence(2);
  s.begin();
  for (let k = 1; k <= 10; k++) assert.deepEqual(s.answer(false), { type: 'retry', round: 0, wrongs: k });
  assert.equal(s.round, 0);
  assert.equal(s.phase, 'asking');
  assert.equal(s.answer(true).type, 'praise');
});

test('wrongs reset for the next round', () => {
  const s = createSequence(2);
  s.begin();
  s.answer(false);
  s.answer(true);
  s.next();
  assert.equal(s.wrongs, 0);
  assert.deepEqual(s.answer(false), { type: 'retry', round: 1, wrongs: 1 });
});

test('input in the wrong phase is ignored', () => {
  const s = createSequence(1);
  assert.equal(s.answer(true).type, 'ignore');
  assert.equal(s.next().type, 'ignore');
  s.begin();
  assert.equal(s.next().type, 'ignore');
  s.answer(true);
  assert.equal(s.answer(true).type, 'ignore', 'double tap while praising');
  assert.equal(s.next().type, 'finish');
  assert.equal(s.answer(true).type, 'ignore');
});

test('total must be a positive integer', () => {
  assert.throws(() => createSequence(0));
  assert.throws(() => createSequence(2.5));
});

test('praiseKey covers core.praise.1 to 4', () => {
  assert.equal(praiseKey(() => 0), 'core.praise.1');
  assert.equal(praiseKey(() => 0.999), 'core.praise.' + PRAISE_COUNT);
});
