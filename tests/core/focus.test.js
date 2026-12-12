import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickTarget, pickNearest, isUsableRect } from '../../js/core/focus.js';

const box = (left, top, width = 100, height = 100) => ({ left, top, width, height });
const grid = [box(0, 0), box(200, 0), box(400, 0), box(0, 200), box(200, 200), box(400, 200)];

test('moves to the neighbour in the pressed direction', () => {
  assert.equal(pickTarget(grid[1], grid, 'right'), 2);
  assert.equal(pickTarget(grid[1], grid, 'left'), 0);
  assert.equal(pickTarget(grid[1], grid, 'down'), 4);
  assert.equal(pickTarget(grid[4], grid, 'up'), 1);
});

test('nothing in that direction gives -1', () => {
  assert.equal(pickTarget(grid[0], grid, 'left'), -1);
  assert.equal(pickTarget(grid[0], grid, 'up'), -1);
  assert.equal(pickTarget(grid[5], grid, 'right'), -1);
});

test('prefers an aligned target over a nearer diagonal one', () => {
  const list = [box(0, 0), box(150, 120), box(300, 0)];
  assert.equal(pickTarget(list[0], list, 'right'), 2);
});

test('hidden and zero-size elements are never targets', () => {
  const list = [box(0, 0), box(200, 0, 0, 0), box(200, 0, 100, 0), box(400, 0)];
  assert.equal(pickTarget(list[0], list, 'right'), 3);
  assert.equal(isUsableRect(list[1]), false);
  assert.equal(isUsableRect(null), false);
});

test('the element itself and elements behind are skipped', () => {
  const list = [box(0, 0), box(0, 0)];
  assert.equal(pickTarget(list[0], list, 'right'), -1);
});

test('unknown direction or unusable origin gives -1', () => {
  assert.equal(pickTarget(grid[0], grid, 'sideways'), -1);
  assert.equal(pickTarget(box(0, 0, 0, 0), grid, 'right'), -1);
});

test('pickNearest finds the closest usable rect', () => {
  const list = [box(0, 0, 0, 0), box(300, 0), box(120, 10)];
  assert.equal(pickNearest(box(0, 0), list), 2);
  assert.equal(pickNearest(null, list), 1);
  assert.equal(pickNearest(box(0, 0), []), -1);
});
