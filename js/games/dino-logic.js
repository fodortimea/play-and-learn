// Dinosaur Detective pure logic: no DOM, no audio, no timers. All randomness comes from an injected rng() in [0,1).
import { LEVELS, HINT_FEATURES, creatureById, drawnCreatures } from './dino-data.js';

const levelCfg = (level) => {
  const cfg = LEVELS[level - 1];
  if (!cfg) throw new Error('dino: level must be 1, 2 or 3');
  return cfg;
};
const randInt = (rng, n) => Math.min(n - 1, Math.floor(rng() * n));

// Fisher-Yates copy.
function shuffled(list, rng) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(rng, i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Fresh creatures first (shuffled), recently played ones only as a last resort.
function freshFirst(pool, rng, recent) {
  const fresh = pool.filter((c) => !recent.includes(c.id));
  const old = pool.filter((c) => recent.includes(c.id));
  return shuffled(fresh, rng).concat(shuffled(old, rng));
}

// True if a child can tell the two apart at first glance: a different body plan, a different hintable feature, or sizes 1 vs 3.
export function distinguishable(a, b) {
  if (a.plan !== b.plan || Math.abs(a.size - b.size) >= 2) return true;
  return Object.keys(HINT_FEATURES).some((f) => a.features.includes(f) !== b.features.includes(f));
}

// Creatures for one session at a level (3 distinct for levels 1-2, the mixed set for level 3); recent ids are avoided if possible.
// `available` is the creatures that can be played (default: the ones with art); fewer than asked for is fine, never a crash.
export function pickCreatures(level, rng, recent = [], available = drawnCreatures()) {
  const cfg = levelCfg(level);
  if (cfg.mode === 'B') return pickMixedSet(rng, cfg.mixedCount, recent, available);
  const pool = available.filter((c) => cfg.batches.includes(c.level));
  return freshFirst(pool, rng, recent).slice(0, cfg.rounds);
}

// 2-3 creatures for mode B that are pairwise distinguishable by size or features (fewer if the pool has no such set).
export function pickMixedSet(rng, count = 2, recent = [], available = drawnCreatures()) {
  if (count !== 2 && count !== 3) throw new Error('dino: a mixed set has 2 or 3 creatures');
  const chosen = [];
  for (const c of freshFirst(available, rng, recent)) {
    if (chosen.every((o) => distinguishable(o, c))) chosen.push(c);
    if (chosen.length === count) break;
  }
  return chosen;
}

// The piece objects of one creature for a piece set ('l1' or 'l2'); `key` is unique across a mixed dig.
export function piecesFor(creature, pieceSet) {
  return creature.pieces[pieceSet].map((p) => ({
    key: `${creature.id}:${p.id}`, creatureId: creature.id, id: p.id, part: p.part, hint: p.hint, rotation: 0, mirrored: false,
  }));
}

// Hidden piece spots on a normalised (0..1) field of cols x rows tiles: one piece per tile, rocks on piece-free tiles,
// jitter inside the tile so centres stay at least opts.minGap apart; `peek` share of the pieces shows a bone tip.
export function makeDigSite(pieces, rng, opts = {}) {
  const { cols, rows, rocks = 0, peek = 0 } = opts;
  const cw = 1 / cols;
  const ch = 1 / rows;
  const minCell = Math.min(cw, ch);
  const minGap = opts.minGap ?? minCell * 0.5;
  if (minGap > minCell) throw new Error('dino: minGap is larger than a tile');
  if (pieces.length + rocks > cols * rows) throw new Error('dino: field too small');
  const jitter = Math.min(0.4, 1 - minGap / minCell); // centres in different tiles are >= minCell*(1-jitter) apart
  const tiles = [];
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) tiles.push({ col, row });
  const order = shuffled(tiles, rng);
  const rockTiles = order.slice(0, rocks);
  const peekCount = Math.round(pieces.length * peek);
  const peekSet = new Set(shuffled(pieces.map((_, i) => i), rng).slice(0, peekCount));
  const placed = pieces.map((piece, i) => {
    const { col, row } = order[rocks + i];
    const x = (col + 0.5 + (rng() - 0.5) * jitter) * cw;
    const y = (row + 0.5 + (rng() - 0.5) * jitter) * ch;
    return { piece, col, row, x, y, peek: peekSet.has(i) };
  });
  return { cols, rows, pieces: placed, rocks: rockTiles };
}

// After 3 empty tiles in a row: a still-hidden tile that holds a piece, to wiggle gently; otherwise null.
export function wiggleCandidate(site, opened, emptyStreak, rng) {
  if (emptyStreak < 3) return null;
  const done = new Set(opened.map((t) => `${t.col},${t.row}`));
  const hiding = site.pieces.filter((p) => !done.has(`${p.col},${p.row}`));
  return hiding.length ? hiding[randInt(rng, hiding.length)] : null;
}

// Assembly hint: the slot where this piece belongs (to point at after a wrong try), or null.
export function hintSlot(piece, slots) {
  return (slots || []).find((s) => s.creatureId === piece.creatureId && s.id === piece.id) || null;
}

// Orientations {rotation, mirrored} for `count` pieces of a round: how many arrive turned follows the level table.
export function initialOrientations(level, count, rng) {
  const cfg = levelCfg(level);
  const [min, max] = cfg.turned;
  const out = Array.from({ length: count }, () => ({ rotation: 0, mirrored: false }));
  const n = Math.min(count, min + randInt(rng, max - min + 1));
  for (const i of shuffled(out.map((_, k) => k), rng).slice(0, n)) {
    const mirror = cfg.mirror && rng() < 0.5;
    out[i] = { rotation: mirror ? 0 : 90 * (1 + randInt(rng, 3)), mirrored: mirror };
  }
  return out;
}

// The turn button: 90 degrees clockwise. The flip button mirrors.
export const turn = (o) => ({ rotation: (o.rotation + 90) % 360, mirrored: o.mirrored });
export const flip = (o) => ({ rotation: o.rotation, mirrored: !o.mirrored });

// Is this placement right? {ok, reason}; reason is 'creature' (wrong outline), 'slot' (wrong place) or 'turn' (right place, wrong orientation).
// Easy level is tolerant: orientation is ignored. opts: { level }.
export function canPlace(piece, slot, opts = {}) {
  if (piece.creatureId !== slot.creatureId) return { ok: false, reason: 'creature' };
  if (piece.id !== slot.id) return { ok: false, reason: 'slot' };
  const tolerant = levelCfg(opts.level ?? 1).tolerant;
  if (!tolerant && (piece.rotation % 360 !== 0 || piece.mirrored)) return { ok: false, reason: 'turn' };
  return { ok: true, reason: null };
}

// Lang key for a wrong outline in mode B: a feature of the piece's creature the wrong one lacks, else a size hint, else the part hint.
export function mixedHint(piece, wrongCreature) {
  const owner = creatureById(piece.creatureId);
  for (const f of owner.features) {
    if (HINT_FEATURES[f] && HINT_FEATURES[f].includes(piece.part) && !wrongCreature.features.includes(f)) return `dino.hint.mixed.${f}`;
  }
  if (owner.size > wrongCreature.size) return 'dino.hint.mixed.too-big';
  if (owner.size < wrongCreature.size) return 'dino.hint.mixed.too-small';
  return piece.hint;
}

// What one play-through looks like: mode B only when at least two distinguishable drawn creatures exist; until then
// level 3 plays mode A with the level-3 settings (field, pieces, turns, flips) on the drawn creatures.
// Returns { mode: 'A' | 'B', creatures, sets }: sets = what each round plays (A: one creature per round, B: the whole mix).
export function planSession(level, rng, recent = [], available = drawnCreatures()) {
  const cfg = levelCfg(level);
  const creatures = pickCreatures(level, rng, recent, available);
  if (cfg.mode === 'B' && creatures.length >= 2) return { mode: 'B', creatures, sets: [creatures] };
  return { mode: 'A', creatures, sets: creatures.map((c) => [c]) };
}

// Dirt look of a piece while it is cleaned: one stage per brush press still to do, dirtiest first (full, mid, light).
export function cleanStages(brushes) {
  const names = ['full', 'mid', 'light'];
  return Array.from({ length: brushes }, (_, i) => names[Math.min(2, Math.round((i * 2) / Math.max(1, brushes - 1)))]);
}

// How a piece of aspect ratio `ar` (width/height) sits in a tray tile, in units of the tile height.
// tw = tile width; fw, fh = the figure before turning (a quarter turn swaps what it covers), always inside the tile.
export function pieceFit(ar, rotation, pad = 0.88) {
  const quarter = ((((rotation % 360) + 360) % 360) / 90) % 2 === 1;
  const shown = quarter ? 1 / ar : ar;
  const tw = Math.min(2.2, Math.max(1, shown));
  const fw = (quarter ? Math.min(1, tw * ar) : Math.min(tw, ar)) * pad;
  return { tw, fw, fh: fw / ar };
}

// Which dirt look (1-3) a piece wears, so neighbours differ.
export const dirtVariant = (index) => (index % 3) + 1;
