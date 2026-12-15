# 🧪 Magic Laboratory: implementation plan

Status: **v2, plan approved by delegation** (user 2026-12-15: "Go with what you feel goes best. I will give my feedback regarding it when I play through the game"). Expands `docs/PLAN.md` §3, game 4. Milestone branch: `game/2-magic-laboratory`.

Decided by the user: orders + little reveal scene · **one mascot**, the **ginger kitten in a lab coat**, who never shows or matches the asked colour (fur stays ginger) · cute look, **approved style `docs/spikes/lab-art/style.md` (binding)** · **10 experiments per difficulty, 3 per session** · the 30 experiments below · art by the `illustrator` agent (original SVG).

---

## 1. What the child does

One **session = 3 experiments** of the chosen level, picked at random from its 10 (no repeats within a session), then the celebration. About 1–1.5 minutes per experiment, 3–5 minutes in all.

Each experiment:

1. **Order** 🐱: the kitten holds up an order card in its speech bubble (a picture: "paint the pumpkin", "make the volcano erupt") and says it.
2. **Do it** 🧪: the bench shows **big choices** (jars, tools, ingredients). The child **chooses one thing at a time**; the chosen thing does its job by itself with a slow, clear animation (the jar tilts and pours into the flask, the pot goes onto the burner, the apple drops into the water tank). One action, then watch. Some experiments have 2–3 steps.
3. **Discoveries, not mistakes:** a choice that doesn't fit the order still does its real thing and is named: "Lila lett, mint a szilva!" ("It turned purple, like a plum!"). Then the kitten nudges back to the order, the work area resets gently, and the child tries again. A choice that does nothing interesting gets a short hint. Never "wrong".
4. **Reveal** ✨: the result is used in a little scene (the pumpkin gets painted orange, the volcano fizzes, the snowman gets ice buttons), the kitten is delighted, and it says **one true fact**. Experiments that use heat or the kitchen end with a small **"with a grown-up"** picture card and line, so the parent can repeat it at home.

**What it teaches:** that mixing, heating and cooling change things in ways you can predict; colour mixing; states of water; some changes go back and some don't (melted chocolate vs a cooked egg); floating/sinking, magnets, light; following a recipe in order (⭐⭐⭐). And that you can try it at home.

## 2. Levels

| | ⭐ easy | ⭐⭐ medium | ⭐⭐⭐ tricky |
|---|---|---|---|
| Experiments | §3 ⭐ list (10), 3 per session | §3 ⭐⭐ list (10), 3 per session | §3 ⭐⭐⭐ list (10), 3 per session |
| Steps per experiment | 1 (mixing: 2 jars) | 1–2 | 2–3, shown as a **recipe card** (pictures in order, the current step highlighted) |
| Choices on the bench | 2 (mixing: 3 jars, i.e. the 2 needed + 1 more) | 3 | 4 (the recipe's items + 1 extra) |
| Help | after 2 non-fitting choices in a row, the fitting choice gently wiggles | after 3 | after 3; an out-of-order recipe choice gets "Nézd a receptet: először …" ("Look at the recipe: first …") |

No timers, no counting of tries, no scores. Settings live in one `LEVELS` table in `js/games/lab-data.js`.

## 3. The 30 experiments

Columns: **id** · the **order** (the picture on the card) · **steps** (✓ = fits the order; other choices are discoveries ◇ or plain hints ·) · the **reveal** scene · the **fact** (one true sentence; wording in `lang/hu.json`). 🔥 = ends with the "with a grown-up" card.

### ⭐ One step, see it happen

| id | Order | Steps and choices | Reveal | Fact (gist) |
|---|---|---|---|---|
| `orange` | white pumpkin → orange drop | pick 2 of 3 jars; red + yellow ✓; any other pair ◇ (named colour, §3.4) | the pumpkin turns orange | Red and yellow together make orange. |
| `green` | white frog → green drop | blue + yellow ✓ | the frog turns green | Blue and yellow make green, like leaves. |
| `purple` | white grapes → purple drop | red + blue ✓ | the grapes turn purple | Red and blue make purple. |
| `pink` | white piglet → pink drop | red + white ✓ | the piglet turns pink | White makes colours lighter: red becomes pink. |
| `light-blue` | white sky behind a cloud → light-blue drop | blue + white ✓ | the sky turns light blue | Blue with white is light blue, like the sky. |
| `grey` | white elephant → grey drop | black + white ✓ | the elephant turns grey | Black and white make grey. |
| `float` | water tank with a "?" floating on top | apple ✓ (floats) · stone ◇ (sinks: "A kő elsüllyed!") | a duck nudges the floating apple | The apple floats because it has air inside. |
| `magnet` | magnet with a "?" stuck to it | nail ✓ (snaps on) · wooden spoon ◇ (nothing happens: "A mágnes nem húzza a fát.") | a magnet fishing rod catches nails | Magnets pull iron, but not wood. |
| `melt` | thirsty drooping flower, ice cube | sunny window ✓ (melts to water) · freezer ◇ (stays ice) | the water is poured on the flower, it perks up | In the warm sun, ice melts into water. |
| `rainbow` | rainbow on the wall | glass prism into the sunbeam ✓ · wooden block ◇ (makes a shadow) | a rainbow across the lab wall, the kitten points | Sunlight hides all the colours of the rainbow; the prism shows them. |

### ⭐⭐ Hot, cold and changes

| id | Order | Steps and choices | Reveal | Fact (gist) |
|---|---|---|---|---|
| `freeze` | snowman without buttons, water in a button mould | freezer ✓ · burner ◇ (water just gets warm) · shelf · (nothing happens) | the snowman gets ice buttons | Very cold water freezes into ice. |
| `thaw` 🔥 | dog with a frozen water bowl | warm burner (low) ✓ (ice → water) · freezer ◇ (stays ice) · shelf · | the dog drinks | Warmth melts ice back into water. |
| `steam-lid` 🔥 | dancing pot lid | burner ✓ (bubbles, steam, the lid jiggles) · freezer ◇ · shelf · | the lid dances, the kitten claps | Boiling water turns into steam, and steam pushes the lid. |
| `window` 🔥 | misty window with a drawn heart | 1) kettle on burner ✓ (steam) 2) cold glass pane from the freezer ✓ · warm pane ◇ (stays clear) | the kitten draws a heart in the mist | Steam turns back into water drops on a cold window. |
| `chocolate` 🔥 | chocolate heart | 1) burner ✓ (melts; freezer first ◇: "Már kemény. Előbb olvaszd meg!") → poured into the heart mould 2) fridge/freezer ✓ (hardens) | a chocolate heart on a plate | Chocolate melts when warm and hardens when cold: it can go back. |
| `egg` 🔥 | fried egg on a plate | 1) pan on burner ✓ (the egg turns white and firm) 2) "Can we make it raw again?" freezer (the only choice, a demo) → still cooked | breakfast plate | A cooked egg can't turn raw again: some changes can't be undone. |
| `salt-egg` | an egg floating in a glass | salt ✓ (the egg rises) · more water ◇ (stays down) · ice cube ◇ (stays down) | the egg bobs at the top | An egg sinks in plain water but floats in very salty water. |
| `sugar` | lemonade glass, sugar spoon | warm water ✓ (sugar disappears fast) · cold water ◇ (slowly, still visible) · empty cup · | the kitten sips lemonade | Sugar dissolves faster in warm water. |
| `oil-water` | glass with a yellow layer on top | oil ✓ (floats as a layer) · milk ◇ (mixes in) · juice ◇ (mixes in) | the kitten stirs; the oil floats up again | Oil and water don't mix: oil floats on top. |
| `balloon` 🔥 | a balloon standing up on a bottle | bowl of hot water ✓ (the balloon fills) · bowl of ice water ◇ (the balloon shrinks) · shelf · | the balloon wobbles upright | Warm air spreads out and fills the balloon. |

### ⭐⭐⭐ Recipes and reactions (recipe card shown)

| id | Order | Recipe (in order) + extra | Reveal | Fact (gist) |
|---|---|---|---|---|
| `volcano` | erupting volcano | baking soda → red colour → vinegar · extra: sugar | fizzing red lava | Baking soda and vinegar make lots of gas bubbles. |
| `cabbage` 🔥 | pink jar and green jar | red cabbage + hot water (burner) → lemon (pink) → baking soda in a second glass (green-blue) · extra: salt | three jars: purple, pink, green-blue | Cabbage water changes colour with sour and with soapy-soft things. |
| `purple-ice` | purple ice lolly | red → blue → freezer · extra: yellow | a purple ice lolly | Mix first, then freeze: the colour stays in the ice. |
| `lava-lamp` | lava lamp with blobs | oil → coloured water → fizzy tablet · extra: salt | blobs rise and fall | The tablet makes gas bubbles that lift the coloured water through the oil. |
| `raisins` | raisins dancing in a glass | fizzy water → raisins → wait (clock) · extra: still water | raisins bob up and down | Bubbles stick to the raisins and lift them; at the top they pop. |
| `milk-colours` | colour flower on milk | milk on a plate → colour drops → a drop of dish soap · extra: water | colours swirl like a flower | Soap pushes the milk's fat away, and the colours swirl. |
| `crystals` 🔥 | sparkling crystals on a string | warm water → lots of salt → string → wait (sun/clock, time-lapse) · extra: sugar cube | crystals on the string | When salt water dries out, the salt grows back into crystals. |
| `secret-ink` 🔥 | hidden picture appearing on paper | lemon juice → brush on paper → warm lamp · extra: water | a brown star appears | Lemon juice turns brown when warmed, so the hidden drawing shows. |
| `walking-water` | three glasses, the middle one purple | red in glass 1 → blue in glass 3 → paper towel bridges · extra: spoon | the middle glass fills purple | Water climbs up paper towel, and the colours meet and mix. |
| `rainbow-jar` | jar with honey, water and oil layers | honey → coloured water → oil · extra: milk | three stripes stay apart | Heavier liquids sink, lighter ones float on top. |

### 3.4 Colour mixing table (pure, `mixColors(a, b)`)

Jars: red, yellow, blue, white, black. Every pair has a named result and a "like a …" thing:
red+yellow → orange (pumpkin) · red+blue → purple (plum/grapes) · red+white → pink (piglet) · red+black → dark red (cherry) · yellow+blue → green (frog/leaf) · yellow+white → light yellow (butter) · yellow+black → olive green (olive) · blue+white → light blue (sky) · blue+black → dark blue (night sky) · white+black → grey (elephant).

## 4. Screens, controls and layout

As in the approved scene (`docs/spikes/lab-art/scene-mixing.png`):

- **Top right:** the kitten with the **speech bubble** holding the order card (⭐⭐⭐: the recipe card, steps as pictures in a row, current step ringed).
- **Centre left:** the **work area** (flask, tank, pot, glass…) where the change happens.
- **Bottom, on the bench:** the **choices**, big and separate (≥12% of the screen height; the jars were ~23%), focus ring room between them.

| Phase | Move (D-pad / arrows) | Choose (A / Enter / tap) | Hear again (Y / R / 👂) |
|---|---|---|---|
| Order | — (auto after the line) | — | the order |
| Do it | between bench choices | use the chosen thing | the order / current step |
| Reveal | — | next | the fact |

Touch: tap a choice. No dragging. Used choices (a poured jar) dim and are skipped by focus; after a discovery reset they come back.

## 5. Art (illustrator agent, style `docs/spikes/lab-art/style.md`)

All original SVG, no text in drawings, liquids/colours that code sets via documented ids. Files under `assets/lab/`:

| Path | What | viewBox |
|---|---|---|
| `assets/lab/scene/lab-room.svg` | wall, shelf, floor, bench (no props that are choices) | 0 0 1920 1080 |
| `assets/lab/kitten.svg`, `kitten-happy.svg` | the mascot (ids per style.md) | 0 0 400 400 |
| `assets/lab/items/<item>.svg` | bench choices, standing on a common baseline (y≈360) | 0 0 400 400 |
| `assets/lab/work/<name>.svg` | work-area vessels and their states (e.g. `flask.svg` with `#work-liquid`; `tank.svg`; `pot.svg`, `pot-boiling.svg`) | 0 0 800 600 |
| `assets/lab/goal/<id>.svg` | the order picture per experiment | 0 0 400 300 |
| `assets/lab/reveal/<id>.svg` | the reveal scene per experiment, ready to animate (ids for the moving part) | 0 0 1200 800 |
| `assets/lab/fx/<name>.svg` | shared effects: bubble, steam puff, snowflake, sparkle, flame | small |
| `assets/lab/grownup.svg` | the "with a grown-up" card (adult and child hands, no text) | 0 0 400 300 |

### 5.1 Asset contract for batch 1 (shared + ⭐), binding for art (L-A1) and data (L-T1)

All paths under `assets/lab/`. Ids in `#…` are SVG element ids code uses.

- **Shared:** `scene/lab-room.svg` · `kitten.svg`, `kitten-happy.svg` (ids per `style.md`) · `grownup.svg` · `fx/bubble.svg`, `fx/steam.svg`, `fx/snowflake.svg`, `fx/sparkle.svg`, `fx/drop.svg` (a falling liquid drop, `#fx-drop-fill` settable).
- **Items** (`items/<item>.svg`, 0 0 400 400, standing on y≈360): `jar-red`, `jar-yellow`, `jar-blue`, `jar-white`, `jar-black` (each `#jar-liquid`), `apple`, `stone`, `nail`, `wooden-spoon`, `sunny-window`, `freezer`, `prism`, `wood-block`.
- **Work** (`work/<name>.svg`, 0 0 800 600):
  - `flask.svg`: an empty mixing flask with `#work-liquid` (hidden at opacity 0; code sets fill and level) — mixing.
  - `tank.svg`: a clear water tank, water surface at a documented y; the dropped item is the item SVG animated by code (float: settles at the surface; sink: settles on the bottom).
  - `magnet.svg`: a horseshoe magnet hanging from a little stand, its pull point documented; the item moves there (nail) or stays (spoon).
  - `ice-dish.svg` and `water-dish.svg`: a dish with an ice cube / with water (melt crossfades one to the other).
  - `sunbeam.svg`: a sunbeam from the left falling on a stand where the chosen item sits; `rainbow-wall.svg` (a soft rainbow fan for the wall) and `shadow-wall.svg` (a soft block shadow) are overlays.
- **Goal** (`goal/<id>.svg`, 0 0 400 300) and **reveal** (`reveal/<id>.svg`, 0 0 1200 800) for each ⭐ id: `orange`, `green`, `purple`, `pink`, `light-blue`, `grey`, `float`, `magnet`, `melt`, `rainbow`. Goal pictures for the six colour orders show the object white with the goal drop; reveal pictures show the object in its finished colour, with one moving part id `#reveal-move` (e.g. the frog's hop, the duck's nudge) for a small code animation.

Later batches extend this list the same way; L-T1 names their ids in `lab-data.js` and L-A2/L-A3 follow `lab-data.js`.

Art comes in three batches (shared + ⭐, ⭐⭐, ⭐⭐⭐). Each batch has a preview sheet in `docs/spikes/lab-art/` the coordinator reviews.

**Sound:** core sounds (pop, correct, celebrate) plus code-made pour/fizz/bubble sounds in `js/core/audio.js` only if the core already offers a generic way; otherwise core sounds only this milestone. Nothing loud or sudden.

## 6. Words (Hungarian; `lab.` keys in `lang/hu.json`, each with a voice clip)

- Flow: `lab.name`, `lab.intro`, `lab.pick` (generic "Válassz!"), `lab.pick-two` (mixing), `lab.try-again`, `lab.recipe-first` ("Nézd a receptet! …"), `lab.grownup` ("Ezt otthon egy felnőttel együtt próbáld ki!"), `lab.reveal` (a short "Nézd!").
- Per experiment `<id>`: `lab.order.<id>`, `lab.fact.<id>`, and for each discovery choice `lab.found.<id>.<choice>`; `lab.step.<id>.<n>` for a step prompt where needed (⭐⭐⭐ recipe steps, the egg's "Can we make it raw again?").
- Mixing: `lab.mix.<colour>` for the 10 results ("Narancssárga lett, mint a tök!"), so every pair is a named discovery.
- Facts stay with well-established science, simple and true; nothing about danger beyond the grown-up card.

## 7. Code structure

| File | Contents | Tested |
|---|---|---|
| `js/games/lab-data.js` | `LEVELS`; the 30 experiments as data: id, level, order (goal image, line), steps (choices: item id, outcome `ok`/`found`/`hint`, resulting work state, line key), reveal, `grownup` flag; extras per level | via logic tests |
| `js/games/lab-logic.js` | Pure: `pickExperiments(level, rng)` (3 distinct), `mixColors(a, b)`, `benchChoices(experiment, stepIndex, level, rng)`, `judge(experiment, stepIndex, choice)` → `ok`/`found`/`hint` + line key + next state, `recipeOrderHint`, `wiggleCandidate(streak, level)` | `tests/games/lab.test.js` |
| `js/games/lab.js` | Rendering and flow, core API only; animation verbs (pour, drop, heat, cool, wait, fizz) on the SVG ids; reveal; grown-up card | headless scenarios + live check |
| `css/lab.css` | tokens + style.md palette only | screenshots |
| `assets/lab/` | §5 | invariants |
| `scripts/browser/lab-*.json` | headless scenarios, **written by the coordinator** | — |

## 8. Accept (in addition to the general list in `docs/PLAN.md` §3)

1. All 30 experiments are playable at their level with controller, keyboard and touch; every choice does something visible; non-fitting choices are named discoveries or hints, never failures.
2. Every experiment ends with its reveal scene and a spoken true fact; heat/kitchen ones with the grown-up card.
3. ⭐⭐⭐ recipe card shows the steps in order; an out-of-order choice gets the recipe hint.
4. The kitten never shows or matches the asked colour; all art follows `style.md`; headless screenshots at TV, tablet and desktop reviewed against the UI quality bar with no open defects.
5. Headless scenarios (coordinator) pass for every level, including discoveries and a recipe out-of-order choice.
6. The user plays it (feedback after play, as agreed) and the kid test findings are fixed or accepted.
