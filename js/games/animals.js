/* animals.js: Animal Detective, "Ki jart itt?" (docs/games/animal-detective.md). Rendering and flow; the rules are in
   animals-logic.js / animals-data.js.

   One session = LEVELS[level].cases cases (pickCases). One round = one case:
     wait      the puppy sniffs (loading dots, only if the case's files are not in the browser yet)
     clue      the puppy says an.case + the clue's line; the clue is in its speech bubble (a picture, a magnifier cover or a
               sound button). 3 / 4 big photo cards of look-alike animals below
     wrong     the card dims (skipped by move order), the animal is named, its own trait for this clue is spoken, an.look-again;
               after hintAfter wrong picks in a row the clue is shown / played again
     solved    an.solved, the reveal photo fills the stage with a slow zoom, the happy puppy, the name and the fact are spoken,
               one big next button -> round.answer(true) (core praise, next case or the celebration)
   Stars 1 and 2 are one clue per case. Star 3 (2-3 clues, data-phase "clue" then "ask"): the bubble holds a clue strip with a
   fixed, empty slot per clue from the start. After an.case each clue card eases into its slot in order and is spoken (where /
   time / food: the value line itself; the other kinds: the kind's lead-in, a sound then plays). While the clues are presented
   the suspect cards are on screen from the start of every case but inert (slightly softened, data-hold) until the last clue was
   presented: a pick before that is ignored (star 3: also hear-again and card taps), moves are swallowed (ctx.setMove) so the clue speech is never
   cut. Each strip card can be tapped to hear just that clue again (cards are not in the move order); "hear again" and
   the help after 3 wrong picks replay all clues in order, the card being spoken lifts gently. A wrong pick marks the clue
   card at judge().ruledOutBy (a soft amber outline and a small nudge) while its hint line plays.

   Files: only the small shared pictures are registered with the core loading screen. Each case's own files (clue, suspect
   photos, the target's reveal) are preloaded with the core loader, the next case's while the current one plays.
   Recorded animal sounds go through the core audio API: audio.loadClip(path) with the case's other files (a case never
   starts before its sound is decoded), audio.playClip(path) to play it. "Hear again" (ctx.setHear) replays the clue. A picture that fails to load becomes a calm paw placeholder: the game stays playable.
   Motion honours prefers-reduced-motion (css/animals.css and the tokens). */
import { registerGame } from '../core/registry.js';
import * as focus from '../core/focus.js';
import * as audio from '../core/audio.js';
import { preload } from '../core/loader.js';
import { h, icon, burst } from '../core/ui.js';
import { t } from '../core/lang.js';
import { LEVELS, animalById, facePosition, puppyAsset, puppyHappyAsset } from './animals-data.js';
import { pickCases, judge, hintDue, newFactMemory, pickFact } from './animals-logic.js';

const STALE = { stale: true };           // thrown by guarded awaits after the child left
const READY_MAX_MS = 8000;               // a case shows even if a file is slow: pictures then fill in, never block the game
const SOLVED_HOLD_MS = 900;              // the right card shines before the reveal
const HANDLE_FILL = '#d49660';           // the magnifier handle of the drawn covers (art contract: cover-magpie.svg)

let generation = 0;                      // bumped when a game starts or stops: old async flows see they are stale

const html = (markup) => {
  const tpl = document.createElement('template');
  tpl.innerHTML = markup.trim();
  return tpl.content.firstElementChild;
};

/* ---------- pictures ---------- */
const PAW = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <path d="M50 52 C36 52 24 66 24 76 C24 86 34 88 42 85 C47 83 53 83 58 85 C66 88 76 86 76 76 C76 66 64 52 50 52 Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>
  <ellipse cx="22" cy="44" rx="8" ry="11" transform="rotate(-18 22 44)" fill="currentColor"/>
  <ellipse cx="40" cy="28" rx="8.5" ry="12" transform="rotate(-6 40 28)" fill="currentColor"/>
  <ellipse cx="60" cy="28" rx="8.5" ry="12" transform="rotate(6 60 28)" fill="currentColor"/>
  <ellipse cx="78" cy="44" rx="8" ry="11" transform="rotate(18 78 44)" fill="currentColor"/>
</svg>`;
const pawIcon = () => html(PAW);

/* An <img> that turns into a paw placeholder when its file cannot load. */
function pic(src, className) {
  const img = h('img', { class: className, src, alt: '', draggable: 'false' });
  img.addEventListener('error', () => {
    const miss = h('span', { class: `${className} an-missing`, 'aria-hidden': 'true' }, pawIcon());
    img.replaceWith(miss);
  }, { once: true });
  return img;
}

/* A photo cover: the jpg inside the same magnifier as the drawn covers (cover-magpie.svg: lens centre 170,134 r 100 in a
   400 x 300 box, rim r 118, handle, glint), so every cover looks alike. */
let coverSeq = 0;
function photoCover(src) {
  const lens = `an-lens-${++coverSeq}`;
  const svg = html(`<svg class="an-clue__img an-clue__cover" viewBox="0 0 400 300" aria-hidden="true">
    <defs><clipPath id="${lens}"><circle cx="170" cy="134" r="100"/></clipPath></defs>
    <g class="an-cover__frame" stroke-linecap="round" stroke-linejoin="round">
      <path d="M252 216 L330 276" fill="none" stroke-width="36"/>
      <path d="M252 216 L330 276" fill="none" stroke="${HANDLE_FILL}" stroke-width="20"/>
      <circle class="an-cover__rim" cx="170" cy="134" r="118" stroke-width="8"/>
    </g>
    <image clip-path="url(#${lens})" x="70" y="34" width="200" height="200" preserveAspectRatio="xMidYMid slice"/>
    <g class="an-cover__frame" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <circle cx="170" cy="134" r="100" stroke-width="6"/>
      <path class="an-cover__glint" d="M92 108 Q102 70 140 52" stroke-width="10"/>
    </g>
  </svg>`);
  svg.querySelector('image').setAttribute('href', src);
  return svg;
}

function soundClue(strip) {
  const waves = html(`<svg viewBox="0 0 100 100" aria-hidden="true">
    <path class="an-wave an-wave--1" d="M66 36 Q78 50 66 64" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
    <path class="an-wave an-wave--2" d="M76 24 Q96 50 76 76" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
    <path d="M14 39 H30 L52 20 V80 L30 61 H14 Z" fill="currentColor" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/>
  </svg>`);
  const art = h('span', { class: 'an-clue__sound-art' }, waves);
  // in the strip the card is a plain tappable box (not in the move order); in levels 1-2 it is the one button of the bubble
  return strip ? h('div', { class: 'an-clue an-clue--sound' }, art) : h('button', { class: 'btn an-clue an-clue--sound', dataset: { nav: '' } }, art);
}

/* One clue as a picture for the bubble: the sound as a button, a photo cover in its magnifier, everything else an image. */
function clueEl(clue, strip) {
  if (clue.kind === 'sound') return soundClue(strip);
  const box = h('div', { class: 'an-clue', dataset: { kind: clue.kind } });
  box.append(clue.asset.endsWith('.jpg') ? photoCover(clue.asset) : pic(clue.asset, 'an-clue__img'));
  return box;
}

/* ---------- preloading, per case ---------- */
function caseFiles(c) {
  const images = [];
  const sounds = [];
  for (const clue of c.clues) (clue.asset.endsWith('.m4a') ? sounds : images).push(clue.asset);
  for (const id of c.suspects) images.push(animalById(id).image);
  images.push(animalById(c.target).reveal);
  return { images, sounds };
}

// pictures through the loader, recordings fetched and decoded by the core audio: a case is ready when both are
function warmCase(c) {
  const files = caseFiles(c);
  return Promise.all([preload({ images: files.images }), ...files.sounds.map((s) => audio.loadClip(s))]);
}

/* ---------- one case ---------- */
function playCase({ ctx, round, c, index, total, warm, prefetchNext }) {
  const gen = generation;
  let refsAlive = true;
  let frameWatch = null;                 // ResizeObserver of the reveal (keeps the face centred), disconnected with the case
  const alive = () => gen === generation && refsAlive;
  const guard = async (p) => {
    const value = await p;
    if (!alive()) throw STALE;
    return value;
  };
  const say = (key) => guard(ctx.say(key));
  const rsay = (key) => guard(round.say(key));
  const wait = (ms) => guard(ctx.wait(ms));

  const strip = c.clues.length > 1;      // star 3: the clue strip
  let solved = false;
  let presented = false;                 // every clue has been presented (choosing and replaying need this)
  let streak = 0;
  let run = 0;                           // bumped by every new replay or pick: an older replay sees it and stops
  const target = animalById(c.target);

  /* ----- scene ----- */
  const puppy = pic(puppyAsset, 'an__puppy-img');
  const waiting = h('div', { class: 'loading__dots an__wait', 'aria-hidden': 'true' }, h('span'), h('span'), h('span'));
  const top = h('div', { class: 'an__top' }, h('div', { class: 'an__puppy' }, puppy), waiting);
  const cards = h('div', { class: 'an__cards', role: 'group' });
  const root = h('div', {
    class: 'an',
    dataset: { phase: 'wait', hold: '', count: String(c.suspects.length), clues: String(c.clues.length), level: String(ctx.level) },
  }, top, cards);

  const clueEls = c.clues.map((clue) => clueEl(clue, strip));
  const clueBox = h('div', { class: 'an-clues' }, strip ? clueEls.map((el) => h('div', { class: 'an-slot' }, el)) : clueEls);
  const bubble = h('div', { class: 'an-bubble', 'aria-hidden': 'true' }, clueBox);
  // the bubble is in the DOM from the start (hidden by css while the puppy sniffs) so the puppy never moves when it appears
  top.append(bubble);
  const buttons = c.suspects.map((id) => {
    const a = animalById(id);
    const btn = h('button', {
      class: 'btn an-card',
      dataset: { nav: '', say: a.nameKey, animal: id },
      'aria-label': t(a.nameKey),
    }, pic(a.image, 'an-card__img'));
    btn.addEventListener('click', () => onPick(id, btn));
    return btn;
  });

  /* ----- the clue, shown and heard ----- */
  function playSound(clue, el) {
    if (el) el.classList.add('is-playing');
    // the waves move for as long as the recording plays
    return audio.playClip(clue.asset).then(() => { if (el) el.classList.remove('is-playing'); });
  }

  function pulse() {
    bubble.classList.remove('is-pulse');
    void bubble.offsetWidth;
    bubble.classList.add('is-pulse');
  }

  // one clue of the strip, spoken or played; its card lifts while it lasts. Resolves false when cut off.
  async function sayClue(i, mine) {
    const clue = c.clues[i];
    const el = clueEls[i];
    el.classList.add('is-speaking');
    try {
      if (clue.kind === 'sound') await guard(playSound(clue, el));
      else if (!(await say(clue.lineKey))) return false;
      return mine === run;
    } finally {
      el.classList.remove('is-speaking');
    }
  }

  // the opening: the case line, then each clue card eases in and is spoken (strip) / the clues are said in turn (levels 1-2)
  async function presentClues(lead) {
    if (lead) await rsay('an.case');
    for (let i = 0; i < c.clues.length; i++) {
      const clue = c.clues[i];
      if (strip) {
        clueEls[i].classList.add('is-in');
        ctx.sfx('pop');
        clueEls[i].classList.add('is-speaking');
        try {
          await rsay(clue.lineKey);
          if (clue.kind === 'sound') await guard(playSound(clue, clueEls[i]));
        } finally {
          clueEls[i].classList.remove('is-speaking');
        }
        await wait(200);
      } else if (clue.kind === 'sound') {
        await rsay(clue.lineKey);
        await guard(playSound(clue, clueEls[i]));
      } else {
        await rsay(clue.lineKey);
      }
    }
  }

  async function showClueAgain() {
    const mine = ++run;
    if (!strip) pulse();
    for (let i = 0; i < c.clues.length; i++) {
      if (strip) {
        if (!(await sayClue(i, mine))) return;
      } else {
        const clue = c.clues[i];
        if (clue.kind === 'sound') await guard(playSound(clue, clueEls[i]));
        else if (!(await say(clue.lineKey))) return;
      }
    }
  }

  const canReplay = () => !solved && alive() && (presented || !strip);   // levels 1-2 may hear the clue again at any time, as before
  // "hear again" (Y / R / the speaker): every clue again in order (a picture clue says its line, a sound clue plays)
  ctx.setHear(() => { if (canReplay() && root.dataset.phase === 'ask') showClueAgain().catch(ignoreStale); });

  // tapping the speech bubble replays all clues; in the strip a tap on one card replays just that clue
  bubble.addEventListener('click', () => { if (canReplay()) { ctx.sfx('tap'); showClueAgain().catch(ignoreStale); } });
  if (strip) {
    clueEls.forEach((el, i) => el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!canReplay() || !el.classList.contains('is-in')) return;
      ctx.sfx('tap');
      const mine = ++run;
      sayClue(i, mine).catch(ignoreStale);
    }));
  }

  /* ----- choosing ----- */
  async function speakChain(keys) {
    for (const key of keys) if (!(await say(key))) return false;
    return true;
  }

  // after a card dims, focus stays on the cards: the next free one (else the previous), not the clue or the top bar
  function keepOnCards(from) {
    const at = buttons.indexOf(from);
    const free = buttons.filter((b) => b.getAttribute('aria-disabled') !== 'true');
    const next = free.find((b) => buttons.indexOf(b) > at) || free[free.length - 1];
    if (next) focus.set(next, true);
    else focus.ensure();
  }

  function onPick(id, btn) {
    if (solved || !alive() || !presented || btn.getAttribute('aria-disabled') === 'true') return;
    const res = judge(c, id);
    if (res.right) { solve(btn, res).catch(ignoreStale); return; }
    ctx.sfx('wrong');
    btn.classList.add('is-wrong');
    btn.setAttribute('aria-disabled', 'true');
    keepOnCards(btn);
    streak += 1;
    run += 1;
    const ruled = strip && res.ruledOutBy !== undefined ? clueEls[res.ruledOutBy] : null;
    (async () => {
      if (!(await say(res.nameKey))) return;
      // the clue this animal does not fit is marked while its hint line plays
      if (ruled) ruled.classList.add('is-ruled');
      let ok;
      try { ok = await say(res.lineKey); } finally { if (ruled) ruled.classList.remove('is-ruled'); }
      if (!ok || !(await say('an.look-again'))) return;
      if (hintDue(ctx.level, streak)) {
        streak = 0;
        await showClueAgain();
      }
    })().catch(ignoreStale);
  }

  /* ----- solved: the reveal ----- */
  async function solve(btn, res) {
    solved = true;
    ctx.sfx('correct');
    btn.classList.add('is-right');
    buttons.forEach((b) => { if (b !== btn) b.classList.add('is-away'); });
    burst(btn);
    await wait(SOLVED_HOLD_MS);

    const photo = pic(target.reveal, 'an-reveal__img');
    photo.style.setProperty('--fx', target.face[0]);   // the head: the photo is framed and zoomed toward it (css)
    photo.style.setProperty('--fy', target.face[1]);
    const happy = pic(puppyHappyAsset, 'an-reveal__puppy');
    const next = h('button', { class: 'btn an-next', dataset: { nav: '', autofocus: '' }, 'aria-label': t('an.next-clue') }, icon('play'));
    const reveal = h('div', { class: 'an-reveal', 'aria-hidden': 'true' },
      photo,
      h('div', { class: 'an-reveal__bar' },
        h('div', { class: 'an-reveal__puppy-wrap' }, happy),
        h('div', { class: 'an-reveal__name' }, t(target.nameKey))));
    root.append(reveal, next);
    const frame = () => {
      const w = reveal.clientWidth, hgt = reveal.clientHeight;
      if (!w || !hgt) return;
      const [px, py] = facePosition(target.face, w, hgt);
      photo.style.setProperty('--px', px.toFixed(2));
      photo.style.setProperty('--py', py.toFixed(2));
    };
    frame();
    if (typeof ResizeObserver === 'function') { frameWatch = new ResizeObserver(frame); frameWatch.observe(reveal); }
    root.dataset.phase = 'reveal';
    void reveal.offsetWidth;
    reveal.classList.add('is-in');
    ctx.sfx('pop');

    await wait(500);
    await say('an.solved');
    await say(res.nameKey);
    const factKey = pickFact(target.id, facts, Math.random);   // chosen once: hear-again repeats this same fact
    ctx.setHear(() => { speakChain([res.nameKey, factKey]).catch(ignoreStale); });   // in the reveal: the name and the fact again
    await rsay(factKey);
    if (index === total - 1) await say('an.done');
    next.classList.add('is-in');
    await wait(200);
    focus.set(next, true);
    next.addEventListener('click', () => {
      if (!alive()) return;
      ctx.sfx('tap');
      round.answer(true, next);
    });
  }

  /* ----- go ----- */
  (async () => {
    ctx.stage.replaceChildren(root);
    await guard(Promise.race([warm, ctx.wait(READY_MAX_MS)]));
    waiting.remove();
    prefetchNext();
    // the suspects are there from the start, so the child can compare the animals while the clues arrive; they are inert
    // until the last clue has been presented: focus may rest on a card (silently) but moving and choosing do nothing
    cards.append(...buttons);
    root.dataset.phase = strip ? 'clue' : 'ask';
    focus.set(buttons[0], true);
    ctx.setMove(() => buttons.includes(focus.current()));
    await presentClues(index === 0);   // the case line opens the first case of a game only
    presented = true;
    ctx.setMove(null);
    delete root.dataset.hold;
    root.dataset.phase = 'ask';
    focus.set(buttons[0], true);
  })().catch(ignoreStale);

  return () => { refsAlive = false; if (frameWatch) { frameWatch.disconnect(); frameWatch = null; } };
}

function ignoreStale(e) {
  if (e !== STALE) console.error(e);
}

/* ---------- one play-through ---------- */
// Facts already told, per animal: lives for the page (not stored, INV-4), so replays in one sitting hear new facts.
const facts = newFactMemory();
let endRound = null;
function start(ctx) {
  const gen = ++generation;
  const plan = pickCases(ctx.level, Math.random);
  const warmed = new Map();
  const warm = (i) => {
    if (i < plan.length && !warmed.has(i)) warmed.set(i, warmCase(plan[i]));
    return warmed.get(i) || Promise.resolve();
  };
  warm(0);
  ctx.runRounds(plan.length, (i, round) => {
    if (endRound) endRound();
    if (gen !== generation) return;
    endRound = playCase({ ctx, round, c: plan[i], index: i, total: plan.length, warm: warm(i), prefetchNext: () => warm(i + 1) });
  });
}

function stop() {
  generation += 1;
  if (endRound) endRound();
  endRound = null;
}

registerGame({
  id: 'animals',
  nameKey: 'an.name',
  introKey: 'an.intro',
  icon: pawIcon,
  color: 'rose',
  levels: LEVELS,
  assets: { images: [puppyAsset, puppyHappyAsset], sounds: [] },
  start,
  stop,
});
