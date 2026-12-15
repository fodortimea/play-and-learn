// Magic Laboratory data: level settings, the 30 experiments, items, the colour table. Pure data, no DOM.
// Design: docs/games/magic-laboratory.md. Art contract: section 5.1 (star items) and lab-data.js itself for stars 2 and 3.
//
// Experiment shape:
//   { id, level, grownup, order: { image, line }, steps: [Step], reveal: { image }, fact, extra? }
// Step (normal):  { work, prompt, choices: [Choice], demo? }   work = vessel name (assets/lab/work/<work>.svg)
// Step (mixing):  { work: 'flask', prompt: null, mix: [colourA, colourB], result: <colour name> }   (jars, no fixed choices)
// Choice: { item, outcome: 'ok' | 'found' | 'hint' | 'demo', line: lang key or null, effect }
//   ok = fits the order (no line, the flow goes on); found = a named discovery; hint = nothing interesting, short hint;
//   demo = the only choice of a demo step: shows its result, then the flow goes on.
// Level 3 (recipe) experiments have one `ok` choice per step plus `extra` (a hint choice, the item that is not in the recipe).
// `effect` names the animation the renderer plays on the work vessel (pour, drop, float, sink, snap, melt, heat, ...).

export const MIX_COLORS = ['red', 'yellow', 'blue', 'white', 'black'];

// One table for tuning after the kid test. choices = bench size per step (mixing: mixJars); wiggleAfter = non-fitting
// choices in a row before the fitting one gently wiggles.
export const LEVELS = [
  { level: 1, rounds: 3, choices: 2, mixJars: 3, wiggleAfter: 2, recipe: false },
  { level: 2, rounds: 3, choices: 3, mixJars: 3, wiggleAfter: 3, recipe: false },
  { level: 3, rounds: 3, choices: 4, mixJars: 3, wiggleAfter: 3, recipe: true },
];

// Display colours of the jars (matches docs/spikes/lab-art/style.md).
export const JAR_HEX = { red: '#e5484d', yellow: '#f7c21b', blue: '#3e7bfa', white: '#ffffff', black: '#3b2f2c' };

// Mixing results: sorted pair "a+b" in MIX_COLORS order -> { name, hex }. name is the key part of lab.mix.<name>.
export const COLOR_TABLE = {
  'red+yellow': { name: 'orange', hex: '#f7821b' },
  'red+blue': { name: 'purple', hex: '#8e4ec6' },
  'red+white': { name: 'pink', hex: '#f7a1c0' },
  'red+black': { name: 'dark-red', hex: '#a8323a' },
  'yellow+blue': { name: 'green', hex: '#2fa66b' },
  'yellow+white': { name: 'light-yellow', hex: '#fbe38a' },
  'yellow+black': { name: 'olive', hex: '#9a9a2e' },
  'blue+white': { name: 'light-blue', hex: '#9fd3f5' },
  'blue+black': { name: 'dark-blue', hex: '#2a4a9c' },
  'white+black': { name: 'grey', hex: '#a8a19d' },
};

// ---- builders (keep the table below readable) ----
const ok = (item, effect) => ({ item, outcome: 'ok', line: null, effect });
const found = (id, item, effect) => ({ item, outcome: 'found', line: `lab.found.${id}.${item}`, effect });
const hint = (id, item, effect = 'nothing') => ({ item, outcome: 'hint', line: `lab.hint.${id}.${item}`, effect });
const demo = (id, item, effect) => ({ item, outcome: 'demo', line: `lab.found.${id}.${item}`, effect });
const step = (work, choices, extra = {}) => ({ work, prompt: null, choices, ...extra });
const mixStep = (a, b, result) => ({ work: 'flask', prompt: null, mix: [a, b], result });

// level 2: steps after the first get a prompt line; level 3: every step does.
function experiment(id, level, grownup, steps, extra = null) {
  const withPrompts = steps.map((s, i) => (level === 3 || (level === 2 && i > 0) ? { ...s, prompt: `lab.step.${id}.${i + 1}` } : s));
  const e = {
    id, level, grownup,
    order: { image: `assets/lab/goal/${id}.svg`, line: `lab.order.${id}` },
    steps: withPrompts,
    reveal: { image: `assets/lab/reveal/${id}.svg` },
    fact: `lab.fact.${id}`,
  };
  if (extra) e.extra = extra;
  return e;
}

export const EXPERIMENTS = [
  // ---- star 1: one step, see it happen ----
  experiment('orange', 1, false, [mixStep('red', 'yellow', 'orange')]),
  experiment('green', 1, false, [mixStep('yellow', 'blue', 'green')]),
  experiment('purple', 1, false, [mixStep('red', 'blue', 'purple')]),
  experiment('pink', 1, false, [mixStep('red', 'white', 'pink')]),
  experiment('light-blue', 1, false, [mixStep('blue', 'white', 'light-blue')]),
  experiment('grey', 1, false, [mixStep('white', 'black', 'grey')]),
  experiment('float', 1, false, [step('tank', [ok('apple', 'float'), found('float', 'stone', 'sink')])]),
  experiment('magnet', 1, false, [step('magnet', [ok('nail', 'snap'), found('magnet', 'wooden-spoon', 'nothing')])]),
  experiment('melt', 1, false, [step('ice-dish', [ok('sunny-window', 'melt'), found('melt', 'freezer', 'stay-ice')])]),
  experiment('rainbow', 1, false, [step('sunbeam', [ok('prism', 'rainbow'), found('rainbow', 'wood-block', 'shadow')])]),

  // ---- star 2: hot, cold and changes (3 choices per step) ----
  experiment('freeze', 2, false, [step('button-mould', [ok('freezer', 'freeze'), found('freeze', 'burner', 'warm'), hint('freeze', 'shelf')])]),
  experiment('thaw', 2, true, [step('dog-bowl', [ok('burner', 'melt'), found('thaw', 'freezer', 'stay-ice'), hint('thaw', 'shelf')])]),
  experiment('steam-lid', 2, true, [step('pot', [ok('burner', 'boil'), found('steam-lid', 'freezer', 'cold-pot'), hint('steam-lid', 'shelf')])]),
  experiment('window', 2, true, [
    step('pot', [ok('kettle', 'steam'), hint('window', 'freezer'), hint('window', 'shelf')]),
    step('window', [ok('cold-pane', 'mist'), found('window', 'warm-pane', 'stay-clear'), hint('window', 'empty-glass')]),
  ]),
  experiment('chocolate', 2, true, [
    step('chocolate-pot', [ok('burner', 'melt'), found('chocolate', 'freezer', 'stay-hard'), hint('chocolate', 'shelf')]),
    step('heart-mould', [ok('freezer', 'harden'), hint('chocolate', 'burner'), hint('chocolate', 'sunny-window')]),
  ]),
  experiment('egg', 2, true, [
    step('pan', [ok('burner', 'fry'), hint('egg', 'freezer'), hint('egg', 'shelf')]),
    step('pan', [demo('egg', 'freezer', 'stay-cooked')], { demo: true }),
  ]),
  experiment('salt-egg', 2, false, [step('egg-glass', [ok('salt', 'rise'), found('salt-egg', 'water', 'stay-down'), found('salt-egg', 'ice-cube', 'stay-down')])]),
  experiment('sugar', 2, false, [step('lemonade-glass', [ok('warm-water', 'dissolve-fast'), found('sugar', 'cold-water', 'dissolve-slow'), hint('sugar', 'empty-cup')])]),
  experiment('oil-water', 2, false, [step('glass', [ok('oil', 'layer'), found('oil-water', 'milk', 'mix-in'), found('oil-water', 'juice', 'mix-in')])]),
  experiment('balloon', 2, true, [step('bottle-balloon', [ok('hot-water-bowl', 'inflate'), found('balloon', 'ice-water-bowl', 'shrink'), hint('balloon', 'shelf')])]),

  // ---- star 3: recipes (one ok choice per step in recipe order, plus one extra item; the bench shows all of them) ----
  experiment('volcano', 3, false, [
    step('volcano-bottle', [ok('baking-soda', 'sprinkle')]),
    step('volcano-bottle', [ok('red-colour', 'pour')]),
    step('volcano-bottle', [ok('vinegar', 'fizz')]),
  ], hint('volcano', 'sugar')),
  experiment('cabbage', 3, true, [
    step('cabbage-pot', [ok('red-cabbage', 'heat')]),
    step('glasses', [ok('lemon', 'turn-pink')]),
    step('glasses', [ok('baking-soda', 'turn-green')]),
  ], hint('cabbage', 'salt')),
  experiment('purple-ice', 3, false, [
    step('lolly-mould', [ok('jar-red', 'pour')]),
    step('lolly-mould', [ok('jar-blue', 'pour')]),
    step('lolly-mould', [ok('freezer', 'freeze')]),
  ], hint('purple-ice', 'jar-yellow')),
  experiment('lava-lamp', 3, false, [
    step('lava-bottle', [ok('oil', 'pour')]),
    step('lava-bottle', [ok('coloured-water', 'pour')]),
    step('lava-bottle', [ok('fizzy-tablet', 'fizz')]),
  ], hint('lava-lamp', 'salt')),
  experiment('raisins', 3, false, [
    step('raisin-glass', [ok('fizzy-water', 'pour')]),
    step('raisin-glass', [ok('raisins', 'drop')]),
    step('raisin-glass', [ok('clock', 'wait')]),
  ], hint('raisins', 'still-water')),
  experiment('milk-colours', 3, false, [
    step('milk-plate', [ok('milk', 'pour')]),
    step('milk-plate', [ok('colour-drops', 'drop')]),
    step('milk-plate', [ok('dish-soap', 'swirl')]),
  ], hint('milk-colours', 'water')),
  experiment('crystals', 3, true, [
    step('crystal-jar', [ok('warm-water', 'pour')]),
    step('crystal-jar', [ok('salt', 'sprinkle')]),
    step('crystal-jar', [ok('string', 'grow')]),
  ], hint('crystals', 'sugar-cube')),
  experiment('secret-ink', 3, true, [
    step('paper', [ok('lemon', 'squeeze')]),
    step('paper', [ok('brush', 'paint')]),
    step('paper', [ok('lamp', 'warm')]),
  ], hint('secret-ink', 'water')),
  experiment('walking-water', 3, false, [
    step('three-glasses', [ok('red-water', 'pour')]),
    step('three-glasses', [ok('blue-water', 'pour')]),
    step('three-glasses', [ok('paper-towel', 'climb')]),
  ], hint('walking-water', 'spoon')),
  experiment('rainbow-jar', 3, false, [
    step('layer-jar', [ok('honey', 'pour')]),
    step('layer-jar', [ok('coloured-water', 'pour')]),
    step('layer-jar', [ok('oil', 'pour')]),
  ], hint('rainbow-jar', 'milk')),
];

// Every item that can appear on a bench or in a step, with its art path.
function collectItems() {
  const ids = new Set(MIX_COLORS.map((c) => `jar-${c}`));
  for (const e of EXPERIMENTS) {
    for (const s of e.steps) for (const c of s.choices || []) ids.add(c.item);
    if (e.extra) ids.add(e.extra.item);
  }
  return Object.fromEntries([...ids].map((id) => [id, `assets/lab/items/${id}.svg`]));
}
export const ITEMS = collectItems();

export const experimentById = (id) => EXPERIMENTS.find((e) => e.id === id) || null;

// The flow keys (design section 6) that are not tied to one experiment.
export const FLOW_KEYS = [
  'lab.name', 'lab.intro', 'lab.pick', 'lab.pick-two', 'lab.try-again', 'lab.recipe-first', 'lab.grownup', 'lab.reveal',
];

// Every lang key the lab references, each once: the exact list task L-T2 writes Hungarian lines for.
export function allLineKeys() {
  const keys = [...FLOW_KEYS];
  for (const c of Object.values(COLOR_TABLE)) keys.push(`lab.mix.${c.name}`);
  for (const e of EXPERIMENTS) {
    keys.push(e.order.line, e.fact);
    for (const s of e.steps) {
      if (s.prompt) keys.push(s.prompt);
      for (const c of s.choices || []) if (c.line) keys.push(c.line);
    }
    if (e.extra) keys.push(e.extra.line);
  }
  return [...new Set(keys)];
}
