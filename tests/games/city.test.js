import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  TILE, COLS, ROWS, LEGEND, GROUND, DIRS, PLACES, FILLERS, TREES, PARKED_CARS, SHORTCUTS, CROSSINGS, LIGHTS, JUNCTION,
  TURNING_HEADS, DRIVEWAY, LEVELS, GUIDES, RULES, KEYS, STARTS,
} from '../../js/games/city-data.js';
import {
  tileKey, cellKey, parseNode, PLACE_IDS, CAR_PLACE_IDS, buildWalkGraph, buildDriveGraph, placeWalkNode, placeDriveStop, placeDriveStart,
  shortestRoute, routeTiles, decisionPoints, judgeWay, lightCycle, cycleLength, lightState, offsetForState, newLooks, addLook,
  looksComplete, carsNear, judgeFootGo, judgeCarGo, errKey, doneKey, recapKey, newSession, sessionCoverage,
} from '../../js/games/city-logic.js';

const here = dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(join(here, '..', '..', rel), 'utf8');

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}
const CFG = LEVELS[0];
const SESSIONS = 1000;
const at = (x, y) => GROUND[y][x];
const light = (id) => LIGHTS.find((l) => l.id === id);
const crossing = (id) => CROSSINGS.find((c) => c.id === id);
const inCrossing = (x, y) => CROSSINGS.some((c) => c.tiles.some((t) => t[0] === x && t[1] === y));

// ---- map ----
test('grid is 16x9, every character is in the legend, tile is 120', () => {
  assert.equal(TILE, 120);
  assert.equal(GROUND.length, ROWS);
  assert.equal(ROWS, 9); assert.equal(COLS, 16);
  for (const row of GROUND) {
    assert.equal(row.length, COLS);
    for (const ch of row) assert.ok(ch in LEGEND, `char ${ch} not in legend`);
  }
});

test('roads: right-hand lanes, 2 wide, junction and crossing tiles are on road', () => {
  for (let x = 0; x < COLS; x++) {
    if (x === 7 || x === 8) continue;
    assert.equal(at(x, 4), '<'); assert.equal(at(x, 5), '>');
  }
  for (let y = 0; y < ROWS; y++) {
    if (y === 4 || y === 5) continue;
    assert.equal(at(7, y), 'v'); assert.equal(at(8, y), '^');
  }
  for (const t of JUNCTION.tiles) assert.equal(at(t[0], t[1]), 'X');
  for (const c of CROSSINGS) {
    assert.equal(c.tiles.length, 2);
    for (const l of c.lanes) assert.equal(DIRS[l.dir] !== undefined && '<>v^'.includes(at(l.tile[0], l.tile[1])), true);
    for (const e of c.ends) assert.equal(at(e[0], e[1]), 'p', `${c.id} end must be walkable pavement`);
  }
});

test('Appendix B2: crossroads with 4 car lights, a pedestrian-light crossing with car lights, a zebra, a bay with a gap', () => {
  assert.deepEqual(LIGHTS.filter((l) => l.group === 'x').map((l) => l.stop[2]).sort(), ['E', 'N', 'S', 'W']);
  assert.ok(LIGHTS.filter((l) => l.group === 'x').every((l) => l.kind === 'car'));
  const p1 = crossing('p1');
  assert.equal(p1.kind, 'light');
  assert.equal(light(p1.light).kind, 'ped');
  assert.ok(LIGHTS.filter((l) => l.group === 'm' && l.kind === 'car').length >= 2);
  assert.ok(CROSSINGS.some((c) => c.kind === 'zebra' && c.light === null));
  assert.equal(PARKED_CARS.length, 2);
  for (const p of PARKED_CARS) assert.equal(at(p.tile[0], p.tile[1]), 'b');
  const s = SHORTCUTS[0];
  assert.equal(s.rule, 'foot-parked');
  assert.equal(at(s.via[0][0], s.via[0][1]), 'b');
  assert.ok(!PARKED_CARS.some((p) => p.tile[0] === s.via[0][0] && p.tile[1] === s.via[0][1]), 'the gap is free');
  assert.ok(PARKED_CARS.some((p) => p.tile[0] === s.via[0][0] - 1) && PARKED_CARS.some((p) => p.tile[0] === s.via[0][0] + 1));
  // lanes stay free: no parked car on a lane tile
  for (const p of PARKED_CARS) assert.ok(!'<>v^X'.includes(at(p.tile[0], p.tile[1])));
});

test('places: the five of B1 plus the four of C2 (no filler plots left), doors on pavement, footprints on plot ground, doors face the building', () => {
  assert.deepEqual(PLACE_IDS, ['home', 'bakery', 'greengrocer', 'library', 'playground', 'school', 'kindergarten', 'grandma', 'post']);
  assert.deepEqual(CAR_PLACE_IDS, PLACE_IDS.filter((id) => id !== 'post'), 'post is foot-only');
  assert.equal(FILLERS.length, 0);
  assert.deepEqual(STARTS, ['home', 'school', 'kindergarten', 'grandma']);
  for (const id of STARTS) assert.ok(PLACE_IDS.includes(id));
  const taken = new Set();
  const claim = (b, what) => {
    for (let y = b.y; y < b.y + b.h; y++) {
      for (let x = b.x; x < b.x + b.w; x++) {
        assert.equal(at(x, y), '.', `${what} must stand on plot ground (${x},${y})`);
        assert.ok(!taken.has(tileKey(x, y)), `${what} overlaps at (${x},${y})`);
        taken.add(tileKey(x, y));
      }
    }
  };
  for (const p of PLACES) {
    assert.ok(p.building.w <= 3 && p.building.h === 2);
    if (p.id !== 'playground') assert.deepEqual([p.building.w, p.building.h], [2, 2]);
    claim(p.building, p.id);
    const [dx, dy] = p.door;
    assert.equal(at(dx, dy), 'p', `${p.id} door on pavement`);
    assert.ok(dx >= p.building.x && dx < p.building.x + p.building.w, `${p.id} door in front of the building`);
    assert.equal(dy, p.doorSide === 'n' ? p.building.y - 1 : p.building.y + p.building.h);
    assert.ok(['n', 's'].includes(p.doorSide));
    assert.ok(p.goKey.startsWith('city.go.'));
  }
  for (const f of FILLERS) claim(f, `filler ${f.kind}`);
  for (const [x, y] of TREES) { assert.equal(at(x, y), '.'); assert.ok(!taken.has(tileKey(x, y)), `tree at ${x},${y}`); taken.add(tileKey(x, y)); }
  const home = PLACES.find((p) => p.id === 'home');
  assert.equal(at(home.driveway[0], home.driveway[1]), 'w');
  assert.deepEqual(DRIVEWAY.cell, home.carStop);
  assert.deepEqual(DRIVEWAY.cell.slice(0, 2), home.driveway);
});

test('car stops are lane cells next to the door, on the kerb side of the right-hand lane', () => {
  const drive = buildDriveGraph();
  for (const p of PLACES.filter((x) => x.id !== 'home' && x.carStop)) {
    const [x, y, d] = p.carStop;
    assert.ok(drive.out.has(cellKey(x, y, d)), `${p.id} stop is a drive node`);
    assert.ok(Math.abs(x - p.door[0]) <= 1 && Math.abs(y - p.door[1]) <= 2, `${p.id} stop is in front of the door`);
    // east-bound lane is y=5 (south kerb), west-bound y=4 (north kerb)
    assert.ok((d === 'E' && y === 5) || (d === 'W' && y === 4));
  }
});

test('walk graph: pavements and crossings only; every place reaches every other place on foot', () => {
  const walk = buildWalkGraph();
  for (const n of walk.nodes) {
    const { x, y } = parseNode(n);
    assert.ok(at(x, y) === 'p' || inCrossing(x, y), `walk node ${n} is neither pavement nor a crossing`);
  }
  for (const a of PLACE_IDS) {
    for (const b of PLACE_IDS) {
      if (a === b) continue;
      const route = shortestRoute(walk, placeWalkNode(a), placeWalkNode(b));
      assert.ok(route, `no walking route ${a} -> ${b}`);
      for (const n of route) {
        const { x, y } = parseNode(n);
        if (at(x, y) !== 'p') assert.ok(inCrossing(x, y), `${a}->${b} walks on road tile ${n}`);
      }
      // road tiles only as complete crossings
      for (const t of routeTiles(walk, route)) assert.ok(at(t[0], t[1]) === 'p' || inCrossing(t[0], t[1]));
    }
  }
});

test('walk graph: the short cut is offered but never part of a route or of the shortest distances', () => {
  const walk = buildWalkGraph();
  const a = tileKey(1, 2); const b = tileKey(1, 6);
  assert.equal(a, placeWalkNode('bakery'), 'offered where the child leaves the bakery');
  assert.ok(walk.offered.get(a).some((o) => o.to === b && o.rule === 'foot-parked'));
  assert.ok(!walk.out.get(a).some((e) => e.to === b));
  assert.ok(!walk.out.has(b), 'the landing is the driveway, not a walk node');
  // with the short cut it would be much shorter: bakery door (1,2) -> home door (2,6)
  const route = shortestRoute(walk, placeWalkNode('bakery'), placeWalkNode('home'));
  assert.ok(route.length >= 10);
  for (const n of route) assert.ok(!['1,3', '1,4', '1,5'].includes(n));
});

test('drive graph: lane cells, directions respected, every place reaches every other place by car (no impossible route)', () => {
  const drive = buildDriveGraph();
  for (const n of drive.nodes) {
    const { x, y, dir } = parseNode(n);
    if (dir === 'D') { assert.equal(at(x, y), 'w'); continue; }
    assert.equal({ '>': 'E', '<': 'W', v: 'S', '^': 'N' }[at(x, y)], dir, `cell ${n} against its lane`);
  }
  // every edge goes forward in its lane, or is a junction move / turning head / driveway
  for (const [u, edges] of drive.out) {
    const a = parseNode(u);
    for (const e of edges) {
      const b = parseNode(e.to);
      if (e.move === 'uturn' || e.via || a.dir === 'D' || b.dir === 'D') continue;
      assert.equal(a.dir, b.dir);
      assert.deepEqual([b.x - a.x, b.y - a.y], DIRS[a.dir]);
    }
  }
  for (const a of CAR_PLACE_IDS) {
    for (const b of CAR_PLACE_IDS) {
      if (a === b) continue;
      const route = shortestRoute(drive, placeDriveStart(a), placeDriveStop(b));
      assert.ok(route, `no driving route ${a} -> ${b}`);
      // every tile driven over (incl. junction tiles) is road, and a cell's lane matches the right-hand rule
      for (const t of routeTiles(drive, route)) assert.ok('<>v^Xw'.includes(at(t[0], t[1])));
      for (const n of route) { const p = parseNode(n); if (p.dir === 'E') assert.equal(p.y, 5); if (p.dir === 'W') assert.equal(p.y, 4); if (p.dir === 'S') assert.equal(p.x, 7); if (p.dir === 'N') assert.equal(p.x, 8); }
    }
  }
});

test('junction moves: straight/right/left from every approach, leave the junction in the right-hand lane', () => {
  const approach = LIGHTS.filter((l) => l.group === 'x').map((l) => l.stop);
  for (const a of approach) {
    const moves = JUNCTION.moves.filter((m) => m.from.join() === a.join());
    assert.deepEqual(moves.map((m) => m.turn).sort(), ['left', 'right', 'straight']);
    for (const m of moves) {
      for (const v of m.via) assert.equal(at(v[0], v[1]), 'X');
      const [x, y, d] = m.to;
      assert.equal({ '>': 'E', '<': 'W', v: 'S', '^': 'N' }[at(x, y)], d);
    }
  }
  for (const h of TURNING_HEADS) assert.ok(h.from[0] === h.to[0] || h.from[1] === h.to[1]);
});

test('decision points: nodes with more than one onward way; the shortest ways are marked; short cut never on a shortest route', () => {
  const walk = buildWalkGraph();
  const route = shortestRoute(walk, placeWalkNode('bakery'), placeWalkNode('library'));
  const goal = placeWalkNode('library');
  const dp = decisionPoints(walk, route, goal);
  assert.ok(dp.length >= 1);
  for (const d of dp) {
    assert.ok(d.options.length > 1);
    assert.ok(d.options.some((o) => o.onShortest), 'a decision always has a way on a shortest route');
    for (const o of d.options) if (o.kind === 'parked') assert.equal(o.onShortest, false);
    // the route's own next step is on a shortest route
    assert.ok(d.options.find((o) => o.to === route[d.index + 1]).onShortest);
  }
  // first decision from the bakery door: east or the short cut across between the parked cars
  assert.equal(dp[0].node, '1,2');
  assert.deepEqual(dp[0].options.map((o) => o.kind).sort(), ['parked', 'way']);
  const drive = buildDriveGraph();
  const dr = shortestRoute(drive, placeDriveStart('home'), placeDriveStop('bakery'));
  const ddp = decisionPoints(drive, dr, placeDriveStop('bakery'));
  assert.ok(ddp.some((d) => d.options.some((o) => o.move === 'left')));
});

test('judgeWay: ok on a shortest way, way for a longer one, foot-parked for the short cut', () => {
  const walk = buildWalkGraph();
  const goal = placeWalkNode('home');
  // at (4,2), coming from the bakery side: south (to the Z3 kerb) is shortest, east (the Z1 way) is not
  assert.deepEqual(judgeWay(walk, '4,2', '4,3', goal), { ok: true });
  assert.deepEqual(judgeWay(walk, '4,2', '5,2', goal), { ok: false, rule: 'way' });
  assert.deepEqual(judgeWay(walk, '1,2', '1,6', goal), { ok: false, rule: 'foot-parked' });
  assert.deepEqual(judgeWay(walk, '4,2', '9,9', goal), { ok: false, rule: 'way' });
  // along a route every step is judged ok
  const r = shortestRoute(walk, placeWalkNode('library'), goal);
  for (let i = 0; i + 1 < r.length; i++) assert.deepEqual(judgeWay(walk, r[i], r[i + 1], goal), { ok: true });
  const drive = buildDriveGraph();
  const dgoal = placeDriveStop('bakery');
  const dr = shortestRoute(drive, placeDriveStart('home'), dgoal);
  for (let i = 0; i + 1 < dr.length; i++) assert.deepEqual(judgeWay(drive, dr[i], dr[i + 1], dgoal), { ok: true });
  assert.equal(judgeWay(drive, '6,5,E', '7,6,S', dgoal).ok === true || judgeWay(drive, '6,5,E', '7,6,S', dgoal).rule === 'way', true);
});

// ---- lights ----
test('light cycle order is exact (car: red, red+amber, green, amber, red; ped: red, green, flash, red)', () => {
  const car = light('cl-p1-e');
  const ped = light('pl-p1');
  const seq = (l) => {
    const out = [];
    const total = cycleLength(l.group);
    for (let t = 0; t < total; t += 50) { const s = lightState(l, t); if (out[out.length - 1] !== s) out.push(s); }
    return out;
  };
  // start of the 'm' cycle is car green: green, amber, red, redamber, (wrap) green
  assert.deepEqual(seq(car), ['green', 'amber', 'red', 'redamber']);
  assert.deepEqual(seq(ped), ['red', 'green', 'flash', 'red']);
  assert.deepEqual(seq(light('cl-x-e')), ['green', 'amber', 'red', 'redamber']);
  assert.deepEqual(seq(light('cl-x-s')), ['red', 'redamber', 'green', 'amber', 'red']); // starts mid-red, wraps back to red
  // after an offset the cycle is the same, shifted
  assert.equal(lightState(car, 0, CFG, 0), 'green');
  assert.equal(lightState(car, 0, CFG, CFG.cycles.m.carGreen), 'amber');
  assert.equal(lightState(car, -1, CFG, 0), lightState(car, cycleLength('m') - 1, CFG, 0));
});

test('car and pedestrian lights never allow going into each other, at any time and any offset', () => {
  const go = { green: 1, amber: 1, flash: 1, redamber: 0, red: 0 };
  for (const offset of [0, 777, 12345]) {
    const total = cycleLength('m');
    for (let t = 0; t < total; t += 50) {
      const ped = lightState(light('pl-p1'), t, CFG, offset);
      for (const id of ['cl-p1-e', 'cl-p1-w']) {
        const car = lightState(light(id), t, CFG, offset);
        assert.ok(!(['green', 'amber'].includes(car) && ['green', 'flash'].includes(ped)), `t=${t} car ${car} ped ${ped}`);
      }
    }
    const totalX = cycleLength('x');
    for (let t = 0; t < totalX; t += 50) {
      const ew = lightState(light('cl-x-e'), t, CFG, offset);
      const ns = lightState(light('cl-x-s'), t, CFG, offset);
      assert.equal(lightState(light('cl-x-w'), t, CFG, offset), ew);
      assert.equal(lightState(light('cl-x-n'), t, CFG, offset), ns);
      const live = (s) => ['green', 'amber', 'redamber'].includes(s);
      assert.ok(!(live(ew) && live(ns)), `t=${t} ew ${ew} ns ${ns}`);
      assert.ok(go[ew] !== undefined);
    }
  }
  // calm and slow: cycle length well above 20 s, nothing shorter than a second
  for (const g of ['x', 'm']) for (const s of lightCycle(g, CFG)) assert.ok(s.ms >= 1000);
});

test('offsetForState hits the wanted state with margin', () => {
  const rng = seeded(5);
  for (const [id, want] of [['pl-p1', 'red'], ['pl-p1', 'flash'], ['pl-p1', 'green'], ['cl-x-e', 'red'], ['cl-p1-e', 'red']]) {
    for (let i = 0; i < 20; i++) {
      const atMs = Math.floor(rng() * 60000);
      const off = offsetForState(light(id), want, atMs, rng);
      for (const d of [-1100, 0, 1100]) assert.equal(lightState(light(id), atMs + d, CFG, off), want);
    }
  }
});

// ---- judges ----
test('judgeFootGo produces every foot rule and the ok cases pass', () => {
  assert.deepEqual(judgeFootGo({ kind: 'light', ped: 'green' }), { ok: true });
  assert.deepEqual(judgeFootGo({ kind: 'light', ped: 'red' }), { ok: false, rule: 'foot-red' });
  assert.deepEqual(judgeFootGo({ kind: 'light', ped: 'flash' }), { ok: false, rule: 'foot-flash' });
  const full = ['L', 'R', 'L'];
  assert.deepEqual(judgeFootGo({ kind: 'zebra', looks: full, carsNear: [] }), { ok: true });
  assert.equal(judgeFootGo({ kind: 'zebra', looks: [], carsNear: [] }).rule, 'foot-nolook');
  assert.equal(judgeFootGo({ kind: 'zebra', looks: ['L', 'R'], carsNear: [] }).rule, 'foot-nolook');
  assert.equal(judgeFootGo({ kind: 'zebra', looks: ['R', 'L', 'R'], carsNear: [] }).rule, 'foot-nolook'); // wrong order
  assert.equal(judgeFootGo({ kind: 'zebra', looks: ['L', 'L', 'R'], carsNear: [] }).rule, 'foot-nolook');
  assert.equal(judgeFootGo({ kind: 'zebra', looks: ['L', 'R', 'R', 'L'], carsNear: [] }).ok, true); // extra looks do no harm
  const car = judgeFootGo({ kind: 'zebra', looks: full, carsNear: [{ moving: true }] });
  assert.deepEqual(car, { ok: false, rule: 'foot-car', resetLooks: true });
  // stopped cars are not danger
  assert.deepEqual(judgeFootGo({ kind: 'zebra', looks: full, carsNear: [{ moving: false }] }), { ok: true });
  // looks are needed before the car matters
  assert.equal(judgeFootGo({ kind: 'zebra', looks: [], carsNear: [{ moving: true }] }).rule, 'foot-nolook');
});

test('looks bookkeeping: left, right, left in order since the kerb; reset starts over', () => {
  let l = newLooks();
  assert.equal(looksComplete(l), false);
  l = addLook(l, 'L'); l = addLook(l, 'R'); assert.equal(looksComplete(l), false);
  l = addLook(l, 'L'); assert.equal(looksComplete(l), true);
  assert.equal(looksComplete(newLooks()), false);
  assert.deepEqual(addLook(['L'], 'X'), ['L']);
});

test('carsNear: moving cars close to a zebra on either lane count, far, past or other-lane cars do not', () => {
  const z3 = crossing('z3'); // lanes: (4,4) W, (4,5) E; centres (4.5, 4.5) and (4.5, 5.5)
  const near = carsNear([
    { x: 2.2, y: 5.5, dir: 'E', moving: true }, // east-bound, 2.3 tiles before
    { x: 7.0, y: 4.5, dir: 'W', moving: true }, // west-bound, 2.5 tiles before
    { x: -1.0, y: 5.5, dir: 'E', moving: true }, // far
    { x: 9.5, y: 4.5, dir: 'W', moving: true }, // far
    { x: 7.5, y: 5.5, dir: 'E', moving: true }, // east-bound already past
    { x: 2.2, y: 4.5, dir: 'E', moving: true }, // wrong lane for this direction
    { x: 3.0, y: 3.5, dir: 'E', moving: true }, // not on the road
  ], z3);
  assert.equal(near.length, 2);
  assert.ok(near.every((c) => c.moving));
  assert.equal(carsNear([{ x: 2.2, y: 5.5, dir: 'E', moving: true }], z3, 1).length, 0);
});

test('judgeCarGo produces every car rule and the ok cases pass', () => {
  assert.deepEqual(judgeCarGo({ light: 'green', pedestrianOnZebra: false }), { ok: true });
  assert.deepEqual(judgeCarGo({ light: null, pedestrianOnZebra: false }), { ok: true });
  assert.deepEqual(judgeCarGo({ light: 'red' }), { ok: false, rule: 'car-red' });
  assert.deepEqual(judgeCarGo({ light: 'redamber' }), { ok: false, rule: 'car-redamber' });
  assert.deepEqual(judgeCarGo({ light: 'amber' }), { ok: false, rule: 'car-amber' });
  assert.deepEqual(judgeCarGo({ light: null, pedestrianOnZebra: true }), { ok: false, rule: 'car-zebra' });
  assert.deepEqual(judgeCarGo({ light: 'green', pedestrianOnZebra: true }), { ok: false, rule: 'car-zebra' });
});

test('every rule id is produced by a judge', () => {
  const produced = new Set([
    judgeFootGo({ kind: 'light', ped: 'red' }).rule, judgeFootGo({ kind: 'light', ped: 'flash' }).rule,
    judgeFootGo({ kind: 'zebra', looks: [] }).rule, judgeFootGo({ kind: 'zebra', looks: ['L', 'R', 'L'], carsNear: [{ moving: true }] }).rule,
    judgeWay(buildWalkGraph(), '1,2', '1,6', placeWalkNode('home')).rule,
    judgeCarGo({ light: 'red' }).rule, judgeCarGo({ light: 'redamber' }).rule, judgeCarGo({ light: 'amber' }).rule,
    judgeCarGo({ pedestrianOnZebra: true }).rule,
    judgeWay(buildWalkGraph(), '4,2', '5,2', placeWalkNode('home')).rule,
  ]);
  assert.deepEqual([...produced].sort(), Object.keys(RULES).sort());
});

// ---- keys ----
const doc = read('docs/games/little-city.md');
const b3 = [...doc.matchAll(/^\| `((?:foot|car)-[a-z]+|way)` \|.*\| `(city\.err\.[a-z.]+)` \| (?:`(city\.done\.[a-z]+)`|\(none\)) \|$/gm)];
const b4 = new Set([...doc.matchAll(/^\| `(city\.[a-z.]+)` \|/gm)].map((m) => m[1]));

test('rule ids have their two keys and they match Appendix B3 of the design (read from the doc)', () => {
  assert.equal(b3.length, 10, 'Appendix B3 rows found');
  for (const [, rule, err, done] of b3) {
    assert.ok(RULES[rule], `rule ${rule}`);
    assert.equal(errKey(rule), err);
    assert.equal(doneKey(rule), done || null);
  }
  assert.equal(b3.length, Object.keys(RULES).length);
});

test('every city.* key in the data and logic files is in the Appendix B4 table (read from the doc)', () => {
  assert.ok(b4.size >= 30, 'Appendix B4 keys found');
  const used = new Set();
  for (const f of ['js/games/city-data.js', 'js/games/city-logic.js']) {
    for (const m of read(f).matchAll(/'(city\.[a-z.]+)'/g)) used.add(m[1]);
  }
  for (const k of used) assert.ok(b4.has(k), `${k} is not in Appendix B4`);
  assert.ok(used.size >= 25);
  // every key a mission or the renderer can ask for comes from these tables
  for (const p of PLACES) assert.ok(b4.has(p.goKey));
  for (const k of Object.values(KEYS)) assert.ok(b4.has(k), k);
  assert.equal(recapKey({ mainRule: null }), 'city.done.plain');
  assert.equal(recapKey({ mainRule: 'foot-nolook' }), 'city.done.zebra');
  assert.equal(recapKey({ mainRule: 'foot-nolook' }, 'foot-parked'), 'city.done.parked');
  assert.equal(recapKey({ mainRule: 'car-red' }, 'way'), 'city.done.carlight');
});

test('no Hungarian letters in the data or logic files', () => {
  for (const f of ['js/games/city-data.js', 'js/games/city-logic.js']) assert.ok(!/[áéíóöőúüűÁÉÍÓÖŐÚÜŰ]/.test(read(f)), f);
});

// ---- generator ----
test('settings: 5 missions = 3 on foot + 2 by car, calm lights, walking-pace cars', () => {
  assert.equal(CFG.missions, 5); assert.equal(CFG.onFoot, 3); assert.equal(CFG.byCar, 2);
  assert.ok(CFG.carSpeed <= 2 && CFG.walkSpeed <= 2);
  assert.ok(cycleLength('x') >= 20000 && cycleLength('m') >= 20000);
});

test(`newSession over ${SESSIONS} seeds: shape, chaining, no repeats, variety requirements, valid routes`, () => {
  const walk = buildWalkGraph();
  const drive = buildDriveGraph();
  const seenDest = new Set();
  let guideCounts = { bear: 0, bunny: 0, squirrel: 0 };
  for (let seed = 1; seed <= SESSIONS; seed++) {
    const rng = seeded(seed);
    const s = newSession(rng);
    assert.equal(s.missions.length, 5);
    assert.deepEqual(s.missions.map((m) => m.mode), ['foot', 'foot', 'foot', 'car', 'car']);
    const cov = sessionCoverage(s);
    for (const [k, v] of Object.entries(cov)) assert.ok(v, `seed ${seed}: ${k}`);
    s.missions.forEach((m, i) => {
      assert.equal(m.index, i);
      assert.notEqual(m.from, m.to, `seed ${seed} mission ${i}: destination equals start`);
      if (i > 0) assert.notEqual(m.to, s.missions[i - 1].to, `seed ${seed}: same place twice in a row`);
      // chaining
      // the foot chain starts at session.start (one of STARTS, C3); the car missions start at home
      if (i === 0) assert.equal(m.from, s.start);
      else if (i === 3) assert.equal(m.from, 'home');
      else assert.equal(m.from, s.missions[i - 1].to);
      assert.ok(STARTS.includes(s.start));
      if (m.mode === 'foot') assert.ok(m.length >= 2, 'a foot mission is never a one-step hop');
      else assert.ok(m.lights.length > 0 || m.pedEvents.length > 0, 'a car mission meets a light or a zebra');
      assert.ok(m.mode === 'car' ? CAR_PLACE_IDS.includes(m.to) : PLACE_IDS.includes(m.to), 'car missions never go to a foot-only place');
      assert.ok(GUIDES.includes(m.guide));
      guideCounts[m.guide]++;
      seenDest.add(m.to);
      // route validity
      const g = m.mode === 'foot' ? walk : drive;
      assert.equal(m.route[0], m.start); assert.equal(m.route[m.route.length - 1], m.goal);
      if (m.mode === 'foot') { assert.equal(m.start, placeWalkNode(m.from)); assert.equal(m.goal, placeWalkNode(m.to)); }
      else {
        assert.equal(m.start, i === 3 ? placeDriveStart('home') : placeDriveStop(m.from));
        assert.equal(m.goal, placeDriveStop(m.to));
      }
      let cost = 0;
      for (let k = 0; k + 1 < m.route.length; k++) {
        const e = g.out.get(m.route[k]).find((x) => x.to === m.route[k + 1]);
        assert.ok(e, `seed ${seed}: broken route step`);
        cost += e.cost;
      }
      assert.equal(cost, g.dist(m.goal).get(m.start), 'route is a shortest route');
      assert.equal(m.nominalMs.length, m.route.length);
      assert.ok(m.nominalMs.every((t, k) => k === 0 || t > m.nominalMs[k - 1]));
      // decisions: >1 onward ways each with a shortest one; a route step is always judged ok
      for (const d of m.decisions) {
        assert.ok(d.options.length > 1 && d.options.some((o) => o.onShortest));
        assert.equal(judgeWay(g, d.node, m.route[d.index + 1], m.goal).ok, true);
        for (const o of d.options.filter((x) => x.kind === 'parked')) assert.equal(judgeWay(g, d.node, o.to, m.goal).rule, 'foot-parked');
      }
      assert.ok(m.mainRule === null || RULES[m.mainRule]);
      // planned lights: nominal journey meets the planned state
      for (const mm of m.mustMeet) {
        assert.equal(lightState(light(mm.light), mm.atMs, CFG, m.offsets[light(mm.light).group]), mm.state, `seed ${seed} mission ${i}`);
        assert.ok(mm.state === 'red' || (m.mode === 'foot' && mm.state === 'flash'));
      }
      if (m.mode === 'foot') {
        for (const st of m.stops) assert.ok(crossing(st.crossing) && st.enterIndex === st.kerbIndex + 1);
        // no road tile except at crossings
        for (const t of m.tiles) assert.ok(at(t[0], t[1]) === 'p' || inCrossing(t[0], t[1]));
        assert.equal(m.pedEvents.length, 0);
      } else {
        for (const e of m.pedEvents) {
          assert.equal(crossing(e.crossing).kind, 'zebra');
          assert.ok(m.crossings.some((c) => c.id === e.crossing), 'the townsperson crosses a zebra on the car route');
          assert.ok(e.side === 0 || e.side === 1);
        }
        assert.equal(m.stops.length, 0);
      }
    });
    // the light plan: P1 on foot has a ped light, red or flash at the kerb
    const footLightMission = s.missions.filter((m) => m.mode === 'foot').find((m) => m.mustMeet.length);
    assert.ok(['red', 'flash'].includes(footLightMission.mustMeet[0].state));
    assert.equal(light(footLightMission.mustMeet[0].light).kind, 'ped');
  }
  assert.equal(seenDest.size, PLACE_IDS.length, 'every place occurs as a destination');
  for (const g of Object.values(guideCounts)) assert.ok(g > SESSIONS * 5 * 0.25, 'the three guides take turns');
});

test('guide per mission is uniform random: repeats happen and every mission slot sees all three guides', () => {
  const seen = Array.from({ length: 5 }, () => new Set());
  let repeats = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const s = newSession(seeded(seed));
    s.missions.forEach((m, i) => {
      seen[i].add(m.guide);
      if (i > 0 && m.guide === s.missions[i - 1].guide) repeats++;
    });
  }
  assert.ok(repeats > 0, 'the same guide may come twice in a row');
  seen.forEach((set, i) => assert.equal(set.size, GUIDES.length, `mission ${i} sees every guide`));
});

test('newSession is deterministic for a seed and varies between seeds; rejects levels that are not built', () => {
  const sig = (s) => s.missions.map((m) => `${m.mode}:${m.from}>${m.to}:${m.guide}`).join('|');
  assert.equal(sig(newSession(seeded(42))), sig(newSession(seeded(42))));
  const set = new Set();
  for (let i = 1; i <= 60; i++) set.add(sig(newSession(seeded(i))));
  assert.ok(set.size > 30, 'sessions keep changing');
  assert.throws(() => newSession(seeded(1), 2));
});

test('the zebra rule: a mission whose route crosses a zebra gets cars passing it; each car mission meets a light or zebra', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const s = newSession(seeded(seed));
    for (const m of s.missions) {
      if (m.mode === 'foot') {
        const zebras = m.stops.filter((st) => crossing(st.crossing).kind === 'zebra');
        assert.equal(m.traffic.length, zebras.length * 2);
        for (const t of m.traffic) assert.ok(crossing(t.crossing).lanes.some((l) => l.dir === t.lane) && t.arriveMs > 0);
      }
    }
    // the first car mission always starts east-bound over zebra z3 and the crossroads light
    const car1 = s.missions[3];
    assert.ok(car1.crossings.some((c) => c.id === 'z3') && car1.lights.some((l) => l.light === 'cl-x-e'));
  }
});

// ---- spacing: waiting cars and parked cars versus crossings (the art's real sizes) ----
const CAR_LEN = 170 / TILE; // body about 150 units plus margin
const STRIPE_OVERHANG = 20 / TILE; // stripes (160 long) overhang their 120 tile by 20 each side along the road
const overlaps = (a0, a1, b0, b1) => a0 < b1 && b0 < a1;
// stripe rectangle of a crossing, in tile units
function stripes(c) {
  const xs = c.tiles.map((t) => t[0]); const ys = c.tiles.map((t) => t[1]);
  const x0 = Math.min(...xs); const x1 = Math.max(...xs) + 1; const y0 = Math.min(...ys); const y1 = Math.max(...ys) + 1;
  return c.axis === 'v'
    ? { x0: x0 - STRIPE_OVERHANG, x1: x1 + STRIPE_OVERHANG, y0, y1 }
    : { x0, x1, y0: y0 - STRIPE_OVERHANG, y1: y1 + STRIPE_OVERHANG };
}
// a car in lane cell [x, y, dir]: waiting at the stop line (the far edge of the cell), or standing centred on the cell
function carBox([x, y, dir], mode) {
  const d = dir === 'D' ? 'N' : dir;
  const along = (lo, hi) => { // lo..hi = the cell's extent along its direction
    const front = mode === 'line' ? (d === 'E' || d === 'S' ? hi : lo) : (lo + hi) / 2 + (d === 'E' || d === 'S' ? CAR_LEN / 2 : -CAR_LEN / 2);
    return d === 'E' || d === 'S' ? [front - CAR_LEN, front] : [front, front + CAR_LEN];
  };
  return d === 'E' || d === 'W' ? { x: along(x, x + 1), y: [y, y + 1] } : { x: [x, x + 1], y: along(y, y + 1) };
}
const hits = (box, c) => { const r = stripes(c); return overlaps(box.x[0], box.x[1], r.x0, r.x1) && overlaps(box.y[0], box.y[1], r.y0, r.y1); };

test('a waiting car never stands on a zebra (or on any crossing stripes): stop lines, stop spots and start points', () => {
  const cases = [
    ...LIGHTS.filter((l) => l.kind === 'car').map((l) => ({ what: `stop line of ${l.id}`, box: carBox(l.stop, 'line') })),
    ...PLACES.filter((p) => p.carStop).map((p) => ({ what: `car stop of ${p.id}`, box: carBox(p.carStop, 'centre') })),
    ...PLACES.filter((p) => p.carStart).map((p) => ({ what: `car start of ${p.id}`, box: carBox(p.carStart, 'centre') })),
  ];
  assert.ok(cases.length >= 6 + 8 + 1);
  for (const c of cases) for (const cr of CROSSINGS) assert.ok(!hits(c.box, cr), `${c.what} overlaps the stripes of ${cr.id}`);
});

test('the overlap check does catch a car queued on a zebra (the layout before the fix)', () => {
  const oldZ2 = { axis: 'h', tiles: [[7, 7], [8, 7]] };
  assert.ok(hits(carBox([8, 6, 'N'], 'line'), oldZ2));
  const oldZ3 = { axis: 'v', tiles: [[5, 4], [5, 5]] };
  assert.ok(hits(carBox([6, 5, 'E'], 'line'), oldZ3));
  assert.ok(!hits(carBox([6, 5, 'E'], 'line'), crossing('z3')));
});

test('parked cars keep clear of every crossing (at least one free tile) and the short-cut gap is clearly separate (two free tiles)', () => {
  const cheb = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
  const near = (tile, c) => Math.min(...[...c.tiles, ...c.ends].map((t) => cheb(tile, t)));
  for (const p of PARKED_CARS) for (const c of CROSSINGS) assert.ok(near(p.tile, c) >= 2, `parked car ${p.tile} is within one tile of ${c.id}`);
  const gap = SHORTCUTS[0].via[0];
  for (const c of CROSSINGS) assert.ok(near(gap, c) >= 3, `the short-cut gap is too close to ${c.id}`);
  // the lesson is "walk to the zebra": a zebra exists on the same road within a few tiles of the gap
  assert.ok(CROSSINGS.some((c) => c.kind === 'zebra' && c.axis === 'v' && Math.abs(c.tiles[0][0] - gap[0]) <= 4));
});

// ---- C-T7: nine places, varied starts, variety ----
test('every place has its own door and car stop; no stop is on a crossing tile or on a stop line cell of a different road side', () => {
  const doors = new Set(PLACES.map((p) => p.door.join(',')));
  const withStop = PLACES.filter((p) => p.carStop);
  const stops = new Set(withStop.map((p) => p.carStop.join(',')));
  assert.equal(doors.size, PLACES.length, 'doors are all different');
  assert.equal(stops.size, withStop.length, 'car stops are all different');
  assert.deepEqual(PLACES.filter((p) => !p.carStop).map((p) => p.id), ['post'], 'only the post office is foot-only');
  for (const p of PLACES) {
    if (p.carStop) assert.ok(!inCrossing(p.carStop[0], p.carStop[1]), `${p.id} car stop is on a crossing`);
    assert.ok(!inCrossing(p.door[0], p.door[1]) && !CROSSINGS.some((c) => c.ends.some((e) => e[0] === p.door[0] && e[1] === p.door[1])), `${p.id} door is on a crossing or a crossing kerb`);
  }
  const walk = buildWalkGraph(); const drive = buildDriveGraph();
  for (const a of PLACE_IDS) for (const b of PLACE_IDS) {
    if (a === b) continue;
    assert.ok(shortestRoute(walk, placeWalkNode(a), placeWalkNode(b)), `walk ${a}->${b}`);
    if (!CAR_PLACE_IDS.includes(a) || !CAR_PLACE_IDS.includes(b)) continue;
    assert.ok(shortestRoute(drive, placeDriveStart(a), placeDriveStop(b)), `drive ${a}->${b}`);
  }
});

test('variety (C3): at least 200 distinct sessions in 2000, every place a destination, every start used, coverage always holds', () => {
  const sig = (s) => s.missions.map((m) => `${m.mode[0]}:${m.from}>${m.to}`).join('|');
  const set = new Set(); const dest = new Set(); const destSessions = {}; const starts = new Set(); const startsLead = {};
  for (let seed = 1; seed <= 2000; seed++) {
    const s = newSession(seeded(seed * 7919));
    set.add(sig(s)); starts.add(s.start); startsLead[s.start] = (startsLead[s.start] || 0) + 1;
    assert.equal(s.missions[0].from, s.start);
    for (const m of s.missions) dest.add(m.to);
    for (const id of new Set(s.missions.map((m) => m.to))) destSessions[id] = (destSessions[id] || 0) + 1;
    for (const [k, v] of Object.entries(sessionCoverage(s))) assert.ok(v, `seed ${seed}: ${k}`);
  }
  assert.ok(set.size >= 1000, `only ${set.size} distinct sessions`);
  assert.deepEqual([...starts].sort(), [...STARTS].sort());
  assert.deepEqual([...dest].sort(), [...PLACE_IDS].sort());
  for (const [id, n] of Object.entries(destSessions)) assert.ok(n <= 2000 * 0.75, `${id} is a destination in ${n} of 2000 sessions (over 75%)`);
  for (const n of Object.values(startsLead)) assert.ok(n > 2000 * 0.1, 'every start is common enough');
});

test('newSession with Math.random always succeeds (the retry loop is reliable) and varies', () => {
  const set = new Set();
  for (let i = 0; i < 2000; i++) {
    const s = newSession(Math.random);
    assert.equal(s.missions.length, 5);
    set.add(s.missions.map((m) => `${m.mode[0]}:${m.from}>${m.to}`).join('|'));
  }
  assert.ok(set.size >= 200, `only ${set.size} distinct sessions`);
});

test('the south short cut (home door -> the bay gap) is one way, lands in the gap, and is judged foot-parked', () => {
  const walk = buildWalkGraph();
  const s = SHORTCUTS.find((x) => x.id === 'parked-south');
  const a = tileKey(s.a[0], s.a[1]);
  assert.equal(a, placeWalkNode('home'));
  assert.deepEqual(s.b, SHORTCUTS[0].via[0], 'it lands in the same gap between the parked cars');
  assert.ok(!walk.out.has(tileKey(s.b[0], s.b[1])), 'the gap is not a walk node, so there is no reverse arrow at the bakery');
  assert.deepEqual(walk.offered.get(tileKey(1, 2)).map((o) => o.to), [tileKey(1, 6)], 'the bakery door offers only its own short cut');
  assert.equal(judgeWay(walk, a, tileKey(s.b[0], s.b[1]), placeWalkNode('school')).rule, 'foot-parked');
  // the arrow shown for each extra short cut points along the road crossing (city.js: dominant axis of the delta is vertical)
  for (const x of SHORTCUTS.slice(1)) {
    assert.ok(Math.abs(x.b[1] - x.a[1]) > Math.abs(x.b[0] - x.a[0]), `${x.id} arrow is vertical`);
    assert.ok(!walk.out.has(tileKey(x.b[0], x.b[1])), `${x.id} lands off the walk graph (one-way)`);
    assert.ok(walk.out.has(tileKey(x.a[0], x.a[1])) && x.via.every((v) => at(v[0], v[1]) !== undefined));
  }
  assert.deepEqual([...new Set(SHORTCUTS.map((x) => x.a.join(',')))].length, SHORTCUTS.length, 'one short cut per departure tile');
  // a mission leaving home offers it, and it is never on the shortest route
  const route = shortestRoute(walk, a, placeWalkNode('school'));
  const dp = decisionPoints(walk, route, placeWalkNode('school'));
  assert.ok(dp[0].index === 0 && dp[0].options.some((o) => o.kind === 'parked' && !o.onShortest));
});
