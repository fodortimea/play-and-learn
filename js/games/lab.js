/* lab.js: Magic Laboratory (docs/games/magic-laboratory.md). Rendering and flow; the rules are in lab-logic.js / lab-data.js.

   One session = 3 experiments of the chosen level (pickExperiments). One round = one experiment:
     order    the kitten says the order, the order card (goal picture) is in its speech bubble; the bench stays hidden
     play     big choices on the bench; one pick = one visible effect on the work vessel; judge() says what it was:
              ok -> next step or reveal; found/hint -> effect, spoken line, gentle reset, the choices come back
              (mixing: first jar pours half, second jar pours and the flask shows the mixed colour)
     reveal   the work area and bench fade, the reveal picture appears, the kitten is happy, the fact is spoken,
              the grown-up card (if the experiment has one), then one big next button -> round.answer(true)
   A discovery never calls round.answer(false) (that would mark a choice as wrong): only the core's gentle sounds via ctx.sfx.

   Art: art is drawn at scale 1 on a 1920x1080 scene (portrait: 1080x1640, see css/lab.css). Pictures that code animates are
   inlined (jars, work vessels, overlays, reveals), the rest are <img>. A missing picture becomes a calm fallback shape,
   a missing effect name becomes a gentle sparkle + crossfade: the game always stays playable.
   Effects: bespoke = pour, float, sink, snap, nothing (spoon), melt, stay-ice, rainbow, shadow. Everything else = generic.
   Motion honours prefers-reduced-motion: things do not travel, they appear (crossfade).
*/
import { registerGame } from '../core/registry.js';
import * as focus from '../core/focus.js';
import { h, icon, prefersReducedMotion } from '../core/ui.js';
import { LEVELS, EXPERIMENTS, ITEMS, JAR_HEX, MIX_COLORS } from './lab-data.js';
import { pickExperiments, benchChoices, judge, initialState, wiggleCandidate, recipeOrderHint } from './lab-logic.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const STALE = { stale: true };           // thrown by guarded awaits after the child left
const ART = 'assets/lab/';
const WATER_HEX = '#c4e2f7';             // style.md: water / freezer shade
const WORK_W = 800;                      // work vessels are drawn in an 800x600 frame
const POUR_HOLD_MS = 1300;

let generation = 0;                      // bumped when a game starts or stops: old async flows see they are stale

/* ---------- tiny helpers ---------- */
const html = (markup) => {
  const tpl = document.createElement('template');
  tpl.innerHTML = markup.trim();
  return tpl.content.firstElementChild;
};
const W = (n) => `calc(var(--wu) * ${n})`;      // work-area units
const rmotion = () => prefersReducedMotion();

const FLASK_ICON = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <path d="M40 12 H60 M42 12 V38 L18 80 Q12 92 26 92 H74 Q88 92 82 80 L58 38 V12" fill="currentColor" stroke="currentColor" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M30 70 Q50 60 70 70 L78 84 Q80 86 74 86 H26 Q20 86 22 84 Z" fill="var(--c-surface)" fill-opacity=".85"/>
  <circle cx="45" cy="54" r="4.5" fill="var(--c-surface)"/><circle cx="56" cy="44" r="3.2" fill="var(--c-surface)"/>
</svg>`;
const flaskIcon = () => html(FLASK_ICON);

/* ---------- art loading ---------- */
const svgText = new Map();
function fetchSvg(url) {
  if (!svgText.has(url)) {
    svgText.set(url, fetch(url).then((r) => (r.ok ? r.text() : null)).catch(() => null).then((text) => {
      if (!text) svgText.delete(url);
      return text;
    }));
  }
  return svgText.get(url);
}

let inlineCount = 0;
// Fetch an svg and return a fresh element. Ids that are referenced (clip paths, <use>) get a unique suffix, so two copies never clash.
async function inlineSvg(url) {
  let text = await fetchSvg(url);
  if (!text) return null;
  const n = ++inlineCount;
  const refs = new Set([...text.matchAll(/url\(#([^)]+)\)/g), ...text.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]));
  for (const id of refs) {
    text = text.replaceAll(`id="${id}"`, `id="${id}-${n}"`).replaceAll(`url(#${id})`, `url(#${id}-${n})`).replaceAll(`href="#${id}"`, `href="#${id}-${n}"`);
  }
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  const root = doc.documentElement;
  if (root.nodeName !== 'svg' || doc.querySelector('parsererror')) return null;
  const el = document.importNode(root, true);
  el.removeAttribute('width');
  el.removeAttribute('height');
  el.setAttribute('aria-hidden', 'true');
  el.setAttribute('focusable', 'false');
  return el;
}

const fallback = (cls) => h('span', { class: `lab-fallback ${cls || ''}`, 'aria-hidden': 'true' });

// <img> whose failure turns into a calm fallback shape with the same classes
function pic(src, cls) {
  const el = h('img', { class: cls, src, alt: '', draggable: 'false' });
  el.addEventListener('error', () => {
    const f = fallback(cls);
    f.style.cssText = el.style.cssText;
    el.replaceWith(f);
  });
  return el;
}

async function dropEl(hex) {
  const svg = await inlineSvg(`${ART}fx/drop.svg`);
  if (svg) {
    const fill = svg.querySelector('#fx-drop-fill');
    if (fill) fill.setAttribute('fill', hex);
    return svg;
  }
  return html(`<svg viewBox="0 0 80 110" aria-hidden="true"><path d="M40 8 Q72 50 70 72 Q66 102 40 102 Q14 102 10 72 Q8 50 40 8 Z" fill="${hex}" stroke="#3b2f2c" stroke-width="8" stroke-linejoin="round"/></svg>`);
}

/* ---------- animation helper: every animation is tracked, so leaving cancels them all ---------- */
const active = new Set();
function cancelAll() {
  for (const a of active) { try { a.cancel(); } catch (e) { /* gone */ } }
  active.clear();
}
// spatial: the frames move things around; with reduced motion the transform parts are dropped (things appear / crossfade instead)
function run(el, frames, opts = {}) {
  if (!el || !el.animate) return Promise.resolve();
  const { spatial = false, loop = false, ...rest } = opts;
  let kf = frames;
  if (rmotion()) {
    if (loop) return Promise.resolve();
    if (spatial) kf = frames.map(({ transform, translate, rotate, scale, ...others }) => others);
    if (spatial && kf.every((f) => Object.keys(f).filter((k) => k !== 'offset').length === 0)) return Promise.resolve();
  }
  const anim = el.animate(kf, { duration: 800, easing: 'cubic-bezier(.45,0,.35,1)', fill: 'both', iterations: loop ? Infinity : 1, ...rest });
  active.add(anim);
  if (loop) return Promise.resolve();
  return anim.finished.then(() => {}, () => {});
}

/* ---------- reveal "move" animations (pivots from docs/spikes/lab-art/batch-1.md) ---------- */
// Animated with the individual `translate` / `rotate` / `scale` properties: the art groups carry their own transform
// attribute (e.g. translate(430 530)), and a CSS `transform` would replace it and throw the group to the corner.
const hop = (y) => [{ translate: '0 0' }, { translate: `0 ${-y}px`, offset: 0.4 }, { translate: '0 0', offset: 0.6 }, { translate: '0 0' }];
const sway = (deg) => [{ rotate: `${-deg}deg` }, { rotate: `${deg}deg` }];
const REVEAL_MOVES = {
  orange: { origin: '600px 488px', frames: [{ scale: '1 1' }, { scale: '1.02 .97', offset: 0.25 }, { scale: '1 1', translate: '0 -12px', offset: 0.5 }, { scale: '1 1', translate: '0 0' }], dur: 2600 },
  green: { origin: '440px 548px', frames: hop(26), dur: 2800 },
  purple: { origin: '600px 168px', frames: sway(2.5), dur: 2800, alternate: true },
  pink: { origin: '600px 640px', frames: hop(22), dur: 2600 },
  'light-blue': { origin: '0 0', frames: [{ translate: '0 0' }, { translate: '40px 0' }], dur: 6000, alternate: true },
  grey: { origin: '0 0', frames: [{ translate: '0 0', opacity: 1 }, { translate: '0 -34px', opacity: 0 }], dur: 2400 },
  float: { origin: '0 0', frames: [{ translate: '0 0' }, { translate: '24px 0', offset: 0.35 }, { translate: '0 0' }], dur: 3200 },
  magnet: { origin: '620px 126px', frames: sway(2.5), dur: 3000, alternate: true },
  melt: { origin: '560px 456px', frames: sway(2.5), dur: 2800, alternate: true },
  rainbow: { origin: '600px 500px', frames: [{ scale: '.96', opacity: 0.55 }, { scale: '1', opacity: 1 }], dur: 1600, once: true },
};
const REVEAL_DEFAULT = { origin: '0 0', frames: [{ translate: '0 0' }, { translate: '0 -8px' }], dur: 2600, alternate: true };

function startRevealMotion(svg, id) {
  const spec = REVEAL_MOVES[id] || REVEAL_DEFAULT;
  const move = svg.querySelector('#reveal-move');
  if (move) {
    move.style.transformBox = 'view-box';
    move.style.transformOrigin = spec.origin;
    run(move, spec.frames, { duration: spec.dur, loop: !spec.once, direction: spec.alternate ? 'alternate' : 'normal', fill: 'both' });
    if (spec.once) run(move, spec.frames, { duration: spec.dur });
  }
  const sparkles = svg.querySelector('#reveal-sparkles');
  if (sparkles) run(sparkles, [{ opacity: 0.6 }, { opacity: 1 }], { duration: 1500, loop: true, direction: 'alternate' });
}

/* ---------- the experiment: scene, flow, effects ---------- */
function playExperiment({ ctx, round, exp, gen, rng }) {
  const alive = () => gen === generation && refsAlive;
  let refsAlive = true;
  const guard = async (p) => {
    const value = await p;
    if (!alive()) throw STALE;
    return value;
  };
  const wait = (ms) => guard(ctx.wait(ms));
  const say = (key) => guard(ctx.say(key));
  const rsay = (key) => guard(round.say(key));

  let stepIdx = 0;
  let state = initialState();
  let choices = [];
  let streak = 0;
  let busy = false;

  /* ----- scene ----- */
  const kitten = pic(`${ART}kitten.svg`, 'lab__kitten');
  const goal = pic(exp.order.image, 'lab__goal');
  const bubble = h('div', { class: 'lab__bubble', 'aria-hidden': 'true' },
    html(`<svg class="lab__bubble-shape" viewBox="1016 52 456 416" preserveAspectRatio="none"><path d="M1080 60 H1400 Q1460 60 1460 120 V340 Q1460 400 1400 400 H1394 C1408 412 1422 426 1430 438 C1440 454 1428 464 1412 456 C1382 442 1352 422 1328 400 H1080 Q1020 400 1020 340 V120 Q1020 60 1080 60 Z" fill="#ffffff" stroke="#3b2f2c" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/></svg>`),
    goal);
  const work = h('div', { class: 'lab__work' });
  const props = h('div', { class: 'lab__props' });
  const bench = h('div', { class: 'lab__bench', role: 'group', dataset: { hidden: 'yes' } });
  const revealBox = h('div', { class: 'lab__reveal', 'aria-hidden': 'true' });
  const grownup = h('div', { class: 'lab__grownup', 'aria-hidden': 'true' }, pic(`${ART}grownup.svg`, 'lab__grownup-pic'));
  const next = h('button', { class: 'btn lab__next', dataset: { nav: '', autofocus: '' } }, icon('play'));
  const fly = h('div', { class: 'lab__fly', 'aria-hidden': 'true' });
  const frame = h('div', { class: 'lab__frame' }, bubble, kitten, work, bench, revealBox, grownup, next, fly);
  const root = h('div', { class: 'lab', dataset: { phase: 'order' } }, frame);
  ctx.stage.replaceChildren(root);

  const frameRect = () => frame.getBoundingClientRect();
  const wuPx = () => work.getBoundingClientRect().width / WORK_W;
  const toFrame = (x, y) => { const r = frameRect(); return { x: x - r.left, y: y - r.top }; };

  /* ----- work vessel ----- */
  let vessel = null;
  let liquid = { el: null, fill: null, level: 150 };

  async function mountWork(name) {
    props.replaceChildren();
    const old = vessel;
    let el = await guard(inlineSvg(`${ART}work/${name}.svg`));
    if (!el) el = fallback('lab__vessel-fallback');
    el.classList.add('lab__vessel');
    el.style.opacity = '0';
    work.insertBefore(el, props);
    vessel = el;
    liquid = { el: el.querySelector ? el.querySelector('#work-liquid') : null, fill: null, level: 150 };
    if (old) run(old, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).then(() => old.remove());
    await run(el, [{ opacity: 0 }, { opacity: 1 }], { duration: old ? 420 : 520 });
    el.style.opacity = '1';
  }
  work.append(props);

  /* ----- bench ----- */
  const artOf = (btn) => btn.querySelector('.lab-choice__art');

  async function choiceArt(item) {
    const art = h('span', { class: 'lab-choice__art', 'aria-hidden': 'true' });
    const url = ITEMS[item] || `${ART}items/${item}.svg`;
    if (item.startsWith('jar-')) {
      const svg = await inlineSvg(url);
      art.append(svg || fallback('lab-choice__fallback'));
    } else {
      art.append(pic(url, 'lab-choice__img'));
    }
    return art;
  }

  async function renderBench() {
    const k = choices.length > 3 ? 0.8 : 1;
    bench.style.setProperty('--k', String(k));
    const buttons = await guard(Promise.all(choices.map(async (c) => {
      const used = Boolean(c.used);
      const btn = h('button', {
        class: `btn lab-choice${used ? ' is-used' : ''}`,
        dataset: { nav: '', item: c.item },
        'aria-disabled': used ? 'true' : null,
      }, await choiceArt(c.item));
      btn.addEventListener('click', () => onPick(c, btn));
      return btn;
    })));
    bench.replaceChildren(...buttons);
    applyWiggle();
  }

  function applyWiggle() {
    const target = wiggleCandidate(exp, stepIdx, state, streak, ctx.level);
    bench.querySelectorAll('.lab-choice').forEach((btn) => btn.classList.toggle('is-wiggle', btn.dataset.item === target));
  }

  function setBench(visible) {
    bench.dataset.hidden = visible ? 'no' : 'yes';
  }

  // Left / right on the bench stay on the bench: the next free item that way, or nothing. Used items are skipped, and a press
  // must not jump to the home or sound button at the far end of the screen (up / down still reach the top bar).
  ctx.setMove((dir) => {
    if (dir !== 'left' && dir !== 'right') return false;
    const cur = focus.current();
    if (!cur) return false;
    if (!bench.contains(cur)) {
      // from a top-bar button, sideways steps back onto the nearest free item
      if (root.dataset.phase !== 'play' || bench.dataset.hidden === 'yes') return false;
      const free = focus.list().filter((el) => bench.contains(el));
      if (!free.length) return false;
      focus.set(dir === 'right' ? free[0] : free[free.length - 1]);
      return true;
    }
    const mid = (el) => { const r = el.getBoundingClientRect(); return r.left + r.width / 2; };
    const here = mid(cur);
    const ahead = focus.list()
      .filter((el) => el !== cur && bench.contains(el) && (dir === 'right' ? mid(el) > here : mid(el) < here))
      .sort((a, b) => Math.abs(mid(a) - here) - Math.abs(mid(b) - here));
    if (!ahead.length) return false;
    focus.set(ahead[0]);
    return true;
  });

  function focusBench() {
    const first = bench.querySelector('.lab-choice:not(.is-used)');
    if (first && alive()) focus.set(first, true);
  }

  const markUsed = (btn) => { btn.classList.add('is-used'); btn.setAttribute('aria-disabled', 'true'); };

  /* ----- props in the work area ----- */
  function addProp(src, { left, top, size = 240, cls = '' }) {
    const el = pic(src, `lab-prop ${cls}`);
    el.style.cssText = `left:${W(left)};top:${W(top)};width:${W(size)};height:${W(size)}`;
    props.append(el);
    return el;
  }

  // frames that carry a prop from the bench button's picture to its place (final position = the element's own css position)
  function fromBench(el, btn) {
    const art = btn && artOf(btn);
    if (!art) return 'none';
    const a = art.getBoundingClientRect();
    const f = el.getBoundingClientRect();
    return `translate(${a.left - f.left}px, ${a.top - f.top}px) scale(${a.width / f.width})`;
  }

  /* ----- effects ----- */
  const effects = {};

  // pour: the jar travels to the flask, tilts, its liquid drops, drops fall, the flask liquid rises
  async function pour(btn, hex, toLevel, endFill) {
    const art = btn && artOf(btn);
    const wr = work.getBoundingClientRect();
    const wu = wr.width / WORK_W;
    const mouth = { x: wr.left + 400 * wu, y: wr.top + 168 * wu };
    const fromLevel = liquid.level;
    const jarLiquid = art && art.querySelector('#jar-liquid');
    if (jarLiquid && hex) jarLiquid.setAttribute('fill', hex);

    let s = 1;
    let travel = null;
    if (art) {
      const jr = art.getBoundingClientRect();
      s = jr.width / 400;
      const pivot = { x: jr.left + jr.width / 2, y: jr.top + jr.height * 0.6175 };
      // tilted -60deg about the jar body: the lip is ~(-156, -4) art units from the pivot; put it above the flask mouth
      const dx = mouth.x + 156 * s - pivot.x;
      const dy = mouth.y - 50 * s + 4 * s - pivot.y;
      art.style.transformOrigin = '50% 61.75%';
      travel = { dx, dy, s };
    }
    const lipX = mouth.x;
    const lipY = mouth.y - 50 * s;

    if (art) {
      art.style.zIndex = '4';
      art.querySelectorAll('[opacity="0.1"]').forEach((el) => { el.style.opacity = '0'; });   // the contact shadow stays on the bench, not in the air
      await guard(run(art, [
        { transform: 'translate(0,0) rotate(0deg)' },
        { transform: `translate(${travel.dx * 0.5}px, ${travel.dy - 150 * s}px) rotate(-12deg)`, offset: 0.5 },
        { transform: `translate(${travel.dx}px, ${travel.dy}px) rotate(-60deg)` },
      ], { duration: 950, easing: 'cubic-bezier(.3,.7,.3,1)', spatial: true }));
    }

    // liquid in the jar drops, the flask liquid rises, drops fall
    const jobs = [];
    if (jarLiquid) jobs.push(run(jarLiquid, [{ translate: '0 0' }, { translate: '0 150px' }], { duration: POUR_HOLD_MS, delay: 200, easing: 'ease-in-out' }));
    if (liquid.el) {
      liquid.el.setAttribute('fill', liquid.fill || hex);
      const from = liquid.fill || hex;
      jobs.push(run(liquid.el, [
        { opacity: 1, translate: `0 ${fromLevel}px`, fill: from },
        { opacity: 1, translate: `0 ${toLevel}px`, fill: endFill || hex },
      ], { duration: POUR_HOLD_MS, delay: 450, easing: 'ease-in-out' }));
      liquid.fill = endFill || hex;
      liquid.level = toLevel;
    }
    const surfaceY = wr.top + (410 + (fromLevel + toLevel) / 2) * wu;
    jobs.push((async () => {
      const dw = 40 * s;
      const dh = 55 * s;
      for (let i = 0; i < 3; i++) {
        const drop = await dropEl(hex || WATER_HEX);
        if (!alive()) return;
        const p = toFrame(lipX, lipY);
        drop.classList.add('lab-drop');
        drop.style.cssText = `left:${p.x - dw / 2}px;top:${p.y}px;width:${dw}px;height:${dh}px`;
        fly.append(drop);
        const fall = surfaceY - lipY - dh;
        run(drop, [
          { opacity: 0, transform: 'translateY(0) scale(.7)' },
          { opacity: 1, transform: 'translateY(0) scale(1)', offset: 0.15 },
          { opacity: 1, transform: `translateY(${fall}px) scale(.85)`, offset: 0.88 },
          { opacity: 0, transform: `translateY(${fall}px) scale(.5)` },
        ], { duration: 700, easing: 'ease-in', spatial: true }).then(() => drop.remove());
        await ctx.wait(420);
      }
    })());
    await guard(Promise.all(jobs));
    if (rmotion()) await wait(250);
    await wait(250);

    if (art) {
      await guard(run(art, [
        { transform: `translate(${travel.dx}px, ${travel.dy}px) rotate(-60deg)` },
        { transform: `translate(${travel.dx * 0.5}px, ${travel.dy - 150 * s}px) rotate(-12deg)`, offset: 0.5 },
        { transform: 'translate(0,0) rotate(0deg)' },
      ], { duration: 750, spatial: true }));
      art.style.zIndex = '';
    }
  }

  effects.pour = async (c, btn, res) => {
    const color = c.item.startsWith('jar-') ? c.item.slice(4) : null;
    const hex = color && MIX_COLORS.includes(color) ? JAR_HEX[color] : WATER_HEX;
    const mixing = Boolean(exp.steps[stepIdx].mix);
    if (mixing && res.mixed) await pour(btn, hex, 0, res.mixed.hex);
    else await pour(btn, hex, mixing ? 75 : 40, null);
  };

  // a prop (a copy of the chosen item at 0.6) that flies from the bench button to its place with a few waypoints
  async function flyProp(c, btn, { left, top, via = [], duration = 1500, cls = '' }) {
    const el = addProp(ITEMS[c.item] || `${ART}items/${c.item}.svg`, { left, top, cls });
    el.style.transformOrigin = '0 0';
    el.style.opacity = '0';
    const start = fromBench(el, btn);
    if (btn) btn.classList.add('is-away');
    const frames = [{ transform: start, opacity: 1, offset: 0 }, ...via.map((v) => ({ opacity: 1, ...v })), { transform: 'none', opacity: 1, offset: 1 }];
    if (rmotion()) { await guard(run(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 })); }
    else await guard(run(el, frames, { duration, easing: 'cubic-bezier(.35,.1,.3,1)', spatial: true }));
    el.style.opacity = '1';
    el.style.transform = 'none';
    return el;
  }

  async function bubbles(cx, cy, n = 3) {
    for (let i = 0; i < n; i++) {
      const b = addProp(`${ART}fx/bubble.svg`, { left: cx - 14 + (i - 1) * 46, top: cy, size: 28, cls: 'lab-bubble' });
      run(b, [{ opacity: 0, transform: 'translateY(0)' }, { opacity: 1, transform: 'translateY(-26px)', offset: 0.3 }, { opacity: 0, transform: `translateY(${-110 - i * 14}px)` }], { duration: 1500 + i * 200, delay: i * 180, easing: 'ease-out', spatial: true }).then(() => b.remove());
    }
    await wait(300);
  }

  async function intoTank(c, btn, floats) {
    const wu = wuPx();
    const left = 280;
    const top = floats ? 144 : 336;
    const dropFrom = -(top + 60);
    const el = await flyProp(c, btn, {
      left, top,
      via: floats
        ? [{ transform: `translate(0, ${dropFrom * wu}px)`, offset: 0.45 }, { transform: `translate(0, ${34 * wu}px)`, offset: 0.72 }, { transform: `translate(0, ${-8 * wu}px)`, offset: 0.88 }]
        : [{ transform: `translate(0, ${dropFrom * wu}px)`, offset: 0.4 }, { transform: `translate(0, ${-10 * wu}px) rotate(4deg)`, offset: 0.9 }],
      duration: floats ? 1900 : 2100,
    });
    const hit = floats ? 300 : 320;
    bubbles(left + 120, hit - 20);
    if (floats) run(el, [{ transform: 'translateY(0)' }, { transform: `translateY(${-5 * wu}px)` }], { duration: 1600, loop: true, direction: 'alternate', easing: 'ease-in-out' });
    await wait(900);
  }
  effects.float = (c, btn) => intoTank(c, btn, true);
  effects.sink = (c, btn) => intoTank(c, btn, false);

  effects.snap = async (c, btn) => {
    const wu = wuPx();
    const el = await flyProp(c, btn, {
      left: 320, top: 418 - 240 * 0.6,
      via: [{ transform: `translate(${-120 * wu}px, ${60 * wu}px)`, offset: 0.55 }, { transform: `translate(${-14 * wu}px, ${30 * wu}px)`, offset: 0.82 }],
      duration: 1700,
    });
    const magnet = vessel.querySelector && vessel.querySelector('#magnet');
    if (magnet) {
      magnet.style.transformBox = 'view-box';
      magnet.style.transformOrigin = '440px 150px';
      await run(magnet, [{ rotate: '0deg' }, { rotate: '-2.5deg' }, { rotate: '1.6deg' }, { rotate: '0deg' }], { duration: 1200, spatial: true });
    }
    void el;
    await wait(500);
  };

  async function nothingMagnet(c, btn) {
    const wu = wuPx();
    // hovers just under the tips, wobbles (nothing happens), then settles on the stand's floor
    const el = await flyProp(c, btn, {
      left: 320, top: 418 + 10 - 240 * 0.6,
      via: [{ transform: `translate(${-120 * wu}px, ${40 * wu}px)`, offset: 0.7 }],
      duration: 1600,
    });
    await guard(run(el, [{ transform: 'rotate(0)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(0)' }], { duration: 1500, spatial: true }));
    await guard(run(el, [{ transform: 'translateY(0)' }, { transform: `translateY(${62 * wu}px)`, offset: 0.8 }, { transform: `translateY(${58 * wu}px)` }], { duration: 900, easing: 'ease-in', spatial: true }));
    await wait(700);
  }

  async function shake(el) {
    await guard(run(el, [{ transform: 'translateX(0)' }, { transform: `translateX(${W(-6)})` }, { transform: `translateX(${W(5)})` }, { transform: `translateX(${W(-3)})` }, { transform: 'translateX(0)' }], { duration: 900, spatial: true }));
  }
  effects.nothing = async (c, btn) => {
    if (vessel && vessel.querySelector && vessel.querySelector('#magnet')) return nothingMagnet(c, btn);
    if (btn) btn.classList.add('is-away');
    return shake(vessel);
  };

  async function waterDrops(n = 3) {
    for (let i = 0; i < n; i++) {
      const d = await dropEl(WATER_HEX);
      if (!alive()) return;
      d.classList.add('lab-prop', 'lab-drop-prop');
      d.style.cssText = `left:${W(372 + (i - 1) * 44)};top:${W(380)};width:${W(40)};height:${W(55)}`;
      props.append(d);
      run(d, [{ opacity: 0, transform: 'translateY(-30px)' }, { opacity: 1, transform: 'translateY(0)', offset: 0.2 }, { opacity: 1, transform: 'translateY(70px)', offset: 0.85 }, { opacity: 0, transform: 'translateY(80px)' }], { duration: 900, delay: i * 360, easing: 'ease-in', spatial: true }).then(() => d.remove());
    }
    await wait(1100);
  }

  effects.melt = async (c, btn) => {
    const tool = await flyProp(c, btn, { left: 20, top: 40, via: [{ transform: `translate(${60 * wuPx()}px, ${-40 * wuPx()}px)`, offset: 0.6 }], duration: 1300, cls: 'lab-prop--tool' });
    run(tool, [{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }], { duration: 1800, loop: true, direction: 'alternate', easing: 'ease-in-out' });
    const water = await guard(inlineSvg(`${ART}work/water-dish.svg`));
    const ice = vessel.querySelector && vessel.querySelector('#ice');
    waterDrops();
    if (ice) { ice.style.transformBox = 'view-box'; ice.style.transformOrigin = '400px 492px'; run(ice, [{ scale: '1', opacity: 1 }, { scale: '.3', opacity: 0.2 }], { duration: 2000, delay: 300, easing: 'ease-in-out' }); }
    if (water) {
      water.classList.add('lab__vessel', 'lab__vessel--over');
      water.style.opacity = '0';
      work.insertBefore(water, props);
      await guard(run(water, [{ opacity: 0 }, { opacity: 1 }], { duration: 1800, delay: 400 }));
      water.style.opacity = '1';
    } else await wait(2000);
    await wait(400);
  };

  effects['stay-ice'] = async (c, btn) => {
    await flyProp(c, btn, { left: 20, top: 40, via: [{ transform: `translate(${60 * wuPx()}px, ${-40 * wuPx()}px)`, offset: 0.6 }], duration: 1300, cls: 'lab-prop--tool' });
    for (let i = 0; i < 3; i++) {
      const f = addProp(`${ART}fx/snowflake.svg`, { left: 300 + i * 90, top: 280 + (i % 2) * 40, size: 70, cls: 'lab-snow' });
      run(f, [{ opacity: 0, transform: 'translateY(0) rotate(0deg)' }, { opacity: 1, transform: 'translateY(8px) rotate(20deg)', offset: 0.5 }, { opacity: 0, transform: 'translateY(16px) rotate(40deg)' }], { duration: 2200, delay: i * 300, spatial: true });
    }
    await wait(2300);
  };

  async function overlay(name, selector, scaleFrom) {
    const ov = await guard(inlineSvg(`${ART}work/${name}.svg`));
    if (!ov) return;
    ov.classList.add('lab__overlay');
    work.insertBefore(ov, props);
    const target = ov.querySelector(selector);
    if (target && scaleFrom) {
      target.style.transformBox = 'view-box';
      target.style.transformOrigin = '360px 352px';
      run(target, [{ scale: `${scaleFrom}` }, { scale: '1' }], { duration: 1500, easing: 'ease-out', spatial: true });
    }
    await guard(run(ov, [{ opacity: 0 }, { opacity: 1 }], { duration: 1500, easing: 'ease-out' }));
  }
  async function toStand(c, btn) {
    return flyProp(c, btn, { left: 300 - 120, top: 406 - 360 * 0.6, via: [{ transform: `translate(${-40 * wuPx()}px, ${-90 * wuPx()}px)`, offset: 0.6 }], duration: 1400 });
  }
  effects.rainbow = async (c, btn) => {
    await toStand(c, btn);
    await overlay('rainbow-wall', '#rainbow-fan', 0.85);
    await wait(500);
  };
  effects.shadow = async (c, btn) => {
    await toStand(c, btn);
    await overlay('shadow-wall', '#block-shadow', 0);
    await wait(500);
  };

  // anything else (stars 2 and 3 until their effects exist): the item appears, the vessel gets a gentle sparkle and crossfade
  async function generic(c, btn) {
    const prop = await flyProp(c, btn, { left: 280, top: 110, via: [{ transform: `translate(0, ${-60 * wuPx()}px)`, offset: 0.6 }], duration: 1200 });
    for (let i = 0; i < 3; i++) {
      const sp = addProp(`${ART}fx/sparkle.svg`, { left: 220 + i * 150, top: 150 + (i % 2) * 120, size: 60, cls: 'lab-sparkle' });
      run(sp, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: 0.5 }, { opacity: 0, transform: 'scale(.8)' }], { duration: 1500, delay: i * 250, spatial: true });
    }
    await guard(run(vessel, [{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], { duration: 1200 }));
    await guard(run(prop, [{ opacity: 1 }, { opacity: 0 }], { duration: 500 }));
    await wait(500);
  }

  async function playEffect(c, btn, res) {
    const fx = effects[res.effect] || effects[c.effect] || generic;
    await fx(c, btn, res);
  }

  /* ----- flow ----- */
  async function resetWork() {
    props.classList.add('is-fading');
    await wait(340);
    work.querySelectorAll('.lab__overlay, .lab__vessel--over').forEach((el) => el.remove());
    await mountWork(exp.steps[stepIdx].work);
    props.classList.remove('is-fading');
    liquid.fill = null;
    liquid.level = 150;
    await renderBench();
    focusBench();
  }

  async function showStep(idx, { first = false } = {}) {
    stepIdx = idx;
    state = initialState();
    const step = exp.steps[idx];
    setBench(false);
    await mountWork(step.work);
    choices = benchChoices(exp, idx, ctx.level, rng);
    await renderBench();
    if (first) await rsay(exp.order.line);
    if (step.prompt) await rsay(step.prompt);
    root.dataset.phase = 'play';
    setBench(true);
    focusBench();
  }

  async function onPick(c, btn) {
    if (busy || !alive() || btn.getAttribute('aria-disabled') === 'true') return;
    busy = true;
    root.dataset.busy = 'yes';   // css: no focus ring on an item that is out pouring
    try {
      ctx.sfx('tap');
      const res = judge(exp, stepIdx, c.item, state);
      state = res.state;
      const isRecipeHint = res.outcome === 'hint' && !res.reset;
      if (!isRecipeHint) { await playEffect(c, btn, res); markUsed(btn); focus.ensure(); }
      else btn.classList.add('is-nudged');

      if (res.outcome === 'pour') {
        await wait(250);
      } else if (res.outcome === 'found' || res.outcome === 'hint') {
        streak += 1;
        ctx.sfx(res.outcome === 'found' ? 'pop' : 'wrong');
        if (!isRecipeHint) setBench(false);   // the choices leave while the discovery is named, and come back after the reset
        if (res.lineKey) await say(res.lineKey);
        if (isRecipeHint) {
          const stepKey = recipeOrderHint(exp, stepIdx).stepKey;
          if (stepKey) await say(stepKey);
          btn.classList.remove('is-nudged');
        } else {
          await resetWork();
          setBench(true);
          focusBench();   // keys pressed while the bench was away may have moved focus to the top bar
          ctx.say('lab.try-again');   // not awaited: the child may already choose again
        }
        applyWiggle();
      } else {
        streak = 0;
        if (res.lineKey) await say(res.lineKey);
        if (res.done) await finish();
        else {
          await wait(500);
          await showStep(res.nextStepIndex);
        }
      }
      busy = false;
      delete root.dataset.busy;
      if (alive()) { focus.ensure(); applyWiggle(); }
    } catch (e) {
      if (e !== STALE) { busy = false; delete root.dataset.busy; console.error(e); }
    }
  }

  /* ----- reveal ----- */
  async function finish() {
    await wait(500);
    root.dataset.phase = 'reveal';
    setBench(false);
    await wait(700);
    ctx.sfx('pop');
    kitten.src = `${ART}kitten-happy.svg`;
    kitten.classList.add('is-happy');
    let card = await guard(inlineSvg(exp.reveal.image));
    if (!card) card = fallback('lab__reveal-fallback');
    revealBox.replaceChildren(card);
    card.classList.add('lab__reveal-art');
    revealBox.classList.add('is-in');
    startRevealMotion(card, exp.id);
    await wait(900);
    await say('lab.reveal');
    await rsay(exp.fact);
    if (exp.grownup) {
      grownup.classList.add('is-in');
      await wait(400);
      await say('lab.grownup');
    }
    next.classList.add('is-in');
    await wait(200);
    focus.set(next, true);
  }
  next.addEventListener('click', () => {
    if (!next.classList.contains('is-in') || !alive()) return;
    ctx.sfx('tap');
    round.answer(true, next);
  });

  /* ----- go ----- */
  showStep(0, { first: true }).catch((e) => { if (e !== STALE) console.error(e); });
  return () => { refsAlive = false; };
}

/* ---------- one play-through ---------- */
let endRound = null;
function start(ctx) {
  const gen = ++generation;
  const screen = ctx.stage.closest('.screen');
  if (screen) screen.classList.add('screen--lab');
  const rng = Math.random;
  const plan = pickExperiments(ctx.level, rng);
  ctx.runRounds(plan.length, (i, round) => {
    if (endRound) endRound();
    cancelAll();
    endRound = playExperiment({ ctx, round, exp: plan[i], gen, rng });
  });
}

function stop() {
  generation += 1;
  if (endRound) endRound();
  endRound = null;
  cancelAll();
  document.querySelectorAll('.lab-drop').forEach((el) => el.remove());
}

/* ---------- assets for the loading screen: the star-1 files (stars 2 and 3 load their art lazily, with fallbacks) ---------- */
function starOneImages() {
  const set = new Set([
    `${ART}scene/lab-room.svg`, `${ART}kitten.svg`, `${ART}kitten-happy.svg`, `${ART}grownup.svg`,
    ...['bubble', 'steam', 'snowflake', 'sparkle', 'drop'].map((n) => `${ART}fx/${n}.svg`),
    `${ART}work/water-dish.svg`, `${ART}work/rainbow-wall.svg`, `${ART}work/shadow-wall.svg`, `${ART}work/flask.svg`,
    ...MIX_COLORS.map((c) => ITEMS[`jar-${c}`]),
  ]);
  for (const e of EXPERIMENTS.filter((x) => x.level === 1)) {
    set.add(e.order.image);
    set.add(e.reveal.image);
    for (const s of e.steps) {
      set.add(`${ART}work/${s.work}.svg`);
      for (const c of s.choices || []) set.add(ITEMS[c.item]);
    }
  }
  return [...set];
}

registerGame({
  id: 'lab',
  nameKey: 'lab.name',
  introKey: 'lab.intro',
  icon: flaskIcon,
  color: 'plum',
  levels: LEVELS,
  assets: { images: starOneImages(), sounds: [] },
  start,
  stop,
});
