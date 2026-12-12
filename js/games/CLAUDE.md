# js/games — edge rules

One module per game (`js/games/<game>.js`, lowercase), registered with the core. Designs and levels are in `docs/PLAN.md` §3. See ADR-4, ADR-6, ADR-7 and ADR-10.

- **Separate logic from rendering.** Round generation, answer checks, path finding, sorting rules and level settings go in pure functions (no DOM, no core calls), in the game module or a sibling `<game>-logic.js`, with tests in `tests/games/<game>.test.js`. Rendering calls them. Tests cover every level: rounds are valid, the right answer is always among the choices, choices are distinct, maps are solvable.
- **Use the core, never the platform.** Input arrives as actions (move, choose, back, hear again); a game may take over "move" (e.g. driving a robot) but never adds its own keyboard, gamepad or pointer listeners for navigation. Sound effects through the core's audio API; every instruction through `say(key)`.
- **No words in code.** Every instruction, hint, praise line and name a child hears is a key in `lang/hu.json`. The game references keys only (no Hungarian text in JS: invariant 5). Pictures carry the meaning on screen.
- **Design rules for children** (root `CLAUDE.md`): no reading needed, no losing, no punishing timers, no scores or comparison, one action at a time, big calm targets, about 3–5 minutes per game, celebration at the end.
- **Wrong answers teach.** A wrong choice gets a gentle sound, a short spoken hint (preferably *why*, e.g. "the glass jar goes in the green bin"), and another try. Never a fail screen.
- **Three levels** (⭐ easy, ⭐⭐ medium, ⭐⭐⭐ tricky) as described in `docs/PLAN.md`. Level settings live in one data table at the top of the module, so tuning after the kid test is a one-line change.
- **Assets** come from `assets/<game>/` (credited in `CREDITS.md`). If an image fails to load, the game must still be playable: show a fallback shape or emoji instead of a broken image.
- **Clean up on exit:** timers, animation frames and intervals stop when the child goes home mid-round.
