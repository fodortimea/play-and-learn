// Service worker: makes the app work offline after one online visit (ADR-8).
//
// VERSION RULE: any change to a served file (HTML, CSS, JS, lang, assets, manifest)
// needs a VERSION bump below. The cache is cache-first, so without a bump devices
// keep showing the old files. A bump creates a new cache; old ones are deleted on activate.
//
// PRECACHE is a strict list: cache.addAll fails the whole install if one file is
// missing. tests/sw.test.js checks that the list matches the files on disk exactly,
// so a forgotten or misspelled file fails the checks instead of breaking a device.
// Paths are relative to this file, so it works under /play-and-learn/.
//
// UPDATES: a new worker installs in the background and then WAITS. A plain reload never
// activates a waiting worker while any window of the site is open (the reloaded page is
// controlled by the old worker again), and tablets keep tabs alive for days. So:
//  - Pages from v3 on (js/core/update.js) answer a "ping" from the worker with their state. A page
//    asks the waiting worker to take over ("skip-waiting" message) and reloads once, only while it
//    shows the title screen and nothing was touched yet: that is a child opening the app, and a
//    reload there costs nothing (a reload after a press would also lose the browser's user
//    activation, which the controller gate needs). Otherwise the update waits for the next launch.
//    The worker re-checks every in-scope page before it skips waiting, so a takeover never lands
//    on a page that is mid-game.
//  - Pages from before v3 (the first release) have no such code and can never ask. If any
//    visible page of this app fails to answer the ping (2 s), this worker calls skipWaiting right after install,
//    so one ordinary reload shows the new version. Trade-off: such an old page that is
//    mid-game then gets later requests (clips, images) from the new cache, which is served
//    cache-first and falls back to the network. It already holds its JS in memory and the
//    files it needs are unchanged or only added, so it keeps working; this happens once.
//  - No claiming of open pages: the first visit is not controlled until a reload (offline use
//    starts after one online visit), and pages never switch worker without skipWaiting.
//    Chrome may delay the takeover while the old worker is busy with a media request (seen in
//    headless tests: usually under a second, once about 30 s); the page then reloads by itself.
//  - Old caches (only play-and-learn-*) are deleted on activate.

const VERSION = 'v3';
const PREFIX = 'play-and-learn-'; // the Pages origin is shared with other projects
const CACHE = PREFIX + VERSION;

const PRECACHE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'assets/dino/brachiosaurus-life.svg',
  'assets/dino/brachiosaurus-skeleton.svg',
  'assets/dino/dirt.svg',
  'assets/dino/mammoth-life.svg',
  'assets/dino/mammoth-skeleton.svg',
  'assets/dino/photos/brachiosaurus.webp',
  'assets/dino/photos/mammoth.webp',
  'assets/dino/photos/pteranodon.webp',
  'assets/dino/photos/smilodon.webp',
  'assets/dino/photos/stegosaurus.webp',
  'assets/dino/photos/trex.webp',
  'assets/dino/pteranodon-life.svg',
  'assets/dino/pteranodon-skeleton.svg',
  'assets/dino/smilodon-life.svg',
  'assets/dino/smilodon-skeleton.svg',
  'assets/dino/stegosaurus-life.svg',
  'assets/dino/stegosaurus-skeleton.svg',
  'assets/dino/trex-life.svg',
  'assets/dino/trex-skeleton.svg',
  'assets/shared/icons/icon-192.png',
  'assets/shared/icons/icon-512.png',
  'assets/shared/icons/icon-maskable-512.png',
  'assets/shared/icons/icon-maskable.svg',
  'assets/shared/icons/icon.svg',
  'assets/voice/hu/clips.json',
  'assets/voice/hu/core.celebrate.m4a',
  'assets/voice/hu/core.choose-game.m4a',
  'assets/voice/hu/core.choose-level.m4a',
  'assets/voice/hu/core.go-home.m4a',
  'assets/voice/hu/core.keep-playing.m4a',
  'assets/voice/hu/core.level.1.m4a',
  'assets/voice/hu/core.level.2.m4a',
  'assets/voice/hu/core.level.3.m4a',
  'assets/voice/hu/core.loading.m4a',
  'assets/voice/hu/core.praise.1.m4a',
  'assets/voice/hu/core.praise.2.m4a',
  'assets/voice/hu/core.praise.3.m4a',
  'assets/voice/hu/core.praise.4.m4a',
  'assets/voice/hu/core.stop-playing.m4a',
  'assets/voice/hu/core.try-again.m4a',
  'assets/voice/hu/core.welcome.m4a',
  'assets/voice/hu/demo.find.blue.m4a',
  'assets/voice/hu/demo.find.green.m4a',
  'assets/voice/hu/demo.find.orange.m4a',
  'assets/voice/hu/demo.find.purple.m4a',
  'assets/voice/hu/demo.find.red.m4a',
  'assets/voice/hu/demo.find.yellow.m4a',
  'assets/voice/hu/demo.intro.m4a',
  'assets/voice/hu/demo.name.m4a',
  'assets/voice/hu/dino.all-found.m4a',
  'assets/voice/hu/dino.assemble-mixed.m4a',
  'assets/voice/hu/dino.assemble.m4a',
  'assets/voice/hu/dino.clean-done.m4a',
  'assets/voice/hu/dino.clean.m4a',
  'assets/voice/hu/dino.dig.m4a',
  'assets/voice/hu/dino.empty.m4a',
  'assets/voice/hu/dino.fact.allosaurus.m4a',
  'assets/voice/hu/dino.fact.ankylosaurus.m4a',
  'assets/voice/hu/dino.fact.archaeopteryx.m4a',
  'assets/voice/hu/dino.fact.brachiosaurus.m4a',
  'assets/voice/hu/dino.fact.cavebear.m4a',
  'assets/voice/hu/dino.fact.dimetrodon.m4a',
  'assets/voice/hu/dino.fact.diplodocus.m4a',
  'assets/voice/hu/dino.fact.hatzegopteryx.m4a',
  'assets/voice/hu/dino.fact.ichthyosaurus.m4a',
  'assets/voice/hu/dino.fact.iguanodon.m4a',
  'assets/voice/hu/dino.fact.mammoth.m4a',
  'assets/voice/hu/dino.fact.mosasaurus.m4a',
  'assets/voice/hu/dino.fact.parasaurolophus.m4a',
  'assets/voice/hu/dino.fact.pteranodon.m4a',
  'assets/voice/hu/dino.fact.smilodon.m4a',
  'assets/voice/hu/dino.fact.spinosaurus.m4a',
  'assets/voice/hu/dino.fact.stegosaurus.m4a',
  'assets/voice/hu/dino.fact.trex.m4a',
  'assets/voice/hu/dino.fact.velociraptor.m4a',
  'assets/voice/hu/dino.flip.m4a',
  'assets/voice/hu/dino.found.m4a',
  'assets/voice/hu/dino.hint.back-legs.m4a',
  'assets/voice/hu/dino.hint.body.m4a',
  'assets/voice/hu/dino.hint.flippers.m4a',
  'assets/voice/hu/dino.hint.front-legs.m4a',
  'assets/voice/hu/dino.hint.legs.m4a',
  'assets/voice/hu/dino.hint.mixed.flippers.m4a',
  'assets/voice/hu/dino.hint.mixed.sail.m4a',
  'assets/voice/hu/dino.hint.mixed.too-big.m4a',
  'assets/voice/hu/dino.hint.mixed.too-small.m4a',
  'assets/voice/hu/dino.hint.mixed.tusks.m4a',
  'assets/voice/hu/dino.hint.mixed.wings.m4a',
  'assets/voice/hu/dino.hint.neck.m4a',
  'assets/voice/hu/dino.hint.sail.m4a',
  'assets/voice/hu/dino.hint.skull.m4a',
  'assets/voice/hu/dino.hint.tail.m4a',
  'assets/voice/hu/dino.hint.wings.m4a',
  'assets/voice/hu/dino.intro.m4a',
  'assets/voice/hu/dino.looked.m4a',
  'assets/voice/hu/dino.name.allosaurus.m4a',
  'assets/voice/hu/dino.name.ankylosaurus.m4a',
  'assets/voice/hu/dino.name.archaeopteryx.m4a',
  'assets/voice/hu/dino.name.brachiosaurus.m4a',
  'assets/voice/hu/dino.name.cavebear.m4a',
  'assets/voice/hu/dino.name.dimetrodon.m4a',
  'assets/voice/hu/dino.name.diplodocus.m4a',
  'assets/voice/hu/dino.name.hatzegopteryx.m4a',
  'assets/voice/hu/dino.name.ichthyosaurus.m4a',
  'assets/voice/hu/dino.name.iguanodon.m4a',
  'assets/voice/hu/dino.name.m4a',
  'assets/voice/hu/dino.name.mammoth.m4a',
  'assets/voice/hu/dino.name.mosasaurus.m4a',
  'assets/voice/hu/dino.name.parasaurolophus.m4a',
  'assets/voice/hu/dino.name.pteranodon.m4a',
  'assets/voice/hu/dino.name.smilodon.m4a',
  'assets/voice/hu/dino.name.spinosaurus.m4a',
  'assets/voice/hu/dino.name.stegosaurus.m4a',
  'assets/voice/hu/dino.name.trex.m4a',
  'assets/voice/hu/dino.name.velociraptor.m4a',
  'assets/voice/hu/dino.not-here.m4a',
  'assets/voice/hu/dino.real.allosaurus.m4a',
  'assets/voice/hu/dino.real.ankylosaurus.m4a',
  'assets/voice/hu/dino.real.archaeopteryx.m4a',
  'assets/voice/hu/dino.real.brachiosaurus.m4a',
  'assets/voice/hu/dino.real.cavebear.m4a',
  'assets/voice/hu/dino.real.dimetrodon.m4a',
  'assets/voice/hu/dino.real.diplodocus.m4a',
  'assets/voice/hu/dino.real.hatzegopteryx.m4a',
  'assets/voice/hu/dino.real.ichthyosaurus.m4a',
  'assets/voice/hu/dino.real.iguanodon.m4a',
  'assets/voice/hu/dino.real.mammoth.m4a',
  'assets/voice/hu/dino.real.mosasaurus.m4a',
  'assets/voice/hu/dino.real.parasaurolophus.m4a',
  'assets/voice/hu/dino.real.pteranodon.m4a',
  'assets/voice/hu/dino.real.smilodon.m4a',
  'assets/voice/hu/dino.real.spinosaurus.m4a',
  'assets/voice/hu/dino.real.stegosaurus.m4a',
  'assets/voice/hu/dino.real.trex.m4a',
  'assets/voice/hu/dino.real.velociraptor.m4a',
  'assets/voice/hu/dino.size.allosaurus.m4a',
  'assets/voice/hu/dino.size.ankylosaurus.m4a',
  'assets/voice/hu/dino.size.archaeopteryx.m4a',
  'assets/voice/hu/dino.size.brachiosaurus.m4a',
  'assets/voice/hu/dino.size.cavebear.m4a',
  'assets/voice/hu/dino.size.dimetrodon.m4a',
  'assets/voice/hu/dino.size.diplodocus.m4a',
  'assets/voice/hu/dino.size.hatzegopteryx.m4a',
  'assets/voice/hu/dino.size.ichthyosaurus.m4a',
  'assets/voice/hu/dino.size.iguanodon.m4a',
  'assets/voice/hu/dino.size.mammoth.m4a',
  'assets/voice/hu/dino.size.mosasaurus.m4a',
  'assets/voice/hu/dino.size.parasaurolophus.m4a',
  'assets/voice/hu/dino.size.pteranodon.m4a',
  'assets/voice/hu/dino.size.smilodon.m4a',
  'assets/voice/hu/dino.size.spinosaurus.m4a',
  'assets/voice/hu/dino.size.stegosaurus.m4a',
  'assets/voice/hu/dino.size.trex.m4a',
  'assets/voice/hu/dino.size.velociraptor.m4a',
  'assets/voice/hu/dino.turn.m4a',
  'css/demo.css',
  'css/dino.css',
  'css/style.css',
  'css/tokens.css',
  'js/core/app.js',
  'js/core/audio.js',
  'js/core/celebration.js',
  'js/core/focus.js',
  'js/core/gate.js',
  'js/core/input.js',
  'js/core/lang.js',
  'js/core/loader.js',
  'js/core/registry.js',
  'js/core/screens.js',
  'js/core/sequence.js',
  'js/core/session.js',
  'js/core/storage.js',
  'js/core/ui.js',
  'js/core/update.js',
  'js/core/voice.js',
  'js/games/demo.js',
  'js/games/dino-data.js',
  'js/games/dino-logic.js',
  'js/games/dino.js',
  'lang/hu.json',
];

// Asks every open window of THIS app (not other projects on the same origin) for its state.
// A page answers {aware:true, safe:bool}; safe = on the title screen, nothing touched yet (update.js).
// Only a visible window that stays silent counts as proof of an old page: a hidden tab can be frozen.
function askPages(ms = 2000) {
  return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((all) => {
    const mine = all.filter((c) => c.url.startsWith(self.registration.scope));
    return Promise.all(mine.map((c) => new Promise((resolve) => {
      const ch = new MessageChannel();
      const done = (answer) => { clearTimeout(timer); resolve({ visible: c.visibilityState === 'visible', answer }); };
      const timer = setTimeout(() => done(null), ms);
      ch.port1.onmessage = (e) => done(e.data || null);
      try { c.postMessage({ type: 'ping' }, [ch.port2]); } catch (err) { done(null); }
    })));
  });
}

// Pure decision (tested in tests/sw.test.js). results: [{visible, answer}], answer null = silent.
// 'install': take over at once only when a visible page cannot ask (the first release has no update code).
// 'request': a page asked; take over only when every page that answered is safe and no visible page is silent.
// DECIDE-START
function shouldSkip(results, mode) {
  const oldPage = results.some((r) => r.visible && !(r.answer && r.answer.aware));
  if (mode === 'install') return oldPage;
  return !oldPage && results.every((r) => !r.answer || r.answer.safe === true);
}
// DECIDE-END

self.addEventListener('install', (event) => {
  // cache: 'reload' skips the HTTP cache (GitHub Pages sends max-age=600), so a new
  // version never stores stale copies.
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => askPages())
      .then((results) => { if (shouldSkip(results, 'install')) return self.skipWaiting(); })
  );
});

self.addEventListener('message', (event) => {
  if (!event.data || event.data.type !== 'skip-waiting') return;
  // Re-check now: the asking page may have been left behind by another tab or a late takeover.
  event.waitUntil(askPages().then((results) => { if (shouldSkip(results, 'request')) return self.skipWaiting(); }));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
  );
});

// Safari asks for audio with Range requests and needs 206 answers, but the cache holds
// whole files. Returns {start, end} (inclusive), or null when the range is unsatisfiable.
// RANGE-START
function parseRange(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header || '');
  if (!m || (m[1] === '' && m[2] === '')) return null;
  let start, end;
  if (m[1] === '') { start = Math.max(0, size - Number(m[2])); end = size - 1; }
  else { start = Number(m[1]); end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1); }
  return start > end || start >= size ? null : { start, end };
}
// RANGE-END

async function rangeResponse(hit, header) {
  const buf = await hit.arrayBuffer();
  const r = parseRange(header, buf.byteLength);
  if (!r) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${buf.byteLength}` } });
  return new Response(buf.slice(r.start, r.end + 1), {
    status: 206,
    headers: {
      'Content-Type': hit.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Range': `bytes ${r.start}-${r.end}/${buf.byteLength}`,
      'Content-Length': String(r.end - r.start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return req.headers.has('range') ? rangeResponse(hit, req.headers.get('range')) : hit;
      return fetch(req).catch(() =>
        req.mode === 'navigate' ? caches.match('index.html') : Response.error()
      );
    })
  );
});
