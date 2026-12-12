/* focus.js: spatial navigation. Direction = nearest visible focusable that way.

   Pure (no DOM, unit-tested):
     isUsableRect(rect)                      false for missing / zero-size rects
     pickTarget(fromRect, rects, dir)        index into rects of the best target in dir, or -1
     pickNearest(fromRect, rects)            index of the rect closest to fromRect, or -1
   rect = { left, top, width, height }; dir = 'up' | 'down' | 'left' | 'right'

   DOM (used by app.js):
     setRoot(el)        focusables are the [data-nav] elements inside el
     list()             usable focusables (visible, not disabled, not aria-disabled)
     set(el, silent)    focus el (class is-focused); the change callback gets (el, silent)
     move(dir)          true when focus moved
     ensure()           if the focused element vanished, focus the nearest remaining one
     activate()         click the focused element; true if there was one
     current()
     onChange(fn)
*/

const SIDE_PENALTY = 2.5;   // how strongly a target off the pressed axis is discounted
const MIN_ADVANCE = 2;      // px a target's centre must lie beyond the current centre

export function isUsableRect(r) {
  return !!r && Number.isFinite(r.left) && Number.isFinite(r.top) && r.width > 0 && r.height > 0;
}

function centre(r) {
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

export function pickTarget(from, rects, dir) {
  if (!isUsableRect(from)) return -1;
  const c = centre(from);
  let best = -1;
  let bestScore = Infinity;
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    if (!isUsableRect(r) || r === from) continue;
    const q = centre(r);
    const dx = q.x - c.x;
    const dy = q.y - c.y;
    let main;
    let side;
    if (dir === 'left') { main = -dx; side = dy; }
    else if (dir === 'right') { main = dx; side = dy; }
    else if (dir === 'up') { main = -dy; side = dx; }
    else if (dir === 'down') { main = dy; side = dx; }
    else return -1;
    if (main <= MIN_ADVANCE) continue;
    const score = main + Math.abs(side) * SIDE_PENALTY;
    if (score < bestScore) { bestScore = score; best = i; }
  }
  return best;
}

export function pickNearest(from, rects) {
  if (!isUsableRect(from)) return rects.findIndex(isUsableRect);
  const c = centre(from);
  let best = -1;
  let bestD = Infinity;
  for (let i = 0; i < rects.length; i++) {
    if (!isUsableRect(rects[i])) continue;
    const q = centre(rects[i]);
    const d = Math.hypot(q.x - c.x, q.y - c.y);
    if (d < bestD) { bestD = d; best = i; }
  }
  return best;
}

/* ---- DOM part ---- */
let root = null;
let focused = null;
let changeFn = null;

export function setRoot(el) {
  if (focused) focused.classList.remove('is-focused');
  root = el;
  focused = null;
}

export function onChange(fn) {
  changeFn = fn;
}

function usable(el) {
  if (el.disabled || el.hidden || el.getAttribute('aria-disabled') === 'true') return false;
  if (!isUsableRect(el.getBoundingClientRect())) return false;
  return window.getComputedStyle(el).visibility !== 'hidden';
}

export function list() {
  if (!root) return [];
  return Array.from(root.querySelectorAll('[data-nav]')).filter(usable);
}

export function current() {
  return focused && root && root.contains(focused) ? focused : null;
}

export function set(el, silent = false) {
  if (focused && focused !== el) focused.classList.remove('is-focused');
  focused = el || null;
  if (!focused) return;
  focused.classList.add('is-focused');
  try { focused.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  if (changeFn) changeFn(focused, silent);
}

function rectOf(el) {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

export function move(dir) {
  const items = list();
  if (!items.length) return false;
  const cur = current();
  if (!cur || !items.includes(cur)) {
    set(items[0]);
    return true;
  }
  const idx = pickTarget(rectOf(cur), items.map(rectOf), dir);
  if (idx < 0) return false;
  set(items[idx]);
  return true;
}

export function ensure() {
  const items = list();
  const cur = current();
  if (cur && items.includes(cur)) return;
  if (!items.length) { set(null); return; }
  const from = cur ? rectOf(cur) : null;
  const idx = from ? pickNearest(from, items.map(rectOf)) : 0;
  set(items[idx < 0 ? 0 : idx], true);
}

export function focusFirst() {
  const items = list();
  const pre = items.find((el) => el.hasAttribute('data-autofocus')) || items[0];
  set(pre || null, true);
}

export function activate() {
  const cur = current();
  if (!cur) return false;
  cur.click();
  return true;
}
