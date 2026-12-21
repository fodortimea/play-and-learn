import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  KINDS, TRAIT_KINDS, LEAD_KINDS, LEVELS, PLACES, TIMES, FOODS, FAMILIES, POOLS, NO_SOUND, ANIMALS, FLOW_KEYS,
  animalById, valueOf, membersOf, poolOf, hintLineKey, clueLineKey, valueLineKey, DRAWN_COVERS, allLineKeys,
  facePosition,
} from '../../js/games/animals-data.js';
import {
  suspectCandidates, canBeTarget, suspects, buildCase, caseTargets, pickCases, judge, fitsClue, hintDue, newFactMemory, pickFact,
} from '../../js/games/animals-logic.js';

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}
const ID = /^[a-z]+(-[a-z]+)*$/;
const KEY = /^an\.[a-z0-9]+(-[a-z0-9]+)*(\.[a-z0-9]+(-[a-z0-9]+)*)*$/;
const PATH = /^assets\/animals\/[a-z0-9\-/.]+$/;
const CODE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SEEDS = 2000;
const L12 = [1, 2];

const inPool = (target, other) => poolOf(animalById(target).family).includes(animalById(other).family);
const ids = (list) => list.map((a) => a.id);
const levelKinds = (level) => LEVELS[level - 1].kinds;

// ---- data ----

test('data: every animal has a face point (x, y percent) inside the reveal photo', () => {
  for (const a of ANIMALS) {
    assert.ok(Array.isArray(a.face) && a.face.length === 2, `${a.id} face`);
    for (const v of a.face) assert.ok(Number.isFinite(v) && v >= 0 && v <= 100, `${a.id} face ${v}`);
  }
});

test('data: 62 unique animals, ids and fields well-formed', () => {
  assert.equal(ANIMALS.length, 62);
  assert.equal(new Set(ids(ANIMALS)).size, 62);
  for (const a of ANIMALS) {
    assert.match(a.id, ID);
    assert.ok(FAMILIES.includes(a.family), `${a.id} family`);
    assert.ok(PLACES.includes(a.place), `${a.id} place`);
    assert.equal(a.image, `assets/animals/photo/${a.id}.jpg`);
    assert.equal(a.reveal, `assets/animals/reveal/${a.id}.jpg`);
    assert.equal(a.nameKey, `an.animal.${a.id}`);
    assert.equal(a.factKey, `an.fact.${a.id}`);
    assert.deepEqual(a.factKeys, [a.factKey, ...[1, 2, 3, 4].map((n) => `an.fact.${a.id}.${n}`)]);
    assert.equal(animalById(a.id), a);
    assert.equal(a.clues.where.value, a.place);
  }
  assert.throws(() => animalById('unicorn'));
});

test('data: families have the sizes of the design (and every family has members)', () => {
  const sizes = Object.fromEntries(FAMILIES.map((f) => [f, membersOf(f).length]));
  assert.deepEqual(sizes, {
    'farm-birds': 5, 'wild-birds': 11, hooves: 11, 'dog-family': 5, 'cat-family': 4, paws: 4, 'small-mammals': 6,
    'sea-animals': 8, 'big-animals': 4, 'jungle-animals': 3, 'water-animals': 1,
  });
  for (const f of FAMILIES) assert.ok(membersOf(f).length > 0, f);
  for (const pool of POOLS) for (const f of pool) assert.ok(FAMILIES.includes(f), f);
  const flat = POOLS.flat();
  assert.equal(new Set(flat).size, flat.length, 'a family belongs to at most one pool');
  assert.deepEqual(poolOf('hooves'), ['hooves']);
  assert.deepEqual(poolOf('dog-family'), ['paws', 'dog-family', 'cat-family']);
});

test('data: every animal has a shadow and a where; clue values are valid codes and kinds are known', () => {
  for (const a of ANIMALS) {
    assert.deepEqual(Object.keys(a.clues).filter((k) => !KINDS.includes(k)), [], a.id);
    assert.ok(a.clues.shadow && a.clues.where, `${a.id} needs shadow and where`);
    assert.equal(a.clues.shadow.value, a.id);
    assert.ok(PLACES.includes(a.clues.where.value));
    if (a.clues.time) assert.ok(TIMES.includes(a.clues.time.value), a.id);
    if (a.clues.food) assert.ok(FOODS.includes(a.clues.food.value), `${a.id} food ${a.clues.food.value}`);
    for (const [kind, c] of Object.entries(a.clues)) {
      assert.match(c.value, CODE, `${a.id} ${kind} value`);
      assert.equal(valueOf(a, kind), c.value);
    }
    assert.equal(valueOf(a, 'sound'), NO_SOUND.includes(a.id) ? null : a.id);
    assert.equal(a.sound, NO_SOUND.includes(a.id) ? undefined : `assets/animals/sound/${a.id}.m4a`);
  }
  for (const id of NO_SOUND) assert.ok(animalById(id), `NO_SOUND lists a real animal: ${id}`);
});

test('data: sound clips on disk correspond exactly to the animals that are not in NO_SOUND', async () => {
  const { readdirSync } = await import('node:fs');
  const onDisk = readdirSync(new URL('../../assets/animals/sound/', import.meta.url))
    .filter((f) => f.endsWith('.m4a')).map((f) => f.slice(0, -4)).sort();
  const expected = ANIMALS.filter((a) => !NO_SOUND.includes(a.id)).map((a) => a.id).sort();
  assert.deepEqual(onDisk, expected);
});

test('data: every asset path follows the design naming (lowercase, no spaces)', () => {
  for (const a of ANIMALS) {
    const want = {
      sound: `assets/animals/sound/${a.id}.m4a`,
      shadow: `assets/animals/shadow/${a.id}.svg`,
      foot: `assets/animals/foot/${a.id}.svg`,
      cover: `assets/animals/cover/${a.id}.${DRAWN_COVERS.includes(a.id) ? 'svg' : 'jpg'}`,
    };
    for (const [kind, c] of Object.entries(a.clues)) {
      assert.match(c.asset, PATH, `${a.id} ${kind}`);
      assert.equal(c.asset, c.asset.toLowerCase());
      assert.ok(!/\s/.test(c.asset));
      if (want[kind]) assert.equal(c.asset, want[kind]);
      if (kind === 'food') assert.equal(c.asset, `assets/animals/food/${c.value}.svg`);
      if (kind === 'where') assert.equal(c.asset, `assets/animals/where/${c.value}.svg`);
      if (kind === 'time') assert.equal(c.asset, `assets/animals/time/${c.value}.svg`);
      if (kind === 'home') assert.equal(c.asset, `assets/animals/home/${c.value}.svg`);
    }
    assert.match(a.image, PATH);
    assert.match(a.reveal, PATH);
  }
});

const DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const onDisk = (rel) => existsSync(join(DIR, rel));
const filesIn = (sub) => readdirSync(join(DIR, 'assets/animals', sub)).filter((n) => !n.startsWith('.') && n !== 'CLAUDE.md').map((n) => `assets/animals/${sub}/${n}`);

test('assets: every file an animal references exists on disk', () => {
  const missing = [];
  for (const a of ANIMALS) {
    for (const p of [a.image, a.reveal, ...Object.values(a.clues).map((c) => c.asset)]) if (!onDisk(p)) missing.push(`${a.id}: ${p}`);
  }
  for (const p of ['puppy.svg', 'puppy-happy.svg']) if (!onDisk(`assets/animals/${p}`)) missing.push(p);
  assert.deepEqual(missing, []);
});

test('assets: no orphans in photo, reveal, cover, home and food (every file is referenced)', () => {
  const used = new Set();
  for (const a of ANIMALS) {
    used.add(a.image);
    used.add(a.reveal);
    for (const c of Object.values(a.clues)) used.add(c.asset);
  }
  const orphans = [];
  for (const sub of ['photo', 'reveal', 'cover', 'home', 'food']) for (const f of filesIn(sub)) if (!used.has(f)) orphans.push(f);
  assert.deepEqual(orphans, []);
});

test('data: every place, food and time is used by some animal, and every family has contrast for shadows', () => {
  for (const p of PLACES) assert.ok(ANIMALS.some((a) => a.place === p), `place ${p} unused`);
  for (const f of FOODS) assert.ok(ANIMALS.some((a) => valueOf(a, 'food') === f), `food ${f} unused`);
  for (const t of TIMES) assert.ok(ANIMALS.some((a) => valueOf(a, 'time') === t), `time ${t} unused`);
  assert.equal(new Set(FOODS).size, FOODS.length);
});

test('data: LEVELS table', () => {
  assert.equal(LEVELS.length, 3);
  assert.deepEqual(LEVELS.map((l) => l.cases), [6, 5, 4]);
  assert.deepEqual(LEVELS.map((l) => l.suspects), [3, 4, 4]);
  assert.deepEqual(LEVELS.map((l) => l.hintAfter), [2, 3, 3]);
  assert.deepEqual(LEVELS[0].kinds, ['sound', 'shadow']);
  assert.deepEqual(LEVELS[1].kinds, ['foot', 'cover', 'home', 'food']);
  assert.deepEqual(LEVELS[2].kinds, KINDS);
  assert.deepEqual(LEVELS.map((l) => l.clues), [[1, 1], [1, 1], [2, 3]]);
});

test('data: line keys are well-formed, unique, complete and only for what exists', () => {
  const keys = allLineKeys();
  assert.equal(new Set(keys).size, keys.length);
  for (const k of keys) assert.match(k, KEY);
  for (const k of FLOW_KEYS) assert.ok(keys.includes(k), k);
  for (const k of ['an.name', 'an.intro', 'an.case', 'an.look-again', 'an.listen-again', 'an.solved']) assert.ok(FLOW_KEYS.includes(k), k);
  for (const kind of LEAD_KINDS) assert.ok(keys.includes(`an.clue.${kind}`), kind);
  for (const a of ANIMALS) {
    assert.ok(keys.includes(a.nameKey) && keys.includes(a.factKey));
    for (const k of a.factKeys) assert.ok(keys.includes(k), k);
    for (const kind of TRAIT_KINDS) {
      assert.equal(keys.includes(`an.trait.${a.id}.${kind}`), Boolean(a.clues[kind]), `${a.id} trait ${kind}`);
    }
    for (const kind of Object.keys(a.clues)) assert.ok(keys.includes(hintLineKey(a, kind)), `${a.id} ${kind}`);
  }
  for (const f of FOODS) assert.ok(keys.includes(`an.food.${f}`), f);
  for (const p of PLACES) assert.ok(keys.includes(`an.where.${p}`), p);
  for (const t of TIMES) assert.ok(keys.includes(`an.time.${t}`), t);
  assert.equal(valueLineKey('where', 'farm'), 'an.where.farm');
  assert.equal(clueLineKey('where', 'farm'), 'an.where.farm');
  assert.equal(clueLineKey('time', 'night'), 'an.time.night');
  assert.equal(clueLineKey('foot', 'paw-claws'), 'an.clue.foot');
  assert.throws(() => hintLineKey(animalById('bat'), 'sound'));
  // a trait for a kind the animal lacks must not exist
  assert.ok(!keys.includes('an.trait.bat.sound'));
  assert.ok(keys.length === 427 + 62 * 4, `key count ${keys.length}`);
});

// ---- suspects (levels 1 and 2) ----

test('suspects: for every level 1/2 kind and every possible target: enough, same family/pool, exactly one fits', () => {
  for (const level of L12) {
    const need = LEVELS[level - 1].suspects;
    for (const kind of levelKinds(level)) {
      for (const a of ANIMALS) {
        if (!canBeTarget(a.id, kind, level)) continue;
        const { own, borrowed } = suspectCandidates(a.id, kind);
        assert.ok(own.length + borrowed.length >= need - 1, `${a.id} ${kind}`);
        for (let seed = 1; seed <= 6; seed++) {
          const list = suspects(a.id, kind, level, seeded(seed));
          assert.equal(list.length, need);
          assert.equal(new Set(list).size, need, 'distinct');
          assert.ok(list.includes(a.id), 'target among the suspects');
          const tv = valueOf(a, kind);
          const fitting = list.filter((id) => valueOf(animalById(id), kind) === tv);
          assert.deepEqual(fitting, [a.id], `${a.id} ${kind}: exactly one fits`);
          for (const id of list) {
            assert.ok(valueOf(animalById(id), kind) !== null, `${id} has a ${kind} value`);
            assert.ok(inPool(a.id, id), `${id} is in the pool of ${a.id}`);
          }
          // own family first: borrow only when the family cannot fill the cards
          const sameFamily = list.filter((id) => animalById(id).family === a.family).length;
          if (own.length >= need - 1) assert.equal(sameFamily, need, `${a.id} ${kind} stays in its family`);
          else assert.equal(sameFamily, 1 + own.length, `${a.id} ${kind} uses all own, then borrows`);
        }
      }
    }
  }
});

test('suspects: footprints of the paws pool stay in paws, dog family and cat family; sea and warm pools as documented', () => {
  const s = suspects('wolf', 'foot', 2, seeded(3));
  for (const id of s) assert.ok(['paws', 'dog-family', 'cat-family'].includes(animalById(id).family), id);
  assert.ok(!s.some((id) => valueOf(animalById(id), 'foot') === 'paw-claws' && id !== 'wolf'), 'no other canid paw against the wolf');
  const f = suspects('frog', 'foot', 2, seeded(3));
  for (const id of f) assert.ok(['water-animals', 'sea-animals'].includes(animalById(id).family), id);
  const m = suspects('monkey', 'shadow', 1, seeded(3));
  for (const id of m) assert.ok(['jungle-animals', 'big-animals'].includes(animalById(id).family), id);
});

test('suspects: same-type look-alikes are never suspects against each other', () => {
  for (let seed = 1; seed <= 50; seed++) {
    assert.ok(!suspects('horse', 'foot', 2, seeded(seed)).includes('donkey'));
    assert.ok(!suspects('donkey', 'foot', 2, seeded(seed)).includes('horse'));
    assert.ok(!suspects('bear', 'foot', 2, seeded(seed)).some((id) => ['badger', 'polar-bear'].includes(id)));
    assert.ok(!suspects('magpie', 'cover', 2, seeded(seed)).includes('stork'));
  }
});

test('suspects: throws when there are not enough, or the target lacks the kind', () => {
  assert.throws(() => suspects('squirrel', 'sound', 1, seeded(1)) && null, /too few/, 'squirrel has one sound relative only');
  assert.throws(() => suspects('bat', 'sound', 1, seeded(1)), /too few/);
  assert.throws(() => suspects('frog', 'home', 2, seeded(1)), /too few/);
  assert.throws(() => suspects('cow', 'sound', 4, seeded(1)), /level/);
  assert.equal(canBeTarget('bat', 'sound', 1), false);
  assert.equal(canBeTarget('cow', 'sound', 1), true);
});

test('suspects: deterministic for a given rng seed', () => {
  assert.deepEqual(suspects('cow', 'foot', 2, seeded(9)), suspects('cow', 'foot', 2, seeded(9)));
});

test('coverage: every animal can be a target at level 1 and 2 (for at least one kind); thin pairs are the inherent ones', () => {
  for (const level of L12) {
    const targets = caseTargets(level);
    const missing = ids(ANIMALS).filter((id) => !targets.includes(id));
    assert.deepEqual(missing, [], `level ${level}: animals that can never be a target`);
  }
  // inherent: a family without enough members that have the clue (documented in the report, not a data mistake)
  const cannot = (kind, level) => ids(ANIMALS).filter((id) => valueOf(animalById(id), kind) !== null && !canBeTarget(id, kind, level));
  assert.deepEqual(cannot('shadow', 1), []);
  assert.deepEqual(cannot('foot', 2), []);
  assert.deepEqual(cannot('cover', 2), []);
  assert.deepEqual(cannot('food', 2), []);
  assert.deepEqual(cannot('sound', 1).sort(), ['hedgehog']); // squirrel left this list: it has no sound clip any more
  assert.deepEqual(cannot('home', 2).sort(), ['cow', 'crocodile', 'donkey', 'frog', 'goat', 'horse', 'parrot', 'penguin', 'sea-turtle', 'sheep']); // the five stable animals share one home, only the pig differs
});

// ---- buildCase ----

function checkCase(c, level) {
  const cfg = LEVELS[level - 1];
  assert.equal(c.level, level);
  assert.equal(c.suspects.length, cfg.suspects);
  assert.equal(new Set(c.suspects).size, cfg.suspects, 'suspects distinct');
  assert.ok(c.suspects.includes(c.target), 'target among suspects');
  assert.ok(c.clues.length >= cfg.clues[0] && c.clues.length <= cfg.clues[1]);
  const kinds = c.clues.map((x) => x.kind);
  assert.equal(new Set(kinds).size, kinds.length, 'clue kinds distinct');
  const target = animalById(c.target);
  for (const clue of c.clues) {
    assert.ok(cfg.kinds.includes(clue.kind));
    assert.equal(clue.value, valueOf(target, clue.kind));
    assert.equal(clue.asset, target.clues[clue.kind].asset);
    assert.equal(clue.lineKey, clueLineKey(clue.kind, clue.value));
    assert.match(clue.lineKey, KEY);
  }
  for (const id of c.suspects) {
    assert.ok(inPool(c.target, id), `${id} in pool of ${c.target}`);
    for (const k of kinds) assert.ok(valueOf(animalById(id), k) !== null, `${id} has ${k}`);
  }
  // the elimination chain
  let remaining = c.suspects.slice();
  c.clues.forEach((clue, i) => {
    const fitting = remaining.filter((id) => fitsClue(id, clue));
    assert.ok(fitting.includes(c.target), 'the target always fits');
    if (i === 0 && cfg.clues[1] > 1) {
      assert.ok(fitting.length >= 2, `at least 2 fit clue 1 (${c.target}: ${fitting})`);
      assert.ok(fitting.length < c.suspects.length, 'clue 1 rules out at least one');
    }
    if (i > 0) assert.ok(fitting.length < remaining.length, `clue ${i + 1} rules out someone (${c.target})`);
    remaining = fitting;
  });
  assert.deepEqual(remaining, [c.target], `only the target fits all clues (${c.target})`);
}

test('buildCase level 1 and 2: one clue, valid, over every target and kind', () => {
  for (const level of L12) {
    for (const a of ANIMALS) {
      for (const kind of levelKinds(level)) {
        if (!canBeTarget(a.id, kind, level)) {
          assert.throws(() => buildCase(a.id, level, seeded(1), kind));
          continue;
        }
        const c = buildCase(a.id, level, seeded(a.id.length + kind.length), kind);
        checkCase(c, level);
        assert.equal(c.clues[0].kind, kind);
      }
      const free = buildCase(a.id, level, seeded(5));
      checkCase(free, level);
    }
  }
});

const L3_TARGETS = caseTargets(3);

test('level 3: the animals that can be targets (only the frog has no relatives sharing any clue value)', () => {
  assert.deepEqual(ids(ANIMALS).filter((id) => !L3_TARGETS.includes(id)), ['frog']);
  assert.throws(() => buildCase('frog', 3, seeded(1)), /no level 3 case/);
});

// Every target is built ${SEEDS} / ${STRIDE} times over the seeds (keeps check.sh quick); ANIMALS_FULL=1 builds every target for every seed (about 70 s).
const STRIDE = process.env.ANIMALS_FULL ? 1 : 10;

test(`buildCase level 3: ${SEEDS} seeds, every possible target: unique answer, >=2 fit clue 1, every later clue rules one out`, () => {
  const seen2 = new Set();
  const seenKinds = new Set();
  let threes = 0;
  let twos = 0;
  const perTarget = new Map();
  for (let seed = 1; seed <= SEEDS; seed++) {
    L3_TARGETS.forEach((id, index) => {
      if ((index + seed) % STRIDE !== 0) return;
      const c = buildCase(id, 3, seeded(seed * 7919 + id.length));
      checkCase(c, 3);
      perTarget.set(id, (perTarget.get(id) || 0) + 1);
      if (c.clues.length === 3) threes++; else twos++;
      for (const x of c.clues) seenKinds.add(x.kind);
      seen2.add(`${id}:${c.clues.map((x) => x.kind).join()}:${c.suspects.slice().sort().join()}`);
    });
  }
  for (const id of L3_TARGETS) assert.ok(perTarget.get(id) >= SEEDS / STRIDE - 1, `${id} built ${perTarget.get(id)} times`);
  assert.ok(threes > 0 && twos > 0, 'both 2 and 3 clue cases occur');
  assert.deepEqual([...seenKinds].sort(), KINDS.slice().sort(), 'every kind appears as a clue');
  assert.ok(seen2.size > L3_TARGETS.length * 5, `variety: ${seen2.size} distinct cases`);
});

test('buildCase level 3: deterministic for a given rng, different for different seeds', () => {
  assert.deepEqual(buildCase('wolf', 3, seeded(11)), buildCase('wolf', 3, seeded(11)));
  const variants = new Set();
  for (let s = 1; s <= 40; s++) variants.add(JSON.stringify(buildCase('wolf', 3, seeded(s))));
  assert.ok(variants.size > 5);
});

test('buildCase level 3: suspects stay in the family unless it has to borrow', () => {
  const owned = ANIMALS.filter((a) => membersOf(a.family).length >= 4 && L3_TARGETS.includes(a.id));
  let sameFamilyCases = 0;
  let total = 0;
  for (const a of owned) {
    for (let s = 1; s <= 20; s++) {
      const c = buildCase(a.id, 3, seeded(s));
      total++;
      if (c.suspects.every((id) => animalById(id).family === a.family)) sameFamilyCases++;
    }
  }
  assert.ok(sameFamilyCases / total > 0.5, `most level 3 cases stay in one family (${sameFamilyCases}/${total})`);
});

// ---- pickCases ----

test('pickCases: every level over many seeds: right count, distinct targets, valid cases, varied families and kinds', () => {
  for (const level of [1, 2, 3]) {
    const cfg = LEVELS[level - 1];
    const seeds = level === 3 ? 400 : 1000;
    for (let seed = 1; seed <= seeds; seed++) {
      const cases = pickCases(level, seeded(seed));
      assert.equal(cases.length, cfg.cases);
      assert.equal(new Set(cases.map((c) => c.target)).size, cfg.cases, 'distinct targets');
      const families = cases.map((c) => animalById(c.target).family);
      assert.equal(new Set(families).size, cfg.cases, `level ${level} seed ${seed}: families vary ${families}`);
      cases.forEach((c) => checkCase(c, level));
      if (level < 3) {
        const kinds = cases.map((c) => c.clues[0].kind);
        for (const k of cfg.kinds) {
          const n = kinds.filter((x) => x === k).length;
          assert.ok(n >= Math.floor(cfg.cases / cfg.kinds.length) - 1 && n >= 1, `level ${level} kinds balanced: ${kinds}`);
        }
      }
    }
  }
});

test('pickCases: deterministic, and different seeds give different sessions', () => {
  assert.deepEqual(pickCases(2, seeded(4)), pickCases(2, seeded(4)));
  const firsts = new Set();
  for (let s = 1; s <= 60; s++) firsts.add(pickCases(1, seeded(s))[0].target);
  assert.ok(firsts.size > 15, `variety of first targets: ${firsts.size}`);
  assert.throws(() => pickCases(0, seeded(1)), /level/);
});

// ---- judge ----

test('judge: right pick, and wrong picks give the wrong animal\'s own line for the clue; every key is in allLineKeys', () => {
  const all = new Set(allLineKeys());
  for (const level of [1, 2, 3]) {
    const seeds = level === 3 ? 150 : 300;
    for (let seed = 1; seed <= seeds; seed++) {
      for (const c of pickCases(level, seeded(seed))) {
        for (const clue of c.clues) {
          assert.ok(all.has(clue.lineKey), `${clue.lineKey} (clue) is a known key`);
        }
        const right = judge(c, c.target);
        assert.equal(right.right, true);
        assert.equal(right.lineKey, 'an.solved');
        assert.equal(right.factKey, `an.fact.${c.target}`);
        assert.equal(right.nameKey, `an.animal.${c.target}`);
        assert.ok(all.has(right.factKey) && all.has(right.nameKey) && all.has(right.lineKey));
        for (const id of c.suspects.filter((x) => x !== c.target)) {
          const w = judge(c, id);
          assert.equal(w.right, false);
          assert.equal(w.nameKey, `an.animal.${id}`);
          assert.ok(all.has(w.nameKey) && all.has(w.lineKey), `${w.lineKey} is a known key`);
          const clue = c.clues[w.ruledOutBy];
          assert.ok(clue, 'ruledOutBy points at a clue');
          assert.equal(fitsClue(id, clue), false, 'the named clue is really not fitted');
          assert.ok(c.clues.slice(0, w.ruledOutBy).every((x) => fitsClue(id, x)), 'it is the first clue the animal fails');
          assert.equal(w.lineKey, hintLineKey(animalById(id), clue.kind));
          if (TRAIT_KINDS.includes(clue.kind)) assert.equal(w.lineKey, `an.trait.${id}.${clue.kind}`);
          else assert.equal(w.lineKey, `an.${clue.kind}.${valueOf(animalById(id), clue.kind)}`);
          if (level < 3) assert.equal(w.ruledOutBy, 0);
        }
      }
    }
  }
});

test('judge: a hand-built level 3 case names the clue the animal does not fit', () => {
  // find a case where some suspect fits clue 1 but not clue 2: the line must be about clue 2
  let found = false;
  for (let seed = 1; seed <= 200 && !found; seed++) {
    const c = buildCase('wolf', 3, seeded(seed));
    for (const id of c.suspects) {
      if (id !== c.target && fitsClue(id, c.clues[0]) && !fitsClue(id, c.clues[1])) {
        assert.equal(judge(c, id).ruledOutBy, 1);
        found = true;
      }
    }
  }
  assert.ok(found);
});

test('judge: throws for an animal that is not a suspect', () => {
  const c = buildCase('cow', 2, seeded(1), 'foot');
  const stranger = ANIMALS.find((a) => !c.suspects.includes(a.id)).id;
  assert.throws(() => judge(c, stranger), /not a suspect/);
});

test('hintDue: after hintAfter wrong picks in a row', () => {
  assert.deepEqual([0, 1, 2, 3].map((n) => hintDue(1, n)), [false, false, true, true]);
  assert.deepEqual([0, 2, 3].map((n) => hintDue(2, n)), [false, false, true]);
  assert.deepEqual([2, 3].map((n) => hintDue(3, n)), [false, true]);
  assert.throws(() => hintDue(4, 1), /level/);
});

test('facePosition: the face is centred where the photo allows, never past an edge', () => {
  const cut = 0.88;
  for (const [w, h] of [[390, 500], [820, 700], [1920, 1080], [1366, 768]]) {
    for (const a of ANIMALS) {
      const [px, py] = facePosition(a.face, w, h);
      assert.ok(px >= 0 && px <= 100 && py >= 0 && py <= 100, `${a.id} ${w}x${h}`);
      const scale = Math.max(w / (1600 * cut), h / (900 * cut));
      const rw = 1600 * cut * scale;
      const x = (px / 100) * (w - rw) + (a.face[0] / 100) * rw;   // where the face lands on the stage
      if (rw - w > 1) {
        assert.ok(Math.abs(x - w / 2) < 1 || px === 0 || px === 100, `${a.id} ${w}x${h}: centred or pinned`);
      }
    }
  }
  assert.deepEqual(facePosition([50, 50], 1600 * 0.88, 900 * 0.88), [50, 50]);   // exact fit: nothing to move
});

test('pickFact: five facts per animal, none repeated until all are told, then it starts over', () => {
  const rngs = [() => 0, () => 0.999, () => 0.5];
  for (const rng of rngs) {
    const mem = newFactMemory();
    for (const id of ['cow', 'fox']) {
      const all = animalById(id).factKeys;
      const told = [];
      for (let i = 0; i < 5; i++) told.push(pickFact(id, mem, rng));
      assert.deepEqual([...told].sort(), [...all].sort(), `${id}: all five, once each`);
      const again = pickFact(id, mem, rng);
      assert.ok(all.includes(again), 'after all five it starts over');
      assert.notEqual(again, told[4], 'the first fact of a new cycle is not the one told last');
    }
  }
});

test('pickFact: deterministic with the injected rng, memory is per animal', () => {
  const a = newFactMemory(), b = newFactMemory();
  const seq = [0.1, 0.7, 0.3, 0.9];
  const run = (mem) => { let i = 0; return [1, 2, 3, 4].map(() => pickFact('cow', mem, () => seq[i++ % seq.length])); };
  assert.deepEqual(run(a), run(b));
  const mem = newFactMemory();
  const first = pickFact('cow', mem, () => 0);
  assert.equal(first, 'an.fact.cow');
  assert.equal(pickFact('horse', mem, () => 0), 'an.fact.horse');   // another animal is unaffected
  assert.notEqual(pickFact('cow', mem, () => 0), first);
  assert.equal(pickFact('cow', newFactMemory(), () => 0), first);   // a new game run forgets
});

test('pickFact: the new cycle never opens with the last fact told, over many cycles', () => {
  let seed = 7;
  const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const mem = newFactMemory();
  let last = null;
  for (let i = 0; i < 200; i++) {
    const k = pickFact('owl', mem, rng);
    if (i % 5 === 0 && last) assert.notEqual(k, last);
    last = k;
  }
});
