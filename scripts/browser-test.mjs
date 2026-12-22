#!/usr/bin/env node
// Headless browser test driver for play-and-learn (ADR-15, harness task H-8).
// Dev-only harness file: never served, no npm. Drives headless Chrome over the
// Chrome DevTools Protocol using Node built-ins only (global WebSocket, fetch).
//
// Usage:
//   node scripts/browser-test.mjs <scenario.json> [--url http://localhost:8000/] [--out <dir>] [--sizes tv,tablet,desktop]
//
// Without --url it serves the repository root itself (python3 -m http.server on a free port).
// Screenshots go to --out (default: $TMPDIR/play-and-learn-browser/<scenario>/), never into the repo.
// Exit code 0 = every step passed and no console errors / uncaught exceptions; 1 = failures.
//
// Scenario format (JSON), written by the coordinator from the acceptance criteria (ADR-15):
// {
//   "name": "foundation-loop",
//   "path": "index.html",                 // relative to the served root
//   "sizes": ["tv", "tablet", "desktop"],  // optional; default all three
//   "allowFailedRequests": ["assets/voice/"],  // optional: URL substrings whose 404s are tolerated
//   "steps": [
//     { "key": "Enter" },                  // ArrowUp/Down/Left/Right, Enter, Space, Escape, Backspace, r ...
//     { "tap": "#play" },                  // touch tap at the element's centre (touch emulation)
//     { "click": ".tile" },                // mouse click at the element's centre
//     { "wait": 400 },                     // ms
//     { "waitFor": ".level-screen", "timeout": 5000 },   // visible element
//     { "expectVisible": ".overlay" },
//     { "expectHidden": ".overlay" },
//     { "expectFocused": "[data-action=keep-playing]" }, // document.activeElement matches
//     { "eval": "document.querySelectorAll('.choice').length", "equals": 3 },
//     { "shot": "home" },                  // screenshot + automatic layout checks (no page overflow)
//     { "tapEval": "<js returning a selector>" },  // also clickEval: tap/click an element chosen at run time
//     { "keyUntil": "ArrowRight", "until": "<js boolean>", "max": 8 },  // press until true
//     { "tapUntil": "<js returning a selector>", "until": "<js boolean>", "max": 8 },  // tap until true; also clickUntil
//     { "botUntil": "<js returning {key}|{tap}|{click}|null>", "until": "<js boolean>", "max": 200, "after": 250 },  // in-page decision loop
//     { "offline": true }, { "reload": true }  // emulate no network; reload the page (service worker test)
//     { "repeat": 4, "steps": [ ... ] }    // nested steps, run n times
//   ]
// }
// Every "shot" also checks: no horizontal/vertical page overflow, and no visible element with
// zero-size text overflow (scrollWidth > clientWidth on elements with text). Findings are reported
// as UI defects (they fail the run): the coordinator still looks at every screenshot.

import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, basename, dirname } from 'node:path';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SIZES = { tv: [1920, 1080], tablet: [820, 1180], desktop: [1366, 768] };
const KEYS = {
  ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39, Enter: 13, ' ': 32, Space: 32,
  Escape: 27, Backspace: 8, Tab: 9, r: 82, R: 82,
};

function parseArgs(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) a[argv[i].slice(2)] = argv[i + 1]?.startsWith('--') ? true : argv[++i];
    else a._.push(argv[i]);
  }
  return a;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function freePort() {
  return new Promise((res, rej) => {
    const s = createServer();
    s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); });
    s.on('error', rej);
  });
}

async function waitHttp(url, ms = 10000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { const r = await fetch(url); if (r.ok || r.status === 404) return; } catch { /* not up yet */ }
    await sleep(150);
  }
  throw new Error(`server did not come up: ${url}`);
}

// ---------- minimal CDP client ----------
class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.handlers = [];
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id); this.pending.delete(msg.id);
        msg.error ? rej(new Error(`${msg.error.message} (${msg.error.code})`)) : res(msg.result);
      } else if (msg.method) {
        for (const h of this.handlers) h(msg);
      }
    });
  }
  static async connect(url) {
    const ws = new WebSocket(url);
    await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
    return new CDP(ws);
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((res, rej) => {
      const t = setTimeout(() => { this.pending.delete(id); rej(new Error(`CDP ${method} timed out`)); }, 15000);
      this.pending.set(id, { res: (v) => { clearTimeout(t); res(v); }, rej: (e) => { clearTimeout(t); rej(e); } });
    });
  }
  on(fn) { this.handlers.push(fn); }
  close() { try { this.ws.close(); } catch { /* ignore */ } }
}

async function launchChrome() {
  if (!existsSync(CHROME)) throw new Error(`Chrome not found at ${CHROME} (set CHROME_BIN)`);
  const profile = mkdtempSync(join(tmpdir(), 'pal-chrome-'));
  const proc = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    // --disable-audio-output: a fake audio sink, so media clocks run and clips end even when headless Chrome
    // finds no usable output device (seen 2026-12-14 with Chrome 158.0.8127.109: clips stayed at 0 s forever).
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--mute-audio', '--disable-audio-output', 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const portFile = join(profile, 'DevToolsActivePort');
  const end = Date.now() + 15000;
  while (!existsSync(portFile)) {
    if (Date.now() > end) throw new Error('Chrome did not start (no DevToolsActivePort)');
    await sleep(100);
  }
  const port = readFileSync(portFile, 'utf8').split('\n')[0].trim();
  return { proc, profile, port };
}

// ---------- page helpers ----------
async function evaluate(cdp, expression) {
  const r = await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(`eval failed: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
  return r.result.value;
}

const js = (s) => JSON.stringify(s);

async function centre(cdp, sel) {
  const box = await evaluate(cdp, `(() => { const e = document.querySelector(${js(sel)}); if (!e) return null;
    const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; })()`);
  if (!box) throw new Error(`no element ${sel}`);
  if (box.w === 0 || box.h === 0) throw new Error(`element ${sel} has zero size`);
  return box;
}

async function isVisible(cdp, sel) {
  return evaluate(cdp, `(() => { const e = document.querySelector(${js(sel)}); if (!e) return false;
    const r = e.getBoundingClientRect(); const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0.05; })()`);
}

async function key(cdp, k) {
  const code = KEYS[k] ?? k.toUpperCase().charCodeAt(0);
  const keyName = k === 'Space' ? ' ' : k;
  const text = keyName.length === 1 ? keyName : (keyName === 'Enter' ? '\r' : undefined);
  const base = { key: keyName, code: k === 'Space' || k === ' ' ? 'Space' : (k.length === 1 ? `Key${k.toUpperCase()}` : k), windowsVirtualKeyCode: code, nativeVirtualKeyCode: code };
  await cdp.send('Input.dispatchKeyEvent', { type: text ? 'keyDown' : 'rawKeyDown', ...base, ...(text ? { text } : {}) });
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
}

async function layoutDefects(cdp) {
  return evaluate(cdp, `(() => {
    const out = []; const d = document.documentElement;
    if (d.scrollWidth > innerWidth + 1) out.push('page overflows horizontally by ' + (d.scrollWidth - innerWidth) + 'px');
    if (d.scrollHeight > innerHeight + 1) out.push('page overflows vertically by ' + (d.scrollHeight - innerHeight) + 'px');
    for (const e of document.querySelectorAll('body *')) {
      const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
      const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none') continue;
      const hasText = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      if (hasText && (e.scrollWidth > e.clientWidth + 1) && s.overflow !== 'visible' && s.overflowX !== 'visible')
        out.push('text clipped in <' + e.tagName.toLowerCase() + (e.className ? '.' + String(e.className).split(' ')[0] : '') + '>');
      if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.top < -1) {
        if (s.position !== 'fixed' || true) {
          const big = r.width * r.height > 400;
          if (big && !e.closest('[data-offscreen-ok]')) out.push('<' + e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className ? '.' + String(e.className).split(' ')[0] : '') + '> extends outside the viewport');
        }
      }
    }
    return [...new Set(out)].slice(0, 12);
  })()`);
}

// ---------- runner ----------
async function runSize(port, baseUrl, scn, sizeName, outDir) {
  const [w, h] = SIZES[sizeName];
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const cdp = await CDP.connect(target.webSocketDebuggerUrl);
  const errors = []; const failed = []; const results = []; let shotN = 0;
  const allow = scn.allowFailedRequests || [];
  cdp.on((m) => {
    if (m.method === 'Runtime.exceptionThrown') errors.push('uncaught: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n')[0]);
    if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'assert'))
      errors.push('console.error: ' + m.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 200));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
      const u = m.params.entry.url || '';
      if (!allow.some((s) => u.includes(s) || m.params.entry.text.includes(s))) errors.push('log: ' + m.params.entry.text.slice(0, 160) + (u ? ` (${u.replace(baseUrl, '')})` : ''));
    }
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) {
      const u = m.params.response.url;
      if (!allow.some((s) => u.includes(s))) failed.push(`${m.params.response.status} ${u.replace(baseUrl, '')}`);
    }
  });
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Log.enable'); await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });

  const loaded = new Promise((res) => cdp.on((m) => { if (m.method === 'Page.loadEventFired') res(); }));
  await cdp.send('Page.navigate', { url: baseUrl + (scn.path || 'index.html') });
  await Promise.race([loaded, sleep(10000)]);
  await sleep(scn.settle ?? 300);

  async function step(s, label) {
    if ('key' in s) { await key(cdp, s.key); await sleep(s.after ?? 120); return `key ${s.key}`; }
    if ('tap' in s) {
      const c = await centre(cdp, s.tap);
      // Input.dispatchTouchEvent never acknowledges in headless Chrome; a synthesized tap gesture sends real touch events
      await cdp.send('Input.synthesizeTapGesture', { x: c.x, y: c.y, gestureSourceType: 'touch' });
      await sleep(s.after ?? 150); return `tap ${s.tap}`;
    }
    if ('click' in s) {
      const c = await centre(cdp, s.click);
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased'])
        await cdp.send('Input.dispatchMouseEvent', { type, x: c.x, y: c.y, button: 'left', clickCount: 1 });
      await sleep(s.after ?? 150); return `click ${s.click}`;
    }
    if ('tapEval' in s || 'clickEval' in s) {
      // the expression returns a selector, e.g. computed from what the page just said
      const sel = await evaluate(cdp, s.tapEval || s.clickEval);
      if (!sel) throw new Error(`no selector from ${s.tapEval || s.clickEval}`);
      return step('tapEval' in s ? { tap: sel, after: s.after } : { click: sel, after: s.after }, label);
    }
    if ('tapUntil' in s || 'clickUntil' in s) {
      // tap/click the element the expression picks, until "until" is true (e.g. every hidden bone found)
      const expr = s.tapUntil || s.clickUntil;
      for (let n = 0; n <= (s.max ?? 8); n++) {
        if (await evaluate(cdp, s.until)) return `${'tapUntil' in s ? 'tapUntil' : 'clickUntil'} (${n} presses)`;
        const sel = await evaluate(cdp, expr);
        if (!sel) throw new Error(`no selector from ${expr}`);
        await step('tapUntil' in s ? { tap: sel } : { click: sel }, label);
        await sleep(s.after ?? 300);
      }
      throw new Error(`tapUntil: never true: ${s.until}`);
    }
    if ('botUntil' in s) {
      // an in-page decision loop for games that move by themselves: the expression returns
      // {key:"ArrowLeft"} (press it), {tap:"<selector>"} (touch tap), {click:"<selector>"}, or null (just wait);
      // repeated until "until" is true. Input is still real CDP key/touch/mouse events.
      for (let n = 0; n <= (s.max ?? 200); n++) {
        if (await evaluate(cdp, s.until)) return `botUntil (${n} rounds)`;
        const act = await evaluate(cdp, s.botUntil);
        if (act && act.key) await key(cdp, act.key);
        else if (act && act.tap) await step({ tap: act.tap }, label);
        else if (act && act.click) await step({ click: act.click }, label);
        await sleep(s.after ?? 250);
      }
      throw new Error(`botUntil: never true: ${s.until}`);
    }
    if ('keyUntil' in s) {
      // press a key until the expression is true (e.g. focus reached a target); fails after max presses
      for (let n = 0; n <= (s.max ?? 8); n++) {
        if (await evaluate(cdp, s.until)) return `keyUntil ${s.keyUntil} (${n} presses)`;
        await key(cdp, s.keyUntil); await sleep(s.after ?? 200);
      }
      throw new Error(`keyUntil ${s.keyUntil}: never true: ${s.until}`);
    }
    if ('offline' in s) {
      await cdp.send('Network.emulateNetworkConditions', { offline: !!s.offline, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
      return `offline ${!!s.offline}`;
    }
    if ('reload' in s) {
      const done = new Promise((res) => cdp.on((m) => { if (m.method === 'Page.loadEventFired') res(); }));
      await cdp.send('Page.reload', { ignoreCache: false });
      await Promise.race([done, sleep(10000)]); await sleep(s.after ?? 400);
      return 'reload';
    }
    if ('wait' in s) { await sleep(s.wait); return `wait ${s.wait}`; }
    if ('waitFor' in s) {
      const end = Date.now() + (s.timeout ?? 5000);
      while (!(await isVisible(cdp, s.waitFor))) { if (Date.now() > end) throw new Error(`timeout waiting for ${s.waitFor}`); await sleep(100); }
      return `waitFor ${s.waitFor}`;
    }
    if ('expectVisible' in s) { if (!(await isVisible(cdp, s.expectVisible))) throw new Error(`not visible: ${s.expectVisible}`); return `visible ${s.expectVisible}`; }
    if ('expectHidden' in s) { if (await isVisible(cdp, s.expectHidden)) throw new Error(`still visible: ${s.expectHidden}`); return `hidden ${s.expectHidden}`; }
    if ('expectFocused' in s) {
      const ok = await evaluate(cdp, `!!document.activeElement && document.activeElement.matches(${js(s.expectFocused)})`);
      if (!ok) {
        const what = await evaluate(cdp, `(() => { const e = document.activeElement; return e ? e.outerHTML.slice(0, 120) : 'none'; })()`);
        throw new Error(`focus is not on ${s.expectFocused} (focused: ${what})`);
      }
      return `focused ${s.expectFocused}`;
    }
    if ('eval' in s) {
      const v = await evaluate(cdp, s.eval);
      if ('equals' in s && JSON.stringify(v) !== JSON.stringify(s.equals)) throw new Error(`eval ${s.eval} = ${JSON.stringify(v)}, expected ${JSON.stringify(s.equals)}`);
      if (s.truthy && !v) throw new Error(`eval ${s.eval} is falsy`);
      return `eval ${s.eval.slice(0, 50)} = ${JSON.stringify(v)}`;
    }
    if ('shot' in s) {
      await sleep(s.settle ?? 250);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
      const file = join(outDir, `${sizeName}-${String(++shotN).padStart(2, '0')}-${s.shot}.png`);
      writeFileSync(file, Buffer.from(data, 'base64'));
      const defects = s.skipLayoutCheck ? [] : await layoutDefects(cdp);
      if (defects.length) throw new Error(`UI defects at "${s.shot}": ${defects.join('; ')} [${file}]`);
      return `shot ${file}`;
    }
    if ('repeat' in s) { for (let i = 0; i < s.repeat; i++) for (const [j, t] of s.steps.entries()) await run(t, `${label}.${i + 1}.${j + 1}`); return `repeat ${s.repeat}`; }
    throw new Error(`unknown step ${JSON.stringify(s)}`);
  }
  async function run(s, label) {
    try { const d = await step(s, label); results.push({ ok: true, label, d }); }
    catch (e) { results.push({ ok: false, label, d: e.message }); if (!s.soft) throw e; }
  }
  let aborted = false;
  try { for (const [i, s] of scn.steps.entries()) await run(s, String(i + 1)); }
  catch { aborted = true; try { const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(outDir, `${sizeName}-FAIL.png`), Buffer.from(data, 'base64')); } catch { /* ignore */ } }
  cdp.close();
  await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(() => {});
  return { sizeName, results, errors, failed, aborted };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args._[0]) { console.error('usage: node scripts/browser-test.mjs <scenario.json> [--url URL] [--out DIR] [--sizes tv,tablet,desktop]'); process.exit(2); }
  const scnPath = resolve(args._[0]);
  const scn = JSON.parse(readFileSync(scnPath, 'utf8'));
  const name = scn.name || basename(scnPath, '.json');
  const outDir = resolve(args.out || join(tmpdir(), 'play-and-learn-browser', name));
  rmSync(outDir, { recursive: true, force: true }); mkdirSync(outDir, { recursive: true });
  const sizes = (args.sizes ? String(args.sizes).split(',') : scn.sizes || ['tv', 'tablet', 'desktop']);
  for (const s of sizes) if (!SIZES[s]) { console.error(`unknown size ${s}`); process.exit(2); }

  let server = null; let baseUrl = args.url;
  if (!baseUrl) {
    const p = await freePort();
    server = spawn('python3', ['-m', 'http.server', String(p), '--bind', '127.0.0.1', '--directory', args.root ? resolve(args.root) : ROOT], { stdio: 'ignore' });
    baseUrl = `http://127.0.0.1:${p}/`;
    await waitHttp(baseUrl);
  }
  if (!baseUrl.endsWith('/')) baseUrl += '/';

  const chrome = await launchChrome();
  let allOk = true;
  try {
    console.log(`scenario ${name} @ ${baseUrl}${scn.path || 'index.html'}  →  screenshots in ${outDir}`);
    for (const s of sizes) {
      const r = await runSize(chrome.port, baseUrl, scn, s, outDir);
      const bad = r.results.filter((x) => !x.ok);
      const ok = !r.aborted && !bad.length && !r.errors.length && !r.failed.length;
      allOk &&= ok;
      console.log(`\n[${ok ? 'PASS' : 'FAIL'}] ${s} ${SIZES[s].join('x')}: ${r.results.filter((x) => x.ok).length} steps ok, ${bad.length} failed`);
      for (const x of r.results) if (!x.ok || x.d.startsWith('shot') || x.d.startsWith('eval')) console.log(`  ${x.ok ? '✓' : '✗'} ${x.label} ${x.d}`);
      for (const e of r.errors) console.log(`  ✗ ${e}`);
      for (const f of r.failed) console.log(`  ✗ request failed: ${f}`);
    }
  } finally {
    chrome.proc.kill('SIGTERM'); if (server) server.kill('SIGTERM');
    await sleep(300); rmSync(chrome.profile, { recursive: true, force: true });
  }
  console.log(`\nbrowser-test: ${allOk ? 'PASS' : 'FAIL'} (${name})`);
  process.exit(allOk ? 0 : 1);
}

if (process.env.BT_DEBUG) { const o = CDP.prototype.send; CDP.prototype.send = function (m, p) { console.error('  > ' + m); return o.call(this, m, p); }; }
main().catch((e) => { console.error('browser-test error:', e.message); process.exit(1); });
