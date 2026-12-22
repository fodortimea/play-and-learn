// Little City pure logic: no DOM, no audio, no timers, no core imports. All randomness comes from an injected rng() in [0,1).
// Data: city-data.js. Design: docs/games/little-city.md (Appendix B is the contract). Only star 1 is built; every function
// takes the level settings from LEVELS (level 1) so stars 2 and 3 can add their own entries.
//
// NODES are strings. Walk graph: "x,y" (a pavement or crossing tile). Drive graph: "x,y,D" (a lane tile with its direction
// E/W/N/S, or "1,6,D" = the home driveway). EDGES: { to, cost (tiles moved), via?: [[x,y],..] tiles driven over (junction),
// move?: 'straight'|'left'|'right'|'uturn', crossing?: id, enter?: id (steps from a kerb onto a crossing), leave?: id }.
//
// API
//   buildWalkGraph() / buildDriveGraph()     -> graph { kind, out: Map, offered: Map, nodes: [..], dist(goal): Map node->tiles to goal }
//   parseNode(key), tileKey(x,y), cellKey(x,y,d)
//   placeWalkNode(id) / placeDriveStop(id) / placeDriveStart(id)   -> node key of a place's door / car stop / car start
//   shortestRoute(graph, start, goal, rng?)  -> [node keys] (ties broken by rng, else the first), null if unreachable
//   routeTiles(graph, route)                 -> [[x,y],..] every tile passed, junction tiles included
//   decisionPoints(graph, route, goal)       -> [{ index, node, options: [{ to, kind: 'way'|'parked', via?, onShortest, rule? }] }]
//                                               nodes with more than one onward way (not counting going back); the short cut is an offered option, never onShortest
//   judgeWay(graph, at, to, goal)            -> { ok: true } | { ok: false, rule: 'way' | 'foot-parked' }
//   lightCycle(group, cfg) / lightState(light, t, cfg?, offset?)   car: red redamber green amber; ped: red green flash
//   offsetForState(light, want, atMs, rng, cfg?) -> an offset (ms) so lightState(light, atMs, cfg, offset) === want
//   newLooks() / addLook(looks, 'L'|'R') / looksComplete(looks)    look-left-right-left bookkeeping (reset by the renderer on arrival at the kerb and after foot-car)
//   carsNear(cars, crossing, rangeTiles?)    -> cars on the crossing's lanes that are about to reach it (cars: [{x,y,dir,moving}], centres in tile units)
//   judgeFootGo({ kind, ped, looks, carsNear }) -> { ok: true } | { ok: false, rule, resetLooks? }
//   judgeCarGo({ light, pedestrianOnZebra })    -> { ok: true } | { ok: false, rule }
//   errKey(rule) / doneKey(rule) / recapKey(mission, firstMistakeRule)
//   newSession(rng, level?)                  -> { level, start, missions: [mission] }  (start: where the foot chain begins, one of STARTS)
//   sessionCoverage(session)                 -> which of the Appendix B2 variety requirements hold
//
// A mission: { index, mode: 'foot'|'car', from, to, guide, goKey, start, goal, route, tiles, length, nominalMs: [ms at each route node],
//   decisions, stops: [{ kind: 'crossing', crossing, kerbIndex, enterIndex }] (foot), crossings: [{ id, kind, index }],
//   lights: [{ light, index, atMs }] (lights met, in route order), offsets: { x, m } (start offset of each light group),
//   mustMeet: [{ light, state, atMs }] (what the nominal journey meets), pedEvents: [{ crossing, side: 0|1, trigger: 'approach', tiles }] (car),
//   traffic: [{ crossing, lane, arriveMs }] (foot: cars passing a zebra, relative to the mission start), mainRule }
import {
  GROUND, COLS, ROWS, DIRS, PLACES, CROSSINGS, LIGHTS, JUNCTION, TURNING_HEADS, DRIVEWAY, SHORTCUTS, LEVELS, GUIDES, RULES, STARTS,
} from './city-data.js';

export const tileKey = (x, y) => `${x},${y}`;
export const cellKey = (x, y, d) => `${x},${y},${d}`;
const cellOf = (c) => cellKey(c[0], c[1], c[2]);
export function parseNode(k) {
  const p = k.split(',');
  return p.length === 2 ? { x: +p[0], y: +p[1] } : { x: +p[0], y: +p[1], dir: p[2] };
}

const levelCfg = (level = 1) => {
  const cfg = LEVELS[level - 1];
  if (!cfg) throw new Error('city: level not built yet');
  return cfg;
};
const randInt = (rng, n) => Math.min(n - 1, Math.floor(rng() * n));
const pick = (list, rng) => list[randInt(rng, list.length)];
const placeById = (id) => PLACES.find((p) => p.id === id);
export const PLACE_IDS = PLACES.map((p) => p.id);
const crossingById = (id) => CROSSINGS.find((c) => c.id === id);
const lightById = (id) => LIGHTS.find((l) => l.id === id);

// ---- graphs ----
function newGraph(kind) {
  const g = { kind, out: new Map(), offered: new Map(), nodes: [], _rev: null, _dist: new Map() };
  g.dist = (goal) => {
    if (!g._dist.has(goal)) g._dist.set(goal, distancesTo(g, goal));
    return g._dist.get(goal);
  };
  return g;
}
function addNode(g, n) {
  if (!g.out.has(n)) { g.out.set(n, []); g.nodes.push(n); }
}
function addEdge(g, a, b, cost, extra = {}) {
  addNode(g, a); addNode(g, b);
  g.out.get(a).push({ to: b, cost, ...extra });
}

function distancesTo(g, goal) {
  const d = new Map([[goal, 0]]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const [u, edges] of g.out) {
      for (const e of edges) {
        if (!d.has(e.to)) continue;
        const nd = d.get(e.to) + e.cost;
        if (!d.has(u) || nd < d.get(u)) { d.set(u, nd); changed = true; }
      }
    }
  }
  return d;
}

let walkCache = null;
let driveCache = null;

export function buildWalkGraph() {
  if (walkCache) return walkCache;
  const g = newGraph('walk');
  const walkable = (x, y) => GROUND[y] && GROUND[y][x] === 'p';
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (!walkable(x, y)) continue;
      addNode(g, tileKey(x, y));
      for (const [dx, dy] of Object.values(DIRS)) {
        if (walkable(x + dx, y + dy)) addEdge(g, tileKey(x, y), tileKey(x + dx, y + dy), 1);
      }
    }
  }
  for (const c of CROSSINGS) {
    const chain = [c.ends[0], ...c.tiles, c.ends[1]].map((t) => tileKey(t[0], t[1]));
    for (let i = 0; i + 1 < chain.length; i++) {
      const extraF = { crossing: c.id, ...(i === 0 ? { enter: c.id } : {}), ...(i === chain.length - 2 ? { leave: c.id } : {}) };
      const extraB = { crossing: c.id, ...(i === chain.length - 2 ? { enter: c.id } : {}), ...(i === 0 ? { leave: c.id } : {}) };
      addEdge(g, chain[i], chain[i + 1], 1, extraF);
      addEdge(g, chain[i + 1], chain[i], 1, extraB);
    }
  }
  for (const s of SHORTCUTS) {
    const a = tileKey(s.a[0], s.a[1]);
    const b = tileKey(s.b[0], s.b[1]);
    const add = (from, to, via) => {
      if (!g.offered.has(from)) g.offered.set(from, []);
      g.offered.get(from).push({ to, kind: 'parked', rule: s.rule, via, cost: via.length + 1, onShortest: false });
    };
    add(a, b, s.via);
    if (g.out.has(b)) add(b, a, s.via.slice().reverse()); // only where the far end is a walk node
  }
  walkCache = g;
  return g;
}

export function buildDriveGraph() {
  if (driveCache) return driveCache;
  const g = newGraph('drive');
  const laneDir = { '>': 'E', '<': 'W', v: 'S', '^': 'N' };
  const cells = new Set();
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const d = laneDir[GROUND[y][x]];
      if (d) { cells.add(cellKey(x, y, d)); addNode(g, cellKey(x, y, d)); }
    }
  }
  for (const k of [...cells]) {
    const { x, y, dir } = parseNode(k);
    const nk = cellKey(x + DIRS[dir][0], y + DIRS[dir][1], dir);
    if (cells.has(nk)) addEdge(g, k, nk, 1);
  }
  for (const m of JUNCTION.moves) addEdge(g, cellOf(m.from), cellOf(m.to), m.via.length + 1, { via: m.via, move: m.turn });
  for (const h of TURNING_HEADS) addEdge(g, cellOf(h.from), cellOf(h.to), 1, { move: 'uturn' });
  addEdge(g, cellOf(DRIVEWAY.road), cellOf(DRIVEWAY.cell), 1, { move: 'right' });
  addEdge(g, cellOf(DRIVEWAY.cell), cellOf(DRIVEWAY.road), 1, { move: 'right' });
  driveCache = g;
  return g;
}

export const placeWalkNode = (id) => { const d = placeById(id).door; return tileKey(d[0], d[1]); };
export const placeDriveStop = (id) => cellOf(placeById(id).carStop);
// Foot-only places have no car stop (carStop: null) and are never a car destination.
export const CAR_PLACE_IDS = PLACES.filter((p) => p.carStop).map((p) => p.id);
export const placeDriveStart = (id) => { const p = placeById(id); return cellOf(p.carStart || p.carStop); };

// ---- routes ----
export function shortestRoute(graph, start, goal, rng = null) {
  const d = graph.dist(goal);
  if (!d.has(start)) return null;
  const route = [start];
  let at = start;
  while (at !== goal) {
    const next = graph.out.get(at).filter((e) => d.has(e.to) && e.cost + d.get(e.to) === d.get(at));
    at = (rng ? pick(next, rng) : next[0]).to;
    route.push(at);
  }
  return route;
}

export function edgeBetween(graph, a, b) {
  return graph.out.get(a).find((e) => e.to === b);
}

export function routeTiles(graph, route) {
  const tiles = [];
  const add = (x, y) => { const l = tiles[tiles.length - 1]; if (!l || l[0] !== x || l[1] !== y) tiles.push([x, y]); };
  route.forEach((n, i) => {
    if (i > 0) { const e = edgeBetween(graph, route[i - 1], n); if (e.via) e.via.forEach((v) => add(v[0], v[1])); }
    const p = parseNode(n);
    add(p.x, p.y);
  });
  return tiles;
}

export function decisionPoints(graph, route, goal) {
  const d = graph.dist(goal);
  const out = [];
  for (let i = 0; i < route.length - 1; i++) {
    const n = route[i];
    const prev = i > 0 ? route[i - 1] : null;
    const options = graph.out.get(n).filter((e) => e.to !== prev).map((e) => ({
      to: e.to, kind: 'way', cost: e.cost, ...(e.via ? { via: e.via } : {}), ...(e.move ? { move: e.move } : {}),
      ...(e.crossing ? { crossing: e.crossing } : {}),
      onShortest: d.has(e.to) && e.cost + d.get(e.to) === d.get(n),
    }));
    for (const o of graph.offered.get(n) || []) if (o.to !== prev) options.push({ ...o });
    if (options.length > 1) out.push({ index: i, node: n, options });
  }
  return out;
}

export function judgeWay(graph, at, to, goal) {
  const off = (graph.offered.get(at) || []).find((o) => o.to === to);
  if (off) return { ok: false, rule: off.rule };
  const e = (graph.out.get(at) || []).find((x) => x.to === to);
  if (!e) return { ok: false, rule: 'way' };
  const d = graph.dist(goal);
  return d.has(to) && e.cost + d.get(to) === d.get(at) ? { ok: true } : { ok: false, rule: 'way' };
}

// ---- lights ----
// A cycle is a list of segments { ms, <role>: state }. Roman rules (Appendix B3): car red -> red+amber -> green -> amber -> red;
// pedestrian red -> green -> flash (green fading) -> red. The all-red 'clear' segments keep the two directions apart.
export function lightCycle(group, cfg = levelCfg()) {
  if (group === 'x') {
    const { green: G, amber: A, clear: C, redAmber: RA } = cfg.cycles.x;
    return [
      { ms: G, ew: 'green', ns: 'red' },
      { ms: A, ew: 'amber', ns: 'red' },
      { ms: C, ew: 'red', ns: 'red' },
      { ms: RA, ew: 'red', ns: 'redamber' },
      { ms: G, ew: 'red', ns: 'green' },
      { ms: A, ew: 'red', ns: 'amber' },
      { ms: C, ew: 'red', ns: 'red' },
      { ms: RA, ew: 'redamber', ns: 'red' },
    ];
  }
  if (group === 'm') {
    const c = cfg.cycles.m;
    return [
      { ms: c.carGreen, car: 'green', ped: 'red' },
      { ms: c.amber, car: 'amber', ped: 'red' },
      { ms: c.clear, car: 'red', ped: 'red' },
      { ms: c.pedGreen, car: 'red', ped: 'green' },
      { ms: c.pedFlash, car: 'red', ped: 'flash' },
      { ms: c.clear, car: 'red', ped: 'red' },
      { ms: c.redAmber, car: 'redamber', ped: 'red' },
    ];
  }
  throw new Error(`city: unknown light group ${group}`);
}

export const cycleLength = (group, cfg = levelCfg()) => lightCycle(group, cfg).reduce((s, x) => s + x.ms, 0);

export function lightState(light, t, cfg = levelCfg(), offset = 0) {
  const cycle = lightCycle(light.group, cfg);
  const total = cycle.reduce((s, x) => s + x.ms, 0);
  let pos = (((t + offset) % total) + total) % total;
  for (const seg of cycle) {
    if (pos < seg.ms) return seg[light.role];
    pos -= seg.ms;
  }
  return cycle[cycle.length - 1][light.role];
}

// An offset that makes `light` show `want` at time atMs, with at least ~1.2 s of that state before and after (so the child
// really meets it). Picks one of the fitting moments at random.
export function offsetForState(light, want, atMs, rng, cfg = levelCfg()) {
  const total = cycleLength(light.group, cfg);
  const margin = 1200;
  const step = 100;
  const fits = [];
  for (let s = 0; s < total; s += step) {
    if ([-margin, 0, margin].every((m) => lightState(light, s + m, cfg, 0) === want)) fits.push(s);
  }
  if (!fits.length) throw new Error(`city: light ${light.id} never shows ${want}`);
  const target = pick(fits, rng);
  return (((target - atMs) % total) + total) % total;
}

// ---- judges ----
export const newLooks = () => [];
export const addLook = (looks, side) => (side === 'L' || side === 'R' ? [...looks, side] : looks.slice());
export function looksComplete(looks) {
  const i = looks.indexOf('L');
  if (i < 0) return false;
  const j = looks.indexOf('R', i + 1);
  if (j < 0) return false;
  return looks.indexOf('L', j + 1) >= 0;
}

// Cars (centres in tile units, tile (x,y) spans x..x+1) on one of the crossing's lanes, heading the lane's way, that are no
// further than rangeTiles before the crossing (or just entering it). Whether they move is the judge's business.
export function carsNear(cars, crossing, rangeTiles = levelCfg().carDangerTiles) {
  return cars.filter((car) => crossing.lanes.some((lane) => {
    if (car.dir !== lane.dir) return false;
    const lx = lane.tile[0] + 0.5;
    const ly = lane.tile[1] + 0.5;
    const gap = { E: lx - car.x, W: car.x - lx, S: ly - car.y, N: car.y - ly }[lane.dir];
    const across = lane.dir === 'E' || lane.dir === 'W' ? Math.abs(car.y - ly) : Math.abs(car.x - lx);
    return across < 0.6 && gap >= -1 && gap <= rangeTiles;
  }));
}

export function judgeFootGo({ kind, ped = null, looks = [], carsNear: near = [] }) {
  if (kind === 'light') {
    if (ped === 'red') return { ok: false, rule: 'foot-red' };
    if (ped === 'flash') return { ok: false, rule: 'foot-flash' };
    return { ok: true };
  }
  if (!looksComplete(looks)) return { ok: false, rule: 'foot-nolook' };
  const danger = Array.isArray(near) ? near.some((c) => c.moving === true) : !!near;
  if (danger) return { ok: false, rule: 'foot-car', resetLooks: true };
  return { ok: true };
}

export function judgeCarGo({ light = null, pedestrianOnZebra = false }) {
  if (light === 'red') return { ok: false, rule: 'car-red' };
  if (light === 'redamber') return { ok: false, rule: 'car-redamber' };
  if (light === 'amber') return { ok: false, rule: 'car-amber' };
  if (pedestrianOnZebra) return { ok: false, rule: 'car-zebra' };
  return { ok: true };
}

export const errKey = (rule) => RULES[rule].err;
export const doneKey = (rule) => RULES[rule].done;

// The arrival line: the first mistake's rule if it has a recap, else the mission's main rule, else the plain one.
export function recapKey(mission, firstMistakeRule = null) {
  if (firstMistakeRule && RULES[firstMistakeRule].done) return RULES[firstMistakeRule].done;
  if (mission.mainRule) return RULES[mission.mainRule].done;
  return 'city.done.plain';
}

// ---- missions ----
const crossingTileSet = (c) => new Set(c.tiles.map((t) => tileKey(t[0], t[1])));

function nominalTimes(graph, route, decisionIdx, mode, cfg) {
  const speed = mode === 'foot' ? cfg.walkSpeed : cfg.carSpeed;
  const t = [0];
  for (let i = 1; i < route.length; i++) {
    const e = edgeBetween(graph, route[i - 1], route[i]);
    let dt = (e.cost / speed) * 1000;
    if (decisionIdx.has(i - 1)) dt += cfg.thinkMs;
    if (e.enter && crossingById(e.enter).kind === 'zebra') dt += cfg.zebraMs;
    t.push(t[i - 1] + dt);
  }
  return t;
}

function crossingsOnRoute(route) {
  const found = [];
  for (const c of CROSSINGS) {
    const set = crossingTileSet(c);
    const index = route.findIndex((n) => { const p = parseNode(n); return set.has(tileKey(p.x, p.y)); });
    if (index >= 0) found.push({ id: c.id, kind: c.kind, index });
  }
  return found.sort((a, b) => a.index - b.index);
}

function planMission({ index, mode, from, to, prevGuide, startNode }, rng, cfg) {
  const graph = mode === 'foot' ? buildWalkGraph() : buildDriveGraph();
  const start = startNode || (mode === 'foot' ? placeWalkNode(from) : placeDriveStart(from));
  const goal = mode === 'foot' ? placeWalkNode(to) : placeDriveStop(to);
  const route = shortestRoute(graph, start, goal, rng);
  const decisions = decisionPoints(graph, route, goal);
  const decisionIdx = new Set(decisions.map((d) => d.index));
  const nominalMs = nominalTimes(graph, route, decisionIdx, mode, cfg);
  const crossings = crossingsOnRoute(route);

  const stops = [];
  if (mode === 'foot') {
    for (let i = 0; i + 1 < route.length; i++) {
      const e = edgeBetween(graph, route[i], route[i + 1]);
      if (e.enter) stops.push({ kind: 'crossing', crossing: e.enter, kerbIndex: i, enterIndex: i + 1 });
    }
  }

  // lights met, in route order
  const lights = [];
  if (mode === 'foot') {
    for (const s of stops) {
      const c = crossingById(s.crossing);
      if (c.kind === 'light') lights.push({ light: c.light, index: s.kerbIndex, atMs: nominalMs[s.kerbIndex] });
    }
  } else {
    for (const l of LIGHTS.filter((x) => x.kind === 'car')) {
      const i = route.indexOf(cellOf(l.stop));
      if (i >= 0 && i < route.length - 1) lights.push({ light: l.id, index: i, atMs: nominalMs[i] });
    }
    lights.sort((a, b) => a.index - b.index);
  }

  // light start offsets: the first light met is planned to be red (car) or red / flashing (foot); the other group is random
  const offsets = {
    x: Math.floor(rng() * cycleLength('x', cfg)),
    m: Math.floor(rng() * cycleLength('m', cfg)),
  };
  const mustMeet = [];
  if (lights.length) {
    const first = lights[0];
    const light = lightById(first.light);
    const state = mode === 'foot' ? (rng() < 0.5 ? 'red' : 'flash') : 'red';
    offsets[light.group] = offsetForState(light, state, first.atMs, rng, cfg);
    mustMeet.push({ light: light.id, state, atMs: first.atMs });
  }

  // townspeople on a zebra (car) and cars passing a zebra (foot)
  const pedEvents = [];
  const traffic = [];
  if (mode === 'car') {
    const zebras = crossings.filter((c) => c.kind === 'zebra');
    if (zebras.length) pedEvents.push({ crossing: pick(zebras, rng).id, side: randInt(rng, 2), trigger: 'approach', tiles: 5 });
  } else {
    for (const s of stops) {
      const c = crossingById(s.crossing);
      if (c.kind !== 'zebra') continue;
      const lane = randInt(rng, 2);
      const kerbMs = nominalMs[s.kerbIndex];
      traffic.push({ crossing: c.id, lane: c.lanes[lane].dir, arriveMs: Math.round(kerbMs + 500 + rng() * 1000) });
      traffic.push({ crossing: c.id, lane: c.lanes[1 - lane].dir, arriveMs: Math.round(kerbMs + 3500 + rng() * 1500) });
    }
  }

  // the main rule of the arrival recap: the first thing met on the way
  let mainRule = null;
  if (mode === 'foot') {
    const s = stops[0];
    if (s) mainRule = crossingById(s.crossing).kind === 'light' ? 'foot-red' : 'foot-nolook';
  } else {
    const cand = [];
    if (lights.length) cand.push({ index: lights[0].index, rule: 'car-red' });
    for (const e of pedEvents) cand.push({ index: crossings.find((c) => c.id === e.crossing).index, rule: 'car-zebra' });
    cand.sort((a, b) => a.index - b.index);
    if (cand.length) mainRule = cand[0].rule;
  }

  const placeTo = placeById(to);
  return {
    index, mode, from, to, guide: pick(GUIDES, rng), goKey: placeTo.goKey, start, goal, route, tiles: routeTiles(graph, route),
    length: route.length - 1, nominalMs, decisions, stops, crossings, lights, offsets, mustMeet, pedEvents, traffic, mainRule,
  };
}

export function sessionCoverage(session) {
  const foot = session.missions.filter((m) => m.mode === 'foot');
  const car = session.missions.filter((m) => m.mode === 'car');
  const passesShortcut = (m) => m.decisions.some((d) => d.options.some((o) => o.kind === 'parked'));
  return {
    footLight: foot.some((m) => m.crossings.some((c) => c.kind === 'light')),
    footZebra: foot.some((m) => m.crossings.some((c) => c.kind === 'zebra')),
    footParked: foot.some(passesShortcut),
    footRedOrFlash: foot.some((m) => m.mustMeet.some((x) => x.state === 'red' || x.state === 'flash')),
    carLight: car.some((m) => m.lights.length > 0),
    carZebraEvent: car.some((m) => m.pedEvents.length > 0),
    carRed: car.some((m) => m.mustMeet.some((x) => x.state === 'red')),
  };
}

const COVERAGE_OK = (cov) => Object.values(cov).every(Boolean);

// A mission is worth playing when it teaches something: a foot mission is at least two tiles, a car mission meets a light or a
// zebra townsperson (so home <-> kindergarten on foot, or a one-cell car hop, are never offered).
const worthPlaying = (m) => (m.mode === 'foot' ? m.length >= 2 : m.lights.length > 0 || m.pedEvents.length > 0);

// session.start is where the foot chain begins (one of STARTS); mission 0's `from` is the same place. The car missions
// start on the home driveway.
export function newSession(rng, level = 1) {
  const cfg = levelCfg(level);
  for (let attempt = 0; attempt < 400; attempt++) {
    const missions = [];
    let prevGuide = null;
    const start = pick(STARTS, rng);
    let cur = start;
    let lastDest = null;
    const used = new Set();
    const shuffled = (list) => {
      const a = list.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = randInt(rng, i + 1); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    };
    // places not yet used first (random order), then the used ones. A mission long enough to be a real walk or drive (at
    // least 4 steps) is preferred, so neighbouring places do not chain up (the two south of the p1 light would otherwise be in
    // nearly every session); among those the first whose mission is worth playing wins.
    const build = (spec) => {
      const all = (spec.mode === 'car' ? CAR_PLACE_IDS : PLACE_IDS).filter((id) => id !== spec.from && id !== lastDest);
      const order = [...shuffled(all.filter((id) => !used.has(id))), ...shuffled(all.filter((id) => used.has(id)))];
      const plans = new Map();
      const plan = (to) => {
        if (!plans.has(to)) plans.set(to, planMission({ ...spec, to, prevGuide }, rng, cfg));
        return plans.get(to);
      };
      // ... and, best of all, one that is not a close neighbour (under 6 steps on foot) of a place already visited
      const walk = buildWalkGraph();
      const apart = (to) => [...used].every((u) => (walk.dist(placeWalkNode(u)).get(placeWalkNode(to)) ?? 99) >= 6);
      for (const to of order) if (worthPlaying(plan(to)) && plan(to).length >= 4 && apart(to)) return plan(to);
      for (const to of order) if (worthPlaying(plan(to)) && plan(to).length >= 4) return plan(to);
      for (const to of order) if (worthPlaying(plan(to))) return plan(to);
      return null;
    };
    let ok = true;
    for (let i = 0; i < cfg.onFoot && ok; i++) {
      const m = build({ index: i, mode: 'foot', from: cur });
      if (!m) { ok = false; break; }
      missions.push(m); prevGuide = m.guide; used.add(m.to); cur = m.to; lastDest = m.to;
    }
    cur = 'home';
    let startNode = null; // the first car mission starts on the driveway
    for (let i = 0; i < cfg.byCar && ok; i++) {
      const m = build({ index: cfg.onFoot + i, mode: 'car', from: cur, startNode });
      if (!m) { ok = false; break; }
      missions.push(m); prevGuide = m.guide; used.add(m.to); cur = m.to; lastDest = m.to;
      startNode = placeDriveStop(m.to);
    }
    if (!ok) continue;
    const session = { level, start, missions };
    if (COVERAGE_OK(sessionCoverage(session))) return session;
  }
  throw new Error('city: could not build a session that meets the variety requirements');
}
