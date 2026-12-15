import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, EXPERIMENTS, ITEMS, COLOR_TABLE, MIX_COLORS, JAR_HEX, FLOW_KEYS, allLineKeys, experimentById } from '../../js/games/lab-data.js';
import { pickExperiments, mixColors, benchChoices, judge, initialState, recipeOrderHint, wiggleCandidate } from '../../js/games/lab-logic.js';

function seeded(seed) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}
const SEEDS = 200;
const KEY = /^lab\.[a-z0-9]+(-[a-z0-9]+)*(\.[a-z0-9]+(-[a-z0-9]+)*)*$/;
const ID = /^[a-z]+(-[a-z]+)*$/;

const STAR1_ITEMS = ['jar-red', 'jar-yellow', 'jar-blue', 'jar-white', 'jar-black', 'apple', 'stone', 'nail', 'wooden-spoon', 'sunny-window', 'freezer', 'prism', 'wood-block'];
const STAR1_WORK = ['flask', 'tank', 'magnet', 'ice-dish', 'sunbeam'];
const STAR1_IDS = ['orange', 'green', 'purple', 'pink', 'light-blue', 'grey', 'float', 'magnet', 'melt', 'rainbow'];

test('data: 30 unique ids, 10 per level, ids and paths well-formed', () => {
  assert.equal(EXPERIMENTS.length, 30);
  assert.equal(new Set(EXPERIMENTS.map((e) => e.id)).size, 30);
  assert.deepEqual([1, 2, 3].map((l) => EXPERIMENTS.filter((e) => e.level === l).length), [10, 10, 10]);
  for (const e of EXPERIMENTS) {
    assert.match(e.id, ID);
    assert.equal(typeof e.grownup, 'boolean');
    assert.equal(e.order.image, `assets/lab/goal/${e.id}.svg`);
    assert.equal(e.order.line, `lab.order.${e.id}`);
    assert.equal(e.reveal.image, `assets/lab/reveal/${e.id}.svg`);
    assert.equal(e.fact, `lab.fact.${e.id}`);
    assert.equal(experimentById(e.id), e);
  }
  assert.deepEqual(EXPERIMENTS.filter((e) => e.level === 1).map((e) => e.id), STAR1_IDS);
  assert.equal(EXPERIMENTS.filter((e) => e.grownup).length, 9);
});

test('data: LEVELS table', () => {
  assert.equal(LEVELS.length, 3);
  assert.deepEqual(LEVELS.map((l) => l.choices), [2, 3, 4]);
  assert.deepEqual(LEVELS.map((l) => l.wiggleAfter), [2, 3, 3]);
  assert.deepEqual(LEVELS.map((l) => l.mixJars), [3, 3, 3]);
  assert.deepEqual(LEVELS.map((l) => l.recipe), [false, false, true]);
});

test('data: steps have exactly one fitting choice (demo steps: only the demo), keys well-formed', () => {
  for (const e of EXPERIMENTS) {
    assert.ok(e.steps.length >= 1 && e.steps.length <= 3, e.id);
    if (e.level === 1) assert.equal(e.steps.length, 1, e.id);
    if (e.level === 3) assert.equal(e.steps.length, 3, e.id);
    e.steps.forEach((s, i) => {
      assert.ok(s.work && ID.test(s.work), `${e.id} work`);
      if (s.mix) {
        assert.ok(!s.choices, e.id);
        assert.equal(s.mix.length, 2);
        assert.ok(s.mix.every((c) => MIX_COLORS.includes(c)), e.id);
        assert.equal(mixColors(...s.mix).name, s.result, e.id);
        assert.equal(s.result, e.id, 'mixing experiments are named after their colour');
        return;
      }
      const oks = s.choices.filter((c) => c.outcome === 'ok');
      const demos = s.choices.filter((c) => c.outcome === 'demo');
      if (s.demo) assert.deepEqual([oks.length, demos.length, s.choices.length], [0, 1, 1], `${e.id} demo`);
      else assert.equal(oks.length, 1, `${e.id} step ${i} needs one ok`);
      assert.equal(new Set(s.choices.map((c) => c.item)).size, s.choices.length, `${e.id} choices distinct`);
      if (e.level === 2 && !s.demo) assert.equal(s.choices.length, 3, `${e.id} step ${i} needs 3 candidates`);
      if (e.level === 1) assert.equal(s.choices.length, 2, e.id);
      for (const c of s.choices) {
        assert.ok(['ok', 'found', 'hint', 'demo'].includes(c.outcome));
        assert.ok(c.effect, `${e.id} ${c.item} effect`);
        assert.ok(ITEMS[c.item], c.item);
        if (c.outcome === 'ok') assert.equal(c.line, null);
        else assert.match(c.line, KEY);
        if (c.outcome === 'found' || c.outcome === 'demo') assert.equal(c.line, `lab.found.${e.id}.${c.item}`);
        if (c.outcome === 'hint') assert.equal(c.line, `lab.hint.${e.id}.${c.item}`);
      }
      const wantPrompt = e.level === 3 || (e.level === 2 && i > 0);
      assert.equal(s.prompt, wantPrompt ? `lab.step.${e.id}.${i + 1}` : null, `${e.id} prompt`);
    });
    if (e.level === 3) {
      assert.equal(e.extra.outcome, 'hint');
      const items = [...e.steps.map((s) => s.choices[0].item), e.extra.item];
      assert.equal(new Set(items).size, 4, `${e.id} recipe items + extra distinct`);
      for (const s of e.steps) assert.equal(s.choices.length, 1);
    } else assert.equal(e.extra, undefined);
  }
});

test('data: a work vessel is never itself a bench choice', () => {
  for (const e of EXPERIMENTS) {
    for (const s of e.steps) {
      for (const c of [...(s.choices || []), ...(e.extra ? [e.extra] : [])]) assert.notEqual(c.item, s.work, `${e.id} ${c.item}`);
    }
  }
  assert.equal(ITEMS.pan, undefined);
});

test('data: star 1 assets match the art contract (section 5.1)', () => {
  for (const e of EXPERIMENTS.filter((x) => x.level === 1)) {
    for (const s of e.steps) {
      assert.ok(STAR1_WORK.includes(s.work), `${e.id} work ${s.work}`);
      for (const c of s.choices || []) assert.ok(STAR1_ITEMS.includes(c.item), `${e.id} item ${c.item}`);
    }
  }
  for (const j of MIX_COLORS) assert.ok(ITEMS[`jar-${j}`]);
  for (const [id, path] of Object.entries(ITEMS)) {
    assert.equal(path, `assets/lab/items/${id}.svg`);
    assert.match(path, /^assets\/lab\/items\/[a-z]+(-[a-z]+)*\.svg$/);
  }
  assert.deepEqual(Object.keys(JAR_HEX).sort(), [...MIX_COLORS].sort());
});

test('data: allLineKeys is unique, well-formed and complete', () => {
  const keys = allLineKeys();
  assert.equal(new Set(keys).size, keys.length);
  for (const k of keys) assert.match(k, KEY, k);
  for (const k of FLOW_KEYS) assert.ok(keys.includes(k), k);
  for (const e of EXPERIMENTS) assert.ok(keys.includes(e.order.line) && keys.includes(e.fact), e.id);
  for (const c of Object.values(COLOR_TABLE)) assert.ok(keys.includes(`lab.mix.${c.name}`));
  // 8 flow + 10 colours + 30 order + 30 fact + discoveries/hints + prompts
  const found = EXPERIMENTS.flatMap((e) => [...e.steps.flatMap((s) => s.choices || []), ...(e.extra ? [e.extra] : [])]).filter((c) => c.line).length;
  const prompts = EXPERIMENTS.flatMap((e) => e.steps).filter((s) => s.prompt).length;
  assert.equal(keys.length, 8 + 10 + 60 + found + prompts);
});

test('colour table: 10 named pairs, symmetric, no same-colour mix', () => {
  assert.equal(Object.keys(COLOR_TABLE).length, 10);
  assert.equal(new Set(Object.values(COLOR_TABLE).map((c) => c.name)).size, 10);
  let pairs = 0;
  for (const a of MIX_COLORS) {
    assert.equal(mixColors(a, a), null);
    for (const b of MIX_COLORS) {
      if (a === b) continue;
      const r = mixColors(a, b);
      assert.ok(r && r.name && /^#[0-9a-f]{6}$/.test(r.hex), `${a}+${b}`);
      assert.equal(r, mixColors(b, a));
      pairs++;
    }
  }
  assert.equal(pairs, 20);
  assert.equal(mixColors('red', 'yellow').name, 'orange');
  assert.equal(mixColors('white', 'black').name, 'grey');
  assert.equal(mixColors('red', 'purple'), null);
});

test('colour table: hexes equal the art (batch 1 reveals and jars)', () => {
  const results = {
    orange: '#f7821b', green: '#2fa66b', purple: '#8e4ec6', pink: '#f7a1c0', 'light-blue': '#9fd3f5', grey: '#a8a19d',
    'dark-red': '#a8323a', 'light-yellow': '#fbe38a', olive: '#9a9a2e', 'dark-blue': '#2a4a9c',
  };
  for (const e of EXPERIMENTS.filter((x) => x.steps[0].mix)) {
    assert.equal(mixColors(...e.steps[0].mix).hex, results[e.id], e.id);
  }
  for (const c of Object.values(COLOR_TABLE)) assert.equal(c.hex, results[c.name], c.name);
  assert.deepEqual(JAR_HEX, { red: '#e5484d', yellow: '#f7c21b', blue: '#3e7bfa', white: '#ffffff', black: '#3b2f2c' });
});

test('pickExperiments: 3 distinct of the level, every seed', () => {
  for (const level of [1, 2, 3]) {
    const seen = new Set();
    for (let seed = 1; seed <= SEEDS; seed++) {
      const picked = pickExperiments(level, seeded(seed));
      assert.equal(picked.length, 3);
      assert.equal(new Set(picked.map((e) => e.id)).size, 3);
      for (const e of picked) { assert.equal(e.level, level); seen.add(e.id); }
    }
    assert.equal(seen.size, 10, 'every experiment can come up');
  }
  assert.throws(() => pickExperiments(4, Math.random));
});

test('benchChoices: every level, step and seed', () => {
  for (const e of EXPERIMENTS) {
    for (let i = 0; i < e.steps.length; i++) {
      const step = e.steps[i];
      for (let seed = 1; seed <= SEEDS; seed++) {
        const bench = benchChoices(e, i, e.level, seeded(seed));
        const items = bench.map((c) => c.item);
        assert.equal(new Set(items).size, items.length, `${e.id} distinct`);
        if (step.mix) {
          assert.equal(items.length, LEVELS[e.level - 1].mixJars);
          for (const c of step.mix) assert.ok(items.includes(`jar-${c}`), `${e.id} target jar`);
        } else if (e.extra) {
          assert.equal(items.length, 4);
          assert.ok(items.includes(step.choices[0].item));
          assert.ok(items.includes(e.extra.item));
          bench.forEach((c) => assert.equal(c.used, e.steps.findIndex((s) => s.choices[0].item === c.item) < i && c.item !== e.extra.item));
        } else {
          assert.equal(items.length, step.demo ? 1 : LEVELS[e.level - 1].choices, `${e.id} count`);
          assert.ok(bench.some((c) => c.outcome === 'ok' || c.outcome === 'demo'), `${e.id} fitting choice present`);
        }
        for (const it of items) assert.ok(ITEMS[it], it);
      }
    }
  }
});

test('benchChoices: the shuffle moves the fitting choice around', () => {
  const e = experimentById('float');
  const positions = new Set();
  for (let seed = 1; seed <= 30; seed++) positions.add(benchChoices(e, 0, 1, seeded(seed * 7919)).findIndex((c) => c.outcome === 'ok'));
  assert.equal(positions.size, 2);
});

test('judge: mixing, right pair, in either order', () => {
  const e = experimentById('orange');
  for (const [a, b] of [['jar-red', 'jar-yellow'], ['jar-yellow', 'jar-red']]) {
    const first = judge(e, 0, a, initialState());
    assert.equal(first.outcome, 'pour');
    assert.equal(first.done, false);
    assert.equal(first.reset, false);
    assert.equal(first.nextStepIndex, 0);
    assert.equal(first.lineKey, null);
    const second = judge(e, 0, b, first.state);
    assert.equal(second.outcome, 'ok');
    assert.equal(second.done, true);
    assert.equal(second.nextStepIndex, null);
    assert.equal(second.mixed.name, 'orange');
  }
});

test('judge: mixing, other pair is a named discovery and resets', () => {
  const e = experimentById('orange');
  const first = judge(e, 0, 'jar-blue', initialState());
  assert.deepEqual(first.state.poured, ['blue']);
  const second = judge(e, 0, 'jar-white', first.state);
  assert.equal(second.outcome, 'found');
  assert.equal(second.lineKey, 'lab.mix.light-blue');
  assert.equal(second.reset, true);
  assert.equal(second.done, false);
  assert.equal(second.nextStepIndex, 0);
  assert.deepEqual(second.state.poured, []);
  assert.deepEqual(first.state.poured, ['blue'], 'state is not mutated');
  // every wrong pair of every mixing experiment names its colour
  for (const x of EXPERIMENTS.filter((y) => y.steps[0].mix)) {
    for (const a of MIX_COLORS) for (const b of MIX_COLORS) {
      if (a === b) continue;
      const r = judge(x, 0, `jar-${b}`, judge(x, 0, `jar-${a}`).state);
      const target = x.steps[0].mix.includes(a) && x.steps[0].mix.includes(b);
      assert.equal(r.outcome, target ? 'ok' : 'found');
      if (!target) assert.equal(r.lineKey, `lab.mix.${mixColors(a, b).name}`);
    }
  }
});

test('judge: single-step found and ok', () => {
  const e = experimentById('float');
  const stone = judge(e, 0, 'stone');
  assert.deepEqual([stone.outcome, stone.lineKey, stone.effect, stone.reset, stone.done], ['found', 'lab.found.float.stone', 'sink', true, false]);
  const apple = judge(e, 0, 'apple');
  assert.deepEqual([apple.outcome, apple.lineKey, apple.done, apple.nextStepIndex], ['ok', null, true, null]);
  assert.throws(() => judge(e, 0, 'prism'));
});

test('judge: multi-step chocolate', () => {
  const e = experimentById('chocolate');
  const early = judge(e, 0, 'freezer');
  assert.equal(early.outcome, 'found');
  assert.equal(early.lineKey, 'lab.found.chocolate.freezer');
  assert.equal(early.nextStepIndex, 0);
  const melted = judge(e, 0, 'burner');
  assert.deepEqual([melted.outcome, melted.nextStepIndex, melted.done], ['ok', 1, false]);
  const wrong = judge(e, 1, 'burner');
  assert.deepEqual([wrong.outcome, wrong.nextStepIndex, wrong.lineKey], ['hint', 1, 'lab.hint.chocolate.burner']);
  const hard = judge(e, 1, 'freezer');
  assert.deepEqual([hard.outcome, hard.nextStepIndex, hard.done], ['ok', null, true]);
});

test('judge: egg demo step advances to the end', () => {
  const e = experimentById('egg');
  assert.equal(e.steps[1].demo, true);
  assert.equal(judge(e, 0, 'burner').nextStepIndex, 1);
  const bench = benchChoices(e, 1, 2, seeded(1));
  assert.deepEqual(bench.map((c) => c.item), ['freezer']);
  const d = judge(e, 1, 'freezer');
  assert.deepEqual([d.outcome, d.lineKey, d.effect, d.done, d.reset], ['demo', 'lab.found.egg.freezer', 'stay-cooked', true, false]);
});

test('judge: recipe in order, out of order, extra item', () => {
  const e = experimentById('volcano');
  const items = e.steps.map((s) => s.choices[0].item);
  assert.deepEqual(items, ['baking-soda', 'red-colour', 'vinegar']);
  const early = judge(e, 0, 'vinegar');
  assert.deepEqual([early.outcome, early.lineKey, early.nextStepIndex, early.done], ['hint', 'lab.recipe-first', 0, false]);
  assert.deepEqual(recipeOrderHint(e, 0), { lineKey: 'lab.recipe-first', stepKey: 'lab.step.volcano.1' });
  const extra = judge(e, 0, 'sugar');
  assert.deepEqual([extra.outcome, extra.lineKey], ['hint', 'lab.hint.volcano.sugar']);
  let idx = 0;
  for (const it of items) {
    const r = judge(e, idx, it);
    assert.equal(r.outcome, 'ok');
    idx = r.nextStepIndex;
  }
  assert.equal(idx, null);
  // an already used item is also "first ..."
  assert.equal(judge(e, 1, 'baking-soda').lineKey, 'lab.recipe-first');
  // every recipe plays through
  for (const x of EXPERIMENTS.filter((y) => y.extra)) {
    let i = 0;
    while (i !== null) i = judge(x, i, x.steps[i].choices[0].item).nextStepIndex;
  }
});

test('wiggleCandidate: only after the level threshold', () => {
  const e = experimentById('float');
  assert.equal(wiggleCandidate(e, 0, initialState(), 1, 1), null);
  assert.equal(wiggleCandidate(e, 0, initialState(), 2, 1), 'apple');
  assert.equal(wiggleCandidate(e, 0, initialState(), 2, 2), null);
  const o = experimentById('orange');
  assert.equal(wiggleCandidate(o, 0, initialState(), 2, 1), 'jar-red');
  assert.equal(wiggleCandidate(o, 0, { poured: ['red'] }, 2, 1), 'jar-yellow');
  const v = experimentById('volcano');
  assert.equal(wiggleCandidate(v, 1, initialState(), 3, 3), 'red-colour');
  assert.equal(wiggleCandidate(v, 1, initialState(), 2, 3), null);
});

test('data: stars 2 and 3 carry the vessel state forward (WORK_END)', async () => {
  const { existsSync } = await import('node:fs');
  const { WORK_END } = await import('../../js/games/lab-data.js');
  const file = (name) => new URL(`../../assets/lab/work/${name}.svg`, import.meta.url);
  const upper = EXPERIMENTS.filter((e) => e.level > 1);
  assert.deepEqual(Object.keys(WORK_END).sort(), upper.map((e) => e.id).sort());
  for (const e of upper) {
    const ends = WORK_END[e.id];
    assert.equal(ends.length, e.steps.length, `${e.id} one end state per step`);
    e.steps.forEach((s, i) => {
      assert.ok(existsSync(file(s.work)), `${e.id} step ${i} start ${s.work}`);
      assert.ok(existsSync(file(ends[i])), `${e.id} step ${i} end ${ends[i]}`);
      if (i > 0 && s.work !== ends[i - 1]) {
        // a change of vessel between steps is fine (pot -> window, pot -> glasses); the same vessel must carry its state on
        assert.notEqual(s.work.split('-')[0], ends[i - 1].split('-')[0], `${e.id} step ${i} starts from ${s.work}, step ${i - 1} ended in ${ends[i - 1]}`);
      }
    });
    if (e.level === 3) assert.equal(ends.at(-1) !== e.steps.at(-1).work, true, `${e.id} the last step changes something`);
  }
});
