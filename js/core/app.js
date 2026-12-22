/* app.js: boots the single page and routes between screens (ADR-3).
   Flow: start -> home (game tiles) -> level choice -> [loading] -> game -> celebration -> home.

   Back (B / Escape / Backspace / GoBack / the browser's back): on the level screen goes home; during a game opens
   the "go home?" overlay with "keep playing" focused; on the celebration goes home; on start and home it does nothing.
   Games never listen to input: they get ctx (session.js) and may take over "move" with ctx.setMove.
*/
import * as input from './input.js';
import * as focus from './focus.js';
import * as audio from './audio.js';
import * as voice from './voice.js';
import * as lang from './lang.js';
import * as storage from './storage.js';
import { listGames } from './registry.js';
import { createSession } from './session.js';
import { padMayChoose } from './gate.js';
import { preload, collectUrls } from './loader.js';
import { burst } from './ui.js';
import * as screens from './screens.js';
import * as update from './update.js';
import '../games/demo.js';
import '../games/dino.js';
import '../games/lab.js';
import '../games/animals.js';
import '../games/city.js';

const MIN_LOADING_MS = 500;

const root = document.getElementById('app');
const state = {
  name: 'start',
  game: null,
  session: null,
  overlay: null,
  overlayReturn: null,
  moveOverride: null,
  screenEl: null,
  token: 0,
};
const ready = Promise.all([lang.load(), voice.init()]);

/* ---------- screen switching ---------- */
function show(name, el) {
  closeOverlay(true);
  endSession();
  state.token++;
  state.name = name;
  state.screenEl = el;
  root.replaceChildren(el);
  focus.setRoot(el);
  focus.focusFirst();
  ring = null;
  paintRing();
  update.screenChanged();
}

function endSession() {
  if (state.session) state.session.stop();
  state.session = null;
  state.moveOverride = null;
  voice.stop();
}

/* ---------- browser history: the browser's back button / Android back gesture acts as "back" ---------- */
let pushed = false;
function pushHistory() {
  if (pushed) return;
  try { window.history.pushState({ inner: true }, ''); pushed = true; } catch (e) { /* ignore */ }
}
window.addEventListener('popstate', () => {
  pushed = false;
  const target = handleBack();
  // showHome is async: judge by where back is heading, not by state.name, which still names the old screen
  if (target !== 'home' && state.name !== 'home' && state.name !== 'start') pushHistory();
});

/* ---------- save ring: the parent's progress ring on the start and home screens ---------- */
let ring = null;          // { el, set } of the screen currently showing it
let ringDoneAt = 0;       // when the tick appeared (0 = not done)
let ringGone = false;     // tick faded out: never show it again until a new download starts
let ringTimer = 0;

function paintRing() {
  const s = update.ringNow();
  if (!ring && (state.name === 'start' || state.name === 'home') && state.screenEl && s.mode !== 'hidden' && !(s.mode === 'done' && ringGone)) {
    ring = screens.saveRing();
    state.screenEl.append(ring.el);
  }
  if (!ring) return;
  if (s.mode === 'hidden' || (s.mode === 'done' && ringGone)) { ring.el.remove(); ring = null; return; }
  ring.set(s, ringDoneAt ? performance.now() - ringDoneAt : 0);
}

function ringChanged(s) {
  if (s.mode === 'progress') { ringGone = false; ringDoneAt = 0; clearTimeout(ringTimer); }
  if (s.mode === 'done' && !ringDoneAt) {
    ringDoneAt = performance.now();
    ringTimer = setTimeout(() => { ringGone = true; paintRing(); }, screens.RING_HOLD_MS + screens.RING_FADE_MS);
  }
  if (s.mode === 'hidden') { clearTimeout(ringTimer); ringDoneAt = 0; }
  paintRing();
}
update.onRing(ringChanged);


/* ---------- screens ---------- */
function showStart() {
  show('start', screens.startScreen({ onPlay: () => { audio.unlock(); showHome(true); } }));
}

async function showHome(greet = false) {
  await ready;
  show('home', screens.homeScreen({
    games: listGames(),
    soundOn: storage.isSoundOn(),
    onPick: (game) => { audio.play('tap'); showLevels(game); },
    onToggleSound: (button) => {
      storage.setSoundOn(!storage.isSoundOn());
      const on = storage.isSoundOn();
      button.replaceChildren(screens.soundIcon(on));
      button.setAttribute('aria-pressed', String(on));
      if (!on) voice.stop();
      audio.play('tap');
    },
  }));
  if (greet) voice.say('core.welcome').then((finished) => (finished && state.name === 'home' ? voice.say('core.choose-game') : null));
  else voice.say('core.choose-game');
}

function showLevels(game) {
  pushHistory();
  state.game = game;
  show('levels', screens.levelScreen({
    game,
    onPick: (level) => { audio.play('tap'); startGame(game, level); },
    onBack: () => showHome(),
  }));
  voice.say('core.choose-level');
}

async function startGame(game, level) {
  pushHistory();
  state.game = game;
  const total = collectUrls(game.assets).length;
  if (total > 0) {
    const loading = screens.loadingScreen();
    show('loading', loading.el);
    const token = state.token;
    const started = performance.now();
    await preload(game.assets, loading.setProgress);
    const rest = MIN_LOADING_MS - (performance.now() - started);
    if (rest > 0) await new Promise((r) => setTimeout(r, rest));
    if (state.token !== token) return;   // the child left while loading
  }
  const screen = screens.gameScreen({ game, onHome: () => openOverlay(), onHear: () => handleAction({ type: 'hear' }) });
  show('game', screen.el);
  const session = createSession({
    game,
    level,
    host: {
      stage: screen.stage,
      setDots: screen.setDots,
      refocus: refocusStage,
      burst,
      setMove: (fn) => { state.moveOverride = fn; },
      finish: () => showCelebration(),
    },
  });
  state.session = session;
  session.start();
}

/* After a new round is drawn (fresh) focus its first choice; after a wrong answer keep the nearest one. */
function refocusStage(fresh) {
  const stage = state.screenEl.querySelector('.stage');
  const cur = focus.current();
  if (!fresh && cur) {
    focus.ensure();
    return;
  }
  const items = focus.list().filter((el) => stage.contains(el));
  const pick = items.find((el) => el.hasAttribute('data-autofocus')) || items[0];
  if (pick) focus.set(pick, true);
  else focus.ensure();
}

function showCelebration() {
  show('celebration', screens.celebrationScreen({ onHome: () => { audio.play('tap'); showHome(); } }));
  audio.play('celebrate');
  voice.say('core.celebrate');
}

/* ---------- go-home overlay ---------- */
function openOverlay() {
  if (state.overlay || state.name !== 'game') return;
  if (state.session && state.session.locked) return;   // mid-praise: the next press will do
  const overlay = screens.goHomeOverlay({
    onKeep: () => { audio.play('tap'); closeOverlay(); },
    onStop: () => { audio.play('tap'); showHome(); },
    onDismiss: () => closeOverlay(),
  });
  state.overlayReturn = focus.current();
  state.overlay = overlay;
  document.body.append(overlay);
  focus.setRoot(overlay);
  focus.focusFirst();
  voice.say('core.go-home');
}

function closeOverlay(silent = false) {
  if (!state.overlay) return;
  state.overlay.remove();
  state.overlay = null;
  if (silent) return;
  focus.setRoot(state.screenEl);
  const back = state.overlayReturn;
  state.overlayReturn = null;
  if (back && focus.list().includes(back)) focus.set(back, true);
  else focus.focusFirst();
  if (state.session) state.session.hear();
}

/* ---------- actions ---------- */
/* Returns 'home' when back leads to the home screen, otherwise null. */
function handleBack() {
  if (state.overlay) closeOverlay();
  else if (state.name === 'levels' || state.name === 'celebration') { showHome(); return 'home'; }
  else if (state.name === 'game') openOverlay();
  return null;
}

/* A calm cue for a controller press that cannot start yet: the play button bounces once (no text, no flashing). */
function nudgePlay() {
  const play = state.screenEl && state.screenEl.querySelector('.btn--play');
  if (!play) return;
  play.classList.remove('is-nudged');
  void play.offsetWidth;
  play.classList.add('is-nudged');
  play.addEventListener('animationend', () => play.classList.remove('is-nudged'), { once: true });
}

function handleAction(action) {
  const session = state.session;
  const busy = !state.overlay && session && session.locked;
  switch (action.type) {
    case 'tap':
      if (action.el && focus.list().includes(action.el)) focus.set(action.el, true);
      break;
    case 'move':
      if (busy) break;
      if (!state.overlay && state.moveOverride && state.moveOverride(action.dir)) break;
      focus.move(action.dir);
      break;
    case 'choose':
      if (busy) break;
      if (!padMayChoose({ screen: state.name, source: action.source, activated: input.hasActivation() })) {
        nudgePlay();
        break;
      }
      focus.activate();
      break;
    case 'back':
      handleBack();
      break;
    case 'hear':
      if (state.overlay) voice.say('core.go-home');
      else if (state.name === 'home') voice.say('core.choose-game');
      else if (state.name === 'levels') voice.say('core.choose-level');
      else if (session) session.hear();
      break;
    default:
  }
}

focus.onChange((el, silent) => {
  if (silent) return;
  audio.play('move');
  if (el.dataset.say) voice.say(el.dataset.say);
});

input.setHandler(handleAction);
input.onFirstGesture(() => audio.unlock());
input.start();
showStart();
update.start(() => state.name);
