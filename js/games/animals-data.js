// Animal Detective ("Ki jart itt?") data: level settings, the 62 animals with their clue values, families, line keys.
// Pure data, no DOM, no words (text lives in lang/hu.json under the an.* keys). Design: docs/games/animal-detective.md.
//
// CLUE KINDS (a clue is "one kind + one comparable value"):
//   sound  value = the animal id itself (every recording is unique)       asset assets/animals/sound/<id>.m4a
//   shadow value = the animal id itself (every silhouette is distinct)    asset assets/animals/shadow/<id>.svg
//   foot   value = footprint TYPE code (two animals with the same code are NOT valid suspects against each other)
//                                                                          asset assets/animals/foot/<id>.svg (own drawing)
//   cover  value = fur/feather/scale pattern code                          asset assets/animals/cover/<id>.jpg (photo; the DRAWN_COVERS
//                                                                          animals have cover/<id>.svg, a drawn magnifier)
//   home   value = home code                                               asset assets/animals/home/<code>.svg (one file per CODE: cow, horse, sheep share stable.svg)
//   food   value = shared food code (FOODS)                                asset assets/animals/food/<food>.svg
//   where  value = one of the 9 PLACES                                     asset assets/animals/where/<place>.svg
//   time   value = 'day' | 'night' (only where clear-cut)                  asset assets/animals/time/<value>.svg
// An animal lacking a kind simply has no entry for it (the design's "-"), so it is never a suspect or target for that kind.
//
// Animal shape: { id, family, image, reveal, place, sound?: <path>, clues: { <kind>: { value, asset } }, nameKey, factKey (the original), factKeys: [factKey, .1 .. .4] }
//   image = the card portrait (photo/<id>.jpg), reveal = the 1600x900 photo shown when solved, place = the animal's PLACES value,
//   face = [x, y] percent of the reveal photo where the head is.
//
// LINE-KEY SCHEME (every key below needs a Hungarian line in lang/hu.json and a voice clip; allLineKeys() lists them all):
//   an.name, an.intro, an.case, an.look-again, an.listen-again, an.solved, an.next-clue, an.done     (FLOW_KEYS)
//   an.clue.<kind>        lead-in of a clue, kinds sound shadow foot cover home food ("Hallgasd!", "Nezd ezt a nyomot!")
//   an.animal.<id>        the animal's name ("Ez a hiuz.")
//   an.fact.<id>          the reveal fact; an.fact.<id>.1 .. .4 four more, one of the five is told per reveal
//   an.trait.<id>.<kind>  what is true of THIS animal for the kind, spoken when it is picked wrongly; kinds sound shadow foot cover home
//   an.food.<food>        "Dot eszik." : the clue line of a food value AND the wrong-pick line for a wrong animal's food
//   an.where.<place>      "Az erdoben el." : clue line of a place AND the wrong-pick line of an animal living elsewhere
//   an.time.<day|night>   "Nappal ebren van." : clue line of a time value AND the wrong-pick line
//   So food / where / time share one line per value (no per-animal traits); the other five kinds have a per-animal trait.
//   A wrong pick is spoken as an.animal.<id> + hintLineKey(animal, kind) + an.look-again.
//
// FAMILIES and POOLS: a case's suspects come from the target's own family first. Where the family has too few members with
// a differing value, the pool of related families fills up (paws pool = paws + dog family + cat family; birds pool = farm
// birds + wild birds; water pool = water animals + sea animals; warm pool = big animals + jungle animals).
//
// DATA DECISIONS where the design table was vague or not strictly true (scientific rightness, and "never ambiguous"):
//   - Where two animals' prints/patterns are hard to tell apart they share ONE code, so they are never suspects against each
//     other (horse + donkey hoofs, all canid paws incl. the arctic fox, bear + badger + polar bear paws, magpie + stork
//     feathers, rabbit + hare hind feet, seal + walrus flippers, ...).
//   - The reindeer's wide cloven hoof is drawn wide but is the same type as the other cloven hoofs (otherwise every one of
//     its values would be unique and it could never be a level 3 target).
//   - Home: cow, sheep, goat, horse and donkey all share the home code 'stable' (all are spoken "istallo"), so they are never
//     suspects against each other in a home case.
//   - Food: "hay" is dried grass -> grass; "grain" is seeds -> seeds; caterpillars are insects; the arctic fox eats mice too.
//     "Everything" (pig, jackal, crow, magpie) has no single picture -> no food clue; the hare and the elephant eat too many
//     things to name one -> no food clue.
//   - Time (day/night) only where clear-cut. Left out: bear, polar bear, cat, rabbit, red deer, roe deer, reindeer, arctic fox,
//     elephant, crocodile, frog, dolphin, whale, seal, shark, walrus, sea turtle (active both or twilight).
//   - Sounds: every animal with a sound column in the design has one here. If a recording cannot be sourced, delete the id
//     add its id to NO_SOUND below; nothing else needs to change (the tests derive from the data).

export const KINDS = ['sound', 'shadow', 'foot', 'cover', 'home', 'food', 'where', 'time'];
// Kinds whose wrong-pick line is the per-animal trait an.trait.<id>.<kind>; the others use the shared value line.
export const TRAIT_KINDS = ['sound', 'shadow', 'foot', 'cover', 'home'];
// Kinds whose clue is introduced by an.clue.<kind>; where/time clues are spoken as their value line (an.where.<place>).
export const LEAD_KINDS = ['sound', 'shadow', 'foot', 'cover', 'home', 'food'];

// One table for tuning after the kid test. cases = cases per session, suspects = cards per case, kinds = clue kinds,
// clues = [min, max] clues per case, hintAfter = wrong picks in a row before the clue is played/pulsed again.
export const LEVELS = [
  { level: 1, cases: 6, suspects: 3, kinds: ['sound', 'shadow'], clues: [1, 1], hintAfter: 2 },
  { level: 2, cases: 5, suspects: 4, kinds: ['foot', 'cover', 'home', 'food'], clues: [1, 1], hintAfter: 3 },
  { level: 3, cases: 4, suspects: 4, kinds: KINDS.slice(), clues: [2, 3], hintAfter: 3 },
];

export const PLACES = ['farm', 'forest', 'mountains', 'river', 'sea', 'polar', 'jungle', 'savanna', 'village'];
export const TIMES = ['day', 'night'];
export const FOODS = [
  'grass', 'leaves', 'seeds', 'nuts', 'acorns', 'carrot', 'bananas', 'lichen', 'bark', 'water-plants', 'honey',
  'insects', 'worms', 'mouse', 'hare', 'frog', 'fish', 'meat', 'seal', 'krill', 'crab', 'jellyfish', 'clams',
];

export const FAMILIES = [
  'farm-birds', 'wild-birds', 'hooves', 'dog-family', 'cat-family', 'paws', 'small-mammals', 'sea-animals', 'big-animals',
  'jungle-animals', 'water-animals',
];
// Related families that lend each other suspects when a family lacks contrast.
export const POOLS = [
  ['paws', 'dog-family', 'cat-family'],
  ['farm-birds', 'wild-birds'],
  ['water-animals', 'sea-animals'],
  ['big-animals', 'jungle-animals'],
];
export const poolOf = (family) => POOLS.find((p) => p.includes(family)) || [family];

// Animals whose recording could not be sourced: add the id here (no sound clue, no sound key).
export const NO_SOUND = [
  // design: no sound for these
  'rabbit', 'lynx', 'badger', 'beaver', 'hare', 'bat', 'shark', 'octopus', 'sea-turtle', 'giraffe', 'crocodile',
  // no recording sourced
  'eagle', 'otter', 'chamois', 'squirrel', 'seal', 'polar-bear', 'reindeer', 'arctic-fox',
];

// id, family, foot, cover, home, food, where, time    (null = the animal has no such clue)
const ROWS = [
  // Farm and home
  ['cow', 'hooves', 'hoof-cloven', 'patches', 'stable', 'grass', 'farm', 'day'],
  ['horse', 'hooves', 'hoof-single', null, 'stable', 'grass', 'farm', 'day'],
  ['donkey', 'hooves', 'hoof-single', null, 'stable', 'grass', 'farm', 'day'],
  ['sheep', 'hooves', 'hoof-cloven', 'wool', 'stable', 'grass', 'farm', 'day'],
  ['goat', 'hooves', 'hoof-cloven', null, 'stable', 'leaves', 'farm', 'day'],
  ['pig', 'hooves', 'hoof-cloven-dewclaw', 'bristles', 'sty', null, 'farm', 'day'],
  ['dog', 'dog-family', 'paw-claws', null, 'kennel', 'meat', 'village', 'day'],
  ['cat', 'cat-family', 'paw-noclaws', 'stripes-tabby', 'house', 'mouse', 'village', null],
  ['rabbit', 'small-mammals', 'hindfoot-long', 'fur-fluffy', 'hutch', 'carrot', 'farm', null],
  ['rooster', 'farm-birds', 'bird-3toe', 'feathers-tail', 'henhouse', 'seeds', 'farm', 'day'],
  ['hen', 'farm-birds', 'bird-3toe', 'feathers-brown', 'henhouse', 'seeds', 'farm', 'day'],
  ['duck', 'farm-birds', 'bird-webbed', 'feathers-waterproof', 'nest-reeds', 'water-plants', 'river', 'day'],
  ['goose', 'farm-birds', 'bird-webbed', 'feathers-white', 'nest-ground', 'grass', 'farm', 'day'],
  ['turkey', 'farm-birds', 'bird-3toe', 'feathers-fan', null, 'seeds', 'farm', 'day'],
  // Wild birds of Romania
  ['dove', 'wild-birds', 'bird-3toe', 'feathers-grey', null, 'seeds', 'village', 'day'],
  ['cuckoo', 'wild-birds', 'bird-zygo', 'feathers-barred', 'other-nest', 'insects', 'forest', 'day'],
  ['owl', 'wild-birds', 'bird-feathered', 'feathers-owl', 'tree-hole', 'mouse', 'forest', 'night'],
  ['crow', 'wild-birds', 'bird-3toe', 'feathers-black', null, null, 'village', 'day'],
  ['magpie', 'wild-birds', 'bird-3toe', 'feathers-bw', 'nest-domed', null, 'village', 'day'],
  ['woodpecker', 'wild-birds', 'bird-zygo', 'feathers-bw-red', 'tree-hole', 'insects', 'forest', 'day'],
  ['stork', 'wild-birds', 'bird-longtoe', 'feathers-bw', 'nest-pole', 'frog', 'village', 'day'],
  ['swallow', 'wild-birds', 'bird-3toe', 'feathers-blue-black', 'mud-nest', 'insects', 'village', 'day'],
  ['eagle', 'wild-birds', 'bird-talons', 'feathers-brown', 'nest-huge', 'fish', 'river', 'day'],
  ['heron', 'wild-birds', 'bird-longtoe', 'feathers-grey', 'nest-tree', 'fish', 'river', 'day'],
  ['sparrow', 'wild-birds', 'bird-3toe', 'feathers-streaked', 'wall-hole', 'seeds', 'village', 'day'],
  // Forest, mountain and river animals of Romania
  ['bear', 'paws', 'paw-wide-claws', 'fur-brown', 'den', 'honey', 'forest', null],
  ['wolf', 'dog-family', 'paw-claws', 'fur-grey', 'den', 'meat', 'forest', 'night'],
  ['jackal', 'dog-family', 'paw-claws', 'fur-golden-grey', 'den', null, 'river', 'night'],
  ['fox', 'dog-family', 'paw-claws', 'fur-red', 'burrow', 'mouse', 'forest', 'night'],
  ['lynx', 'cat-family', 'paw-noclaws', 'spots-dark', null, 'hare', 'mountains', 'night'],
  ['red-deer', 'hooves', 'hoof-cloven', 'fur-brown', null, 'grass', 'forest', null],
  ['roe-deer', 'hooves', 'hoof-cloven', 'spots-white', null, 'leaves', 'forest', null],
  ['chamois', 'hooves', 'hoof-cloven', null, null, 'grass', 'mountains', 'day'],
  ['boar', 'hooves', 'hoof-cloven-dewclaw', 'stripes-piglet', null, 'acorns', 'forest', 'night'],
  ['squirrel', 'small-mammals', 'paw-small', 'fur-red', 'drey', 'nuts', 'forest', 'day'],
  ['hedgehog', 'small-mammals', 'paw-small', 'spines', 'leaf-nest', 'insects', 'village', 'night'],
  ['badger', 'paws', 'paw-wide-claws', 'stripes-face', 'burrow', 'worms', 'forest', 'night'],
  ['beaver', 'small-mammals', 'hindfoot-webbed', 'fur-brown', 'lodge', 'bark', 'river', 'night'],
  ['hare', 'small-mammals', 'hindfoot-long', 'fur-brown', 'hollow', null, 'farm', 'night'],
  ['bat', 'small-mammals', null, null, 'cave', 'insects', 'village', 'night'],
  ['otter', 'paws', 'paw-webbed', 'fur-sleek', 'burrow', 'fish', 'river', 'night'],
  ['frog', 'water-animals', 'frog-webbed', 'skin-smooth-green', 'frogspawn', 'insects', 'river', null],
  // Sea
  ['dolphin', 'sea-animals', null, 'skin-smooth-grey', null, 'fish', 'sea', null],
  ['whale', 'sea-animals', null, null, null, 'krill', 'sea', null],
  ['seal', 'sea-animals', 'flipper', 'spots-grey', null, 'fish', 'sea', null],
  ['shark', 'sea-animals', null, 'skin-rough', null, 'fish', 'sea', null],
  ['octopus', 'sea-animals', null, null, null, 'crab', 'sea', 'night'],
  ['sea-turtle', 'sea-animals', 'flipper-track', 'shell', 'egg-sand', 'jellyfish', 'sea', null],
  // Cold lands
  ['polar-bear', 'paws', 'paw-wide-claws', 'fur-white', 'snow-den', 'seal', 'polar', null],
  ['penguin', 'sea-animals', 'bird-webbed', 'feathers-bw', 'egg-feet', 'fish', 'polar', 'day'],
  ['walrus', 'sea-animals', 'flipper', 'skin-wrinkly', null, 'clams', 'polar', null],
  ['reindeer', 'hooves', 'hoof-cloven', 'fur-thick', null, 'lichen', 'polar', null],
  ['arctic-fox', 'dog-family', 'paw-claws', 'fur-white', 'burrow', 'mouse', 'polar', null],
  // Faraway warm lands
  ['elephant', 'big-animals', 'round-pad', 'skin-wrinkly', null, null, 'savanna', null],
  ['lion', 'cat-family', 'paw-noclaws', 'mane', null, 'meat', 'savanna', 'night'],
  ['tiger', 'cat-family', 'paw-noclaws', 'stripes-tiger', null, 'meat', 'jungle', 'night'],
  ['giraffe', 'big-animals', 'hoof-cloven', 'patches', null, 'leaves', 'savanna', 'day'],
  ['zebra', 'big-animals', 'hoof-single', 'stripes-bw', null, 'grass', 'savanna', 'day'],
  ['hippo', 'big-animals', 'four-toed', 'skin-thick', null, 'grass', 'river', 'night'],
  ['monkey', 'jungle-animals', 'hand-foot', null, null, 'bananas', 'jungle', 'day'],
  ['parrot', 'jungle-animals', 'bird-zygo', 'feathers-bright', 'tree-hole', 'nuts', 'jungle', 'day'],
  ['crocodile', 'jungle-animals', 'clawed-trail', 'scales-bumpy', 'nest-mound', 'fish', 'river', null],
];

const A = 'assets/animals';

// Covers drawn instead of photographed (no sharp photo exists): cover/<id>.svg. Every other cover is cover/<id>.jpg.
export const DRAWN_COVERS = ['roe-deer', 'dolphin', 'seal', 'shark', 'penguin', 'reindeer'];

function clueAssetFor(id, kind, value) {
  switch (kind) {
    case 'sound': return `${A}/sound/${id}.m4a`;
    case 'shadow': return `${A}/shadow/${id}.svg`;
    case 'food': return `${A}/food/${value}.svg`;
    case 'where': return `${A}/where/${value}.svg`;
    case 'time': return `${A}/time/${value}.svg`;
    case 'cover': return `${A}/cover/${id}.${DRAWN_COVERS.includes(id) ? 'svg' : 'jpg'}`;
    case 'home': return `${A}/home/${value}.svg`; // one drawing per home code
    default: return `${A}/${kind}/${id}.svg`; // foot: the animal's own drawing
  }
}

export const puppyAsset = `${A}/puppy.svg`;
export const puppyHappyAsset = `${A}/puppy-happy.svg`;

// Face point of every reveal photo: the centre of the animal's head as [x, y] percent of the 1600x900 picture (looked at, one by one).
// The reveal frames the photo around it (object-position + zoom), so a narrow stage shows the face, never the back.
const FACE = {
  'arctic-fox': [51, 60],
  'badger': [30, 46],
  'bat': [55, 69],
  'bear': [58, 40],
  'beaver': [65, 23],
  'boar': [34, 51],
  'cat': [76, 37],
  'chamois': [63, 33],
  'cow': [65, 55],
  'crocodile': [57, 52],
  'crow': [59, 16],
  'cuckoo': [34, 27],
  'dog': [58, 45],
  'dolphin': [64, 74],
  'donkey': [76, 53],
  'dove': [50, 21],
  'duck': [30, 37],
  'eagle': [35, 22],
  'elephant': [65, 38],
  'fox': [54, 70],
  'frog': [31, 36],
  'giraffe': [90, 27],
  'goat': [40, 20],
  'goose': [55, 44],
  'hare': [41, 38],
  'hedgehog': [31, 58],
  'hen': [71, 33],
  'heron': [55, 9],
  'hippo': [24, 65],
  'horse': [73, 59],
  'jackal': [25, 26],
  'lion': [36, 36],
  'lynx': [26, 28],
  'magpie': [76, 30],
  'monkey': [51, 34],
  'octopus': [40, 32],
  'otter': [23, 29],
  'owl': [53, 24],
  'parrot': [25, 25],
  'penguin': [53, 24],
  'pig': [66, 54],
  'polar-bear': [68, 15],
  'rabbit': [41, 43],
  'red-deer': [58, 42],
  'reindeer': [36, 62],
  'roe-deer': [37, 32],
  'rooster': [74, 26],
  'sea-turtle': [31, 62],
  'seal': [84, 35],
  'shark': [55, 49],
  'sheep': [65, 37],
  'sparrow': [55, 22],
  'squirrel': [66, 30],
  'stork': [43, 11],
  'swallow': [44, 35],
  'tiger': [48, 47],
  'turkey': [75, 34],
  'walrus': [34, 43],
  'whale': [30, 45],
  'wolf': [60, 28],
  'woodpecker': [52, 34],
  'zebra': [33, 30],
};

// Where to put a reveal photo so the face sits in the middle of the stage as far as the photo allows. The photo is cut in by
// the zoom (12% per axis, shared out by the face, see css/animals.css), so the face is at fraction (fx) of the cut photo too.
// Returns object-position as percent [px, py] (0..100): never past an edge, so no edge is ever shown.
export const REVEAL_SIZE = [1600, 900];
export const REVEAL_ZOOM = 0.12;
export function facePosition(face, boxW, boxH, size = REVEAL_SIZE) {
  const cw = size[0] * (1 - REVEAL_ZOOM);
  const ch = size[1] * (1 - REVEAL_ZOOM);
  const scale = Math.max(boxW / cw, boxH / ch);
  const axis = (fraction, box, rendered) => {
    const spare = box - rendered;                       // what the cover crop cuts off on this axis (negative)
    if (spare >= -0.5) return 50;                       // fits: nothing to move
    const offset = Math.min(0, Math.max(spare, box / 2 - fraction * rendered));
    return (offset / spare) * 100;
  };
  return [axis(face[0] / 100, boxW, cw * scale), axis(face[1] / 100, boxH, ch * scale)];
}

function buildAnimal([id, family, foot, cover, home, food, where, time]) {
  const values = { foot, cover, home, food, where, time };
  const clues = {};
  if (!NO_SOUND.includes(id)) clues.sound = { value: id, asset: clueAssetFor(id, 'sound', id) };
  clues.shadow = { value: id, asset: clueAssetFor(id, 'shadow', id) };
  for (const kind of ['foot', 'cover', 'home', 'food', 'where', 'time']) {
    if (values[kind]) clues[kind] = { value: values[kind], asset: clueAssetFor(id, kind, values[kind]) };
  }
  const animal = {
    id,
    family,
    image: `${A}/photo/${id}.jpg`,
    reveal: `${A}/reveal/${id}.jpg`,
    face: FACE[id],
    place: where,
    clues,
    nameKey: `an.animal.${id}`,
    factKey: `an.fact.${id}`,
    factKeys: [`an.fact.${id}`, ...[1, 2, 3, 4].map((n) => `an.fact.${id}.${n}`)],
  };
  if (clues.sound) animal.sound = clues.sound.asset;
  return animal;
}

export const ANIMALS = ROWS.map(buildAnimal);
const BY_ID = new Map(ANIMALS.map((a) => [a.id, a]));

export function animalById(id) {
  const a = BY_ID.get(id);
  if (!a) throw new Error(`animals: unknown animal ${id}`);
  return a;
}
export const valueOf = (animal, kind) => animal.clues[kind]?.value ?? null;
export const membersOf = (family) => ANIMALS.filter((a) => a.family === family);

// The line spoken for a clue (strip card / speech bubble): the value line for where and time; the lead-in otherwise.
export const clueLineKey = (kind, value) => (kind === 'where' || kind === 'time' ? valueLineKey(kind, value) : `an.clue.${kind}`);
export const valueLineKey = (kind, value) => `an.${kind}.${value}`;

// The line that says what is true of `animal` for `kind`: its trait (sound shadow foot cover home) or the shared value line.
export function hintLineKey(animal, kind) {
  const c = animal.clues[kind];
  if (!c) throw new Error(`animals: ${animal.id} has no ${kind} clue`);
  return TRAIT_KINDS.includes(kind) ? `an.trait.${animal.id}.${kind}` : valueLineKey(kind, c.value);
}

export const FLOW_KEYS = [
  'an.name', 'an.intro', 'an.case', 'an.look-again', 'an.listen-again', 'an.solved', 'an.next-clue', 'an.done',
  ...LEAD_KINDS.map((k) => `an.clue.${k}`),
];

// Every key the game can speak, deduplicated, in a stable order.
export function allLineKeys() {
  const keys = new Set(FLOW_KEYS);
  for (const a of ANIMALS) {
    keys.add(a.nameKey);
    for (const k of a.factKeys) keys.add(k);
    for (const kind of Object.keys(a.clues)) keys.add(hintLineKey(a, kind));
  }
  return [...keys];
}
