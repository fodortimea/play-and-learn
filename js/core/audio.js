/* audio.js: the ONLY AudioContext (ADR-4, ADR-5). Sound effects.

   Every effect has a calm code-generated version; recorded files (useFiles) replace it when present.

   API
     unlock()          call from a real key press, click or tap (browsers allow sound only after one)
     useFiles(map)     optional recorded files: { name: 'relative/path.m4a' }
     loadClip(path)    -> Promise<boolean>  fetch + decode a recorded clip once (cached); false on failure, never rejects.
                       Before unlock it waits for the first unlock, then loads (one fetch, however often it is asked)
     playClip(path)    -> Promise<void>     play a clip (through the same quiet master gain); resolves when it has finished, or
                       at once if sound is off, the clip is not loaded, or the context is not running. A clip already playing
                       is stopped first, so repeated presses never stack
     play(name)        name: 'move' | 'tap' | 'correct' | 'wrong' | 'pop' | 'celebrate'; never throws
   Respects the sound on/off setting. Nothing here is loud: everything goes through a quiet master gain.
*/
import { isSoundOn } from './storage.js';

const MASTER_GAIN = 0.55;

let ctx = null;
let master = null;
let pending = null;
const buffers = new Map();

function context() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = MASTER_GAIN;
    master.connect(ctx.destination);
  } catch (e) {
    ctx = null;
  }
  return ctx;
}

const clips = new Map();     // path -> Promise<AudioBuffer|null>
const clipWaiting = [];     // loadClip calls made before the context existed
let clipSource = null;      // { src, done } of the clip playing now

export function unlock() {
  const c = context();
  if (!c) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  while (clipWaiting.length) clipWaiting.shift()(c);
  if (pending) {
    const files = pending;
    pending = null;
    loadFiles(c, files);
  }
}

/* Register recorded effect files, e.g. useFiles({ correct: 'assets/shared/sounds/correct.m4a' }).
   Nothing is probed by default (a missing file would be a failed request); an effect without a file, or whose file
   fails to load or decode, keeps its generated sound. */
export function useFiles(files) {
  pending = Object.assign(pending || {}, files);
  if (ctx && ctx.state === 'running') unlock();
}

async function loadFiles(c, files) {
  await Promise.all(Object.keys(files).map(async (name) => {
    try {
      const res = await fetch(files[name]);
      if (!res.ok) return;
      buffers.set(name, await c.decodeAudioData(await res.arrayBuffer()));
    } catch (e) { /* this effect keeps its generated sound */ }
  }));
}

export function loadClip(path) {
  if (!clips.has(path)) {
    clips.set(path, new Promise((resolve) => {
      const run = async (c) => {
        try {
          const res = await fetch(path);
          resolve(res.ok ? await c.decodeAudioData(await res.arrayBuffer()) : null);
        } catch (e) { resolve(null); }
      };
      if (ctx) run(ctx);
      else clipWaiting.push(run);
    }));
  }
  return clips.get(path).then((buf) => buf !== null);
}

export async function playClip(path) {
  if (clipSource) { clipSource.stop(); }
  if (!isSoundOn()) return;
  const c = ctx;
  if (!c || c.state !== 'running' || !clips.has(path)) return;
  const buf = await clips.get(path);
  if (!buf) return;
  await new Promise((resolve) => {
    try {
      const src = c.createBufferSource();
      src.buffer = buf;
      src.connect(master);
      const mine = { stop() { try { src.stop(); } catch (e) { /* already over */ } resolve(); } };
      clipSource = mine;
      src.onended = () => { if (clipSource === mine) clipSource = null; resolve(); };
      src.start();
    } catch (e) { resolve(); }
  });
}

/* One soft note: sine/triangle with a quick fade-in and a smooth fade-out (no clicks, nothing harsh). */
function tone(c, freq, delay, length, volume, type = 'sine') {
  const osc = c.createOscillator();
  const gain = c.createGain();
  const t0 = c.currentTime + delay;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

const GENERATED = {
  move: (c) => tone(c, 660, 0, 0.09, 0.07, 'triangle'),
  tap: (c) => tone(c, 520, 0, 0.14, 0.14, 'triangle'),
  pop: (c) => { tone(c, 420, 0, 0.1, 0.12, 'sine'); tone(c, 640, 0.05, 0.12, 0.1, 'sine'); },
  correct: (c) => { tone(c, 523.25, 0, 0.28, 0.16, 'triangle'); tone(c, 783.99, 0.11, 0.4, 0.16, 'triangle'); },
  wrong: (c) => { tone(c, 330, 0, 0.3, 0.1, 'sine'); tone(c, 262, 0.16, 0.4, 0.1, 'sine'); },
  celebrate: (c) => {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(c, f, i * 0.16, 0.5, 0.14, 'triangle'));
    tone(c, 1046.5, 0.8, 0.9, 0.1, 'sine');
  },
};

export function play(name) {
  if (!isSoundOn()) return;
  const c = context();
  if (!c) return;
  if (c.state === 'suspended') { c.resume().catch(() => {}); return; }
  if (c.state !== 'running') return;
  try {
    const buf = buffers.get(name);
    if (buf) {
      const src = c.createBufferSource();
      src.buffer = buf;
      src.connect(master);
      src.start();
    } else if (GENERATED[name]) {
      GENERATED[name](c);
    }
  } catch (e) { /* sound is never worth a crash */ }
}
