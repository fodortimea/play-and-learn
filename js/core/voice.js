/* voice.js: the ONLY place that touches speechSynthesis (ADR-5).

   say(key) plays assets/voice/hu/<key>.m4a. A missing or failing clip falls back to the browser's
   Hungarian voice, speaking the text of that key from lang/hu.json. No clip, no text or no voice: silent, no error.
   A new line interrupts the previous one; the interrupted promise resolves too, with false.

   API
     init()   -> Promise<void>   loads assets/voice/hu/clips.json (the list of recorded keys), once
     say(key) -> Promise<boolean> resolves when the line has finished: true = played to the end (or timed out, or
                                 nothing to play), false = interrupted by a newer line. Chain follow-ups only on true.
     stop()                      silence everything now
   Respects the sound on/off setting.
*/
import { isSoundOn } from './storage.js';
import { t } from './lang.js';

const CLIP_DIR = 'assets/voice/hu/';
const CLIP_TIMEOUT_MS = 15000;
const SPEECH_BASE_MS = 2000;
const SPEECH_PER_CHAR_MS = 90;

let clipIndex = null;       // null = unknown (try each clip), otherwise an object of recorded keys
let hungarianVoice = null;
let voicesKnown = false;
let current = null;

export async function init() {
  loadVoices();
  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch (e) { /* ignore */ }
  }
  try {
    const res = await fetch(CLIP_DIR + 'clips.json');
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data === 'object') clipIndex = data;
    }
  } catch (e) { /* no index: clips are tried one by one */ }
}

function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  const all = window.speechSynthesis.getVoices();
  voicesKnown = all.length > 0;
  hungarianVoice = all.find((v) => /^hu([-_]|$)/i.test(v.lang)) || null;
}

export function stop() {
  if (current) current.cancel();
}

export function say(key) {
  stop();
  if (!isSoundOn() || !key) return Promise.resolve(true);
  return new Promise((resolve) => {
    const entry = { finished: false, audio: null, utter: null, timer: 0, fellBack: false };
    entry.finish = (completed = true) => {
      if (entry.finished) return;
      entry.finished = true;
      clearTimeout(entry.timer);
      if (current === entry) current = null;
      resolve(completed === true);
    };
    entry.cancel = () => {
      if (entry.audio) { try { entry.audio.pause(); } catch (e) { /* ignore */ } }
      if (entry.utter) { try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
      entry.finish(false);
    };
    current = entry;

    const hasClip = clipIndex === null || Object.prototype.hasOwnProperty.call(clipIndex, key);
    if (hasClip && typeof Audio === 'function') playClip(entry, key);
    else speak(entry, key);
  });
}

function playClip(entry, key) {
  const fail = () => speak(entry, key);
  entry.timer = setTimeout(() => entry.finish(), CLIP_TIMEOUT_MS);
  try {
    const audio = new Audio(CLIP_DIR + key + '.m4a');
    entry.audio = audio;
    audio.addEventListener('ended', () => entry.finish());
    audio.addEventListener('error', fail);
    const started = audio.play();
    if (started && started.catch) started.catch(fail);
  } catch (e) {
    fail();
  }
}

function speak(entry, key) {
  if (entry.finished || entry.fellBack) return;
  entry.fellBack = true;
  clearTimeout(entry.timer);
  const text = t(key);
  const usable = text && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance === 'function'
    && (hungarianVoice || !voicesKnown);
  if (!usable) { entry.finish(); return; }
  try {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'hu-HU';
    if (hungarianVoice) utter.voice = hungarianVoice;
    utter.rate = 0.9;
    utter.pitch = 1.05;
    utter.onend = () => entry.finish();
    utter.onerror = () => entry.finish();
    entry.utter = utter;
    entry.timer = setTimeout(() => entry.finish(), SPEECH_BASE_MS + text.length * SPEECH_PER_CHAR_MS);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  } catch (e) {
    entry.finish();
  }
}
