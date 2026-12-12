/* loader.js: preloads a game's images and sounds. Missing files never reject: they are counted as failed.

   Pure bookkeeping (unit-tested):
     createTracker(total) -> { total, done, failed, progress (0..1), finished, itemDone(ok) }
     collectUrls(assets)  -> string[]   unique urls from { images: [], sounds: [] }

   Browser:
     preload(assets, onProgress?) -> Promise<{ total, failed }>   onProgress(progress 0..1)
*/
const ITEM_TIMEOUT_MS = 8000;

export function createTracker(total) {
  let done = 0;
  let failed = 0;
  return {
    total,
    get done() { return done; },
    get failed() { return failed; },
    get progress() { return total === 0 ? 1 : done / total; },
    get finished() { return done >= total; },
    itemDone(ok) {
      if (done >= total) return;
      done += 1;
      if (!ok) failed += 1;
    },
  };
}

export function collectUrls(assets) {
  const out = [];
  for (const group of ['images', 'sounds']) {
    for (const url of (assets && assets[group]) || []) {
      if (typeof url === 'string' && url && !out.includes(url)) out.push(url);
    }
  }
  return out;
}

function loadOne(url, isImage) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), ITEM_TIMEOUT_MS);
    const end = (ok) => { clearTimeout(timer); resolve(ok); };
    if (isImage) {
      const img = new Image();
      img.onload = () => end(true);
      img.onerror = () => end(false);
      img.src = url;
    } else {
      fetch(url).then((r) => (r.ok ? r.arrayBuffer().then(() => end(true)) : end(false))).catch(() => end(false));
    }
  });
}

export function preload(assets, onProgress) {
  const jobs = [];
  for (const url of (assets && assets.images) || []) jobs.push([url, true]);
  for (const url of (assets && assets.sounds) || []) jobs.push([url, false]);
  const tracker = createTracker(jobs.length);
  if (onProgress) onProgress(tracker.progress);
  return Promise.all(jobs.map(([url, isImage]) => loadOne(url, isImage).then((ok) => {
    tracker.itemDone(ok);
    if (onProgress) onProgress(tracker.progress);
  }))).then(() => ({ total: tracker.total, failed: tracker.failed }));
}
