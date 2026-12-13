/* dino.js: Dinosaur Detective (docs/games/dinosaur-detective.md). Rendering and flow; the rules are in dino-logic.js.

   One round = one creature (mode A) or one mixed dig of 2-3 creatures (mode B, when two distinguishable creatures
   have art; until then level 3 plays mode A at the level-3 settings, see planSession).
   Phases of a round, all on one .dino element:
     dig       sand tiles; bone tips peek per level; every press clears a tile; found pieces fly to the tray
     clean     the tray is enlarged; each press on a piece is one brush stroke through the dirt stages
     assemble  museum board(s) with the piece shadows; 1st press picks a piece, 2nd press places it;
               turn / flip buttons at the tray; wrong places never fail: gentle sound, spoken hint, piece stays in the tray
     reveal    skeleton -> crossfade to the life look, name, size, fact -> museum photo -> next
   Everything spoken goes through ctx.say / round.say (keys only). Input arrives as clicks on [data-nav] elements,
   delivered by the core (choose / tap); the game only moves focus with focus.set (to the nearest remaining target of its own, never the top bar).

   Art: assets/dino/<id>-skeleton.svg is fetched and inlined once into a hidden host. Each piece group is wrapped
   in copies of its ancestors (transforms and paint attributes), measured with getBBox in the shared viewBox
   (that is the slot geometry: nothing is hand-entered), and drawn anywhere with <use>. dirt.svg's filters are inlined
   into the same host, because Chrome ignores filter:url(file.svg#id) for external files.
*/
import { registerGame } from '../core/registry.js';
import * as focus from '../core/focus.js';
import { h, icon, prefersReducedMotion } from '../core/ui.js';
import { LEVELS, ART, DRAWN, creatureById } from './dino-data.js';
import {
  planSession, piecesFor, makeDigSite, wiggleCandidate, hintSlot, initialOrientations, turn, flip, canPlace,
  mixedHint, cleanStages, pieceFit, dirtVariant,
} from './dino-logic.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const STALE = { stale: true };         // thrown by guarded awaits after the child left
const FLY_MS = 650;
const FOUND_PAUSE_MS = 900;
const PAD = 6;                         // viewBox units around a piece so its edge stroke is never clipped
const RECENT_KEEP = 6;

let generation = 0;                    // bumped when a game starts or stops: old async flows see they are stale
const recent = [];                     // creature ids played this visit (memory only, never stored)

const svgEl = (tag, attrs = {}, ...kids) => {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.append(...kids);
  return el;
};
const html = (markup) => {
  const tpl = document.createElement('template');
  tpl.innerHTML = markup.trim();
  return tpl.content.firstElementChild;
};

/* ---------- small icons (pictures only) ---------- */
const ICONS = {
  turn: `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M80 52 A30 30 0 1 1 64 25" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round"/><path d="M50 6 L78 24 L52 44 Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/></svg>`,
  flip: `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M42 24 V76 H12 Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/><path d="M58 24 V76 H88 Z" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/><path d="M50 14 V86" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/></svg>`,
  brush: `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(38 50 50)"><rect x="44" y="4" width="12" height="46" rx="6" fill="var(--c-ink)"/><rect x="36" y="48" width="28" height="12" rx="4" fill="var(--c-ink-soft)"/><path d="M35 60 H65 L62 88 Q50 95 38 88 Z" fill="var(--c-sun-deep)"/></g></svg>`,
  bone: `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(-38 50 50)" fill="currentColor"><rect x="22" y="41" width="56" height="18" rx="6"/><circle cx="21" cy="39" r="12"/><circle cx="21" cy="61" r="12"/><circle cx="79" cy="39" r="12"/><circle cx="79" cy="61" r="12"/></g></svg>`,
  tip: `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(-32 50 50)"><rect x="2" y="38" width="64" height="24" rx="12"/><circle cx="70" cy="34" r="18"/><circle cx="70" cy="66" r="18"/></g></svg>`,
  rock: `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M12 78 Q8 50 30 34 Q46 20 66 30 Q92 42 88 78 Q50 90 12 78 Z"/></svg>`,
};
const iconEl = (name) => html(ICONS[name]);
const boneIcon = () => iconEl('bone');

/* ---------- art: fetch, inline, measure ---------- */
const host = (() => {
  let el = null;
  return () => {
    el = el && el.isConnected ? el : document.getElementById('dino-art');
    if (!el) {
      el = h('div', { id: 'dino-art', 'aria-hidden': 'true' });
      document.body.append(el);
    }
    return el;
  };
})();

let dirtPromise = null;
function loadDirt() {
  if (!dirtPromise) {
    dirtPromise = fetch('assets/dino/dirt.svg')
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error('dirt'))))
      .then((text) => {
        const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
        host().append(document.importNode(doc.documentElement, true));
        return true;
      })
      .catch(() => false);   // no dirt: pieces simply show clean, the game still plays
  }
  return dirtPromise;
}

const artCache = new Map();

function pieceNames(creature) {
  return [...creature.pieces.l1, ...creature.pieces.l2].map((p) => p.id);
}

function makeArt(id, vb, boxes) {
  return { id, vbW: vb[2], vbH: vb[3], boxes, wid: (name) => `dinow-${id}-${name}` };
}

// The real art. Returns null when anything is missing, then the fallback shapes are used.
async function buildArt(creature) {
  const id = creature.id;
  let root;
  try {
    const res = await fetch(creature.skeleton);
    if (!res.ok) return null;
    const doc = new DOMParser().parseFromString(await res.text(), 'image/svg+xml');
    root = doc.documentElement;
    if (root.nodeName !== 'svg' || !root.getAttribute('viewBox')) return null;
  } catch (e) {
    return null;
  }
  const vb = root.getAttribute('viewBox').trim().split(/\s+/).map(Number);
  const prefix = `dino-${id}-`;
  for (const el of root.querySelectorAll('[id]')) el.setAttribute('id', prefix + el.getAttribute('id'));
  for (const el of root.querySelectorAll('[href]')) {
    const v = el.getAttribute('href');
    if (v.startsWith('#')) el.setAttribute('href', `#${prefix}${v.slice(1)}`);
  }
  const defs = svgEl('defs');
  const master = svgEl('svg', { viewBox: vb.join(' '), width: vb[2], height: vb[3] }, defs);
  const names = ['body-outline', 'full-bones', 'board', ...pieceNames(creature)];
  for (const name of names) {
    const el = root.querySelector(`[id="${prefix}${name}"]`);
    if (!el) return null;
    const chain = [];
    for (let p = el.parentNode; p && p !== root; p = p.parentNode) chain.unshift(p);
    const wrapper = svgEl('g', { id: `dinow-${id}-${name}` });
    let cur = wrapper;
    for (const anc of chain) {
      const copy = document.importNode(anc, false);   // shallow: keeps transform and paint attributes only
      copy.removeAttribute('id');
      copy.removeAttribute('display');
      cur.append(copy);
      cur = copy;
    }
    if (name === 'board') {
      // The file's board is two <use> of the body outline with their own fill/stroke, but the outline group carries its
      // own fill attribute, which wins over the use's fill="none": the dashed layer would paint solid. So each layer
      // gets its own copy of the outline without that fill and takes its paint from the layer.
      const outline = root.querySelector(`[id="${prefix}body-outline"]`);
      for (const layer of el.querySelectorAll('use')) {
        const g = svgEl('g');
        for (const attr of Array.from(layer.attributes)) if (!/href$/.test(attr.name)) g.setAttribute(attr.name, attr.value);
        const own = document.importNode(outline, true);
        own.removeAttribute('fill');
        own.removeAttribute('id');
        g.append(own);
        cur.append(g);
      }
    } else {
      const own = document.importNode(el, true);
      own.removeAttribute('display');
      cur.append(own);
    }
    defs.append(wrapper);
  }
  host().append(master);
  const boxes = {};
  for (const name of pieceNames(creature)) {
    const use = svgEl('use', { href: `#dinow-${id}-${name}` });
    master.append(use);
    const b = use.getBBox();
    use.remove();
    if (!(b.width > 0 && b.height > 0)) { master.remove(); return null; }
    boxes[name] = { x: b.x - PAD, y: b.y - PAD, w: b.width + PAD * 2, h: b.height + PAD * 2 };
  }
  return makeArt(id, vb, boxes);
}

// Plain rounded shapes in a row, so the game still plays if a skeleton file cannot be loaded.
function fallbackArt(creature) {
  const id = creature.id;
  const vb = [0, 0, 1000, 324];
  const defs = svgEl('defs');
  const master = svgEl('svg', { viewBox: vb.join(' '), width: 1000, height: 324 }, defs);
  const shape = (name, x, y, w, hh, dashed) => {
    const rect = svgEl('rect', { x, y, width: w, height: hh, rx: 36 });
    rect.style.fill = dashed ? 'none' : 'var(--c-line)';
    rect.style.stroke = 'var(--c-ink-soft)';
    rect.style.strokeWidth = '8';
    if (dashed) rect.setAttribute('stroke-dasharray', '30 20');
    defs.append(svgEl('g', { id: `dinow-${id}-${name}` }, rect));
  };
  const boxes = {};
  for (const set of ['l1', 'l2']) {
    const list = creature.pieces[set];
    list.forEach((p, i) => {
      const w = 1000 / list.length;
      boxes[p.id] = { x: i * w + 12, y: 40, w: w - 24, h: 244 };
      shape(p.id, boxes[p.id].x + PAD, boxes[p.id].y + PAD, boxes[p.id].w - PAD * 2, boxes[p.id].h - PAD * 2, false);
    });
  }
  shape('body-outline', 20, 40, 960, 244, false);
  shape('full-bones', 20, 40, 960, 244, false);
  shape('board', 20, 40, 960, 244, true);
  host().append(master);
  return makeArt(id, vb, boxes);
}

function loadArt(creature) {
  if (!artCache.has(creature.id)) {
    artCache.set(creature.id, buildArt(creature).catch(() => null).then((art) => art || fallbackArt(creature)));
  }
  return artCache.get(creature.id);
}

const imageOk = (url) => new Promise((resolve) => {
  const img = new Image();
  img.onload = () => resolve(true);
  img.onerror = () => resolve(false);
  img.src = url;
});

/* ---------- figures: a piece drawn anywhere ---------- */
function pieceSvg(art, name) {
  const b = art.boxes[name];
  const svg = svgEl('svg', { viewBox: `${b.x} ${b.y} ${b.w} ${b.h}`, 'aria-hidden': 'true' });
  svg.append(svgEl('use', { href: `#${art.wid(name)}` }));
  return svg;
}

function setDirt(item, stage) {
  const use = item.svg.querySelector('use');
  if (stage) use.setAttribute('filter', `url(#dirt-${stage}-${item.variant})`);
  else use.removeAttribute('filter');
}

// Tray figure: sized and turned by custom properties (see css/dino.css).
function layoutFigure(item) {
  const { tw, fw, fh } = pieceFit(item.ar, item.view.spin);
  item.tile.style.setProperty('--tw', tw.toFixed(3));
  item.fig.style.setProperty('--fw', fw.toFixed(3));
  item.fig.style.setProperty('--fh', fh.toFixed(3));
  item.fig.style.setProperty('--rot', `${item.view.spin}deg`);
  item.fig.style.setProperty('--flip', item.view.mirrored ? '-1' : '1');
}

/* ---------- one play-through ---------- */
function start(ctx) {
  const gen = ++generation;
  const alive = () => gen === generation;
  const guard = async (promise) => {
    const value = await promise;
    if (!alive()) throw STALE;
    return value;
  };
  const wait = (ms) => guard(ctx.wait(ms));
  const say = (key) => guard(ctx.say(key));
  const cfg = LEVELS[ctx.level - 1];
  const rng = Math.random;
  const plan = planSession(ctx.level, rng, recent);

  ctx.stage.append(h('div', { class: 'dino-loading', 'aria-hidden': 'true' }, h('span'), h('span'), h('span')));

  const loaded = Promise.all([loadDirt(), ...plan.creatures.map(loadArt)])
    .catch(() => Promise.all([false, ...plan.creatures.map((c) => fallbackArt(c))]));   // never hang on the loading dots
  loaded.then((results) => {
    if (!alive() || !plan.sets.length) return;
    const arts = {};
    plan.creatures.forEach((c, i) => { arts[c.id] = results[i + 1]; });
    plan.creatures.forEach((c) => { recent.push(c.id); });
    recent.splice(0, Math.max(0, recent.length - RECENT_KEEP));
    ctx.runRounds(plan.sets.length, (i, round) => {
      playSet(plan.sets[i], round, arts).catch((e) => { if (e !== STALE) throw e; });
    });
  });

  /* One round: the whole flow for a set of creatures. The DOM for the dig phase is built synchronously, so the core
     can focus its first tile right after this function returns. */
  function playSet(set, round, arts) {
    const mixed = plan.mode === 'B';
    const pieces = set.flatMap((c) => piecesFor(c, cfg.pieceSet));
    const orients = initialOrientations(ctx.level, pieces.length, rng);
    const items = pieces.map((piece, i) => {
      const art = arts[piece.creatureId];
      const box = art.boxes[piece.id];
      return {
        piece: { ...piece, ...orients[i] },
        art,
        ar: box.w / box.h,
        variant: dirtVariant(i),
        view: { spin: 0, mirrored: false },
        brushed: 0,
        clean: false,
        placed: false,
        tries: 0,
        tile: null,
        fig: null,
        svg: null,
      };
    });
    const site = makeDigSite(pieces, rng, { cols: cfg.cols, rows: cfg.rows, rocks: cfg.rocks, peek: cfg.peek });

    const root = h('div', { class: 'dino', dataset: { phase: 'dig', many: items.length > 6 ? 'yes' : 'no' } });
    const main = h('div', { class: 'dino__main' });
    const tray = h('div', { class: 'dino__tray' });
    const trayPieces = h('div', { class: 'dino__pieces' });
    tray.append(trayPieces);
    root.append(main, tray);
    ctx.stage.append(root);

    /* ----- dig ----- */
    const bays = items.map(() => h('span', { class: 'dino-bay', 'aria-hidden': 'true' }));
    trayPieces.append(...bays);
    const field = h('div', { class: 'dino-field', style: `--cols:${cfg.cols};--rows:${cfg.rows}` });
    const tiles = new Map();
    for (let row = 0; row < cfg.rows; row++) {
      for (let col = 0; col < cfg.cols; col++) {
        const placed = site.pieces.findIndex((p) => p.col === col && p.row === row);
        const rock = site.rocks.some((r) => r.col === col && r.row === row);
        const info = { col, row, item: placed >= 0 ? items[placed] : null, spot: placed >= 0 ? site.pieces[placed] : null, rock, open: false };
        const inner = h('span', { class: 'dino-dig__inner' });
        if (info.spot && info.spot.peek) {
          const fx = (info.spot.x * cfg.cols) % 1;
          const fy = (info.spot.y * cfg.rows) % 1;
          const tip = h('span', { class: 'dino-dig__tip', style: `left:${(fx * 60 + 20).toFixed(1)}%;top:${(fy * 60 + 20).toFixed(1)}%` }, iconEl('tip'));
          inner.append(tip);
        }
        if (rock) inner.append(h('span', { class: 'dino-dig__rock' }, iconEl('rock')));
        info.el = h('button', {
          class: 'btn dino-dig',
          dataset: { nav: '', ...(tiles.size === 0 ? { autofocus: '' } : {}) },
          style: `grid-column:${col + 1};grid-row:${row + 1}`,
          onclick: () => dig(info),
        }, inner);
        info.inner = inner;
        tiles.set(`${col},${row}`, info);
        field.append(info.el);
      }
    }
    main.append(field);
    main.style.setProperty('--main-ar', String(cfg.cols / cfg.rows));   // portrait: the block is as tall as its content
    round.say('dino.dig');

    let found = 0;
    let arrived = 0;
    let emptyStreak = 0;
    let wiggling = null;
    const opened = [];
    let digDone = null;
    const digFinished = new Promise((resolve) => { digDone = resolve; });

    // After a tile or piece stops being a target, focus the nearest remaining target of this game (never the top bar).
    function refocusNear(from) {
      const here = from.getBoundingClientRect();
      const cx = here.left + here.width / 2;
      const cy = here.top + here.height / 2;
      let best = null;
      let bestDist = Infinity;
      for (const el of focus.list()) {
        if (!root.contains(el)) continue;
        const r = el.getBoundingClientRect();
        const d = Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy);
        if (d < bestDist) { bestDist = d; best = el; }
      }
      if (best) focus.set(best, true);
    }

    function clearWiggle() {
      if (wiggling) wiggling.el.classList.remove('is-wiggle');
      wiggling = null;
    }

    function dig(info) {
      if (info.open || root.dataset.phase !== 'dig') return;
      info.open = true;
      opened.push({ col: info.col, row: info.row });
      info.el.classList.add('is-open');
      info.el.setAttribute('aria-disabled', 'true');
      clearWiggle();
      if (info.item) {
        emptyStreak = 0;
        foundPiece(info);
      } else {
        ctx.sfx('tap');
        emptyStreak += 1;
        ctx.say('dino.empty');
        const hint = wiggleCandidate(site, opened, emptyStreak, rng);
        if (hint) {
          wiggling = tiles.get(`${hint.col},${hint.row}`);
          if (wiggling) {
            wiggling.el.classList.remove('is-wiggle');
            void wiggling.el.offsetWidth;   // restart the animation if the same tile is picked again
            wiggling.el.classList.add('is-wiggle');
          }
        }
      }
      refocusNear(info.el);
    }

    async function foundPiece(info) {
      const item = info.item;
      ctx.sfx('pop');
      item.svg = pieceSvg(item.art, item.piece.id);
      setDirt(item, cleanStages(cfg.brushes)[0]);
      const lump = h('span', { class: 'dino-dig__piece' }, item.svg);
      info.inner.append(lump);
      ctx.say('dino.found');
      const index = found;
      found += 1;
      await wait(FOUND_PAUSE_MS);
      // build the tray tile, hide it, fly a copy of the lump there, then show it
      item.fig = h('span', { class: 'dino-fig' }, lump.firstChild.cloneNode(true));
      item.svg = item.fig.firstChild;
      item.tile = h('button', { class: 'btn dino-tile is-arriving', dataset: { piece: item.piece.key }, 'aria-label': ctx.t(item.piece.hint) }, item.fig, h('span', { class: 'dino-tile__brush' }, iconEl('brush')));
      item.tile.addEventListener('click', () => onTray(item));
      layoutFigure(item);
      bays[index].replaceWith(item.tile);
      await flyTo(lump, item.tile);
      item.tile.classList.remove('is-arriving');
      info.el.classList.add('is-emptied');
      lump.remove();
      arrived += 1;
      if (arrived === items.length) digDone();
    }

    async function flyTo(from, to) {
      if (prefersReducedMotion() || !from.animate) return;
      const a = from.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      const clone = from.cloneNode(true);
      clone.classList.add('dino-fly');
      clone.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
      document.body.append(clone);   // not inside the stage: its entrance animation would make it the fixed-position origin
      const dx = b.left + b.width / 2 - (a.left + a.width / 2);
      const dy = b.top + b.height / 2 - (a.top + a.height / 2);
      const scale = Math.min(b.width / a.width, b.height / a.height);
      const anim = clone.animate([
        { transform: 'translate(0, 0) scale(1)' },
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
      ], { duration: FLY_MS, easing: 'cubic-bezier(0.3, 0.7, 0.3, 1)', fill: 'forwards' });
      // the clone lives outside the session, so it removes itself even if the child leaves mid-flight
      anim.onfinish = () => clone.remove();
      setTimeout(() => clone.remove(), FLY_MS + 400);
      await wait(FLY_MS);
      clone.remove();
    }

    /* ----- clean ----- */
    const stages = cleanStages(cfg.brushes);
    let cleanDone = null;
    const cleanFinished = new Promise((resolve) => { cleanDone = resolve; });

    function onBrush(item) {
      if (item.clean || root.dataset.phase !== 'clean') return;
      item.brushed += 1;
      ctx.sfx('tap');
      item.tile.classList.remove('is-brushing');
      void item.tile.offsetWidth;
      item.tile.classList.add('is-brushing');
      if (item.brushed >= cfg.brushes) {
        item.clean = true;
        setDirt(item, null);
        item.tile.classList.add('is-clean');
        item.tile.setAttribute('aria-disabled', 'true');
        ctx.sfx('pop');
        ctx.say('dino.clean-done');
        if (items.every((it) => it.clean)) cleanDone();
        else refocusNear(item.tile);
      } else {
        setDirt(item, stages[item.brushed]);
      }
    }

    /* ----- assemble ----- */
    let held = null;
    let lastItem = null;
    let assembled = null;
    const assembledPromise = new Promise((resolve) => { assembled = resolve; });
    const slots = [];
    const boards = [];
    let turnBtn = null;
    let flipBtn = null;

    function buildBoards() {
      const wrap = h('div', { class: 'dino-boards', dataset: { count: String(set.length) } });
      for (const creature of set) {
        const art = arts[creature.id];
        const plane = h('div', { class: 'dino-board__plane', style: `--ar:${art.vbW / art.vbH}` },
          svgEl('svg', { viewBox: `0 0 ${art.vbW} ${art.vbH}`, 'aria-hidden': 'true' }, svgEl('use', { href: `#${art.wid('board')}` })));
        for (const item of items.filter((it) => it.piece.creatureId === creature.id)) {
          const b = art.boxes[item.piece.id];
          const slot = { creatureId: creature.id, id: item.piece.id, item, filled: false };
          const shadow = h('span', { class: 'dino-slot__shadow' }, pieceSvg(art, item.piece.id));
          const real = h('span', { class: 'dino-slot__piece' }, pieceSvg(art, item.piece.id));
          slot.el = h('button', {
            class: 'btn dino-slot',
            dataset: { nav: '', piece: item.piece.key },
            'aria-label': ctx.t(item.piece.hint),
            style: `left:${(b.x / art.vbW) * 100}%;top:${(b.y / art.vbH) * 100}%;width:${(b.w / art.vbW) * 100}%;height:${(b.h / art.vbH) * 100}%`,
            onclick: () => onSlot(slot),
          }, shadow, real);
          slot.area = b.w * b.h;
          slots.push(slot);
          plane.append(slot.el);
        }
        // overlapping boxes: the smaller piece lies on top, so a press inside both picks the more specific one
        const mine = slots.filter((sl) => sl.creatureId === creature.id).sort((a, b) => b.area - a.area);
        mine.forEach((sl, rank) => sl.el.style.setProperty('--z', String(rank + 2)));
        const board = h('div', { class: 'dino-board', style: `--ar:${art.vbW / art.vbH}` }, plane);
        boards.push(board);
        wrap.append(board);
      }
      return wrap;
    }

    function setHeld(item) {
      if (held) held.tile.classList.remove('is-held');
      held = item;
      if (item) item.tile.classList.add('is-held');
      boards.forEach((b) => { b.dataset.held = item ? 'yes' : 'no'; });
    }

    function onTray(item) {
      const phase = root.dataset.phase;
      if (phase === 'clean') { onBrush(item); return; }
      if (phase !== 'assemble' || item.placed) return;
      lastItem = item;
      if (held === item) { setHeld(null); ctx.sfx('tap'); return; }
      setHeld(item);
      ctx.sfx('tap');
      const needsTurn = !cfg.tolerant && (item.piece.rotation % 360 !== 0 || item.piece.mirrored);
      if (needsTurn) ctx.say(item.piece.mirrored ? 'dino.flip' : 'dino.turn');
      const target = slots.find((s) => !s.filled);
      if (target) focus.set(target.el, true);
    }

    function pulse(slot) {
      slot.el.classList.remove('is-hint');
      void slot.el.offsetWidth;
      slot.el.classList.add('is-hint');
      ctx.later(() => slot.el.classList.remove('is-hint'), 2600);
    }

    function onSlot(slot) {
      if (root.dataset.phase !== 'assemble' || slot.filled) return;
      if (!held) {
        ctx.sfx('tap');
        for (const it of items) if (!it.placed) {
          it.tile.classList.remove('is-nudge');
          void it.tile.offsetWidth;
          it.tile.classList.add('is-nudge');
        }
        return;
      }
      const item = held;
      const result = canPlace(item.piece, slot, { level: ctx.level });
      if (result.ok) {
        slot.filled = true;
        slot.el.classList.add('is-filled');
        slot.el.setAttribute('aria-disabled', 'true');
        item.placed = true;
        item.tile.classList.add('is-leaving');
        setHeld(null);
        ctx.sfx('correct');
        const next = items.find((it) => !it.placed);
        ctx.later(() => item.tile.remove(), 260);
        if (next) focus.set(next.tile, true);
        else assembled();
        return;
      }
      item.tries += 1;
      ctx.sfx('wrong');
      setHeld(null);
      item.tile.classList.remove('is-bounce');
      void item.tile.offsetWidth;
      item.tile.classList.add('is-bounce');
      let key;
      if (result.reason === 'turn') key = item.piece.mirrored ? 'dino.flip' : 'dino.turn';
      else if (result.reason === 'creature') key = mixedHint(item.piece, creatureById(slot.creatureId));
      else key = item.tries >= 2 ? 'dino.not-here' : item.piece.hint;
      if (result.reason !== 'turn' && item.tries >= 2) {
        const right = hintSlot(item.piece, slots);
        if (right) pulse(right);
      }
      ctx.say(key);
      focus.set(item.tile, true);
    }

    function reorient(change) {
      const item = (held && !held.placed && held)
        || (lastItem && !lastItem.placed && lastItem)
        || items.find((it) => !it.placed && (it.piece.rotation % 360 !== 0 || it.piece.mirrored))
        || items.find((it) => !it.placed);
      if (!item) return;
      const next = change(item.piece);
      item.piece = { ...item.piece, rotation: next.rotation, mirrored: next.mirrored };
      if (next.mirrored !== item.view.mirrored) item.view.mirrored = next.mirrored;
      else item.view.spin += 90;
      layoutFigure(item);
      ctx.sfx('tap');
    }

    function controlButton(kind, onclick) {
      return h('button', { class: `btn dino-ctl dino-ctl--${kind}`, dataset: { nav: '' }, 'aria-label': ctx.t(`dino.${kind}`), onclick }, iconEl(kind));
    }

    /* ----- reveal ----- */
    let stageToken = 0;
    async function reveal(creature, isLast) {
      const art = arts[creature.id];
      const ar = art.vbW / art.vbH;
      const skeleton = svgEl('svg', { viewBox: `0 0 ${art.vbW} ${art.vbH}`, 'aria-hidden': 'true' },
        svgEl('use', { href: `#${art.wid('body-outline')}` }), svgEl('use', { href: `#${art.wid('full-bones')}` }));
      const life = h('img', { class: 'dino-reveal__life', src: `assets/dino/${creature.id}-life.svg`, alt: '', draggable: 'false' });
      let lifeOk = true;
      life.addEventListener('error', () => { lifeOk = false; life.remove(); frame.classList.remove('is-life'); });
      const frame = h('div', { class: 'dino-reveal__art is-glow', style: `--ar:${ar}` }, skeleton, life);
      const name = h('div', { class: 'dino-reveal__name' }, ctx.t(creature.keys.name));
      let pressed = null;
      const nextBtn = h('button', { class: 'btn dino-next', dataset: { nav: '', autofocus: '' }, 'aria-label': ctx.t(creature.keys.name), onclick: () => { ctx.sfx('tap'); if (pressed) pressed(); } }, icon('play'));
      const view = h('div', { class: 'dino-reveal' }, frame, name, nextBtn);
      main.replaceChildren(view);
      main.style.removeProperty('--main-ar');
      tray.remove();
      root.dataset.phase = 'reveal';
      focus.set(nextBtn, true);

      // one stage of the reveal: run `narrate` (checked against skips) or move on when the next button is pressed
      const runStage = async (narrate) => {
        const token = ++stageToken;
        const skip = new Promise((resolve) => { pressed = () => { stageToken += 1; resolve(); }; });
        await Promise.race([narrate(token), skip]);
      };
      const speakAll = (keys) => async (token) => {
        for (const key of keys) {
          if (token !== stageToken) return;
          await guard(round.say(key));
        }
        if (token === stageToken) await wait(1400);
      };

      ctx.sfx('correct');
      await wait(1300);
      await runStage(async (token) => {
        if (lifeOk) frame.classList.add('is-life');   // without a life look the skeleton stays
        await speakAll(['dino.looked', creature.keys.name, creature.keys.size, creature.keys.fact])(token);
      });
      if (ART[creature.id] && ART[creature.id].photo) {
        const url = `assets/dino/photos/${creature.id}.webp`;
        if (await guard(imageOk(url))) {
          const photo = h('div', { class: 'dino-reveal__photo' }, h('img', { src: url, alt: '', draggable: 'false' }));
          frame.replaceWith(photo);
          name.remove();
          await runStage(speakAll([creature.keys.real]));
        }
      }
      if (isLast) round.answer(true, nextBtn);
      return nextBtn;
    }

    /* ----- the flow ----- */
    async function flow() {
      await digFinished;
      await wait(300);
      // clean
      root.dataset.phase = 'clean';
      items.forEach((it) => { it.tile.dataset.nav = ''; });
      const first = items.find((it) => !it.clean);
      if (first) focus.set(first.tile, true);
      round.say('dino.all-found').then((finished) => (finished && alive() ? round.say('dino.clean') : null));
      await guard(cleanFinished);
      await wait(900);
      // assemble
      items.forEach((it) => {
        it.view.spin = it.piece.rotation;
        it.view.mirrored = it.piece.mirrored;
        it.tile.classList.remove('is-clean', 'is-brushing');
        it.tile.removeAttribute('aria-disabled');   // cleaning is over: the tray must be reachable again
        layoutFigure(it);
      });
      main.replaceChildren(buildBoards());
      if (set.length === 1) main.style.setProperty('--main-ar', String(arts[set[0].id].vbW / arts[set[0].id].vbH));
      else main.style.removeProperty('--main-ar');
      if (cfg.turned[1] > 0 || cfg.mirror) {
        const ctl = h('div', { class: 'dino__ctl' });
        if (cfg.turned[1] > 0) { turnBtn = controlButton('turn', () => reorient(turn)); ctl.append(turnBtn); }
        if (cfg.mirror) { flipBtn = controlButton('flip', () => reorient(flip)); ctl.append(flipBtn); }
        tray.append(ctl);
      }
      tray.addEventListener('focusin', (e) => {
        const tile = e.target.closest ? e.target.closest('.dino-tile') : null;
        const found = items.find((it) => it.tile === tile);
        if (found) lastItem = found;
      });
      root.dataset.phase = 'assemble';
      const firstPiece = items.find((it) => !it.placed);
      if (firstPiece) focus.set(firstPiece.tile, true);
      round.say(mixed ? 'dino.assemble-mixed' : 'dino.assemble');
      await guard(assembledPromise);
      await wait(900);
      // how it looked, one creature after the other
      for (let i = 0; i < set.length; i++) await reveal(set[i], i === set.length - 1);
    }

    return flow();
  }
}

function stop() {
  generation += 1;
  document.querySelectorAll('.dino-fly').forEach((el) => el.remove());
}

registerGame({
  id: 'dino',
  nameKey: 'dino.name',
  introKey: 'dino.intro',
  icon: boneIcon,
  color: 'grass',
  levels: LEVELS,
  assets: {
    images: [
      'assets/dino/dirt.svg',
      ...DRAWN.flatMap((id) => {
        const art = ART[id];
        return [`assets/dino/${id}-skeleton.svg`, `assets/dino/${id}-life.svg`, ...(art.photo ? [`assets/dino/photos/${id}.webp`] : [])];
      }),
    ],
    sounds: [],
  },
  start,
  stop,
});
