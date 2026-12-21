// Animal Detective pure logic: no DOM, no audio, no timers. All randomness comes from an injected rng() in [0,1).
//
// A case is { level, target: <id>, clues: [{ kind, value, asset, lineKey }], suspects: [<id>] (shuffled, includes the target) }.
// Levels 1 and 2 have one clue; level 3 has 2-3 clues of different kinds, built so that the first clue fits at least two
// suspects (but not all), every later clue rules out at least one remaining suspect, and only the target fits all clues.
//
// API
//   suspectCandidates(target, kind)         -> { own: [id], borrowed: [id] }  animals that may stand against the target for `kind`
//   canBeTarget(target, kind, level)        -> bool
//   suspects(target, kind, level, rng)      -> shuffled [id] (target + level.suspects-1 others), throws if there are not enough
//   buildCase(target, level, rng, kind?)    -> case (levels 1/2: one clue of `kind` or a random feasible one; level 3: the clue sequence)
//   caseTargets(level)                      -> every animal id that can be a target at the level (level 3: a case exists)
//   pickCases(level, rng)                   -> level.cases built cases: distinct targets, kinds and families varied
//   judge(caseObj, animalId)                -> { right, lineKey, nameKey, factKey?, ruledOutBy? }
//   fitsClue(animalId, clue)                -> bool
//   newFactMemory()                         -> Map (animal id -> what was told so far; lives as long as the page)
//   pickFact(animalId, memory, rng)         -> one of the animal's factKeys, never one already told; starts over once all are told, skipping the last told
//   hintDue(level, wrongStreak)             -> true once the clue should be played/pulsed again
import { LEVELS, ANIMALS, animalById, valueOf, poolOf, hintLineKey, clueLineKey } from './animals-data.js';

const levelCfg = (level) => {
  const cfg = LEVELS[level - 1];
  if (!cfg) throw new Error('animals: level must be 1, 2 or 3');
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

const idOf = (x) => (typeof x === 'string' ? x : x.id);

function clueFor(animal, kind) {
  const c = animal.clues[kind];
  if (!c) throw new Error(`animals: ${animal.id} has no ${kind} clue`);
  return { kind, value: c.value, asset: c.asset, lineKey: clueLineKey(kind, c.value) };
}

export const fitsClue = (animalId, clue) => valueOf(animalById(animalId), clue.kind) === clue.value;

// ---- suspects (levels 1 and 2, and the building block of level 3) ----

// Same family first (own); related families of the pool lend the rest (borrowed). Only animals that HAVE a value for the
// kind and whose value DIFFERS from the target's.
export function suspectCandidates(targetId, kind) {
  const target = animalById(idOf(targetId));
  const tv = valueOf(target, kind);
  if (tv === null) return { own: [], borrowed: [] };
  const pool = poolOf(target.family);
  const ok = (a) => a.id !== target.id && pool.includes(a.family) && valueOf(a, kind) !== null && valueOf(a, kind) !== tv;
  const all = ANIMALS.filter(ok);
  return { own: all.filter((a) => a.family === target.family).map((a) => a.id), borrowed: all.filter((a) => a.family !== target.family).map((a) => a.id) };
}

export function canBeTarget(targetId, kind, level) {
  const { own, borrowed } = suspectCandidates(targetId, kind);
  return own.length + borrowed.length >= levelCfg(level).suspects - 1;
}

export function suspects(targetId, kind, level, rng) {
  const cfg = levelCfg(level);
  const id = idOf(targetId);
  const need = cfg.suspects - 1;
  const { own, borrowed } = suspectCandidates(id, kind);
  if (own.length + borrowed.length < need) throw new Error(`animals: ${id} has too few ${kind} suspects`);
  const picked = shuffled(own, rng).slice(0, need);
  if (picked.length < need) picked.push(...shuffled(borrowed, rng).slice(0, need - picked.length));
  return shuffled([id, ...picked], rng);
}

// ---- level 3 clue sequences ----

// Does this clue sequence work for the target against these suspects? (all suspects must have a value for every kind)
function sequenceWorks(target, kinds, suspectIds) {
  const people = [target, ...suspectIds.map(animalById)];
  if (people.some((a) => kinds.some((k) => valueOf(a, k) === null))) return false;
  let remaining = people;
  for (let i = 0; i < kinds.length; i++) {
    const tv = valueOf(target, kinds[i]);
    const fitting = remaining.filter((a) => valueOf(a, kinds[i]) === tv);
    if (i === 0 && (fitting.length < 2 || fitting.length >= people.length)) return false;
    if (i > 0 && fitting.length >= remaining.length) return false;
    remaining = fitting;
  }
  return remaining.length === 1;
}

const poolCache = new Map();
function poolMembers(target, kinds) {
  const key = `${target.id}|${kinds.join()}`;
  let hit = poolCache.get(key);
  if (!hit) {
    const pool = poolOf(target.family);
    const all = ANIMALS.filter((a) => a.id !== target.id && pool.includes(a.family) && kinds.every((k) => valueOf(a, k) !== null));
    hit = { own: all.filter((a) => a.family === target.family).map((a) => a.id), borrowed: all.filter((a) => a.family !== target.family).map((a) => a.id) };
    poolCache.set(key, hit);
  }
  return hit;
}

function* combinations(list, k, start = 0, acc = []) {
  if (acc.length === k) { yield acc.slice(); return; }
  for (let i = start; i < list.length; i++) {
    acc.push(list[i]);
    yield* combinations(list, k, i + 1, acc);
    acc.pop();
  }
}
function* orderedKinds(kinds, n, acc = []) {
  if (acc.length === n) { yield acc.slice(); return; }
  for (const k of kinds) {
    if (acc.includes(k)) continue;
    acc.push(k);
    yield* orderedKinds(kinds, n, acc);
    acc.pop();
  }
}

const RANDOM_ATTEMPTS = 40;

// Random attempts (own family only, then own first with borrowing), then an exhaustive search in rng order.
function findSequence(target, n, cfg, rng) {
  const need = cfg.suspects - 1;
  const tKinds = cfg.kinds.filter((k) => valueOf(target, k) !== null);
  if (tKinds.length < n) return null;
  for (const phase of ['own', 'pool']) {
    for (let i = 0; i < RANDOM_ATTEMPTS; i++) {
      const kinds = shuffled(tKinds, rng).slice(0, n);
      const { own, borrowed } = poolMembers(target, kinds);
      const order = phase === 'own' ? shuffled(own, rng) : [...shuffled(own, rng), ...shuffled(borrowed, rng)];
      if (order.length < need) continue;
      const sus = order.slice(0, need);
      if (sequenceWorks(target, kinds, sus)) return { kinds, sus };
    }
  }
  for (const kinds of shuffled([...orderedKinds(tKinds, n)], rng)) {
    const { own, borrowed } = poolMembers(target, kinds);
    const cands = [...shuffled(own, rng), ...shuffled(borrowed, rng)];
    if (cands.length < need) continue;
    for (const sus of combinations(cands, need)) if (sequenceWorks(target, kinds, sus)) return { kinds, sus };
  }
  return null;
}

const feasibleCache = new Map();
function level3Feasible(targetId) {
  if (!feasibleCache.has(targetId)) {
    const cfg = levelCfg(3);
    const target = animalById(targetId);
    const fixed = () => 0;
    const ok = [cfg.clues[0], cfg.clues[1]].some((n) => findSequence(target, n, cfg, fixed) !== null);
    feasibleCache.set(targetId, ok);
  }
  return feasibleCache.get(targetId);
}

export function caseTargets(level) {
  const cfg = levelCfg(level);
  if (cfg.clues[1] > 1) return ANIMALS.filter((a) => level3Feasible(a.id)).map((a) => a.id);
  return ANIMALS.filter((a) => cfg.kinds.some((k) => canBeTarget(a.id, k, level))).map((a) => a.id);
}

export function buildCase(targetId, level, rng, kind = null) {
  const cfg = levelCfg(level);
  const id = idOf(targetId);
  const target = animalById(id);

  if (cfg.clues[1] === 1) {
    const feasible = cfg.kinds.filter((k) => canBeTarget(id, k, level));
    if (kind !== null && !canBeTarget(id, kind, level)) throw new Error(`animals: ${id} cannot be a ${kind} target at level ${level}`);
    const k = kind ?? feasible[randInt(rng, feasible.length)];
    if (k === undefined) throw new Error(`animals: ${id} cannot be a target at level ${level}`);
    return { level, target: id, clues: [clueFor(target, k)], suspects: suspects(id, k, level, rng) };
  }

  const counts = [];
  for (let n = cfg.clues[0]; n <= cfg.clues[1]; n++) counts.push(n);
  for (const n of shuffled(counts, rng)) {
    const found = findSequence(target, n, cfg, rng);
    if (found) {
      return { level, target: id, clues: found.kinds.map((k) => clueFor(target, k)), suspects: shuffled([id, ...found.sus], rng) };
    }
  }
  throw new Error(`animals: no level ${level} case for ${id}`);
}

// ---- a session ----

// Distinct targets, the least-used family first (so families vary), a balanced run of kinds (levels 1 and 2).
export function pickCases(level, rng) {
  const cfg = levelCfg(level);
  const single = cfg.clues[1] === 1;
  const targets = new Set(caseTargets(level));
  const used = new Set();
  const familyUse = new Map();
  let kindSeq = [];
  if (single) {
    while (kindSeq.length < cfg.cases) kindSeq.push(...shuffled(cfg.kinds, rng));
    kindSeq = kindSeq.slice(0, cfg.cases);
  }
  const cases = [];
  for (let i = 0; i < cfg.cases; i++) {
    let kind = null;
    let pool;
    if (single) {
      const order = [kindSeq[i], ...shuffled(cfg.kinds.filter((k) => k !== kindSeq[i]), rng)];
      for (const k of order) {
        pool = ANIMALS.filter((a) => targets.has(a.id) && !used.has(a.id) && canBeTarget(a.id, k, level));
        if (pool.length) { kind = k; break; }
      }
    } else {
      pool = ANIMALS.filter((a) => targets.has(a.id) && !used.has(a.id));
    }
    if (!pool.length) throw new Error(`animals: not enough targets for level ${level}`);
    const least = Math.min(...pool.map((a) => familyUse.get(a.family) || 0));
    const best = pool.filter((a) => (familyUse.get(a.family) || 0) === least);
    const target = best[randInt(rng, best.length)];
    used.add(target.id);
    familyUse.set(target.family, (familyUse.get(target.family) || 0) + 1);
    cases.push(buildCase(target.id, level, rng, kind));
  }
  return cases;
}

// ---- answers ----

// Right: the target. Wrong: the line that says what is true of that animal for the clue it does not fit (the first one
// it fails; levels 1 and 2 have one clue). Spoken after nameKey, followed by an.look-again.
export function judge(caseObj, animalId) {
  if (!caseObj.suspects.includes(animalId)) throw new Error(`animals: ${animalId} is not a suspect`);
  const animal = animalById(animalId);
  if (animalId === caseObj.target) return { right: true, lineKey: 'an.solved', nameKey: animal.nameKey, factKey: animal.factKey };
  const i = caseObj.clues.findIndex((c) => !fitsClue(animalId, c));
  if (i < 0) throw new Error(`animals: ${animalId} fits every clue of the case`);
  return { right: false, lineKey: hintLineKey(animal, caseObj.clues[i].kind), nameKey: animal.nameKey, ruledOutBy: i };
}

// After `wrongStreak` wrong picks in a row the clue is played/pulsed again.
export const hintDue = (level, wrongStreak) => wrongStreak >= levelCfg(level).hintAfter;

// ---- reveal facts ----

export const newFactMemory = () => new Map();

// Random among the animal's facts that have not been told yet; when all are told the animal starts over, and the fact
// told last is left out of the first pick of the new cycle. Records the pick in `memory`.
export function pickFact(animalId, memory, rng) {
  const keys = animalById(animalId).factKeys;
  let st = memory.get(animalId);
  if (!st) { st = { told: new Set(), last: null }; memory.set(animalId, st); }
  let free = keys.filter((k) => !st.told.has(k));
  if (!free.length) {
    st.told.clear();
    free = keys.filter((k) => k !== st.last);
  }
  const key = free[randInt(rng, free.length)];
  st.told.add(key);
  st.last = key;
  return key;
}
