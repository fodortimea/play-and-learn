/* lang.js: child-facing text. All words live in lang/hu.json (ADR-6); code only knows keys.

   API
     load()      -> Promise<void>   fetches lang/hu.json once; a missing file leaves the table empty, silently
     t(key)      -> string          the text for a key, '' when unknown
     keys()      -> string[]
*/
let table = {};

export async function load(url = 'lang/hu.json') {
  try {
    const res = await fetch(url);
    if (!res.ok) return;
    const data = await res.json();
    if (data && typeof data === 'object') table = data;
  } catch (e) { /* offline or missing: text stays empty */ }
}

export function t(key) {
  const v = table[key];
  return typeof v === 'string' ? v : '';
}

export function keys() {
  return Object.keys(table);
}
