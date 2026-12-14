/* update.js: registers the service worker and applies a new version at the one moment that costs nothing (ADR-8).
   A new worker waits (see sw.js). This page asks it to take over and reloads once, only on the title screen
   before anything was touched: that is a child opening the app. After a press, in a game or on a celebration
   nothing reloads; the update waits for the next launch. (A reload after a press would also drop the browser's
   user activation, which the controller gate needs.)

   Exports: start(getScreen) once at boot; screenChanged() after every screen switch.
   Pure and tested (tests/sw.test.js): isUntouchedStart, shouldApply. */

export function isUntouchedStart({ screen, touched }) {
  return screen === 'start' && !touched;
}

/* Reload now? Only with a new worker ready (or already active) and the page untouched on the title screen. */
export function shouldApply({ screen, touched, updateReady }) {
  return !!updateReady && isUntouchedStart({ screen, touched });
}

let getScreen = () => 'start';
let reg = null;
let hadController = false;
let reloading = false;
let leftStart = false;      // fallback for browsers without navigator.userActivation
let waitingReady = false;   // a worker is installed and waiting for the go-ahead
let activated = false;      // a new worker already took over; only a reload is missing

function touched() {
  const ua = navigator.userActivation;
  return ua ? ua.hasBeenActive : leftStart;
}

function reloadPage() {
  if (reloading) return;
  reloading = true;
  window.location.reload();
}

function apply() {
  const screen = getScreen();
  if (screen !== 'start') leftStart = true;
  if (!shouldApply({ screen, touched: touched(), updateReady: waitingReady || activated })) return;
  if (activated) { reloadPage(); return; }
  const w = reg && reg.waiting;
  if (!w) return;
  // An uncontrolled page (after a hard reload) gets no controllerchange: watch the worker itself.
  w.addEventListener('statechange', () => { if (w.state === 'activated') { activated = true; apply(); } });
  w.postMessage({ type: 'skip-waiting' });   // the worker re-checks all pages before it agrees
}

function watch(worker) {
  if (!worker) return;
  const ready = () => {
    // A waiting worker next to an active one is an update; the very first worker never waits.
    if (worker.state === 'installed' && reg && reg.active) { waitingReady = true; apply(); }
  };
  worker.addEventListener('statechange', ready);
  ready();
}

export function screenChanged() {
  apply();
}

export function start(screenGetter) {
  getScreen = screenGetter;
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(window.location.protocol)) return;
  const sw = navigator.serviceWorker;
  hadController = !!sw.controller;

  // The worker asks every open page for its state before it takes over (an old page cannot answer).
  sw.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'ping' && e.ports && e.ports[0]) {
      const screen = getScreen();
      e.ports[0].postMessage({ aware: true, safe: isUntouchedStart({ screen, touched: touched() }) });
    }
  });
  sw.addEventListener('controllerchange', () => {
    if (!hadController) return;   // the very first worker taking over needs no reload
    activated = true;
    apply();
  });

  const register = () => {
    sw.register('sw.js', { updateViaCache: 'none' }).then((r) => {
      reg = r;
      watch(r.waiting);
      r.addEventListener('updatefound', () => watch(r.installing));
      // A tablet keeps the page alive for days: look for a new version whenever it comes back to the screen.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') r.update().catch(() => {});
      });
    }).catch(() => {});   // a missing or failing worker must never matter
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register);
}
