// Magic Laboratory pure logic: no DOM, no audio, no timers. All randomness comes from an injected rng() in [0,1).
//
// API
//   pickExperiments(level, rng)                          -> 3 distinct experiments of the level
//   mixColors(a, b)                                      -> { name, hex } | null (order-independent; same colour twice -> null)
//   initialState()                                       -> { poured: [] }   (mixing progress inside one step)
//   benchChoices(experiment, stepIndex, level, rng)      -> shuffled [{ item, outcome, line, effect, used? }] shown on the bench
//                                                           (mixing: [{ item: 'jar-red', color: 'red' }, ...])
//   judge(experiment, stepIndex, item, state)            -> { outcome, lineKey, effect, nextStepIndex, done, reset, state, mixed? }
//        outcome: 'ok' | 'found' | 'hint' | 'demo' | 'pour' (first jar poured, waiting for the second)
//        nextStepIndex: the step to show next (same step after found/hint/pour), null when done
//        reset: the renderer gently resets the work area (found/hint)
//   recipeOrderHint(experiment, stepIndex)               -> { lineKey: 'lab.recipe-first', stepKey } (what to say after an out-of-order pick)
//   wiggleCandidate(experiment, stepIndex, state, streak, level) -> item id that should gently wiggle, or null
import { LEVELS, COLOR_TABLE, MIX_COLORS, EXPERIMENTS } from './lab-data.js';

const levelCfg = (level) => {
  const cfg = LEVELS[level - 1];
  if (!cfg) throw new Error('lab: level must be 1, 2 or 3');
  return cfg;
};
const randInt = (rng, n) => Math.min(n - 1, Math.floor(rng() * n));

function shuffled(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(rng, i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const initialState = () => ({ poured: [] });
const jarColor = (item) => item.replace(/^jar-/, '');

export function pickExperiments(level, rng) {
  const cfg = levelCfg(level);
  return shuffled(EXPERIMENTS.filter((e) => e.level === level), rng).slice(0, cfg.rounds);
}

export function mixColors(a, b) {
  if (a === b) return null;
  const ia = MIX_COLORS.indexOf(a);
  const ib = MIX_COLORS.indexOf(b);
  if (ia < 0 || ib < 0) return null;
  return COLOR_TABLE[ia < ib ? `${a}+${b}` : `${b}+${a}`] || null;
}

const isRecipe = (experiment) => Boolean(experiment.extra);
const fits = (c) => c.outcome === 'ok' || c.outcome === 'demo';

export function benchChoices(experiment, stepIndex, level, rng) {
  const cfg = levelCfg(level);
  const step = experiment.steps[stepIndex];
  if (!step) throw new Error('lab: no such step');
  if (step.mix) {
    const others = shuffled(MIX_COLORS.filter((c) => !step.mix.includes(c)), rng).slice(0, Math.max(0, cfg.mixJars - 2));
    return shuffled([...step.mix, ...others], rng).map((color) => ({ item: `jar-${color}`, color }));
  }
  if (isRecipe(experiment)) {
    const all = experiment.steps.map((s, i) => ({ ...s.choices[0], used: i < stepIndex }));
    return shuffled([...all, { ...experiment.extra, used: false }], rng);
  }
  const must = step.choices.filter(fits);
  const rest = shuffled(step.choices.filter((c) => !fits(c)), rng);
  return shuffled([...must, ...rest].slice(0, Math.max(cfg.choices, must.length)), rng).map((c) => ({ ...c }));
}

function advance(experiment, stepIndex, outcome, c, extra = {}) {
  const next = stepIndex + 1;
  const done = next >= experiment.steps.length;
  return { outcome, lineKey: c.line, effect: c.effect, nextStepIndex: done ? null : next, done, reset: false, state: initialState(), ...extra };
}
const retry = (stepIndex, outcome, c, extra = {}) => ({
  outcome, lineKey: c.line, effect: c.effect, nextStepIndex: stepIndex, done: false, reset: true, state: initialState(), ...extra,
});

export function judge(experiment, stepIndex, item, state = initialState()) {
  const step = experiment.steps[stepIndex];
  if (!step) throw new Error('lab: no such step');

  if (step.mix) {
    const color = jarColor(item);
    if (!MIX_COLORS.includes(color)) throw new Error(`lab: unknown jar ${item}`);
    if (state.poured.includes(color)) {
      // already poured: nothing changes (the renderer dims used jars, so this is only a safety net)
      return { outcome: 'hint', lineKey: 'lab.pick-two', effect: null, nextStepIndex: stepIndex, done: false, reset: false, state };
    }
    if (state.poured.length === 0) {
      return { outcome: 'pour', lineKey: null, effect: 'pour', nextStepIndex: stepIndex, done: false, reset: false, state: { poured: [color] } };
    }
    const mixed = mixColors(state.poured[0], color);
    const isTarget = mixed.name === step.result;
    if (isTarget) return advance(experiment, stepIndex, 'ok', { line: null, effect: 'pour' }, { mixed });
    return retry(stepIndex, 'found', { line: `lab.mix.${mixed.name}`, effect: 'pour' }, { mixed });
  }

  if (isRecipe(experiment)) {
    const own = step.choices[0];
    if (item === own.item) return advance(experiment, stepIndex, 'ok', own);
    if (item === experiment.extra.item) return retry(stepIndex, 'hint', experiment.extra);
    if (experiment.steps.some((s) => s.choices[0].item === item)) {
      return { outcome: 'hint', lineKey: 'lab.recipe-first', effect: null, nextStepIndex: stepIndex, done: false, reset: false, state: initialState() };
    }
    throw new Error(`lab: unknown item ${item}`);
  }

  const c = step.choices.find((x) => x.item === item);
  if (!c) throw new Error(`lab: unknown item ${item}`);
  if (fits(c)) return advance(experiment, stepIndex, c.outcome, c);
  return retry(stepIndex, c.outcome, c);
}

export function recipeOrderHint(experiment, stepIndex) {
  return { lineKey: 'lab.recipe-first', stepKey: experiment.steps[stepIndex]?.prompt ?? null };
}

// After `streak` non-fitting choices in a row the fitting choice wiggles; null before that.
export function wiggleCandidate(experiment, stepIndex, state, streak, level) {
  if (streak < levelCfg(level).wiggleAfter) return null;
  const step = experiment.steps[stepIndex];
  if (!step) return null;
  if (step.mix) {
    const left = step.mix.find((c) => !state.poured.includes(c));
    return left ? `jar-${left}` : null;
  }
  return (step.choices.find(fits) || {}).item ?? null;
}
