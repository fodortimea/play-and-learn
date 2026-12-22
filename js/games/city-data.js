// Little City ("Kozlekedj okosan!") data: the star-1 town map, places, lights, crossings, level settings, rule and line keys.
// Pure data, no DOM, no words (text lives in lang/hu.json under the city.* keys). Design: docs/games/little-city.md
// (Appendix B is the binding contract), art grid: docs/spikes/city-art/style.md section 5.
//
// COORDINATES are tiles: x = column 0..15, y = row 0..8, (0,0) top-left. One tile = 120 art units = 120 px on a 1080p TV.
// Right-hand traffic: on the east-west road the LOWER lane (y=5) goes east, the UPPER lane (y=4) goes west; on the north-south
// road the EAST lane (x=8) goes north, the WEST lane (x=7) goes south. Roads are 2 tiles wide, pavement 1 tile along them.
//
// THE STAR-1 TOWN (ground layer, then everything standing on it). Legend of the composite picture:
//   < > v ^ road lane direction, X crossroads, # pavement (q = decorative only), Z zebra, L pedestrian-light crossing
//   B bakery, G greengrocer, R library, Y playground, H home, F school/kindergarten/post (were flats), O grandma (was a house), t tree, c parked car
//   (1,3) is the gap between the two parked cars: the tempting short cut (rule foot-parked), see SHORTCUTS.
//
//         x:  0 1 2 3 4 5 6 7 8 9 A B C D E F
//   y=0       t B B F F t q v ^ q t t t t t t      NW: bakery (door south at 1,2), flats, trees
//   y=1       t B B F F t # Z Z # R R F F O O      Z1 zebra across the north-south road (tiles 7,1 and 8,1)
//   y=2       t # # # # # # v ^ # R R F F O O      pavement row 2 (NW) and column 9 (NE); library door south at (10,3)
//   y=3       c . c q # q q v ^ # # # # # # #      bay (0..2,3) with parked cars at (0,3) and (2,3); Z3 lands at (4,3); P1 lands at (12,3)
//   y=4       < < < < Z < < X X < < < L < < <      west-bound lane; Z3 = (4,4), P1 = (12,4)
//   y=5       > > > > Z > > X X > > > L > > >      east-bound lane; Z3 = (4,5), P1 = (12,5)
//   y=6       q w # # # q q v ^ q q # # # # q      home driveway w (1,6); home door (2,6); school door (3,2), kindergarten door (3,6), post door (13,3), grandma door (15,3); greengrocer door (11,6); playground door (14,6)
//   y=7       t H H F F t q v ^ q G G Y Y Y t
//   y=8       t H H F F t q v ^ q G G Y Y Y t
//
// The roads run off the screen edges (the town continues): the art draws them leaving the picture, never ending. Cars that
// reach an edge turn round off-screen: the logic keeps a U-turn edge at each lane end (TURNING_HEADS) so every place is reachable.
// Pavement that continues off screen or along a road corner is drawn as "q" (decorative, not in the walk graph) so the walk
// graph has no dead ends except doors.
//
// SPACING RULES (tested): a car waiting at any stop line, stop spot or start never stands on a zebra's stripes (a car is about
// 170 units = 1.42 tiles long and stripes overhang their tile by 20 units along the road), and no parked car is within one tile of
// a crossing. That is why the west zebra is at x=4 (the east-bound queue at the crossroads is x 5.58..7), and why there is no
// zebra south of the crossroads (the north-bound queue would cover it; there is no room on a 9-row screen).
//
// Props (traffic lights) stand on the tile named in `props`, at the side nearest the road; the walker keeps to the building
// side of the pavement tile. Doors: `doorSide` is the edge of the building the door is on; `door` is the pavement tile in front.

export const TILE = 120;
export const COLS = 16;
export const ROWS = 9;

// Ground layer. Every character is in LEGEND.
export const LEGEND = {
  '.': 'ground (grass / building plot / trees): nobody walks or drives here',
  'p': 'pavement a child can walk on (the walk graph)',
  'q': 'pavement for the art only (kerb, corner, pavement that runs off screen): not in the walk graph',
  'b': 'parking bay along the kerb: parked cars stand here, nobody walks or drives here',
  'w': 'driveway of the home (cars only): the car goes between this tile and the road',
  '>': 'road lane going east',
  '<': 'road lane going west',
  'v': 'road lane going south',
  '^': 'road lane going north',
  'X': 'crossroads tile (the junction moves are in JUNCTION)',
};

export const GROUND = [
  //0123456789ABCDEF
  '......qv^q......', // y=0
  '......pv^p......', // y=1  Z1 at (7,1),(8,1)
  '.ppppppv^p......', // y=2
  'bbbqpqqv^ppppppp', // y=3  bay at (0..2,3); (4,3) and (12,3) are the kerbs of Z3 and P1
  '<<<<<<<XX<<<<<<<', // y=4  Z3 at (4,4), P1 at (12,4)
  '>>>>>>>XX>>>>>>>', // y=5
  'qwpppqqv^qqppppq', // y=6
  '......qv^q......', // y=7
  '......qv^q......', // y=8
];

// Directions: E east, W west, N north (up), S south (down). 'D' is the home driveway cell (a car there can only go back to the road).
export const DIRS = { E: [1, 0], W: [-1, 0], N: [0, -1], S: [0, 1] };

// Buildings, filler, trees, parked cars. Footprints are in tiles and sit on '.' ground.
export const PLACES = [
  {
    id: 'home', goKey: 'city.go.home', art: 'house-home', icon: 'icon-home',
    building: { x: 1, y: 7, w: 2, h: 2 }, doorSide: 'n', door: [2, 6],
    // The car stands on the driveway (a single cell): it starts there and drives in there.
    driveway: [1, 6], carStart: [1, 6, 'D'], carStop: [1, 6, 'D'],
  },
  {
    id: 'bakery', goKey: 'city.go.bakery', art: 'shop-bakery', icon: 'icon-bakery',
    building: { x: 1, y: 0, w: 2, h: 2 }, doorSide: 's', door: [1, 2],
    carStop: [1, 4, 'W'], // west-bound kerb lane in front of the door, across the bay
  },
  {
    id: 'greengrocer', goKey: 'city.go.greengrocer', art: 'shop-greengrocer', icon: 'icon-greengrocer',
    building: { x: 10, y: 7, w: 2, h: 2 }, doorSide: 'n', door: [11, 6],
    carStop: [10, 5, 'E'], // east-bound kerb lane, one tile west of the door (clear of the P1 stripes)
  },
  {
    id: 'library', goKey: 'city.go.library', art: 'shop-library', icon: 'icon-library',
    building: { x: 10, y: 1, w: 2, h: 2 }, doorSide: 's', door: [10, 3],
    carStop: [10, 4, 'W'], // west-bound kerb lane in front of the door
  },
  {
    id: 'playground', goKey: 'city.go.playground', art: 'playground', icon: 'icon-playground',
    building: { x: 12, y: 7, w: 3, h: 2 }, doorSide: 'n', door: [14, 6],
    carStop: [14, 5, 'E'], // east-bound kerb lane in front of the door
  },
  // C-T7 (Appendix C2): the four former filler plots are places now. Car stops are kept off every zebra / pedestrian-light stripe.
  {
    id: 'school', goKey: 'city.go.school', art: 'school', icon: 'icon-school',
    building: { x: 3, y: 0, w: 2, h: 2 }, doorSide: 's', door: [3, 2],
    carStop: [2, 4, 'W'], // west-bound kerb lane, one tile clear of the z3 stripes
  },
  {
    id: 'kindergarten', goKey: 'city.go.kindergarten', art: 'kindergarten', icon: 'icon-kindergarten',
    building: { x: 3, y: 7, w: 2, h: 2 }, doorSide: 'n', door: [3, 6],
    carStop: [2, 5, 'E'], // east-bound kerb lane, one tile clear of the z3 stripes
  },
  {
    id: 'grandma', goKey: 'city.go.grandma', art: 'house-grandma', icon: 'icon-grandma',
    building: { x: 12, y: 1, w: 2, h: 2 }, doorSide: 's', door: [13, 3],
    carStop: [14, 4, 'W'], // west-bound kerb lane, east of the p1 stripes (the p1 west-bound stop line cell)
  },
  {
    // on foot only (posting a letter): no car stop, never a car destination
    id: 'post', goKey: 'city.go.post', art: 'post-office', icon: 'icon-post',
    building: { x: 14, y: 1, w: 2, h: 2 }, doorSide: 's', door: [15, 3],
    carStop: null,
  },
];

// Where the foot chain of a session may begin (the car missions always start on the home driveway).
export const STARTS = ['home', 'school', 'kindergarten', 'grandma'];

// No filler plots are left (the four became places); kept so the renderer's loop still works.
export const FILLERS = [];

export const TREES = [
  [0, 0], [0, 1], [0, 2], [5, 0], [5, 1],
  [10, 0], [11, 0], [12, 0], [13, 0], [14, 0], [15, 0],
  [0, 7], [0, 8], [5, 7], [5, 8], [15, 7], [15, 8],
];

// Parked cars stand in the bay along the north kerb of the west-bound lane, nose west. (1,3) is free: the short cut.
// They are at least two tiles from the nearest crossing (the zebra at x=4), the gap three.
export const PARKED_CARS = [
  { tile: [0, 3], heading: 'W' },
  { tile: [2, 3], heading: 'W' },
];

// The tempting short cut: straight across the road through the gap between the two parked cars, from the bakery door (a = (1,2),
// the walkway's west end) towards home. It is offered at a (when the child leaves the bakery), is always a mistake (rule
// foot-parked) and is never taken. b = (1,6) is the home driveway tile, where it would land: not a walk node.
export const SHORTCUTS = [
  { id: 'parked', rule: 'foot-parked', a: [1, 2], b: [1, 6], via: [[1, 3], [1, 4], [1, 5]] },
  // C-T7: the same gap from the south side. A child leaving the home door (2,6) for the north (school, bakery) is tempted to go
  // straight across through the gap: via the driveway (1,6), up the road, landing in the bay gap (1,3), which is not a walk node
  // (so it is offered one way only, and the arrow points north).
  { id: 'parked-south', rule: 'foot-parked', a: [2, 6], b: [1, 3], via: [[1, 6], [1, 5], [1, 4]] },
  // The same from the kindergarten door (3,6) (the walk along the south pavement, then up through the gap) ...
  { id: 'parked-south-kg', rule: 'foot-parked', a: [3, 6], b: [1, 3], via: [[2, 6], [1, 6], [1, 5], [1, 4]] },
  // ... and from the school door (3,2) the other way: along the north pavement to the gap, then straight down to the driveway.
  { id: 'parked-north-school', rule: 'foot-parked', a: [3, 2], b: [1, 6], via: [[2, 2], [1, 2], [1, 3], [1, 4], [1, 5]] },
];

// Crossings. `tiles` run from ends[0] to ends[1]; the `ends` are pavement tiles (the kerbs).
// `lanes` are the road lanes the crossing passes over (tile + direction of traffic there).
// A guide crossing the road from the south (z3, p1) walks facing up, so its left is the screen's left (style section 4).
export const CROSSINGS = [
  { id: 'z1', kind: 'zebra', axis: 'h', tiles: [[7, 1], [8, 1]], ends: [[6, 1], [9, 1]], lanes: [{ tile: [7, 1], dir: 'S' }, { tile: [8, 1], dir: 'N' }], light: null },
  { id: 'z3', kind: 'zebra', axis: 'v', tiles: [[4, 4], [4, 5]], ends: [[4, 3], [4, 6]], lanes: [{ tile: [4, 4], dir: 'W' }, { tile: [4, 5], dir: 'E' }], light: null },
  { id: 'p1', kind: 'light', axis: 'v', tiles: [[12, 4], [12, 5]], ends: [[12, 3], [12, 6]], lanes: [{ tile: [12, 4], dir: 'W' }, { tile: [12, 5], dir: 'E' }], light: 'pl-p1' },
];

// Lights. group 'x' = the crossroads (roles ew / ns), group 'm' = the mid-block crossing (roles car / ped).
// `stop` = the lane cell [x, y, dir] where a car waits (the stop line is the far edge of that tile); `props` = [tile x, tile y, optional x shift in units] the light stands on (south of the road at the far side of the pavement tile).
export const LIGHTS = [
  { id: 'cl-x-e', kind: 'car', group: 'x', role: 'ew', stop: [6, 5, 'E'], props: [[6, 6]] },
  { id: 'cl-x-w', kind: 'car', group: 'x', role: 'ew', stop: [9, 4, 'W'], props: [[9, 3]] },
  { id: 'cl-x-s', kind: 'car', group: 'x', role: 'ns', stop: [7, 3, 'S'], props: [[6, 3]] },
  { id: 'cl-x-n', kind: 'car', group: 'x', role: 'ns', stop: [8, 6, 'N'], props: [[9, 6]] },
  { id: 'cl-p1-e', kind: 'car', group: 'm', role: 'car', stop: [10, 5, 'E'], props: [[11, 6, 30]] },
  { id: 'cl-p1-w', kind: 'car', group: 'm', role: 'car', stop: [14, 4, 'W'], props: [[14, 3]] },
  { id: 'pl-p1', kind: 'ped', group: 'm', role: 'ped', crossing: 'p1', props: [[11, 3], [13, 6]] },
];

// The crossroads: a car reaching an approach cell chooses straight / right / left; `via` are the junction tiles it drives over.
export const JUNCTION = {
  tiles: [[7, 4], [8, 4], [7, 5], [8, 5]],
  moves: [
    { from: [6, 5, 'E'], turn: 'straight', to: [9, 5, 'E'], via: [[7, 5], [8, 5]] },
    { from: [6, 5, 'E'], turn: 'right', to: [7, 6, 'S'], via: [[7, 5]] },
    { from: [6, 5, 'E'], turn: 'left', to: [8, 3, 'N'], via: [[7, 5], [8, 5], [8, 4]] },
    { from: [9, 4, 'W'], turn: 'straight', to: [6, 4, 'W'], via: [[8, 4], [7, 4]] },
    { from: [9, 4, 'W'], turn: 'right', to: [8, 3, 'N'], via: [[8, 4]] },
    { from: [9, 4, 'W'], turn: 'left', to: [7, 6, 'S'], via: [[8, 4], [7, 4], [7, 5]] },
    { from: [7, 3, 'S'], turn: 'straight', to: [7, 6, 'S'], via: [[7, 4], [7, 5]] },
    { from: [7, 3, 'S'], turn: 'right', to: [6, 4, 'W'], via: [[7, 4]] },
    { from: [7, 3, 'S'], turn: 'left', to: [9, 5, 'E'], via: [[7, 4], [7, 5], [8, 5]] },
    { from: [8, 6, 'N'], turn: 'straight', to: [8, 3, 'N'], via: [[8, 5], [8, 4]] },
    { from: [8, 6, 'N'], turn: 'right', to: [9, 5, 'E'], via: [[8, 5]] },
    { from: [8, 6, 'N'], turn: 'left', to: [6, 4, 'W'], via: [[8, 5], [8, 4], [7, 4]] },
  ],
};

// Road ends: a car at the end of a lane turns round into the other lane (U-turn, cost 1).
export const TURNING_HEADS = [
  { from: [0, 4, 'W'], to: [0, 5, 'E'] },
  { from: [15, 5, 'E'], to: [15, 4, 'W'] },
  { from: [8, 0, 'N'], to: [7, 0, 'S'] },
  { from: [7, 8, 'S'], to: [8, 8, 'N'] },
];

// The home driveway: the road cell it joins and its own single cell (both ways).
export const DRIVEWAY = { cell: [1, 6, 'D'], road: [1, 5, 'E'] };

// ---- level settings (one table; only star 1 is built) ----
// Times in ms, speeds in tiles per second (about walking pace for both), danger range in tiles.
//   cycles.x (crossroads): green / amber / clear (all red) / redAmber, the same for both directions in turn.
//   cycles.m (mid-block crossing): carGreen / amber / clear / pedGreen / pedFlash / redAmber.
//   thinkMs / zebraMs: time allowances per decision and per zebra, used only to plan light timing for the nominal journey.
export const LEVELS = [
  {
    level: 1,
    missions: 5, onFoot: 3, byCar: 2,
    walkSpeed: 1.2, carSpeed: 1.6,
    carDangerTiles: 4,
    thinkMs: 2500, zebraMs: 4500,
    cycles: {
      x: { green: 7000, amber: 2500, clear: 1500, redAmber: 1500 },
      m: { carGreen: 8000, amber: 2500, clear: 1500, pedGreen: 6000, pedFlash: 3500, redAmber: 1500 },
    },
  },
];

export const GUIDES = ['bear', 'bunny', 'squirrel'];

// ---- rules and line keys (Appendix B3) ----
export const RULES = {
  'foot-red': { err: 'city.err.foot.red', done: 'city.done.light' },
  'foot-flash': { err: 'city.err.foot.flash', done: 'city.done.light' },
  'foot-nolook': { err: 'city.err.foot.nolook', done: 'city.done.zebra' },
  'foot-car': { err: 'city.err.foot.car', done: 'city.done.zebra' },
  'foot-parked': { err: 'city.err.foot.parked', done: 'city.done.parked' },
  'car-red': { err: 'city.err.car.red', done: 'city.done.carlight' },
  'car-redamber': { err: 'city.err.car.redamber', done: 'city.done.carlight' },
  'car-amber': { err: 'city.err.car.amber', done: 'city.done.carlight' },
  'car-zebra': { err: 'city.err.car.zebra', done: 'city.done.carzebra' },
  'way': { err: 'city.err.way', done: null },
};

// Every other city.* line the game speaks (Appendix B4); the renderer says these keys.
export const KEYS = {
  name: 'city.name',
  intro: 'city.intro',
  foot: 'city.foot',
  car: 'city.car',
  askWay: 'city.ask.way',
  askZebra: 'city.ask.zebra', // the first zebra of the session
  askZebraShort: 'city.ask.zebra.short', // later zebras
  askFootLight: 'city.ask.footlight',
  askCarLight: 'city.ask.carlight',
  askCarZebra: 'city.ask.carzebra',
  lookCar: 'city.look.car',
  lookClear: 'city.look.clear',
  okGo: 'city.ok.go',
  donePlain: 'city.done.plain',
  end: 'city.end',
};
