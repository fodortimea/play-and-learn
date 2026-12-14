// Dinosaur Detective data: the 19 creatures and the 3 level settings (docs/games/dinosaur-detective.md §2, §4.1, §5).
// Keys only, never text: every word lives in lang/hu.json.

// Body parts a piece can be. Each has a hint key dino.hint.<part> (§5).
export const PIECE_PARTS = ['skull', 'neck', 'body', 'front-legs', 'back-legs', 'legs', 'tail', 'wings', 'flippers', 'sail'];

// Features a mixed-dig hint can name: key dino.hint.mixed.<feature>, shown on these parts.
export const HINT_FEATURES = { tusks: ['skull'], sail: ['sail'], wings: ['wings'], flippers: ['flippers'] };
// Hint keys for size differences: dino.hint.mixed.too-big / too-small.
export const SIZE_HINTS = ['too-big', 'too-small'];

// Piece sets per body plan: l1 = 3 pieces (star 1), l2 = 5 pieces (star 2, and the mixed dig). [piece id, part]
const PLANS = {
  biped: {
    l1: [['l1-head', 'skull'], ['l1-body', 'body'], ['l1-tail', 'tail']],
    l2: [['l2-head', 'skull'], ['l2-body', 'body'], ['l2-arms', 'front-legs'], ['l2-legs', 'back-legs'], ['l2-tail', 'tail']],
  },
  quad: {
    l1: [['l1-head', 'skull'], ['l1-body', 'body'], ['l1-tail', 'tail']],
    l2: [['l2-head', 'skull'], ['l2-body', 'body'], ['l2-front-legs', 'front-legs'], ['l2-back-legs', 'back-legs'], ['l2-tail', 'tail']],
  },
  longneck: {
    l1: [['l1-head', 'skull'], ['l1-body', 'body'], ['l1-tail', 'tail']],
    l2: [['l2-head', 'skull'], ['l2-neck', 'neck'], ['l2-body', 'body'], ['l2-legs', 'legs'], ['l2-tail', 'tail']],
  },
  sailed: {
    l1: [['l1-head', 'skull'], ['l1-body', 'body'], ['l1-tail', 'tail']],
    l2: [['l2-head', 'skull'], ['l2-sail', 'sail'], ['l2-body', 'body'], ['l2-legs', 'legs'], ['l2-tail', 'tail']],
  },
  flyer: {
    l1: [['l1-head', 'skull'], ['l1-body', 'body'], ['l1-wings', 'wings']],
    l2: [['l2-head', 'skull'], ['l2-neck', 'neck'], ['l2-body', 'body'], ['l2-wings', 'wings'], ['l2-legs', 'legs']],
  },
  bird: {
    l1: [['l1-head', 'skull'], ['l1-body', 'body'], ['l1-wings', 'wings']],
    l2: [['l2-head', 'skull'], ['l2-body', 'body'], ['l2-wings', 'wings'], ['l2-legs', 'legs'], ['l2-tail', 'tail']],
  },
  marine: {
    l1: [['l1-head', 'skull'], ['l1-body', 'body'], ['l1-tail', 'tail']],
    l2: [['l2-head', 'skull'], ['l2-body', 'body'], ['l2-flippers-front', 'flippers'], ['l2-flippers-back', 'flippers'], ['l2-tail', 'tail']],
  },
};

// id, level batch (1-3 = star 1-3), body plan, size class (1 small, 2 medium, 3 big), features that tell creatures apart.
// Features: tusks, sail, wings, flippers (hintable, see HINT_FEATURES) plus longneck, crest, club, fangs, plates (not hintable).
const ROWS = [
  ['trex', 1, 'biped', 3, []],
  ['stegosaurus', 1, 'quad', 3, ['plates']],
  ['brachiosaurus', 1, 'longneck', 3, ['longneck']],
  ['pteranodon', 1, 'flyer', 2, ['wings', 'crest']],
  ['mammoth', 1, 'quad', 3, ['tusks']],
  ['smilodon', 1, 'quad', 2, ['fangs']],
  ['diplodocus', 2, 'longneck', 3, ['longneck']],
  ['ankylosaurus', 2, 'quad', 3, ['club']],
  ['parasaurolophus', 2, 'quad', 3, ['crest']],
  ['velociraptor', 2, 'biped', 1, []],
  ['spinosaurus', 2, 'sailed', 3, ['sail']],
  ['ichthyosaurus', 2, 'marine', 2, ['flippers']],
  ['cavebear', 2, 'quad', 2, []],
  ['allosaurus', 3, 'biped', 3, []],
  ['iguanodon', 3, 'biped', 3, []],
  ['archaeopteryx', 3, 'bird', 1, ['wings']],
  ['mosasaurus', 3, 'marine', 3, ['flippers']],
  ['dimetrodon', 3, 'sailed', 2, ['sail']],
  ['hatzegopteryx', 3, 'flyer', 3, ['wings']],
];

// Creatures whose art exists in assets/dino/ (<id>-skeleton.svg, <id>-life.svg). Only these are playable.
// The art task adds an entry here as each creature's files land (photo: true when assets/dino/photos/<id>.webp exists).
export const ART = {
  trex: { photo: true },
  smilodon: { photo: true },
  brachiosaurus: { photo: true },
  stegosaurus: { photo: true },
  mammoth: { photo: true },
  pteranodon: { photo: true },
};
export const DRAWN = Object.keys(ART);
export const isDrawn = (c) => !!c && Object.prototype.hasOwnProperty.call(ART, c.id);

// Where the drawn cuts differ from the generic plan (piece ids must match the groups in <id>-skeleton.svg).
const OVERRIDES = {
  trex: { l2: [['l2-head', 'skull'], ['l2-chest', 'body'], ['l2-hips', 'body'], ['l2-legs', 'back-legs'], ['l2-tail', 'tail']] },
};

const mkPieces = (list) => list.map(([id, part]) => ({ id, part, hint: `dino.hint.${part}` }));

// Slot geometry (where each piece sits on the board) is measured at runtime from the skeleton SVG (dino.js); no coordinates live here.
export const CREATURES = ROWS.map(([id, level, plan, size, features]) => ({
  id,
  level,
  plan,
  size,
  features,
  skeleton: `assets/dino/${id}-skeleton.svg`,
  keys: { name: `dino.name.${id}`, size: `dino.size.${id}`, fact: `dino.fact.${id}`, real: `dino.real.${id}` },
  pieces: {
    l1: mkPieces((OVERRIDES[id] && OVERRIDES[id].l1) || PLANS[plan].l1),
    l2: mkPieces((OVERRIDES[id] && OVERRIDES[id].l2) || PLANS[plan].l2),
  },
}));

export const drawnCreatures = () => CREATURES.filter(isDrawn);

export const creatureById = (id) => CREATURES.find((c) => c.id === id) || null;

// The 3 level settings (one table, tune after the kid test). Level 3 is mode B: creatures mixed in one field.
// wiggleAfter = empty tiles in a row before a hiding bone tile wiggles; turned = [min, max] pieces that arrive turned; tolerant = orientation ignored.
export const LEVELS = [
  { level: 1, mode: 'A', rounds: 3, batches: [1], cols: 4, rows: 3, rocks: 0, pieceSet: 'l1', wiggleAfter: 2, brushes: 2, turned: [0, 0], mirror: false, tolerant: true },
  { level: 2, mode: 'A', rounds: 3, batches: [1, 2], cols: 5, rows: 3, rocks: 0, pieceSet: 'l2', wiggleAfter: 3, brushes: 3, turned: [1, 2], mirror: false, tolerant: false },
  { level: 3, mode: 'B', rounds: 1, batches: [1, 2, 3], mixedCount: 2, cols: 6, rows: 4, rocks: 2, pieceSet: 'l2', wiggleAfter: 3, brushes: 3, turned: [2, 3], mirror: true, tolerant: false },
];
