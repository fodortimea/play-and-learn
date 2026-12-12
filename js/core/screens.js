/* screens.js: builds the DOM of the core screens (no routing, no side effects beyond the elements it returns).
   Focusable things carry data-nav (spatial navigation, focus.js); data-say = lang key spoken when focused.
   Screens show pictures first; any text comes from lang/hu.json and is decoration for the parent.

   startScreen({ onPlay })
   homeScreen({ games, soundOn, onPick(game), onToggleSound(button) })
   levelScreen({ game, onPick(level), onBack })
   loadingScreen()                      -> { el, setProgress(0..1) }
   gameScreen({ game, onHome, onHear }) -> { el, stage, setDots(total, done) }
   celebrationScreen({ onHome })
   goHomeOverlay({ onKeep, onStop, onDismiss })
   soundIcon(on)                        -> icon element for the sound button
*/
import { h, icon, starsRow } from './ui.js';
import { buildCelebration } from './celebration.js';
import { t } from './lang.js';

const nav = (extra) => Object.assign({ nav: '' }, extra);

export function soundIcon(on) {
  return icon(on ? 'note' : 'note-off');
}

function iconFor(game) {
  if (typeof game.icon === 'function') return game.icon();
  return icon(game.icon || 'star');
}

function backButton(onBack) {
  return h('button', { class: 'btn btn--icon screen__corner screen__corner--left', dataset: nav(), onclick: onBack }, icon('back'));
}

export function startScreen({ onPlay }) {
  const balloons = ['red', 'blue', 'yellow', 'green', 'purple', 'orange'].map((color, i) =>
    h('span', { class: `decor__balloon decor__balloon--${i + 1}`, dataset: { color } }, icon('balloon')));
  return h('main', { class: 'screen screen--start' },
    h('div', { class: 'decor', 'aria-hidden': 'true' }, balloons),
    h('button', { class: 'btn btn--play', dataset: nav({ autofocus: '' }), 'aria-label': t('core.welcome'), onclick: onPlay },
      h('span', { class: 'btn--play__pulse' }),
      icon('play')));
}

export function homeScreen({ games, soundOn, onPick, onToggleSound }) {
  const tiles = games.map((game) => h('button', {
    class: 'btn btn--tile',
    style: `--tile:var(--c-${game.color});--tile-soft:var(--c-${game.color}-soft)`,
    dataset: nav({ say: game.nameKey, game: game.id, autofocus: '' }),
    onclick: () => onPick(game),
  },
  h('span', { class: 'btn--tile__art' }, iconFor(game)),
  h('span', { class: 'btn--tile__label' }, t(game.nameKey))));

  const sound = h('button', {
    class: 'btn btn--icon screen__corner screen__corner--right',
    dataset: nav(),
    'aria-pressed': soundOn ? 'true' : 'false',
  }, soundIcon(soundOn));
  sound.addEventListener('click', () => onToggleSound(sound));

  return h('main', { class: 'screen screen--home' }, sound, h('div', { class: 'tiles' }, tiles));
}

export function levelScreen({ game, onPick, onBack }) {
  const buttons = [1, 2, 3].map((level) => h('button', {
    class: 'btn btn--level',
    dataset: nav({ say: `core.level.${level}`, level: String(level), ...(level === 1 ? { autofocus: '' } : {}) }),
    onclick: () => onPick(level),
  }, starsRow(level)));
  return h('main', { class: 'screen screen--levels', style: `--tile:var(--c-${game.color});--tile-soft:var(--c-${game.color}-soft)` },
    backButton(onBack),
    h('div', { class: 'level-head' },
      h('span', { class: 'level-head__art' }, iconFor(game)),
      h('span', { class: 'level-head__label' }, t(game.nameKey))),
    h('div', { class: 'level-row' }, buttons));
}

export function loadingScreen() {
  const fill = h('span', { class: 'loading__fill' });
  const el = h('main', { class: 'screen screen--loading', role: 'status', 'aria-label': t('core.loading') },
    h('div', { class: 'loading__dots', 'aria-hidden': 'true' },
      h('span'), h('span'), h('span')),
    h('div', { class: 'loading__bar', 'aria-hidden': 'true' }, fill));
  return { el, setProgress(p) { fill.style.transform = `scaleX(${Math.max(0.04, Math.min(1, p))})`; } };
}

export function gameScreen({ game, onHome, onHear }) {
  const dots = h('div', { class: 'dots', 'aria-hidden': 'true' });
  const stage = h('div', { class: 'stage', dataset: { state: 'ask' } });
  const home = h('button', { class: 'btn btn--icon', dataset: nav(), onclick: onHome }, icon('home'));
  const hear = h('button', { class: 'btn btn--icon', dataset: nav(), onclick: onHear }, icon('speaker'));
  const el = h('main', {
    class: 'screen screen--game',
    style: `--tile:var(--c-${game.color});--tile-soft:var(--c-${game.color}-soft)`,
  },
  h('header', { class: 'topbar' }, home, dots, hear),
  stage);
  return {
    el,
    stage,
    setDots(total, done) {
      if (dots.children.length !== total) {
        dots.replaceChildren(...Array.from({ length: total }, () => h('span', { class: 'dots__dot' })));
      }
      Array.from(dots.children).forEach((d, i) => d.classList.toggle('is-done', i < done));
    },
  };
}

export function celebrationScreen({ onHome }) {
  return h('main', { class: 'screen screen--celebration' },
    buildCelebration(),
    h('button', { class: 'btn btn--home', dataset: nav({ autofocus: '' }), onclick: onHome }, icon('home')));
}

export function goHomeOverlay({ onKeep, onStop, onDismiss }) {
  const keep = h('button', {
    class: 'btn btn--dialog btn--dialog-primary',
    dataset: nav({ say: 'core.keep-playing', autofocus: '' }),
    onclick: onKeep,
  }, icon('play'), h('span', { class: 'btn--dialog__label' }, t('core.keep-playing')));
  const stop = h('button', {
    class: 'btn btn--dialog',
    dataset: nav({ say: 'core.stop-playing' }),
    onclick: onStop,
  }, icon('home'), h('span', { class: 'btn--dialog__label' }, t('core.stop-playing')));
  const overlay = h('div', { class: 'overlay', role: 'dialog', 'aria-label': t('core.go-home') },
    h('div', { class: 'dialog' },
      h('div', { class: 'dialog__title' }, t('core.go-home')),
      h('div', { class: 'dialog__row' }, keep, stop)));
  overlay.addEventListener('pointerdown', (e) => { if (e.target === overlay) onDismiss(); });
  return overlay;
}
