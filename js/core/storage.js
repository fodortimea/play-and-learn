/* storage.js: the ONLY place that touches browser storage (ADR-7).
   Device settings only: sound on/off. Never scores, progress or names.

   API
     isSoundOn()        -> boolean (default true)
     setSoundOn(bool)
*/
const KEY = 'playlearn.settings';
let cache = null;

function read() {
  if (cache) return cache;
  cache = { sound: true };
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.sound === 'boolean') cache.sound = parsed.sound;
    }
  } catch (e) { /* storage blocked or corrupt: keep defaults */ }
  return cache;
}

export function isSoundOn() {
  return read().sound;
}

export function setSoundOn(on) {
  read().sound = !!on;
  try { window.localStorage.setItem(KEY, JSON.stringify({ sound: cache.sound })); } catch (e) { /* ignore */ }
}
