/* gate.js: the pure rule that keeps sound unlockable (ADR-3, no DOM, unit-tested).

   Browsers allow sound only after a real key press, click or tap; a controller press does not count. So on the
   start screen a controller "choose" must not leave the screen until the page has been activated: it only
   invites the child to press a key or tap (a calm visual cue).

   padMayChoose({ screen, source, activated }) -> boolean
*/
export function padMayChoose({ screen, source, activated }) {
  return !(screen === 'start' && source === 'pad' && !activated);
}
