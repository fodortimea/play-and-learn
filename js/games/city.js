/* city.js: Kozlekedj okosan! (Little City, docs/games/little-city.md). Rendering, motion and flow; the rules are in
   city-logic.js / city-data.js. Only star 1 is built: the three level tiles all play it for now.

   One session = newSession() = 5 missions (3 on foot, 2 by car); one round of the core runner = one mission.
   The 1920 x 1080 town is one fixed picture scaled to fit (--s); everything on it is placed in map units (120 per tile).
   Mission flow (data-phase on .city):
     intro     the guide says where to go (city.intro once, city.foot / city.car when the way of moving changes, city.go.<place>);
               the destination glows and its picture is in a bubble
     moving    the guide walks / drives by itself along the route (calm pace from LEVELS) and stops at the next event:
     decide    a junction: 2-3 big arrows next to the guide (judgeWay); a wrong way dims its arrow and says the rule
     kerb      on foot at a zebra: left / right (D-pad, arrow keys, or the two look buttons) slide the guide's face, the street on that side
               is lit; a car moving close on the looked side says city.look.car, left-right-left with a clear street says city.look.clear;
               the one go button asks judgeFootGo
     light     on foot at the pedestrian light: the go button asks judgeFootGo with the light's state
     carlight  by car at a light: the car always stops at the line, the child presses go when the lamp allows (judgeCarGo)
     carzebra  by car at a zebra while a townsperson crosses (a walker starts when the car is five tiles away)
     arrive    the door opens, the happy guide in a bubble, the recap line; then round.answer(true) (core praise, next mission)
     end       after the last mission city.end, then the core celebration
   A mistake never moves the guide (a car only creeps and brakes), says the rule line, and asks again. No timers punish.
   Left / right on a zebra are the GUIDE's own left / right (the whole figure turns that way; when the guide walks down or east that
   is the other side on screen), because the rule is "look left, right, left" from the walker's own point of view.
   The guide on foot is never rotated (the car turns): it is a front, back or side picture (data-view, data-flip on .city-guide)
   chosen by the walking heading, and it turns to the emphasised street while looking.

   Time: the lights run on a virtual clock (vt) that starts when the guide leaves and does not run on while the child thinks
   at a junction for longer than LEVELS.thinkMs, so the light plan of city-logic (first light red / flashing) still holds.
   Cars: ambient cars keep their lane, queue, stop at red and amber lights and for anybody on a zebra; the cars that matter at a
   zebra on foot come from mission.traffic. In a car mission ambient cars only use lanes the route never touches.

   Test hooks (data-*) on .city: phase, mission, mode, goal, guide, crossing, rule (last mistake, cleared on success), looks
   (e.g. LRL), danger (1 = a car moves close to the crossing), pedon (1 = somebody is on the zebra). Each light has data-state;
   buttons: .city-arrow[data-to][data-dir], .city-look[data-side], .city-go.
   prefers-reduced-motion: the guide jumps between stop points, the walking motion stops and the door opens at once, lights do not fade.
   Pictures that fail to load become a calm placeholder, the game stays playable. */
import { registerGame } from '../core/registry.js';
import * as focus from '../core/focus.js';
import { h, prefersReducedMotion } from '../core/ui.js';
import { t } from '../core/lang.js';
import {
  TILE, COLS, ROWS, GROUND, PLACES, FILLERS, TREES, PARKED_CARS, CROSSINGS, LIGHTS, LEVELS, KEYS,
} from './city-data.js';
import {
  parseNode, cellKey, buildWalkGraph, buildDriveGraph, edgeBetween, judgeWay, lightState, newLooks, addLook, looksComplete,
  carsNear, judgeFootGo, judgeCarGo, errKey, recapKey, newSession, offsetForState,
} from './city-logic.js';

const STALE = { stale: true };
const ART = 'assets/city/';
const W = COLS * TILE;
const H = ROWS * TILE;
const CFG = LEVELS[0];
const WALK = CFG.walkSpeed * TILE;            // px per second
const DRIVE = CFG.carSpeed * TILE;
const AMBIENT_SPEED = DRIVE * 0.8;
const WALKER_SPEED = 0.5 * TILE;
const CAR_LEN = 170;
const VAN_LEN = 200;
const STOP_SHIFT = CAR_LEN / 2 - TILE / 2 + 4;   // a car at a stop line: centre this far before the stop cell's centre
const OVERHANG = 20;                              // zebra stripes overhang their tile along the road
const HOLD_MARGIN = 12;
const FOLLOW_GAP = 40;
const ACCEL = 260;
const DECEL = 360;
const VIEW_SWITCH = 1.4;   // the heading must lean this much more on the other axis before the guide's picture changes (no flicker at corners)
const VIEW_FILES = { front: 'map', back: 'map-back', side: 'map-side' };
const AHEAD_TILES = CFG.carDangerTiles;
const DOOR_STEP = TILE * 0.55;

const DIRV = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
const DIR_ANGLE = { N: 0, E: 90, S: 180, W: 270 };
const CAR_ARTS = ['car-blue', 'car-green', 'car-yellow', 'car-van-white'];

let generation = 0;
let teardown = null;

/* ---------- small helpers ---------- */
const html = (markup) => {
  const tpl = document.createElement('template');
  tpl.innerHTML = markup.trim();
  return tpl.content.firstElementChild;
};
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const px = (n) => `${Math.round(n * 10) / 10}px`;
const centreOf = (x, y) => ({ x: (x + 0.5) * TILE, y: (y + 0.5) * TILE });
const angleOfVec = (dx, dy) => (Math.atan2(dx, -dy) * 180) / Math.PI;
const turnDiff = (from, to) => ((((to - from) % 360) + 540) % 360) - 180;
const dirOfDelta = (dx, dy) => (Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'E' : 'W') : (dy > 0 ? 'S' : 'N'));
const crossingById = (id) => CROSSINGS.find((c) => c.id === id);
const LIGHT_BY_ID = new Map(LIGHTS.map((l) => [l.id, l]));

/* ---------- pictures ---------- */
const ARROW = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M20 42 H54 V24 L84 50 L54 76 V58 H20 Z" fill="currentColor" stroke="currentColor" stroke-width="9" stroke-linejoin="round"/></svg>`;
const GO_FOOT = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="58" cy="19" r="9.5" fill="currentColor"/><path d="M54 34 L47 58 L35 82 M47 58 L61 68 L65 86 M52 38 L36 52 M54 37 L68 49" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const GO_CAR = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M30 20 L84 50 L30 80 Z" fill="currentColor" stroke="currentColor" stroke-width="12" stroke-linejoin="round"/></svg>`;
const eyeIcon = (side) => {
  const sx = side === 'L' ? -1 : 1;
  const arrow = side === 'L' ? 'M66 84 H32 M44 72 L30 84 L44 96' : 'M34 84 H68 M56 72 L70 84 L56 96';
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M10 38 Q50 6 90 38 Q50 70 10 38 Z" fill="var(--c-surface)" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/><circle cx="${50 + sx * 15}" cy="38" r="13" fill="currentColor"/><circle cx="${50 + sx * 19}" cy="33" r="4" fill="var(--c-surface)"/><path d="${arrow}" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
};
const TILE_ICON = () => {
  const img = h('img', { src: `${ART}guide-bear-portrait.svg`, alt: '', draggable: 'false' });
  img.className = 'city-tile-art';
  return img;
};

/* An <img> that turns into a calm placeholder when its file cannot load. */
function pic(name, className) {
  const img = h('img', { class: className, src: `${ART}${name}.svg`, alt: '', draggable: 'false' });
  img.addEventListener('error', () => {
    img.replaceWith(h('span', { class: `${className} city-missing`, 'aria-hidden': 'true' }));
  }, { once: true });
  return img;
}

const svgDone = new Map();   // url -> svg text | null
function fetchSvg(url) {
  if (svgDone.has(url)) return Promise.resolve(svgDone.get(url));
  return fetch(url).then((r) => (r.ok ? r.text() : null)).catch(() => null).then((text) => {
    svgDone.set(url, text);
    return text;
  });
}
const inlineUrl = (name) => `${ART}${name}.svg`;
function inline(name, className) {
  const el = h('div', { class: className, 'aria-hidden': 'true' });
  const text = svgDone.get(inlineUrl(name));
  if (text) el.innerHTML = text;
  else el.classList.add('city-missing');
  return el;
}

const placeVariant = (p) => p.art + (p.doorSide === 'n' ? '-n' : '');
function fillerPlan(f) {
  if (f.kind === 'house') return { name: 'house-b', x: f.x * TILE, y: f.y * TILE, w: 2 * TILE, h: 2 * TILE };
  // block of flats: 240 x 360 on a 2 x 2 plot; north of the road it stands on its bottom edge (door south), south of it on its top
  const north = f.y + f.h <= 4;
  return north
    ? { name: 'block-flats', x: f.x * TILE, y: (f.y + f.h) * TILE - 3 * TILE, w: 2 * TILE, h: 3 * TILE }
    : { name: 'block-flats-n', x: f.x * TILE, y: f.y * TILE, w: 2 * TILE, h: 3 * TILE };
}

/* everything the star-1 town shows (the core loading screen warms these; svgs that move are then fetched as text) */
function artNames() {
  const names = new Set(['town-1-ground', 'tree', 'light-car', 'light-ped', 'walker-cat', 'walker-duck', 'guide-bear-portrait',
    'block-flats', 'block-flats-n', 'house-b', ...CAR_ARTS]);
  PLACES.forEach((p) => { names.add(placeVariant(p)); names.add(p.icon); });
  ['bear', 'bunny', 'squirrel'].forEach((g) => ['car', 'happy', ...Object.values(VIEW_FILES)].forEach((k) => names.add(`guide-${g}-${k}`)));
  return [...names];
}
const INLINE_NAMES = () => [
  'light-car', 'light-ped', ...PLACES.map(placeVariant),
  ...['bear', 'bunny', 'squirrel'].flatMap((g) => Object.values(VIEW_FILES).map((f) => `guide-${g}-${f}`)),
];

/* ---------- the path a guide follows: a polyline of tile centres with rounded corners ---------- */
function makePath(points, radius) {
  const segs = [];
  let total = 0;
  const cum = [0];
  for (let i = 0; i + 1 < points.length; i++) {
    const a = points[i];
    const b = points[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    segs.push({ a, b, len, start: total, ux: (b.x - a.x) / len, uy: (b.y - a.y) / len });
    total += len;
    cum.push(total);
  }
  const corners = [];
  for (let i = 1; i < segs.length; i++) {
    const p = segs[i - 1];
    const q = segs[i];
    const cross = p.ux * q.uy - p.uy * q.ux;
    const dot = p.ux * q.ux + p.uy * q.uy;
    if (Math.abs(cross) < 1e-6) continue;   // straight (a reversal is never planned)
    const r = Math.min(radius, p.len / 2, q.len / 2);
    corners.push({ s: q.start, r, p, q, v: q.a, dot });
  }
  function at(s0) {
    const s = clamp(s0, 0, total);
    for (const c of corners) {
      if (Math.abs(s - c.s) < c.r) {
        const tt = (s - (c.s - c.r)) / (2 * c.r);
        const p0 = { x: c.v.x - c.p.ux * c.r, y: c.v.y - c.p.uy * c.r };
        const p2 = { x: c.v.x + c.q.ux * c.r, y: c.v.y + c.q.uy * c.r };
        const k = 1 - tt;
        const x = k * k * p0.x + 2 * k * tt * c.v.x + tt * tt * p2.x;
        const y = k * k * p0.y + 2 * k * tt * c.v.y + tt * tt * p2.y;
        const dx = 2 * k * (c.v.x - p0.x) + 2 * tt * (p2.x - c.v.x);
        const dy = 2 * k * (c.v.y - p0.y) + 2 * tt * (p2.y - c.v.y);
        return { x, y, ang: angleOfVec(dx, dy) };
      }
    }
    let seg = segs[segs.length - 1];
    for (const sg of segs) if (s <= sg.start + sg.len) { seg = sg; break; }
    const d = s - seg.start;
    return { x: seg.a.x + seg.ux * d, y: seg.a.y + seg.uy * d, ang: angleOfVec(seg.ux, seg.uy) };
  }
  return { at, total, cum };
}

function buildPoints(graph, route) {
  const pts = [];
  const idx = [];
  const add = (x, y) => {
    const c = centreOf(x, y);
    const last = pts[pts.length - 1];
    if (!last || last.x !== c.x || last.y !== c.y) pts.push(c);
    return pts.length - 1;
  };
  route.forEach((n, i) => {
    if (i > 0) {
      const e = edgeBetween(graph, route[i - 1], n);
      if (e.via) e.via.forEach((v) => add(v[0], v[1]));
    }
    const p = parseNode(n);
    idx.push(add(p.x, p.y));
  });
  return { pts, idx };
}

/* ---------- lanes (derived from the ground map): cars keep to them ---------- */
const JUNCTION_BOX = (() => {
  const xs = [];
  const ys = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (GROUND[y][x] === 'X') { xs.push(x); ys.push(y); }
  return { x0: Math.min(...xs) * TILE, x1: (Math.max(...xs) + 1) * TILE, y0: Math.min(...ys) * TILE, y1: (Math.max(...ys) + 1) * TILE };
})();

function buildLanes() {
  const lanes = [];
  const make = (dir, index) => {
    const horizontal = dir === 'E' || dir === 'W';
    const sign = dir === 'E' || dir === 'S' ? 1 : -1;
    const limit = horizontal ? W : H;
    const lane = { dir, index, horizontal, sign, fixed: (index + 0.5) * TILE, limit, tiles: [], lines: [], holds: [], boxes: [] };
    for (let k = 0; k < (horizontal ? COLS : ROWS); k++) lane.tiles.push(horizontal ? [k, index] : [index, k]);
    lanes.push(lane);
  };
  for (let y = 0; y < ROWS; y++) { const ch = GROUND[y][0]; if (ch === '>' || ch === '<') make(ch === '>' ? 'E' : 'W', y); }
  for (let x = 0; x < COLS; x++) { const ch = GROUND[0][x]; if (ch === 'v' || ch === '^') make(ch === 'v' ? 'S' : 'N', x); }
  const find = (dir, x, y) => lanes.find((l) => l.dir === dir && (l.horizontal ? l.index === y : l.index === x));
  for (const l of LIGHTS.filter((x) => x.kind === 'car')) {
    const [x, y, dir] = l.stop;
    const lane = find(dir, x, y);
    const far = { E: (x + 1) * TILE, W: x * TILE, S: (y + 1) * TILE, N: y * TILE }[dir];
    lane.lines.push({ light: l.id, u: lane.sign * far });
  }
  for (const c of CROSSINGS) {
    for (const ln of c.lanes) {
      const lane = find(ln.dir, ln.tile[0], ln.tile[1]);
      const lo = (lane.horizontal ? ln.tile[0] : ln.tile[1]) * TILE;
      const coord = lane.sign > 0 ? lo - OVERHANG - HOLD_MARGIN : lo + TILE + OVERHANG + HOLD_MARGIN;
      lane.holds.push({ crossing: c.id, u: lane.sign * coord });
      const far = lane.sign > 0 ? lo + TILE + OVERHANG + HOLD_MARGIN : lo - OVERHANG - HOLD_MARGIN;
      lane.boxes.push({ in: lane.sign * coord, out: lane.sign * far });
    }
  }
  // the crossroads: a queue must never stand in it (and no car stops on a zebra's stripes)
  const jb = JUNCTION_BOX;
  for (const lane of lanes) {
    const inBox = lane.horizontal ? lane.fixed > jb.y0 && lane.fixed < jb.y1 : lane.fixed > jb.x0 && lane.fixed < jb.x1;
    if (!inBox) continue;
    const [a0, a1] = lane.horizontal ? [jb.x0, jb.x1] : [jb.y0, jb.y1];
    lane.boxes.push(lane.sign > 0 ? { in: a0, out: a1 } : { in: -a1, out: -a0 });
  }
  return lanes;
}


/* ================================================================== the game ================================================================== */
function createGame(ctx, gen) {
  let dead = false;
  const alive = () => gen === generation && !dead;
  const guard = async (p) => {
    const value = await p;
    if (!alive()) throw STALE;
    return value;
  };
  const say = (key) => guard(ctx.say(key));
  const wait = (ms) => guard(ctx.wait(ms));
  const reduced = () => prefersReducedMotion();
  const rng = () => Math.random();

  const lanes = buildLanes();
  const walkGraph = buildWalkGraph();
  const driveGraph = buildDriveGraph();
  const session = newSession(rng);

  /* ----- the scene (built once, reused by every mission) ----- */
  const world = h('div', { class: 'city-world' });
  const emph = h('div', { class: 'city-emph', 'aria-hidden': 'true', dataset: { on: 'no' } });
  const parkedLayer = h('div', { class: 'city-layer', dataset: { offscreenOk: '' } });
  const carLayer = h('div', { class: 'city-layer', dataset: { offscreenOk: '' } });
  const lightLayer = h('div', { class: 'city-layer' });
  const moverLayer = h('div', { class: 'city-layer', dataset: { offscreenOk: '' } });
  const bubble = h('div', { class: 'city-bubble', 'aria-hidden': 'true', dataset: { on: 'no' } });
  const popLayer = h('div', { class: 'city-layer city-layer--ui' });
  const placeEls = new Map();
  const lightEls = new Map();   // light id -> [elements]

  const put = (el, x, y, w, hh) => {
    el.style.left = px(x);
    el.style.top = px(y);
    el.style.width = px(w);
    el.style.height = px(hh);
    return el;
  };
  const setMover = (el, x, y, ang, scale = 1) => {
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) rotate(${ang.toFixed(1)}deg)${scale === 1 ? '' : ` scale(${scale.toFixed(2)})`}`;
  };

  world.append(pic('town-1-ground', 'city-ground'), emph);
  for (const p of PLACES) {
    const el = inline(placeVariant(p), 'city-place');
    put(el, p.building.x * TILE, p.building.y * TILE, p.building.w * TILE, p.building.h * TILE);
    el.dataset.place = p.id;
    placeEls.set(p.id, el);
    world.append(el);
  }
  for (const [x, y] of TREES) world.append(put(pic('tree', 'city-tree'), x * TILE, y * TILE, TILE, TILE));
  for (const f of FILLERS) {
    const plan = fillerPlan(f);
    // the 240 x 360 block shows only the part on its 2 x 2 plot: a clip box the size of the plot (nothing leaves the map)
    const clip = put(h('div', { class: 'city-filler-clip', dataset: { offscreenOk: '' } }), f.x * TILE, f.y * TILE, f.w * TILE, f.h * TILE);
    clip.append(put(pic(plan.name, 'city-filler'), 0, plan.y - f.y * TILE, plan.w, plan.h));
    world.append(clip);
  }
  PARKED_CARS.forEach((pc, i) => {
    const el = pic(i % 2 ? 'car-blue' : 'car-yellow', 'city-mover');
    el.style.width = px(TILE);
    el.style.height = px(CAR_LEN);
    const c = centreOf(pc.tile[0], pc.tile[1]);
    setMover(el, c.x, c.y, DIR_ANGLE[pc.heading]);
    parkedLayer.append(el);
  });
  for (const l of LIGHTS) {
    const ped = l.kind === 'ped';
    const k = 0.75;   // lights are drawn smaller than the art's 120-unit lane so a housing never reaches into the road
    const aw = 80 * k;
    const ah = (ped ? 128 : 170) * k;
    const baseY = (ped ? 120 : 162) * k;
    const list = [];
    for (const [tx, ty, dx = 0] of l.props) {
      const el = inline(ped ? 'light-ped' : 'light-car', 'city-light');
      el.dataset.light = l.id;
      el.dataset.kind = l.kind;
      // north of the road the housing grows up the pavement from the kerb; south of it the base is the far side of the tile
      const base = (ty + 1) * TILE - (ty < 4 ? 12 : 8);
      put(el, (tx + 0.5) * TILE + dx - aw / 2, base - baseY, aw, ah);
      lightLayer.append(el);
      list.push(el);
    }
    lightEls.set(l.id, list);
  }
  world.append(parkedLayer, lightLayer, carLayer, moverLayer, popLayer, bubble);

  const fit = h('div', { class: 'city-fit' }, world);
  const view = h('div', { class: 'city-view' }, fit);

  /* ----- the control dock (look buttons, go button, left-right-left pips) ----- */
  const goBtn = h('button', { class: 'btn city-go', 'aria-label': t(KEYS.okGo), dataset: { nav: '' } });
  const lookBtn = (side) => h('button', { class: 'btn city-look', dataset: { side }, 'aria-hidden': 'true', tabindex: '-1' });
  const lookL = lookBtn('L');
  const lookR = lookBtn('R');
  lookL.innerHTML = eyeIcon('L');
  lookR.innerHTML = eyeIcon('R');
  const pips = h('div', { class: 'city-pips', 'aria-hidden': 'true' }, [0, 1, 2].map(() => h('span', { class: 'city-pip' })));
  const dock = h('div', { class: 'city-dock', dataset: { on: 'no', looks: 'no' } }, pips, h('div', { class: 'city-dock__row' }, lookL, goBtn, lookR));

  const slot = h('div', { class: 'city-slot' }, dock);   // the row under the map: look/go dock, or (held upright) the way arrows
  const root = h('div', { class: 'city', role: 'group', dataset: { phase: 'intro', mission: '0', mode: 'foot', goal: '', guide: '', crossing: '', light: '', rule: '', looks: '', danger: '0', pedon: '0' } }, view, slot);

  const setPhase = (p) => { root.dataset.phase = p; };
  const setFit = () => {
    const r = root.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const cs = getComputedStyle(root);
    const side = cs.flexDirection === 'row';   // landscape: the controls are a column beside the map
    const s = side
      ? Math.min((r.width - slot.offsetWidth - (parseFloat(cs.columnGap) || 0)) / W, r.height / H)
      : Math.min(r.width / W, (r.height - slot.offsetHeight - (parseFloat(cs.rowGap) || 0) - (parseFloat(cs.paddingTop) || 0)) / H);
    if (!(s > 0)) return;
    root.style.setProperty('--s', s.toFixed(5));
    sim.boost = clamp(0.5 / s, 1, 1.5);
    if (sim.place) placeBubbleAt(sim.place);   // on a small map (tablet held upright) the walking guide is drawn a little larger
  };
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(setFit) : null;
  if (observer) observer.observe(root);

  /* ----- state of the mission being played ----- */
  const sim = {
    running: false, vt: 0, offsets: { x: 0, m: 0 }, thinkLeft: 0, planned: [], nextSpawn: 0, cars: [], walker: null,
    boost: 1, place: null, pedGuide: null, lanesOpen: lanes, ambientMax: 3, mission: null, cross: null, last: 0, raf: 0,
  };
  let guide = null;
  let job = null;            // the guide's current move { path, target, vmax, v, resolve }
  let waiter = null;
  let pop = null;
  let looks = newLooks();
  let zebraAsked = false;
  let promptKey = null;
  let firstRule = null;

  const stateOf = (id) => {
    const l = LIGHT_BY_ID.get(id);
    return lightState(l, sim.vt, CFG, sim.offsets[l.group]);
  };

  /* ----- actions from buttons, D-pad and keys ----- */
  const nextAction = () => new Promise((resolve) => { waiter = resolve; });
  const dispatch = (a) => {
    if (!waiter) return false;
    const w = waiter;
    waiter = null;
    w(a);
    return true;
  };
  goBtn.addEventListener('click', () => dispatch({ type: 'go' }));
  lookL.addEventListener('click', () => dispatch({ type: 'look', side: 'L' }));
  lookR.addEventListener('click', () => dispatch({ type: 'look', side: 'R' }));
  ctx.setMove((dir) => {
    if ((dir !== 'left' && dir !== 'right') || dock.dataset.looks !== 'yes' || dock.dataset.on !== 'yes' || !waiter) return false;
    const cur = focus.current();
    if (cur && !ctx.stage.contains(cur)) return false;   // from a top-bar button, sideways keeps its normal job
    return dispatch({ type: 'look', side: dir === 'left' ? 'L' : 'R' });
  });

  /* ----- cars ----- */
  const laneFor = (dir, tile) => lanes.find((l) => l.dir === dir && l.tiles.some((tt) => tt[0] === tile[0] && tt[1] === tile[1]));
  const carPos = (car) => (car.lane.horizontal ? { x: car.lane.sign * car.u, y: car.lane.fixed } : { x: car.lane.fixed, y: car.lane.sign * car.u });

  function clearAhead(lane, u, len, ignore = null) {
    return !sim.cars.some((c) => c !== ignore && c.lane === lane && Math.abs(c.u - u) < (c.len + len) / 2 + FOLLOW_GAP);
  }

  function addCar(lane, u, speed, kind) {
    const art = CAR_ARTS[Math.floor(rng() * CAR_ARTS.length)];
    const len = art === 'car-van-white' ? VAN_LEN : CAR_LEN;
    if (!clearAhead(lane, u, len)) return null;
    const el = pic(art, 'city-mover city-car');
    el.style.width = px(TILE);
    el.style.height = px(len);
    carLayer.append(el);
    const car = { el, lane, u, len, v: 0, vmax: speed, kind, moving: false };
    sim.cars.push(car);
    const p = carPos(car);
    setMover(el, p.x, p.y, DIR_ANGLE[lane.dir]);
    return car;
  }

  // u runs along the lane in the travel direction (u = sign * coordinate); a car is spawned fully off screen at the lane's start
  const startU = (lane, len) => (lane.sign > 0 ? -(len / 2) - 40 : -(lane.limit + len / 2 + 40));
  const exitU = (lane, len) => (lane.sign > 0 ? lane.limit + len / 2 + 40 : len / 2 + 40);

  function stepCars(dt) {
    for (const lane of lanes) {
      const list = sim.cars.filter((c) => c.lane === lane).sort((a, b) => b.u - a.u);
      let ahead = null;
      for (const car of list) {
        const front = car.u + car.len / 2;
        let barrier = Infinity;
        if (ahead) barrier = ahead.u - ahead.len / 2 - FOLLOW_GAP;
        if (sim.running) {
          for (const bx of lane.boxes) {
            if (front > bx.in + 1) continue;
            if (ahead && ahead.v < 8 && ahead.u - ahead.len / 2 - FOLLOW_GAP < bx.out + car.len) barrier = Math.min(barrier, bx.in);
          }
          for (const ln of lane.lines) {
            if (front > ln.u + 1) continue;
            if (stateOf(ln.light) !== 'green') {
              // no car of any length may end up standing on a zebra's stripes: when the queue at this line would reach back over a
              // crossing, the car holds before the stripes (a car is never queued on a zebra)
              let q = ln.u;
              for (const o of list) { if (o === car) break; if (o.u + o.len / 2 <= ln.u + 1) q -= o.len + FOLLOW_GAP; }
              for (const bx of lane.boxes) {
                if (bx.in >= ln.u - 1 || front > bx.in + 1) continue;
                if (q > bx.in && q - car.len < bx.out) barrier = Math.min(barrier, bx.in);
              }
            }
            const s = stateOf(ln.light);
            if (s === 'green') continue;
            if (s === 'amber' && ln.u - front < (car.v * car.v) / (2 * DECEL) + 8) continue;   // too late to stop: goes on
            barrier = Math.min(barrier, ln.u);
          }
          for (const hd of lane.holds) {
            if (front <= hd.u + 1 && pedOn(hd.crossing)) barrier = Math.min(barrier, hd.u);
          }
        }
        let target = sim.running ? car.vmax : 0;
        if (barrier < Infinity) target = Math.min(target, Math.sqrt(2 * DECEL * Math.max(0, barrier - front - 2)));
        car.v = Math.min(target, car.v + ACCEL * dt);
        car.u += car.v * dt;
        if (barrier < Infinity && car.u + car.len / 2 > barrier) car.u = barrier - car.len / 2;
        car.moving = car.v > 3;
        ahead = car;
      }
    }
    for (const car of sim.cars.slice()) {
      if (car.u > exitU(car.lane, car.len)) removeCar(car);
    }
    for (const car of sim.cars) {
      const p = carPos(car);
      setMover(car.el, p.x, p.y, DIR_ANGLE[car.lane.dir]);
    }
  }
  function removeCar(car) {
    car.el.remove();
    sim.cars = sim.cars.filter((c) => c !== car);
  }
  const clearCars = () => { sim.cars.forEach((c) => c.el.remove()); sim.cars = []; };

  const carsForLogic = () => sim.cars.map((c) => {
    const p = carPos(c);
    return { x: p.x / TILE, y: p.y / TILE, dir: c.lane.dir, moving: c.moving };
  });
  const crossingCentre = (c) => {
    const a = centreOf(c.tiles[0][0], c.tiles[0][1]);
    const b = centreOf(c.tiles[1][0], c.tiles[1][1]);
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  };

  function planTraffic(m) {
    sim.planned = [];
    for (const tr of m.traffic || []) {
      const c = crossingById(tr.crossing);
      const ln = c.lanes.find((l) => l.dir === tr.lane);
      const lane = laneFor(ln.dir, ln.tile);
      const centre = lane.horizontal ? (ln.tile[0] + 0.5) * TILE : (ln.tile[1] + 0.5) * TILE;
      const arriveU = lane.sign * centre;
      const len = CAR_LEN;
      const t0 = tr.arriveMs - ((arriveU - startU(lane, len)) / DRIVE) * 1000;
      sim.planned.push({ at: Math.max(0, t0), lane, u: arriveU - (DRIVE * (tr.arriveMs - Math.max(0, t0))) / 1000, speed: DRIVE });
    }
  }
  function spawnPlanned() {
    for (const p of sim.planned.slice()) {
      if (sim.vt < p.at) continue;
      // while the world stands still (the mission lines), a car is never placed on a zebra's stripes or in the junction
      if (!sim.running && p.lane.boxes.some((bx) => p.u + CAR_LEN / 2 > bx.in && p.u - CAR_LEN / 2 < bx.out)) continue;
      if (addCar(p.lane, p.u, p.speed, 'hazard')) sim.planned = sim.planned.filter((x) => x !== p);
    }
  }
  function pickLane() {
    const open = sim.lanesOpen;
    return open.length ? open[Math.floor(rng() * open.length)] : null;
  }
  function seedAmbient(count) {
    for (let k = 0; k < count; k++) {
      const lane = pickLane();
      if (!lane) return;
      for (let tries = 0; tries < 24; tries++) {
        const c = 260 + rng() * (lane.limit - 520);
        const u = lane.sign * c;
        const box = lane.horizontal ? { a: JUNCTION_BOX.x0, b: JUNCTION_BOX.x1 } : { a: JUNCTION_BOX.y0, b: JUNCTION_BOX.y1 };
        if (c + CAR_LEN > box.a - 60 && c - CAR_LEN < box.b + 60) continue;
        if (lane.boxes.some((bx) => u + CAR_LEN / 2 + 100 > bx.in && u - CAR_LEN / 2 - 100 < bx.out)) continue;   // clear of every zebra and the junction
        if (addCar(lane, u, AMBIENT_SPEED, 'ambient')) break;
      }
    }
  }
  function maybeSpawnAmbient(dt) {
    sim.nextSpawn -= dt * 1000;
    if (sim.nextSpawn > 0) return;
    sim.nextSpawn = 4500 + rng() * 4500;
    if (sim.cars.filter((c) => c.kind === 'ambient').length >= sim.ambientMax) return;
    const lane = pickLane();
    if (lane) addCar(lane, startU(lane, CAR_LEN), AMBIENT_SPEED, 'ambient');
  }

  /* ----- people on zebras ----- */
  function pedOn(id) {
    if (sim.pedGuide && sim.pedGuide.id === id && guide && guide.s < sim.pedGuide.sEnd) return true;
    return !!(sim.walker && sim.walker.crossing === id && !sim.walker.done);
  }
  function startWalker(pe) {
    const c = crossingById(pe.crossing);
    const from = centreOf(c.ends[pe.side][0], c.ends[pe.side][1]);
    const to = centreOf(c.ends[1 - pe.side][0], c.ends[1 - pe.side][1]);
    const len = Math.hypot(to.x - from.x, to.y - from.y);
    const el = pic(rng() < 0.5 ? 'walker-cat' : 'walker-duck', 'city-mover city-walker');
    el.style.width = px(TILE);
    el.style.height = px(TILE);
    moverLayer.append(el);
    sim.walker = { crossing: pe.crossing, from, to, len, d: 0, el, done: false, ang: angleOfVec(to.x - from.x, to.y - from.y) };
    setMover(el, from.x, from.y, sim.walker.ang);
  }
  function stepWalker(dt) {
    const w = sim.walker;
    if (!w) return;
    if (!w.done) {
      w.d = Math.min(w.len, w.d + WALKER_SPEED * dt);
      const k = w.d / w.len;
      setMover(w.el, w.from.x + (w.to.x - w.from.x) * k, w.from.y + (w.to.y - w.from.y) * k, w.ang);
      if (w.d >= w.len) { w.done = true; w.el.classList.add('is-gone'); }
    }
  }
  const clearWalker = () => { if (sim.walker) sim.walker.el.remove(); sim.walker = null; };

  /* ----- lights ----- */
  function stepLights() {
    for (const l of LIGHTS) {
      const s = stateOf(l.id);
      for (const el of lightEls.get(l.id)) if (el.dataset.state !== s) el.dataset.state = s;
    }
  }

  /* ----- the guide ----- */
  // The foot guide is three pictures (front, back, side) inlined together; one shows at a time (data-view), and the side view is
  // mirrored for walking left (data-flip). Ids that repeat across the views become classes so the document keeps unique ids.
  function footGuideEl(animal) {
    const el = h('div', { class: 'city-mover city-guide city-guide--foot', 'aria-hidden': 'true' });
    for (const [view, file] of Object.entries(VIEW_FILES)) {
      const box = h('div', { class: 'city-guide__view' });
      box.dataset.v = view;
      const text = svgDone.get(inlineUrl(`guide-${animal}-${file}`));
      if (text) {
        box.innerHTML = text;
        box.querySelectorAll('[id^="guide-"]').forEach((n) => { n.classList.add(n.id); n.removeAttribute('id'); });
      } else el.classList.add('city-missing');
      el.append(box);
    }
    return el;
  }
  // Pick the picture for a direction on screen (dx right, dy down). It stays as it is until the direction clearly leans the other
  // way, so a rounded corner never flickers between views.
  function setView(g, dx, dy) {
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    let { view, flip } = g;
    if (view === 'side') {
      if (ay > ax * VIEW_SWITCH) view = dy > 0 ? 'front' : 'back';
      else if (ax > 0.5) flip = dx < 0;
    } else if (ax > ay * VIEW_SWITCH) {
      view = 'side';
      flip = dx < 0;
    } else if (ay > 0.5) view = dy > 0 ? 'front' : 'back';
    if (view !== g.view || flip !== g.flip || !g.el.dataset.view) {
      g.view = view;
      g.flip = flip;
      g.el.dataset.view = view;
      if (view === 'side' && flip) g.el.dataset.flip = '1';
      else delete g.el.dataset.flip;
    }
  }
  function makeGuide(m, startPath) {
    const foot = m.mode === 'foot';
    const el = foot ? footGuideEl(m.guide) : pic(`guide-${m.guide}-car`, 'city-mover city-guide city-guide--car');
    el.style.width = px(TILE);
    el.style.height = px(foot ? TILE : CAR_LEN);
    moverLayer.append(el);
    const start = startPath.at(0);
    el.dataset.guide = m.guide;
    const g = {
      el, foot, s: 0, path: startPath, x: start.x, y: start.y, ang: start.ang, angTarget: start.ang, lookTarget: [0, 0],
      face: null, off: 0, offTarget: 0, v: 0, view: 'front', flip: false,
    };
    if (foot) {
      const r = (start.ang * Math.PI) / 180;
      setView(g, Math.sin(r), -Math.cos(r));
    }
    setMover(el, g.x, g.y, foot ? 0 : g.ang, foot ? sim.boost : 1);
    requestAnimationFrame(() => el.classList.add('is-in'));
    return g;
  }

  function moveTo(target, vmax) {
    if (!guide) return Promise.resolve();
    if (reduced()) {
      guide.s = Math.max(guide.s, target);
      return wait(260);
    }
    if (target - guide.s < 0.5) { guide.s = Math.max(guide.s, target); return Promise.resolve(); }
    return new Promise((resolve) => { job = { target, vmax, resolve }; });
  }

  function stepGuide(dt) {
    if (!guide) return;
    let moving = false;
    if (job && sim.running) {
      const rem = job.target - guide.s;
      if (rem <= 0.5) {
        guide.s = job.target;
        guide.v = 0;
        const done = job.resolve;
        job = null;
        done();
      } else {
        guide.v = Math.max(10, Math.min(job.vmax, guide.v + ACCEL * dt, Math.sqrt(2 * DECEL * rem)));
        guide.s = Math.min(job.target, guide.s + guide.v * dt);
        moving = true;
      }
    } else {
      guide.v = 0;
    }
    const p = guide.path.at(guide.s);
    if (moving) guide.angTarget = p.ang;
    else if (guide.face != null) guide.angTarget = guide.face;
    guide.ang += reduced() ? turnDiff(guide.ang, guide.angTarget) : turnDiff(guide.ang, guide.angTarget) * (1 - Math.exp(-dt * 12));
    guide.off = reduced() ? guide.offTarget : guide.off + (guide.offTarget - guide.off) * (1 - Math.exp(-dt / 0.07));
    const rad = (guide.ang * Math.PI) / 180;
    guide.x = p.x + Math.sin(rad) * guide.off;
    guide.y = p.y - Math.cos(rad) * guide.off;
    setMover(guide.el, guide.x, guide.y, guide.foot ? 0 : guide.ang, guide.foot ? sim.boost : 1);
    guide.el.classList.toggle('is-walking', moving && guide.foot);
    if (guide.foot) {
      // which way the picture faces: the look target while checking a street, else the walking heading, else where it stands facing
      const [lx, ly] = guide.lookTarget;
      const heading = (guide.ang * Math.PI) / 180;
      if (lx || ly) setView(guide, lx, ly);
      else if (moving || guide.face != null) setView(guide, Math.sin(heading), -Math.cos(heading));
    }
  }

  /* ----- the loop ----- */
  function frame(ts) {
    if (!alive()) return;
    sim.raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (ts - (sim.last || ts)) / 1000);
    sim.last = ts;
    if (sim.running) {
      if (root.dataset.phase === 'decide') sim.thinkLeft -= dt * 1000;
      if (root.dataset.phase !== 'decide' || sim.thinkLeft > 0) sim.vt += dt * 1000;
      spawnPlanned();
      maybeSpawnAmbient(dt);
      const m = sim.mission;
      if (m && m.mode === 'car' && sim.carPed && !sim.walker && guide && guide.s >= sim.carPed.trigger) startWalker(sim.carPed.pe);
    }
    stepLights();
    stepCars(dt);
    stepWalker(dt);
    stepGuide(dt);
    if (sim.cross) {
      const near = carsNear(carsForLogic(), sim.cross).filter((c) => c.moving);
      const v = near.length ? '1' : '0';
      if (root.dataset.danger !== v) root.dataset.danger = v;
    }
    const ped = sim.cross ? pedOn(sim.cross.id) : false;
    const pv = ped ? '1' : '0';
    if (root.dataset.pedon !== pv) root.dataset.pedon = pv;
  }

  /* ----- the destination ----- */
  function showBubble(content) {
    bubble.replaceChildren(content);
    bubble.dataset.on = 'yes';
  }
  function placeBubbleAt(place) {
    const b = place.building;
    const cx = (b.x + b.w / 2) * TILE;
    // on the half of the building away from its door, so the door and awning stay in view
    const cy = (b.y + b.h / 2) * TILE;
    sim.place = place;
    // the bubble keeps its screen size, so on a small map it can be larger than the room above a building: keep it inside the map
    const sc = parseFloat(root.style.getPropertyValue('--s')) || 1;
    const half = (bubble.offsetWidth || 0) / 2 / sc;
    const m = half + 24 / sc;   // and a margin from the map's edge
    bubble.style.left = px(clamp(cx, m, W - m));
    bubble.style.top = px(clamp(cy, m, H - m));
  }

  /* ----- popups next to the guide (arrows) ----- */
  function closePop() {
    if (!pop) return;
    const p = pop;
    pop = null;
    p.classList.remove('is-on');
    ctx.later(() => p.remove(), 320);
  }
  function buildPop(opts, at) {
    closePop();
    // held upright the map is small and the screen has room below it: the arrows then sit in the dock row (left to right: W N S E)
    const docked = window.matchMedia('(max-aspect-ratio: 11/10)').matches;
    const el = h('div', { class: docked ? 'city-pop city-pop--dock' : 'city-pop', role: 'group' });
    if (!docked) {
      el.style.left = px(at.x);
      el.style.top = px(at.y);
    } else {
      opts = opts.slice().sort((a, b) => 'WNSE'.indexOf(a.dir) - 'WNSE'.indexOf(b.dir));
    }
    for (const o of opts) {
      const btn = h('button', { class: 'btn city-arrow', 'aria-label': t(KEYS.askWay), dataset: { nav: '', to: o.to, dir: o.dir, kind: o.kind } });
      btn.innerHTML = ARROW;
      btn.style.setProperty('--rot', `${DIR_ANGLE[o.dir] - 90}deg`);
      btn.addEventListener('click', () => dispatch({ type: 'arrow', opt: o, btn }));
      const slot = h('div', { class: 'city-arrow-slot' }, btn);
      slot.style.setProperty('--dx', String(DIRV[o.dir][0]));
      slot.style.setProperty('--dy', String(DIRV[o.dir][1]));
      el.append(slot);
    }
    (docked ? slot : popLayer).append(el);
    pop = el;
    if (docked) {
      requestAnimationFrame(() => el.classList.add('is-on'));
      return el;
    }
    // keep every button on screen: nudge the whole popup (in map units) when one would leave the map
    const s = parseFloat(root.style.getPropertyValue('--s')) || 1;
    const area = fit.getBoundingClientRect();
    let dx = 0;
    let dy = 0;
    el.querySelectorAll('.city-arrow').forEach((b) => {
      const r = b.getBoundingClientRect();
      if (r.left < area.left) dx = Math.max(dx, area.left - r.left);
      if (r.right > area.right) dx = Math.min(dx, area.right - r.right);
      if (r.top < area.top) dy = Math.max(dy, area.top - r.top);
      if (r.bottom > area.bottom) dy = Math.min(dy, area.bottom - r.bottom);
    });
    if (dx || dy) { el.style.left = px(at.x + dx / s); el.style.top = px(at.y + dy / s); }
    requestAnimationFrame(() => el.classList.add('is-on'));
    return el;
  }
  const arrowDir = (mode, node, o) => {
    if (mode === 'car') { const to = parseNode(o.to); return to.dir === 'D' ? 'S' : to.dir; }
    const a = parseNode(node);
    const b = parseNode(o.to);
    return dirOfDelta(b.x - a.x, b.y - a.y);
  };

  /* ----- dock ----- */
  const lookProgress = (ls) => {
    const want = ['L', 'R', 'L'];
    let n = 0;
    for (const l of ls) if (n < 3 && l === want[n]) n += 1;
    return n;
  };
  function paintPips() {
    const n = lookProgress(looks);
    Array.from(pips.children).forEach((p, i) => p.classList.toggle('is-done', i < n));
    root.dataset.looks = looks.join('');
  }
  function dockOn(opts) {
    goBtn.innerHTML = opts.mode === 'car' ? GO_CAR : GO_FOOT;
    goBtn.classList.remove('is-nope');
    dock.dataset.looks = opts.looks ? 'yes' : 'no';
    dock.dataset.on = 'yes';
    paintPips();
    focus.set(goBtn, true);
  }
  function dockOff() {
    dock.dataset.on = 'no';
    dock.dataset.looks = 'no';
    if (focus.current() === goBtn) requestAnimationFrame(() => focus.ensure());
  }
  function nope(btn) {
    btn.classList.remove('is-nope');
    void btn.offsetWidth;
    btn.classList.add('is-nope');
  }

  /* ----- emphasising the street on the looked side ----- */
  function sideVec(headingVec, side) {
    const [hx, hy] = headingVec;
    return side === 'L' ? [hy, -hx] : [-hy, hx];
  }
  function showEmph(c, headingVec, side) {
    const [vx, vy] = sideVec(headingVec, side);
    const xs = c.tiles.map((tt) => tt[0]);
    const ys = c.tiles.map((tt) => tt[1]);
    const x0 = Math.min(...xs) * TILE;
    const x1 = (Math.max(...xs) + 1) * TILE;
    const y0 = Math.min(...ys) * TILE;
    const y1 = (Math.max(...ys) + 1) * TILE;
    const len = AHEAD_TILES * TILE;
    let rect;
    let away;
    if (vy < 0) { rect = [x0, y0 - OVERHANG - len, x1 - x0, len]; away = 'n'; }
    else if (vy > 0) { rect = [x0, y1 + OVERHANG, x1 - x0, len]; away = 's'; }
    else if (vx < 0) { rect = [x0 - OVERHANG - len, y0, len, y1 - y0]; away = 'w'; }
    else { rect = [x1 + OVERHANG, y0, len, y1 - y0]; away = 'e'; }
    // keep the band inside the map (the street runs on off screen)
    const ex0 = Math.max(0, rect[0]), ey0 = Math.max(0, rect[1]);
    put(emph, ex0, ey0, Math.min(W, rect[0] + rect[2]) - ex0, Math.min(H, rect[1] + rect[3]) - ey0);
    emph.dataset.away = away;
    emph.dataset.on = 'yes';
  }
  const hideEmph = () => { emph.dataset.on = 'no'; };

  /* ----- feedback ----- */
  function mistake(rule) {
    root.dataset.rule = rule;
    if (!firstRule) firstRule = rule;
    ctx.sfx('wrong');
    say(errKey(rule)).catch(() => {});
  }
  const setPrompt = (key) => { promptKey = key; };

  /* ================= one mission ================= */
  async function runMission(i, round, prevMode) {
    const m = session.missions[i];
    sim.mission = m;
    const foot = m.mode === 'foot';
    const graph = foot ? walkGraph : driveGraph;
    const place = PLACES.find((p) => p.id === m.to);
    firstRule = null;

    /* reset the scene */
    ctx.stage.append(root);
    setFit();
    clearCars();
    clearWalker();
    closePop();
    hideEmph();
    if (guide) { guide.el.remove(); guide = null; }
    job = null;
    waiter = null;
    sim.running = false;
    sim.vt = 0;
    sim.offsets = { ...m.offsets };
    sim.cross = null;
    sim.pedGuide = null;
    sim.carPed = null;
    sim.nextSpawn = 3000 + rng() * 2000;
    dockOff();
    looks = newLooks();
    paintPips();
    Object.assign(root.dataset, { mission: String(i), mode: m.mode, goal: m.to, guide: m.guide, crossing: '', light: '', rule: '', danger: '0', pedon: '0', phase: 'intro' });
    for (const el of placeEls.values()) el.classList.remove('is-goal', 'is-open');
    placeEls.get(m.to).classList.add('is-goal');

    /* the route as a path */
    const { pts, idx } = buildPoints(graph, m.route);
    const path = makePath(pts, foot ? TILE * 0.24 : TILE * 0.4);
    const nodeS = idx.map((k) => path.cum[k]);
    sim.nodeS = nodeS;
    const lightAt = new Map(m.lights.map((l) => [l.index, l]));
    const sOf = (k) => (!foot && lightAt.has(k) ? Math.max(0, nodeS[k] - STOP_SHIFT) : nodeS[k]);

    /* events along the way, in order */
    const events = [];
    for (const d of m.decisions) events.push({ s: sOf(d.index), order: 0, kind: 'decide', d });
    if (foot) {
      for (const st of m.stops) events.push({ s: nodeS[st.kerbIndex], order: 1, kind: 'kerb', stop: st });
    } else {
      for (const l of m.lights) events.push({ s: sOf(l.index), order: 1, kind: 'carlight', l });
      for (const pe of m.pedEvents) {
        const c = crossingById(pe.crossing);
        const keys = c.lanes.map((ln) => cellKey(ln.tile[0], ln.tile[1], ln.dir));
        const k = m.route.findIndex((n) => keys.includes(n));
        if (k < 0) continue;
        events.push({ s: Math.max(0, nodeS[k] - (TILE / 2 + OVERHANG + HOLD_MARGIN + CAR_LEN / 2)), order: 2, kind: 'carzebra', pe, c });
        sim.carPed = { pe, trigger: nodeS[k] - pe.tiles * TILE };
      }
    }
    events.sort((a, b) => a.s - b.s || a.order - b.order);

    /* traffic */
    const routeTiles = new Set(m.tiles.map((tt) => `${tt[0]},${tt[1]}`));
    sim.lanesOpen = foot ? lanes : lanes.filter((l) => !l.tiles.some((tt) => routeTiles.has(`${tt[0]},${tt[1]}`)));
    sim.ambientMax = foot ? 3 : 2;
    planTraffic(m);
    spawnPlanned();
    seedAmbient(foot ? 2 : 2);

    /* the guide, the bubble */
    guide = makeGuide(m, path);
    placeBubbleAt(place);
    showBubble(pic(place.icon, 'city-bubble__pic'));

    /* the mission lines */
    const lines = [];
    if (i === 0 && session.start !== 'home') lines.push(`city.from.${session.start}`);   // after city.intro: where we are now
    if (i === 0 || m.mode !== prevMode) lines.push(foot ? KEYS.foot : KEYS.car);
    lines.push(m.goKey);
    setPrompt(m.goKey);
    ctx.setHear(() => { say(promptKey).catch(() => {}); });
    await guard(round.say(lines[0]));
    for (const key of lines.slice(1)) await say(key);
    await wait(250);

    /* off we go */
    sim.running = true;
    for (const ev of events) {
      setPhase('moving');
      await guard(moveTo(ev.s, foot ? WALK : DRIVE));
      if (ev.kind === 'decide') await decide(ev, m, graph);
      else if (ev.kind === 'kerb') await kerb(ev, m);
      else if (ev.kind === 'carlight') await carLight(ev, m);
      else if (ev.kind === 'carzebra') await carZebra(ev);
    }
    setPhase('moving');
    await guard(moveTo(path.total, foot ? WALK : DRIVE));

    /* arrival */
    await arrive(m, place, round, i === session.missions.length - 1);
  }

  /* ----- which way? ----- */
  async function decide(ev, m, graph) {
    const foot = m.mode === 'foot';
    setPhase('decide');
    sim.thinkLeft = CFG.thinkMs;
    root.dataset.rule = '';
    const opts = ev.d.options.map((o) => ({ ...o, dir: arrowDir(m.mode, ev.d.node, o) }));
    buildPop(opts, { x: guide.x, y: guide.y });
    const pick = pop.querySelectorAll('.city-arrow');
    focus.set(pick[Math.floor(rng() * pick.length)], true);
    setPrompt(KEYS.askWay);
    say(KEYS.askWay).catch(() => {});
    for (;;) {
      const a = await guard(nextAction());
      if (a.type !== 'arrow' || a.btn.getAttribute('aria-disabled') === 'true') continue;
      const res = judgeWay(graph, ev.d.node, a.opt.to, m.goal);
      if (res.ok) {
        ctx.sfx('tap');
        root.dataset.rule = '';
        closePop();
        if (foot) guide.face = null;
        return;
      }
      a.btn.classList.add('is-wrong');
      a.btn.setAttribute('aria-disabled', 'true');
      mistake(res.rule);
      const rest = Array.from(pop.querySelectorAll('.city-arrow')).filter((b) => b.getAttribute('aria-disabled') !== 'true');
      if (rest.length) focus.set(rest[0], true);   // stay on the arrows, never jump to the top bar
    }
  }

  /* ----- on foot at a crossing ----- */
  const sideOfCar = (c, headingVec, car) => {
    const centre = crossingCentre(c);
    const dx = car.x * TILE - centre.x;
    const dy = car.y * TILE - centre.y;
    const [lx, ly] = sideVec(headingVec, 'L');
    return dx * lx + dy * ly > 0 ? 'L' : 'R';
  };
  async function kerb(ev, m) {
    const c = crossingById(ev.stop.crossing);
    const zebra = c.kind === 'zebra';
    const a = parseNode(m.route[ev.stop.kerbIndex]);
    const b = parseNode(m.route[ev.stop.kerbIndex + 1]);
    if (!zebra) meetLight(c.light, m);
    const headingVec = [Math.sign(b.x - a.x), Math.sign(b.y - a.y)];
    guide.face = angleOfVec(headingVec[0], headingVec[1]);
    sim.cross = c;
    root.dataset.crossing = c.id;
    root.dataset.light = c.light || '';
    root.dataset.rule = '';
    looks = newLooks();
    setPhase(zebra ? 'kerb' : 'light');
    dockOn({ mode: 'foot', looks: zebra });
    const key = zebra ? (zebraAsked ? KEYS.askZebraShort : KEYS.askZebra) : KEYS.askFootLight;
    if (zebra) zebraAsked = true;
    setPrompt(key);
    say(key).catch(() => {});
    const warned = new Set();
    for (;;) {
      const act = await guard(nextAction());
      if (act.type === 'look' && zebra) {
        looks = addLook(looks, act.side);
        paintPips();
        ctx.sfx('tap');
        guide.lookTarget = sideVec(headingVec, act.side);
        showEmph(c, headingVec, act.side);
        const moving = carsNear(carsForLogic(), c).filter((x) => x.moving);
        const onSide = moving.filter((x) => sideOfCar(c, headingVec, x) === act.side);
        if (onSide.length) {
          if (!warned.has('car')) { warned.add('car'); say(KEYS.lookCar).catch(() => {}); }
        } else if (looksComplete(looks) && !moving.length) {
          say(KEYS.lookClear).catch(() => {});
        }
      } else if (act.type === 'go') {
        const res = judgeFootGo({
          kind: c.kind,
          ped: zebra ? null : stateOf(c.light),
          looks,
          carsNear: zebra ? carsNear(carsForLogic(), c) : [],
        });
        if (res.ok) {
          ctx.sfx('tap');
          say(KEYS.okGo).catch(() => {});
          root.dataset.rule = '';
          dockOff();
          hideEmph();
          guide.lookTarget = [0, 0];
          sim.cross = null;
          root.dataset.danger = '0';
          const leave = m.route.findIndex((n, k) => k > ev.stop.kerbIndex && edgeBetween(walkGraph, m.route[k - 1], n).leave === c.id);
          sim.pedGuide = { id: c.id, sEnd: sim.nodeS[leave] };
          guide.face = null;
          return;
        }
        nope(goBtn);
        mistake(res.rule);
        if (res.resetLooks) {
          looks = newLooks();
          paintPips();
          guide.lookTarget = [0, 0];
          hideEmph();
        }
      }
    }
  }

  /* ----- the first light of each kind in a session is always met red (or flashing, on foot): thinking time earlier in the
     mission shifts the virtual clock, so when the guide arrives and the light shows something else, the whole group is re-phased ----- */
  const metFirst = { ped: false, car: false };
  function meetLight(lightId, m) {
    const l = LIGHT_BY_ID.get(lightId);
    if (!l || metFirst[l.kind]) return;
    metFirst[l.kind] = true;
    const planned = (m.mustMeet || []).find((x) => x.light === lightId);
    const want = l.kind === 'car' ? 'red' : (planned ? planned.state : (Math.random() < 0.5 ? 'red' : 'flash'));
    if (stateOf(lightId) === want) return;
    // a ped light also accepts the other waiting state (flash / red), only green is replaced
    if (l.kind === 'ped' && stateOf(lightId) !== 'green') return;
    sim.offsets[l.group] = offsetForState(l, want, sim.vt, Math.random, CFG);
  }

  /* ----- by car ----- */
  async function carLight(ev, m) {
    meetLight(ev.l.light, m);
    setPhase('carlight');
    root.dataset.rule = '';
    root.dataset.crossing = '';
    root.dataset.light = ev.l.light;
    dockOn({ mode: 'car', looks: false });
    setPrompt(KEYS.askCarLight);
    say(KEYS.askCarLight).catch(() => {});
    for (;;) {
      const act = await guard(nextAction());
      if (act.type !== 'go') continue;
      const res = judgeCarGo({ light: stateOf(ev.l.light) });
      if (res.ok) { carGoes(); return; }
      nope(goBtn);
      mistake(res.rule);
      creep();
    }
  }
  async function carZebra(ev) {
    if (!pedOn(ev.pe.crossing)) return;
    setPhase('carzebra');
    root.dataset.rule = '';
    root.dataset.crossing = ev.pe.crossing;
    sim.cross = ev.c;
    dockOn({ mode: 'car', looks: false });
    setPrompt(KEYS.askCarZebra);
    say(KEYS.askCarZebra).catch(() => {});
    for (;;) {
      const act = await guard(nextAction());
      if (act.type !== 'go') continue;
      const res = judgeCarGo({ pedestrianOnZebra: pedOn(ev.pe.crossing) });
      if (res.ok) { sim.cross = null; root.dataset.pedon = '0'; carGoes(); return; }
      nope(goBtn);
      mistake(res.rule);
      creep();
    }
  }
  function carGoes() {
    ctx.sfx('tap');
    say(KEYS.okGo).catch(() => {});
    root.dataset.rule = '';
    root.dataset.crossing = '';
    root.dataset.light = '';
    dockOff();
  }
  // a car that is told to wait only creeps a few pixels and brakes again, softly
  function creep() {
    if (!guide || reduced()) return;
    guide.offTarget = 14;
    ctx.later(() => { if (guide) guide.offTarget = 0; }, 260);
  }

  /* ----- arrival ----- */
  async function arrive(m, place, round, last) {
    setPhase('arrive');
    sim.cross = null;
    dockOff();
    hideEmph();
    root.dataset.crossing = '';
    root.dataset.rule = '';
    const el = placeEls.get(m.to);
    el.classList.add('is-open');
    ctx.sfx('pop');
    if (m.mode === 'foot') {
      const toward = place.doorSide === 's' ? 'N' : 'S';
      guide.face = DIR_ANGLE[toward];
      guide.offTarget = DOOR_STEP;
      guide.el.classList.add('is-leaving');
    }
    await wait(reduced() ? 200 : 700);
    const portrait = pic(`guide-${m.guide}-happy`, 'city-bubble__pic city-bubble__pic--guide');
    bubble.dataset.on = 'no';
    await wait(reduced() ? 50 : 260);
    showBubble(portrait);
    bubble.classList.add('is-happy');
    const key = recapKey(m, firstRule);
    setPrompt(key);
    ctx.setHear(() => { say(promptKey).catch(() => {}); });
    await say(key);
    if (last) {
      setPhase('end');
      setPrompt(KEYS.end);
      await say(KEYS.end);
    }
    await wait(300);
    round.answer(true, bubble);
  }

  /* ----- run ----- */
  let prevMode = null;
  function run() {
    sim.raf = requestAnimationFrame(frame);
    ctx.runRounds(session.missions.length, (i, round) => {
      bubble.classList.remove('is-happy');
      const was = prevMode;
      prevMode = session.missions[i].mode;
      runMission(i, round, was).catch((e) => { if (e !== STALE) console.error(e); });
    });
  }

  function destroy() {
    dead = true;
    cancelAnimationFrame(sim.raf);
    if (observer) observer.disconnect();
    waiter = null;
    job = null;
    root.remove();
  }
  return { run, destroy };
}

/* ---------- start / stop ---------- */
function start(ctx) {
  const gen = ++generation;
  if (teardown) teardown();
  teardown = null;
  const screen = ctx.stage.closest('.screen');
  if (screen) screen.classList.add('screen--city');
  Promise.all(INLINE_NAMES().map((n) => fetchSvg(inlineUrl(n)))).then(() => {
    if (gen !== generation) return;
    const game = createGame(ctx, gen);
    teardown = game.destroy;
    game.run();
  });
}

function stop() {
  generation += 1;
  if (teardown) teardown();
  teardown = null;
}

registerGame({
  id: 'city',
  nameKey: 'city.name',
  introKey: 'city.intro',
  icon: TILE_ICON,
  color: 'sky',
  levels: [LEVELS[0], LEVELS[0], LEVELS[0]],   // only star 1 is built: all three tiles play it for now
  assets: { images: artNames().map((n) => `${ART}${n}.svg`), sounds: [] },
  start,
  stop,
});
