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
// UPDATES: there is no skipWaiting/clients.claim on purpose. A new version installs in
// the background and takes over on the next full launch (after all windows close), so a
// running game never mixes old JS with new clips or lang. The very first visit is not
// controlled until a reload; that is fine, offline use starts after one online visit.

const VERSION = 'v1';
const PREFIX = 'play-and-learn-'; // the Pages origin is shared with other projects
const CACHE = PREFIX + VERSION;

const PRECACHE = [
  './',
  'index.html',
  'manifest.webmanifest',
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
  'css/demo.css',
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
  'js/core/voice.js',
  'js/games/demo.js',
  'lang/hu.json',
];

self.addEventListener('install', (event) => {
  // cache: 'reload' skips the HTTP cache (GitHub Pages sends max-age=600), so a new
  // version never stores stale copies.
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' }))))
  );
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
