/* input.js: the ONLY place with keyboard, gamepad and pointer listeners (ADR-4).

   Every device becomes four actions, delivered to one handler:
     { type: 'move', dir: 'up' | 'down' | 'left' | 'right' }
     { type: 'choose' }
     { type: 'back' }
     { type: 'hear' }          hear the instruction again

   Mapping
     Keyboard / TV remote: arrows = move, Enter or Space = choose, Escape / Backspace / GoBack = back, R = hear.
     Gamepad:  D-pad or left stick = move, A / X / Start = choose, B / Select = back, Y = hear.
               Holding a direction repeats slowly (first ~450 ms, then every ~250 ms).
     Pointer / touch: tapping a [data-nav] element reports { type: 'tap', el }; the browser's click does the choosing.
   Enter and Space are prevented, so a focused <button> never fires its native click as well (no double action).
   While a pointer is used, <body> has class using-pointer (the focus ring is hidden); any key or pad input removes it.

   Pad actions carry source: 'pad' (a controller press is not a user gesture for browsers, ADR-3).
   hasActivation() tells whether a real key press, click or tap has happened (or the browser says the page was activated).

   API
     start()                    attach the listeners (once)
     setHandler(fn)             fn(action); the app routes actions, games never add listeners
     onFirstGesture(fn)         fn() on the first key press, click or tap (unlocks audio)
*/
const FIRST_REPEAT_MS = 450;
const NEXT_REPEAT_MS = 250;
const STICK_THRESHOLD = 0.6;

const KEY_DIRS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
const BACK_KEYS = ['Escape', 'Backspace', 'GoBack', 'BrowserBack'];

let handler = null;
let gestureFn = null;
let started = false;
let heldKey = null;
let nextKeyRepeat = 0;
const pads = new Map();

export function setHandler(fn) { handler = fn; }
export function onFirstGesture(fn) { gestureFn = fn; }

function emit(action) {
  if (handler) handler(action);
}

let activated = false;

export function hasActivation() {
  return activated || !!(navigator.userActivation && navigator.userActivation.hasBeenActive);
}

function gesture() {
  activated = true;
  if (gestureFn) {
    const fn = gestureFn;
    gestureFn = null;
    fn();
  }
}

function pointerMode(on) {
  document.body.classList.toggle('using-pointer', on);
}

function onKeyDown(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const dir = KEY_DIRS[e.key];
  if (dir) {
    e.preventDefault();
    pointerMode(false);
    gesture();
    const now = performance.now();
    if (e.repeat) {
      if (heldKey === e.key && now >= nextKeyRepeat) {
        nextKeyRepeat = now + NEXT_REPEAT_MS;
        emit({ type: 'move', dir });
      }
      return;
    }
    heldKey = e.key;
    nextKeyRepeat = now + FIRST_REPEAT_MS;
    emit({ type: 'move', dir });
  } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
    e.preventDefault();
    pointerMode(false);
    gesture();
    if (!e.repeat) emit({ type: 'choose' });
  } else if (BACK_KEYS.includes(e.key)) {
    e.preventDefault();
    pointerMode(false);
    if (!e.repeat) emit({ type: 'back' });
  } else if (e.key === 'r' || e.key === 'R') {
    pointerMode(false);
    gesture();
    if (!e.repeat) emit({ type: 'hear' });
  } else if (e.key === 'Tab') {
    e.preventDefault();   // focus is ours; the browser's own tab order would only add a second, unstyled focus
  }
}

function onKeyUp(e) {
  if (e.key === heldKey) heldKey = null;
}

function onPointerDown(e) {
  pointerMode(true);
  gesture();
  const el = e.target && e.target.closest ? e.target.closest('[data-nav]') : null;
  emit({ type: 'tap', el });
}

/* ---- gamepad ---- */
function padState(pad) {
  let st = pads.get(pad.index);
  if (!st) {
    // A button already held when the pad first shows up is not a press: it only woke the pad.
    st = { down: pad.buttons.map((b) => !!(b && b.pressed)), dir: null, nextAt: 0 };
    pads.set(pad.index, st);
  }
  return st;
}

function pollPads(now) {
  const list = navigator.getGamepads ? navigator.getGamepads() : [];
  const seen = new Set();
  for (const pad of list) {
    if (!pad || !pad.connected) continue;
    seen.add(pad.index);
    const st = padState(pad);
    const pressed = (i) => !!(pad.buttons[i] && pad.buttons[i].pressed);
    const edge = (i) => {
      const was = !!st.down[i];
      const isDown = pressed(i);
      st.down[i] = isDown;
      return isDown && !was;
    };
    const choose = edge(0) | edge(2) | edge(9);
    const back = edge(1) | edge(8);
    const hear = edge(3);
    for (const i of [12, 13, 14, 15]) st.down[i] = pressed(i);
    if (choose) { pointerMode(false); emit({ type: 'choose', source: 'pad' }); }
    if (back) { pointerMode(false); emit({ type: 'back', source: 'pad' }); }
    if (hear) { pointerMode(false); emit({ type: 'hear' }); }

    const ax = pad.axes[0] || 0;
    const ay = pad.axes[1] || 0;
    let dir = null;
    if (pressed(12) || ay < -STICK_THRESHOLD) dir = 'up';
    else if (pressed(13) || ay > STICK_THRESHOLD) dir = 'down';
    else if (pressed(14) || ax < -STICK_THRESHOLD) dir = 'left';
    else if (pressed(15) || ax > STICK_THRESHOLD) dir = 'right';
    if (dir && dir !== st.dir) {
      st.dir = dir;
      st.nextAt = now + FIRST_REPEAT_MS;
      pointerMode(false);
      emit({ type: 'move', dir });
    } else if (dir && now >= st.nextAt) {
      st.nextAt = now + NEXT_REPEAT_MS;
      emit({ type: 'move', dir });
    } else if (!dir) {
      st.dir = null;
    }
  }
  for (const index of Array.from(pads.keys())) if (!seen.has(index)) pads.delete(index);
  window.requestAnimationFrame(pollPads);
}

export function start() {
  if (started) return;
  started = true;
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('pointerdown', onPointerDown, true);
  window.requestAnimationFrame(pollPads);
}
