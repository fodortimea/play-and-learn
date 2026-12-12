import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRounds, COLORS, LEVELS, ROUNDS } from '../../js/games/demo.js';

function seeded(seed) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

test('every level makes valid rounds', () => {
  LEVELS.forEach((level, idx) => {
    for (let seed = 1; seed <= 200; seed++) {
      const rounds = makeRounds(level.choices, ROUNDS, seeded(seed));
      assert.equal(rounds.length, ROUNDS);
      assert.equal(new Set(rounds.map((r) => r.target)).size, ROUNDS, 'targets differ');
      for (const r of rounds) {
        assert.equal(r.choices.length, idx + 2);
        assert.equal(new Set(r.choices).size, r.choices.length, 'choices are distinct');
        assert.ok(r.choices.includes(r.target), 'the right answer is among the choices');
        assert.ok(r.choices.every((c) => COLORS.includes(c)));
      }
    }
  });
});

test('level table has three levels with 2, 3 and 4 choices', () => {
  assert.deepEqual(LEVELS.map((l) => l.choices), [2, 3, 4]);
});

test('bad input is rejected', () => {
  assert.throws(() => makeRounds(1, 4));
  assert.throws(() => makeRounds(4, 7));
});
