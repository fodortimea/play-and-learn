import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CREATURES, LEVELS, PIECE_PARTS, HINT_FEATURES, creatureById, DRAWN, ART, isDrawn, drawnCreatures } from '../../js/games/dino-data.js';
import {
  pickCreatures, pickMixedSet, piecesFor, makeDigSite, wiggleCandidate, hintSlot,
  initialOrientations, turn, flip, canPlace, mixedHint, distinguishable, planSession, cleanStages, pieceFit, dirtVariant,
} from '../../js/games/dino-logic.js';

function seeded(seed) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}
const SEEDS = 200;

test('data: 19 unique lowercase ascii ids, batches 6/7/6', () => {
  assert.equal(CREATURES.length, 19);
  assert.equal(new Set(CREATURES.map((c) => c.id)).size, 19);
  for (const c of CREATURES) assert.match(c.id, /^[a-z]+$/);
  assert.deepEqual([1, 2, 3].map((l) => CREATURES.filter((c) => c.level === l).length), [6, 7, 6]);
  assert.equal(creatureById('trex').id, 'trex');
  assert.equal(creatureById('nope'), null);
});

test('data: pieces, keys and parts follow the plan', () => {
  for (const c of CREATURES) {
    assert.equal(c.pieces.l1.length, 3, c.id);
    assert.equal(c.pieces.l2.length, 5, c.id);
    for (const [set, list] of Object.entries(c.pieces)) {
      assert.equal(new Set(list.map((p) => p.id)).size, list.length, `${c.id} ${set} ids unique`);
      for (const p of list) {
        assert.match(p.id, new RegExp(`^${set}-[a-z-]+$`));
        assert.ok(PIECE_PARTS.includes(p.part), p.part);
        assert.equal(p.hint, `dino.hint.${p.part}`);
      }
    }
    assert.deepEqual(c.keys, { name: `dino.name.${c.id}`, size: `dino.size.${c.id}`, fact: `dino.fact.${c.id}`, real: `dino.real.${c.id}` });
    assert.ok([1, 2, 3].includes(c.size));
  }
});

test('data: exactly three levels, matching the plan table', () => {
  assert.equal(LEVELS.length, 3);
  assert.deepEqual(LEVELS.map((l) => [l.cols, l.rows]), [[4, 3], [5, 3], [6, 4]]);
  assert.deepEqual(LEVELS.map((l) => l.brushes), [2, 3, 3]);
  assert.deepEqual(LEVELS.map((l) => l.mode), ['A', 'A', 'B']);
  for (const l of LEVELS) {
    const n = CREATURES[0].pieces[l.pieceSet].length;
    const need = l.mode === 'B' ? n * l.mixedCount : n;
    assert.ok(need + l.rocks <= l.cols * l.rows, 'field fits the pieces');
  }
});

test('pickCreatures: distinct, from the level pool, avoids recent', () => {
  for (let seed = 1; seed <= SEEDS; seed++) {
    for (const level of [1, 2]) {
      const rng = seeded(seed);
      const recent = pickCreatures(level, rng, [], CREATURES).map((c) => c.id);
      const next = pickCreatures(level, rng, recent, CREATURES);
      assert.equal(next.length, 3);
      assert.equal(new Set(next.map((c) => c.id)).size, 3);
      assert.ok(next.every((c) => LEVELS[level - 1].batches.includes(c.level)));
      assert.ok(next.every((c) => !recent.includes(c.id)), 'no immediate repeats');
    }
  }
  assert.ok(pickCreatures(1, seeded(1), [], CREATURES).every((c) => c.level === 1));
});

test('pickCreatures: when everything is recent it still returns creatures; level 3 gives the mixed set', () => {
  const all = CREATURES.filter((c) => c.level === 1).map((c) => c.id);
  assert.equal(pickCreatures(1, seeded(3), all, CREATURES).length, 3);
  const mixed = pickCreatures(3, seeded(3), [], CREATURES);
  assert.equal(mixed.length, LEVELS[2].mixedCount);
  assert.throws(() => pickCreatures(4, seeded(1)));
});

test('pickMixedSet: 2 or 3 creatures, always distinguishable, avoids recent', () => {
  for (let seed = 1; seed <= SEEDS; seed++) {
    for (const count of [2, 3]) {
      const set = pickMixedSet(seeded(seed), count, [], CREATURES);
      assert.equal(set.length, count);
      assert.equal(new Set(set.map((c) => c.id)).size, count);
      for (let i = 0; i < set.length; i++) for (let j = i + 1; j < set.length; j++) assert.ok(distinguishable(set[i], set[j]), `${set[i].id} vs ${set[j].id}`);
    }
    const recent = pickMixedSet(seeded(seed), 2, [], CREATURES).map((c) => c.id);
    assert.ok(pickMixedSet(seeded(seed + 1000), 2, recent, CREATURES).every((c) => !recent.includes(c.id)));
  }
  assert.throws(() => pickMixedSet(seeded(1), 4));
  const d = (x, y) => distinguishable(creatureById(x), creatureById(y));
  assert.equal(d('smilodon', 'cavebear'), false);
  assert.equal(d('trex', 'allosaurus'), false);
  assert.equal(d('trex', 'iguanodon'), false);
  assert.equal(d('diplodocus', 'brachiosaurus'), false);
  assert.equal(d('trex', 'mammoth'), true);
});

test('piecesFor: unique keys across a mixed dig', () => {
  const a = creatureById('trex');
  const b = creatureById('mammoth');
  const all = [...piecesFor(a, 'l2'), ...piecesFor(b, 'l2')];
  assert.equal(all.length, 10);
  assert.equal(new Set(all.map((p) => p.key)).size, 10);
  assert.equal(piecesFor(a, 'l1').length, 3);
});

test('makeDigSite: no overlaps, inside the field, rocks per level', () => {
  for (const cfg of LEVELS) {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const creatures = cfg.mode === 'B' ? pickMixedSet(seeded(seed), cfg.mixedCount, [], CREATURES) : [creatureById('trex')];
      const pieces = creatures.flatMap((c) => piecesFor(c, cfg.pieceSet));
      const minGap = 0.5 / Math.max(cfg.cols, cfg.rows) * 0.9;
      const site = makeDigSite(pieces, seeded(seed), { cols: cfg.cols, rows: cfg.rows, rocks: cfg.rocks, minGap });
      assert.equal(site.pieces.length, pieces.length);
      assert.equal(site.rocks.length, cfg.rocks);
      const tiles = [...site.pieces, ...site.rocks].map((t) => `${t.col},${t.row}`);
      assert.equal(new Set(tiles).size, tiles.length, 'one thing per tile');
      for (const p of site.pieces) {
        assert.ok(p.x > 0 && p.x < 1 && p.y > 0 && p.y < 1);
        assert.ok(Math.floor(p.x * cfg.cols) === p.col && Math.floor(p.y * cfg.rows) === p.row, 'centre stays in its tile');
      }
      for (let i = 0; i < site.pieces.length; i++) for (let j = i + 1; j < site.pieces.length; j++) {
        const d = Math.hypot(site.pieces[i].x - site.pieces[j].x, site.pieces[i].y - site.pieces[j].y);
        assert.ok(d >= minGap, `gap ${d} < ${minGap}`);
      }
      assert.ok(site.pieces.every((p) => !('peek' in p)), 'no bone tip is marked');
    }
  }
});

test('makeDigSite: default gap holds and bad input is rejected', () => {
  const pieces = piecesFor(creatureById('trex'), 'l2');
  const site = makeDigSite(pieces, seeded(5), { cols: 5, rows: 3 });
  assert.equal(site.rocks.length, 0);
  assert.throws(() => makeDigSite(pieces, seeded(5), { cols: 2, rows: 2 }));
  assert.throws(() => makeDigSite(pieces, seeded(5), { cols: 5, rows: 3, minGap: 1 }));
});

test('no level shows bone tips', () => {
  for (const cfg of LEVELS) assert.ok(!('peek' in cfg), `level ${cfg.level} has no peek setting`);
});

test('wiggleCandidate: threshold comes from the level, hint is always a hidden bone tile', () => {
  const [l1, l2, l3] = [1, 2, 3].map((n) => LEVELS.find((c) => c.level === n));
  assert.equal(l1.wiggleAfter, 2);
  assert.equal(l2.wiggleAfter, 3);
  assert.equal(l3.wiggleAfter, 3);
  const pieces = piecesFor(creatureById('trex'), 'l1');
  const site = makeDigSite(pieces, seeded(2), { cols: 4, rows: 3 });
  assert.equal(wiggleCandidate(site, [], 1, seeded(1), l1.wiggleAfter), null);
  assert.ok(site.pieces.includes(wiggleCandidate(site, [], 2, seeded(1), l1.wiggleAfter)));
  assert.equal(wiggleCandidate(site, [], 2, seeded(1), l2.wiggleAfter), null);
  assert.ok(site.pieces.includes(wiggleCandidate(site, [], 3, seeded(1), l2.wiggleAfter)));
  const opened = site.pieces.slice(0, 2).map((p) => ({ col: p.col, row: p.row }));
  for (let seed = 1; seed <= 50; seed++) assert.equal(wiggleCandidate(site, opened, 5, seeded(seed), 2), site.pieces[2]);
  assert.equal(wiggleCandidate(site, site.pieces, 9, seeded(1), 2), null);
});

test('hintSlot finds the right slot or null', () => {
  const p = piecesFor(creatureById('trex'), 'l1')[0];
  const slots = [{ creatureId: 'trex', id: 'l1-tail' }, { creatureId: 'trex', id: 'l1-head' }, { creatureId: 'mammoth', id: 'l1-head' }];
  assert.equal(hintSlot(p, slots), slots[1]);
  assert.equal(hintSlot(p, []), null);
  assert.equal(hintSlot(p, null), null);
});

test('initialOrientations: upright at level 1, counts follow the table', () => {
  for (let seed = 1; seed <= SEEDS; seed++) {
    assert.ok(initialOrientations(1, 3, seeded(seed)).every((o) => o.rotation === 0 && !o.mirrored));
    const l2 = initialOrientations(2, 5, seeded(seed));
    const t2 = l2.filter((o) => o.rotation !== 0 || o.mirrored).length;
    assert.ok(t2 >= 1 && t2 <= 2 && l2.every((o) => !o.mirrored));
    const l3 = initialOrientations(3, 10, seeded(seed));
    const t3 = l3.filter((o) => o.rotation !== 0 || o.mirrored).length;
    assert.ok(t3 >= 2 && t3 <= 3);
    assert.ok(l3.every((o) => [0, 90, 180, 270].includes(o.rotation)));
  }
  const seen = new Set();
  for (let seed = 1; seed <= SEEDS; seed++) initialOrientations(3, 10, seeded(seed)).forEach((o) => seen.add(o.mirrored));
  assert.equal(seen.size, 2, 'mirroring does occur at level 3');
  assert.equal(initialOrientations(2, 1, seeded(1)).length, 1);
});

test('turn and flip', () => {
  let o = { rotation: 0, mirrored: false };
  for (let i = 0; i < 4; i++) o = turn(o);
  assert.deepEqual(o, { rotation: 0, mirrored: false });
  assert.deepEqual(turn({ rotation: 270, mirrored: true }), { rotation: 0, mirrored: true });
  assert.equal(flip(flip(o)).mirrored, false);
});

test('canPlace: reasons, and tolerance on level 1', () => {
  const [head, body] = piecesFor(creatureById('trex'), 'l2');
  const slot = (c, p) => ({ creatureId: c, id: p.id });
  assert.deepEqual(canPlace(head, slot('trex', head), { level: 2 }), { ok: true, reason: null });
  assert.equal(canPlace(head, slot('trex', body), { level: 2 }).reason, 'slot');
  assert.equal(canPlace(head, slot('mammoth', head), { level: 3 }).reason, 'creature');
  const turned = { ...head, rotation: 90 };
  assert.equal(canPlace(turned, slot('trex', head), { level: 1 }).ok, true, 'easy level ignores orientation');
  assert.equal(canPlace(turned, slot('trex', head), { level: 2 }).reason, 'turn');
  assert.equal(canPlace({ ...head, mirrored: true }, slot('trex', head), { level: 3 }).reason, 'turn');
  assert.equal(canPlace({ ...head, rotation: 360 }, slot('trex', head), { level: 2 }).ok, true);
  assert.equal(canPlace(head, slot('trex', head)).ok, true);
});

test('mixedHint: feature, then size, then part; every key is a known pattern', () => {
  const mam = creatureById('mammoth');
  const rex = creatureById('trex');
  const vel = creatureById('velociraptor');
  const skull = (c) => piecesFor(c, 'l2')[0];
  const part = (c, name) => piecesFor(c, 'l2').find((p) => p.part === name);
  assert.equal(mixedHint(skull(mam), rex), 'dino.hint.mixed.tusks');
  assert.equal(mixedHint(part(creatureById('mammoth'), 'body'), vel), 'dino.hint.mixed.too-big');
  assert.equal(mixedHint(part(vel, 'body'), rex), 'dino.hint.mixed.too-small');
  assert.equal(mixedHint(part(rex, 'tail'), creatureById('iguanodon')), 'dino.hint.tail');
  assert.equal(mixedHint(part(creatureById('spinosaurus'), 'sail'), creatureById('stegosaurus')), 'dino.hint.mixed.sail');
  const ok = /^dino\.hint\.(mixed\.(too-big|too-small|tusks|sail|wings|flippers)|[a-z-]+)$/;
  for (let seed = 1; seed <= SEEDS; seed++) {
    const [a, b] = pickMixedSet(seeded(seed), 2, [], CREATURES);
    for (const p of piecesFor(a, 'l2')) {
      const key = mixedHint(p, b);
      assert.match(key, ok);
      if (key.includes('mixed.') && !/too-/.test(key)) assert.ok(HINT_FEATURES[key.split('.').pop()]);
    }
  }
});

test('pickMixedSet: every pair and triple is pairwise distinguishable, with a usable hint', () => {
  for (let seed = 1; seed <= 500; seed++) {
    for (const count of [2, 3]) {
      const set = pickMixedSet(seeded(seed), count, [], CREATURES);
      assert.equal(set.length, count);
      for (const a of set) for (const b of set) {
        if (a === b) continue;
        assert.ok(distinguishable(a, b), `${a.id} vs ${b.id}`);
        for (const p of piecesFor(a, 'l2')) assert.match(mixedHint(p, b), /^dino\.hint\./);
      }
    }
  }
});

// ---- only drawn creatures are playable ----

const DRAWN_IDS = ['trex', 'smilodon', 'brachiosaurus', 'stegosaurus', 'mammoth', 'pteranodon'];

test('drawn: only creatures with art; every drawn id exists', () => {
  assert.deepEqual([...DRAWN].sort(), [...DRAWN_IDS].sort());
  assert.deepEqual(drawnCreatures().map((c) => c.id).sort(), [...DRAWN_IDS].sort());
  assert.ok(isDrawn(creatureById('trex')) && !isDrawn(creatureById('diplodocus')) && !isDrawn(null));
  for (const id of DRAWN) assert.ok(creatureById(id), id);
  assert.equal(ART.trex.photo, true);
});

test('drawn: the piece ids the data names are exactly the l1/l2 groups in each skeleton svg, and life and photo exist', async () => {
  const { readFileSync, existsSync } = await import('node:fs');
  const root = new URL('../../', import.meta.url);
  for (const id of DRAWN) {
    const svg = readFileSync(new URL(`assets/dino/${id}-skeleton.svg`, root), 'utf8');
    for (const set of ['l1', 'l2']) {
      const inFile = [...svg.matchAll(new RegExp(`<g[^>]*\\bid="(${set}-[a-z-]+)"`, 'g'))].map((m) => m[1]).sort();
      const inData = creatureById(id).pieces[set].map((p) => p.id).sort();
      assert.deepEqual(inFile, inData, `${id} ${set}: svg groups vs data`);
    }
    for (const g of ['body-outline', 'full-bones', 'board']) assert.ok(svg.includes(`id="${g}"`), `${id}: ${g}`);
    assert.ok(existsSync(new URL(`assets/dino/${id}-life.svg`, root)), `${id} life look`);
    assert.equal(existsSync(new URL(`assets/dino/photos/${id}.webp`, root)), !!ART[id].photo, `${id} photo flag matches the file`);
  }
});

test('picking with the default pool uses only drawn creatures and never crashes', () => {
  for (let seed = 1; seed <= 50; seed++) {
    for (const level of [1, 2, 3]) {
      const picked = pickCreatures(level, seeded(seed));
      assert.ok(picked.length >= 1 && picked.every((c) => DRAWN.includes(c.id)), `level ${level}`);
    }
    const set = pickMixedSet(seeded(seed), 2);
    assert.equal(set.length, 2);
    assert.ok(set.every((c) => DRAWN.includes(c.id)));
  }
  assert.deepEqual(pickCreatures(1, seeded(1), [], []), []);
});

test('planSession: level 3 plays mode A until two distinguishable creatures are drawn, then mode B', () => {
  const a = planSession(3, seeded(1), [], ['trex'].map(creatureById));
  assert.equal(a.mode, 'A');
  assert.deepEqual(a.sets.map((s) => s.map((c) => c.id)), [['trex']]);
  for (let seed = 1; seed <= 50; seed++) {
    const d = planSession(3, seeded(seed));
    assert.equal(d.mode, 'B', 'six drawn creatures: a mixed dig');
    assert.ok(d.sets[0].length === 2 && d.sets[0].every((c) => DRAWN.includes(c.id)));
  }
  const two = ['trex', 'mammoth'].map(creatureById);
  for (let seed = 1; seed <= 50; seed++) {
    const b = planSession(3, seeded(seed), [], two);
    assert.equal(b.mode, 'B');
    assert.equal(b.sets.length, 1);
    assert.equal(b.sets[0].length, 2);
  }
  const same = ['trex', 'allosaurus'].map(creatureById);
  assert.equal(planSession(3, seeded(1), [], same).mode, 'A', 'two look-alikes are not a mixed dig');
  const l1 = planSession(1, seeded(1), [], CREATURES);
  assert.equal(l1.mode, 'A');
  assert.equal(l1.sets.length, 3);
  assert.equal(planSession(2, seeded(1), [], [creatureById('trex')]).sets.length, 1, 'fewer creatures than rounds: use what exists');
  assert.equal(planSession(1, seeded(1), [], []).sets.length, 0);
});

test('mode B dig and board work end to end with two drawn creatures', () => {
  const two = ['trex', 'mammoth'].map(creatureById);
  for (let seed = 1; seed <= 100; seed++) {
    const plan = planSession(3, seeded(seed), [], two);
    const pieces = plan.sets[0].flatMap((c) => piecesFor(c, LEVELS[2].pieceSet));
    const site = makeDigSite(pieces, seeded(seed), { cols: 6, rows: 4, rocks: 2 });
    assert.equal(site.pieces.length, 10);
    const slots = pieces.map((p) => ({ creatureId: p.creatureId, id: p.id }));
    for (const p of pieces) {
      assert.equal(canPlace(p, hintSlot(p, slots), { level: 3 }).ok, true);
      const other = plan.sets[0].find((c) => c.id !== p.creatureId);
      assert.equal(canPlace(p, { creatureId: other.id, id: p.id }, { level: 3 }).reason, 'creature');
      assert.match(mixedHint(p, other), /^dino\.hint\./);
    }
  }
});

test('cleanStages: one stage per brush press, full first, light last', () => {
  assert.deepEqual(cleanStages(2), ['full', 'light']);
  assert.deepEqual(cleanStages(3), ['full', 'mid', 'light']);
  assert.deepEqual(cleanStages(1), ['full']);
  for (const l of LEVELS) assert.equal(cleanStages(l.brushes).length, l.brushes);
});

test('pieceFit: the turned figure always stays inside its tile', () => {
  for (const ar of [0.3, 0.7, 1, 1.4, 2.2, 3.5, 5]) {
    for (const rot of [0, 90, 180, 270, 360]) {
      const { tw, fw, fh } = pieceFit(ar, rot);
      const quarter = (rot / 90) % 2 === 1;
      const [shownW, shownH] = quarter ? [fh, fw] : [fw, fh];
      assert.ok(tw >= 1 && tw <= 2.2);
      assert.ok(shownW <= tw + 1e-9 && shownH <= 1 + 1e-9, `${ar} ${rot}: ${shownW}x${shownH} in ${tw}x1`);
      assert.ok(Math.abs(fw / fh - ar) < 1e-9, 'aspect kept');
    }
  }
  assert.deepEqual([0, 1, 2, 3, 4].map(dirtVariant), [1, 2, 3, 1, 2]);
});
