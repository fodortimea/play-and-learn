/* Core: input (gamepad / keyboard / TV remote / touch), focus navigation,
   sound effects, speech, screens and the round-based game runner. */
(function () {
  'use strict';
  const App = (window.App = {});

  // ---------- Text (translate here) ----------
  const LANG = 'en-US';
  const T = {
    title: 'Play & Learn',
    hello: 'Hello! Pick a game.',
    pickLevel: 'Pick a level.',
    levels: ['Level one. Easy.', 'Level two.', 'Level three. Tricky!'],
    goHome: 'Go home?',
    keepPlaying: 'Keep playing',
    home: 'Home',
    again: 'Play again',
    nextLevel: 'Next level',
    praise: ['Great job!', 'Yes!', 'You got it!', 'Super!', 'Well done!', 'Awesome!', 'Hooray!'],
    tryAgain: ['Try again!', 'Hmm, not that one.', 'Almost! Try again.', 'Oops! Try another one.'],
    done: ['Hooray! You did it!', 'Amazing! All done!', 'Fantastic! You finished!'],
  };
  App.T = T;

  // ---------- Helpers ----------
  const h = (tag, attrs, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return el;
  };
  const rand = (n) => Math.floor(Math.random() * n);
  const between = (a, b) => a + rand(b - a + 1);
  const pick = (a) => a[rand(a.length)];
  const shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const sample = (a, n) => shuffle(a).slice(0, n);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  Object.assign(App, { h, rand, between, pick, shuffle, sample, wait });

  const store = {
    get(k, d) {
      try {
        const v = localStorage.getItem('playlearn.' + k);
        return v == null ? d : JSON.parse(v);
      } catch (e) { return d; }
    },
    set(k, v) {
      try { localStorage.setItem('playlearn.' + k, JSON.stringify(v)); } catch (e) {}
    },
  };
  App.store = store;
  const settings = store.get('settings', { sound: true });

  // ---------- Sound effects (generated, no files needed) ----------
  let actx = null;
  function audio() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) actx = new AC();
    }
    if (actx && actx.state === 'suspended') actx.resume();
    return actx;
  }
  function tone(freq, start, dur, type, vol) {
    const c = audio();
    if (!c || !settings.sound) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    const t = c.currentTime + start;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  const sfx = {
    move() { tone(700, 0, 0.07, 'triangle', 0.07); },
    tap() { tone(520, 0, 0.12, 'triangle', 0.18); },
    step() { tone(440, 0, 0.08, 'square', 0.05); tone(660, 0.06, 0.08, 'square', 0.04); },
    bump() { tone(150, 0, 0.15, 'sawtooth', 0.08); },
    flip() { tone(880, 0, 0.06, 'triangle', 0.1); },
    good() { [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.25, 'triangle', 0.2)); },
    match() { [659, 988].forEach((f, i) => tone(f, i * 0.08, 0.2, 'triangle', 0.15)); },
    bad() { tone(260, 0, 0.18, 'sine', 0.16); tone(200, 0.14, 0.25, 'sine', 0.16); },
    win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.3, 'triangle', 0.2)); },
  };
  App.sfx = sfx;

  // ---------- Speech (for children who can't read yet) ----------
  let voice = null;
  function pickVoice() {
    const vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    const base = LANG.slice(0, 2);
    voice =
      vs.find((v) => v.lang === LANG && /google|samantha|natural/i.test(v.name)) ||
      vs.find((v) => v.lang === LANG) ||
      vs.find((v) => v.lang && v.lang.startsWith(base)) ||
      null;
  }
  if (window.speechSynthesis) {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  }
  /** Speak text (interrupting anything else). Resolves when finished. */
  function say(text) {
    return new Promise((resolve) => {
      if (!settings.sound || !window.speechSynthesis || !text) return resolve();
      let done = false;
      const fin = () => { if (!done) { done = true; resolve(); } };
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = LANG;
        if (voice) u.voice = voice;
        u.rate = 0.9;
        u.pitch = 1.1;
        u.onend = fin;
        u.onerror = fin;
        setTimeout(fin, 1500 + text.length * 85); // safety net: onend is unreliable
        speechSynthesis.speak(u);
      } catch (e) { fin(); }
    });
  }
  App.say = say;

  let unlocked = false;
  function unlock() {
    audio();
    if (!unlocked && window.speechSynthesis) {
      unlocked = true;
      try {
        const u = new SpeechSynthesisUtterance(' ');
        u.volume = 0;
        speechSynthesis.speak(u);
      } catch (e) {}
    }
  }

  // ---------- Focus navigation ----------
  let app, overlay = null, focused = null, handlers = {}, locked = false, session = 0;

  const root = () => overlay || app;
  function focusables() {
    return [...root().querySelectorAll('.f')].filter(
      (el) => !el.disabled && el.getClientRects().length
    );
  }
  function setFocus(el, silent) {
    if (focused) focused.classList.remove('focused');
    focused = el || null;
    if (!focused) return;
    focused.classList.add('focused');
    if (!silent) {
      sfx.move();
      if (focused.dataset.say) say(focused.dataset.say);
    }
  }
  function autoFocus() {
    const list = focusables();
    setFocus(list.find((e) => e.hasAttribute('data-autofocus')) || list[0], true);
  }
  /** If the focused element vanished, move focus to the nearest remaining one. */
  function ensureFocus() {
    const list = focusables();
    if (focused && list.includes(focused)) return;
    if (!list.length) return setFocus(null);
    let best = list[0];
    if (focused) {
      const r = focused.getBoundingClientRect();
      let bd = Infinity;
      for (const el of list) {
        const q = el.getBoundingClientRect();
        const d = Math.hypot(q.left - r.left, q.top - r.top);
        if (d < bd) { bd = d; best = el; }
      }
    }
    setFocus(best, true);
  }
  App.ensureFocus = ensureFocus;

  function moveFocus(dir) {
    const list = focusables();
    if (!list.length) return;
    if (!focused || !list.includes(focused)) return setFocus(list[0]);
    const r = focused.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let best = null, bs = Infinity;
    for (const el of list) {
      if (el === focused) continue;
      const q = el.getBoundingClientRect();
      const x = q.left + q.width / 2 - cx, y = q.top + q.height / 2 - cy;
      let main, side;
      if (dir === 'left') { main = -x; side = y; }
      else if (dir === 'right') { main = x; side = y; }
      else if (dir === 'up') { main = -y; side = x; }
      else { main = y; side = x; }
      if (main <= 2) continue;
      const s = main + Math.abs(side) * 2.5;
      if (s < bs) { bs = s; best = el; }
    }
    if (best) setFocus(best);
  }

  // ---------- Unified input ----------
  function onDir(d) {
    if (overlay) return moveFocus(d);
    if (locked) return;
    if (handlers.dir && handlers.dir(d) !== false) return;
    moveFocus(d);
  }
  function onSelect() {
    unlock();
    if (!overlay) {
      if (locked) return;
      if (handlers.select && handlers.select() !== false) return;
    }
    if (focused && document.contains(focused)) focused.click();
  }
  function onBack() {
    if (overlay) return closeOverlay();
    if (handlers.back) handlers.back();
  }
  function onRepeat() {
    if (handlers.repeat) handlers.repeat();
  }
  function usePointer(on) {
    document.body.classList.toggle('pointer', on);
  }

  const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
  let lastKeyMove = 0;
  addEventListener('keydown', (e) => {
    usePointer(false);
    if (KEYS[e.key]) {
      e.preventDefault();
      const now = performance.now();
      if (e.repeat && now - lastKeyMove < 180) return;
      lastKeyMove = now;
      onDir(KEYS[e.key]);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) onSelect();
    } else if (['Escape', 'Backspace', 'GoBack', 'BrowserBack'].includes(e.key)) {
      e.preventDefault();
      onBack();
    } else if (e.key === 'r' || e.key === 'R') {
      onRepeat();
    }
  });
  addEventListener('pointerdown', (e) => {
    unlock();
    usePointer(true);
    const f = e.target.closest && e.target.closest('.f');
    if (f && root().contains(f)) setFocus(f, true);
  }, true);

  // Gamepad: A/X = select, B = back, Y = hear again, D-pad or left stick = move
  const pads = {};
  function pollPads(t) {
    const list = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of list) {
      if (!p) continue;
      const st = pads[p.index] || (pads[p.index] = { b: [], dir: null, next: 0 });
      const pressed = (i) => !!(p.buttons[i] && p.buttons[i].pressed);
      const edge = (i) => {
        const now = pressed(i), was = st.b[i];
        st.b[i] = now;
        return now && !was;
      };
      const sel = edge(0) | edge(2) | edge(9);
      const back = edge(1) | edge(8);
      const rep = edge(3);
      if (sel) { usePointer(false); onSelect(); }
      if (back) onBack();
      if (rep) onRepeat();

      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      let dir = null;
      if (pressed(12) || ay < -0.6) dir = 'up';
      else if (pressed(13) || ay > 0.6) dir = 'down';
      else if (pressed(14) || ax < -0.6) dir = 'left';
      else if (pressed(15) || ax > 0.6) dir = 'right';
      if (dir) {
        if (dir !== st.dir) {
          st.dir = dir;
          st.next = t + 450;
          usePointer(false);
          onDir(dir);
        } else if (t >= st.next) {
          st.next = t + 250;
          onDir(dir);
        }
      } else st.dir = null;
    }
    requestAnimationFrame(pollPads);
  }
  addEventListener('gamepadconnected', () => {
    sfx.match();
    toast('🎮 ✓');
  });

  // ---------- Visual effects ----------
  function toast(text) {
    const t = h('div', { class: 'toast' }, text);
    document.body.append(t);
    setTimeout(() => t.remove(), 1800);
  }
  function burst(el, n) {
    if (!el || !el.getBoundingClientRect) return;
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    for (let k = 0; k < (n || 10); k++) {
      const s = h('span', { class: 'particle' }, pick(['⭐', '✨', '🌟']));
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      document.body.append(s);
      const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 140;
      const anim = s.animate(
        [
          { transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 },
          { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1.2)`, opacity: 0 },
        ],
        { duration: 900, easing: 'cubic-bezier(.2,.7,.3,1)' }
      );
      anim.onfinish = () => s.remove();
    }
  }
  function confetti() {
    for (let k = 0; k < 45; k++) {
      const s = h('span', { class: 'particle' }, pick(['🎉', '⭐', '🎈', '✨', '🌟', '🍬', '💖']));
      s.style.left = Math.random() * 100 + 'vw';
      s.style.top = '-12vh';
      document.body.append(s);
      const anim = s.animate(
        [
          { transform: 'translateY(0) rotate(0deg)' },
          { transform: `translateY(125vh) rotate(${Math.random() * 720 - 360}deg)` },
        ],
        { duration: 2200 + Math.random() * 2200, delay: Math.random() * 900, easing: 'ease-in', fill: 'backwards' }
      );
      anim.onfinish = () => s.remove();
    }
  }
  App.burst = burst;

  // ---------- Screens ----------
  const games = [];
  App.register = (g) => games.push(g);

  function screen(name, el) {
    session++;
    handlers = {};
    locked = false;
    closeOverlay(true);
    if (window.speechSynthesis) speechSynthesis.cancel();
    app.innerHTML = '';
    app.dataset.screen = name;
    app.append(el);
    focused = null;
    requestAnimationFrame(autoFocus);
  }

  function soundButton() {
    const b = h('button', { class: 'btn icon-btn', 'aria-label': 'sound' }, settings.sound ? '🔊' : '🔇');
    b.addEventListener('click', () => {
      settings.sound = !settings.sound;
      store.set('settings', settings);
      b.textContent = settings.sound ? '🔊' : '🔇';
      if (!settings.sound && window.speechSynthesis) speechSynthesis.cancel();
      sfx.tap();
    });
    return b;
  }

  function pushNav() {
    if (!(history.state && history.state.inner)) {
      try { history.pushState({ inner: 1 }, ''); } catch (e) {}
    }
  }
  addEventListener('popstate', () => {
    if (app.dataset.screen !== 'home' && app.dataset.screen !== 'splash') showHome();
  });

  function showSplash() {
    screen('splash', h('div', { class: 'splash' },
      h('div', { class: 'splash-emoji' }, '🦊 🚂 🤖'),
      h('h1', {}, T.title),
      h('button', {
        class: 'f btn big-play', 'data-autofocus': true,
        onclick: () => { unlock(); showHome(); say(T.hello); },
      }, '▶'),
      h('p', { class: 'hint' }, '🎮  ⌨️  👆')
    ));
  }

  function showHome() {
    const last = store.get('lastGame');
    const tiles = games.map((g) =>
      h('button', {
        class: 'f btn tile', style: `--c:${g.color}`, 'data-say': g.title,
        'data-autofocus': g.id === last, onclick: () => showLevels(g),
      },
        h('span', { class: 'tile-icon' }, g.icon),
        h('span', { class: 'tile-label' }, g.title)
      )
    );
    screen('home', h('div', { class: 'home' },
      h('div', { class: 'home-top' },
        h('div', { class: 'stars-total' }, '⭐ ', String(store.get('stars', 0))),
        h('h1', {}, T.title),
        soundButton()
      ),
      h('div', { class: 'tiles' }, tiles)
    ));
  }

  function showLevels(g) {
    store.set('lastGame', g.id);
    pushNav();
    const last = store.get('level.' + g.id, 1);
    const btns = [1, 2, 3].map((l) =>
      h('button', {
        class: 'f btn level', 'data-say': T.levels[l - 1],
        'data-autofocus': l === last, onclick: () => startGame(g, l),
      }, '⭐'.repeat(l))
    );
    screen('levels', h('div', { class: 'levels', style: `--c:${g.color}` },
      h('button', { class: 'btn icon-btn back', onclick: showHome }, '⬅️'),
      h('div', { class: 'level-icon' }, g.icon),
      h('h1', {}, g.title),
      h('div', { class: 'level-row' }, btns)
    ));
    handlers.back = showHome;
    handlers.repeat = () => say(g.title + '. ' + g.how + ' ' + T.pickLevel);
    handlers.repeat();
  }

  function confirmHome() {
    if (overlay) return;
    const prev = focused;
    const stay = h('button', { class: 'f btn level', 'data-say': T.keepPlaying, onclick: () => closeOverlay() }, '▶️');
    const go = h('button', { class: 'f btn level', 'data-say': T.home, onclick: () => showHome() }, '🏠');
    overlay = h('div', { class: 'overlay' }, h('div', { class: 'dialog' }, h('div', { class: 'level-row' }, go, stay)));
    overlay._prev = prev;
    document.body.append(overlay);
    setFocus(stay, true);
    say(T.goHome);
  }
  function closeOverlay(silent) {
    if (!overlay) return;
    const prev = overlay._prev;
    overlay.remove();
    overlay = null;
    if (silent) return;
    if (prev && document.contains(prev)) setFocus(prev, true);
    else setFocus(null);
  }
  App.confirmHome = confirmHome;

  // ---------- Game runner ----------
  function startGame(g, level) {
    store.set('level.' + g.id, level);
    pushNav();
    const total = typeof g.rounds === 'function' ? g.rounds(level) : g.rounds || 8;
    const dots = h('div', { class: 'dots' }, Array.from({ length: total }, () => h('span', { class: 'dot' })));
    const stage = h('div', { class: 'stage' });
    screen('game', h('div', { class: 'game', style: `--c:${g.color}` },
      h('div', { class: 'game-top' },
        h('button', { class: 'btn icon-btn', onclick: confirmHome }, '🏠'),
        dots,
        h('button', { class: 'btn icon-btn', onclick: () => ctx.repeat() }, '👂')
      ),
      stage
    ));
    const my = session;
    const alive = () => session === my;
    let i = 0, busy = false, prompt = '';

    const ctx = {
      level, stage, total,
      get round() { return i; },
      get busy() { return busy; },
      later(fn, ms) { setTimeout(() => { if (alive()) fn(); }, ms); },
      say(t) { prompt = t; return say(t); },
      repeat() { say(prompt); },
      /** Override input for this round: {dir(d), select(), back()} — return false to fall through. */
      on(hs) { Object.assign(handlers, hs); },
      lock(v) { locked = !!v; },
      focus(el) { setFocus(el, true); },
      correct(el, msg, minDelay) {
        if (busy) return;
        busy = true;
        locked = true;
        sfx.good();
        if (el) { el.classList.remove('yay'); void el.offsetWidth; el.classList.add('yay'); burst(el); }
        if (dots.children[i]) dots.children[i].classList.add('on');
        Promise.all([say(msg || pick(T.praise)), wait(minDelay || 1300)]).then(() => {
          if (!alive()) return;
          i++;
          if (i >= total) finish(g, level, total);
          else next();
        });
      },
      wrong(el, msg, dim) {
        if (busy) return;
        sfx.bad();
        if (el) {
          el.classList.remove('shake');
          void el.offsetWidth;
          el.classList.add('shake');
          if (dim !== false) el.classList.add('nope');
        }
        say(msg || pick(T.tryAgain));
      },
    };

    function next() {
      busy = false;
      locked = false;
      handlers = { back: confirmHome, repeat: () => ctx.repeat() };
      stage.innerHTML = '';
      g.round(ctx, i);
      requestAnimationFrame(autoFocus);
    }
    next();
  }

  function finish(g, level, n) {
    store.set('stars', store.get('stars', 0) + n);
    screen('finish', h('div', { class: 'finish', style: `--c:${g.color}` },
      h('div', { class: 'finish-emoji' }, '🏆'),
      h('div', { class: 'finish-stars' }, `+${n} ⭐`),
      h('div', { class: 'level-row' },
        h('button', { class: 'f btn level', 'data-say': T.again, 'data-autofocus': true, onclick: () => startGame(g, level) }, '🔁'),
        level < 3 && h('button', { class: 'f btn level', 'data-say': T.nextLevel, onclick: () => startGame(g, level + 1) }, '⏭️'),
        h('button', { class: 'f btn level', 'data-say': T.home, onclick: showHome }, '🏠')
      )
    ));
    handlers.back = showHome;
    sfx.win();
    confetti();
    say(pick(T.done));
  }

  App.boot = function () {
    app = document.getElementById('app');
    showSplash();
    requestAnimationFrame(pollPads);
  };
})();
