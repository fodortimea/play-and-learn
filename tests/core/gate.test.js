import { test } from 'node:test';
import assert from 'node:assert/strict';
import { padMayChoose } from '../../js/core/gate.js';

test('a controller press on start without user activation does not navigate', () => {
  assert.equal(padMayChoose({ screen: 'start', source: 'pad', activated: false }), false);
});

test('a controller press on start after a key, click or tap may proceed', () => {
  assert.equal(padMayChoose({ screen: 'start', source: 'pad', activated: true }), true);
});

test('keys and taps always proceed, and so does the pad on other screens', () => {
  assert.equal(padMayChoose({ screen: 'start', source: undefined, activated: false }), true);
  assert.equal(padMayChoose({ screen: 'start', source: 'key', activated: false }), true);
  assert.equal(padMayChoose({ screen: 'home', source: 'pad', activated: false }), true);
  assert.equal(padMayChoose({ screen: 'game', source: 'pad', activated: false }), true);
});
