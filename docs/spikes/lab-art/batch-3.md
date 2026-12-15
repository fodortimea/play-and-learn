# Magic Laboratory: art batch 3 (L-A3, ⭐⭐⭐ recipes)

Status: drawn, waiting for the coordinator's review. Style: `style.md` (approved, binding). Conventions as in `batch-1.md` and `batch-2.md` (same viewBoxes, baselines and scale-1 placement; the 8-unit outline matches everywhere). All files are original, hand-written SVG (no text, fonts, rasters, scripts or external references; `viewBox` set, no root width/height). They are covered by the existing `assets/lab/` folder entry in `CREDITS.md`. Batch-1 and batch-2 files are unchanged. 84 new files; the largest is about 6.1 KB.

Names follow `js/games/lab-data.js` exactly: every ⭐⭐⭐ `work`, item, order and reveal path exists (checked by script against `EXPERIMENTS`/`ITEMS`; nothing is missing for any level).

Previews (never loaded by the game):
- `assets/lab/previews/batch-3.png`: the new items at 250 px and 120 px; every work vessel with its states side by side in recipe order ("+" = hidden groups shown); the recipe card at 880 px and at its bubble size 420 px with the volcano items placed, the ring on step 2 and step 1 ticked; the goals in a bubble frame and at 150 px; all reveals at 450 px.
- `assets/lab/previews/batch-3-mockup.png`: a ⭐⭐⭐ volcano screen at 1920×1080 (lab-room, kitten, the order bubble holding the recipe card at step 3 with steps 1 and 2 ticked, four choices on the bench, `volcano-bottle-red.svg` in the work area). It uses the live layout numbers from `css/lab.css`/`lab.js` (bubble at 1096, 52; kitten at 1500, 440; work at 80, 262; bench centred on x 1120). For four choices I assumed k = 0.85 (choice 204 wide, art 340).

## Placement (unchanged)

| Kind | viewBox | Placement at scale 1 |
|---|---|---|
| `items/*.svg` | 0 0 400 400 | baseline **y 360**; every new item is at most ~222 wide |
| `work/*.svg` | 0 0 800 600 | baseline **y 560** |
| `goal/*.svg` | 0 0 400 300 | in the order bubble |
| `reveal/*.svg` | 0 0 1200 800 | framed card, rounded frame and outline included; bench surface y 620; the vessel is the work drawing at (200, 60) |
| `recipe-card.svg` | 0 0 880 400 | **drawn for half size**, see below |

## Recipe card (`recipe-card.svg`)

A wooden clipboard with a white sheet and three empty picture slots in a row, small ink arrows between them. No text.

- **Size.** Drawn to be shown at about **half size**: 440×200, or **420×191 inside the existing order bubble** (scale 0.477). Its outlines are 16 units and its fine lines 12, so on screen they come out at the set's 8 / 6. In the bubble (bubble div at 1096, 52, 456×416): card top-left at **(+14, +82)** in bubble coordinates, i.e. (1110, 134) in the scene, which centres it in the bubble's round rectangle.
- **Slots** (rounded squares 200×248, radius 40, wall colour `#fdebd0`): slot 1 x 56–256, slot 2 x 340–540, slot 3 x 624–824, all y 92–340. **Centres x 156, 440, 724; y 216.** Pitch 284.
- **Item pictures** (the 400×400 item files): draw each at **280×280 (scale 0.7)** with its top-left at **(centre x − 140, 68)** in card units, so the item baseline (y 360) lands on y 320. In the bubble that makes each item about 134 px square (it reads clearly; see the mock-up).
- **`#recipe-current`**: the sun-yellow highlight ring (ink edge + `#ffc83a` band), around slot 1 in the file. Move it with **translateX(284)** for slot 2 and **translateX(568)** for slot 3. A slow gentle pulse (scale 0.98–1) is fine; never flashing.
- **`#recipe-done-1`, `#recipe-done-2`, `#recipe-done-3`**: a green (`#2fa66b`) round badge with a white tick on the top right of each slot, hidden (`opacity="0"`). Fade or pop it in when that step is done (code may also dim the done item).
- `#recipe-arrows`: the two arrows (static). Clip id `recipe-card-board-clip`.

## Items (`items/<item>.svg`, baseline y 360)

Reused from earlier batches: `salt`, `oil`, `milk`, `water`, `warm-water`, `jar-red`, `jar-yellow`, `jar-blue`, `freezer`.

| File | What | Ids |
|---|---|---|
| `baking-soda` | sky-blue box, white powder heaped in the open top, the label is a picture of fizz bubbles | none |
| `sugar` | rose sugar bowl with little handles, heaped white sugar, a metal spoon in it | none |
| `sugar-cube` | three white cubes stacked on a rose saucer, a sparkle | clips `item-sugar-cube-clip-1/2/3` |
| `red-colour` | round dropper bottle of red colour, red bulb, a red drop beside it | `bottle-liquid` (translateY 0 → 110). Clip `item-red-colour-clip` |
| `colour-drops` | three little dropper bottles: red, yellow, blue | clips `item-colour-drops-clip-1/2/3` |
| `vinegar` | round-shouldered bottle, pale yellow vinegar, green cap, round label with an apple | `bottle-liquid` (translateY 0 → 160). Clip `item-vinegar-clip` |
| `red-cabbage` | round purple cabbage, curled leaves, light veins | clip `item-red-cabbage-clip` |
| `lemon` | a lemon with a leaf | clip `item-lemon-clip` |
| `coloured-water` | the water jug (same as `water.svg`) with **purple** water | `jug-water` (code may set fill; translateY 0 → 120). Clip `item-coloured-water-clip` |
| `red-water` / `blue-water` | the same jug with red / blue water | `jug-water`. Clips `item-red-water-clip`, `item-blue-water-clip` |
| `fizzy-tablet` | two round white tablets standing on edge (score line), fizz bubbles above | `tablet-bubbles` (rise, fade) |
| `fizzy-water` | water bottle, **sky-blue cap**, full of bubbles, bubbles popping over the cap | `bottle-liquid`, `bottle-fizz`. Clip `item-fizzy-water-clip` |
| `still-water` | the same bottle, **green cap**, calm water, no bubbles | `bottle-liquid`. Clip `item-still-water-clip` |
| `raisins` | small wooden bowl heaped with wrinkly raisins | clip `item-raisins-clip` |
| `clock` | round sky-blue alarm clock, white face with four hour dots (no numbers), yellow bells | `clock-hand-long` (may turn around 200, 240) |
| `dish-soap` | squeeze bottle with a waist, green soap, white flip cap, bubbles over the nozzle | `soap-bubbles`. Clip `item-dish-soap-clip` |
| `string` | wooden spool of cream string, the loose end curling onto the bench | none |
| `brush` | paintbrush (sky handle, metal band, cream bristles) standing in a small glass | none |
| `lamp` | warm desk lamp: rose base, metal arm, yellow shade, white bulb | `lamp-glow` (the three warm rays; calm fade) |
| `paper-towel` | roll of paper towel on a wooden holder, a sheet hanging loose | clip `item-paper-towel-clip` |
| `spoon` | metal spoon lying on the bench (the metal cousin of `wooden-spoon`) | none |
| `honey` | round jar of amber honey, wooden lid with a honey drip, wooden dipper | `jar-honey` (translateY 0 → 140). Clip `item-honey-clip` |

**Look-alikes kept apart:** salt = tall shaker with a metal cap; baking soda = blue box with a bubbles label; sugar = rose bowl with a spoon; sugar cubes = white cubes on a saucer (ice cubes are glassy blue with no saucer). Fizzy water = bubbles inside and above + blue cap; still water = no bubbles + green cap. Coloured water is purple so it never looks like `red-water` or `blue-water`. Honey (amber `#e59a00`, round jar) vs oil (yellow `#f7c21b`, tall bottle).

## Work area (`work/<name>.svg`, 800×600, baseline y 560)

State files are pixel-aligned with their base file: **crossfade** from one to the next (as in batches 1 and 2). Order = recipe order. Heat is only part of the cabbage experiment, so only `cabbage-pot` stands on the burner (identical stand, vessel bottom y 440, `#work-flame` like batch 2). Cold (purple-ice) stands on the plain wooden mat like `button-mould`. Every liquid group can take a code-set `fill` (the white surface band keeps its own white).

| Experiment (steps) | Files | Ids and points |
|---|---|---|
| volcano: sprinkle, pour, fizz | `volcano-bottle` → `-soda` → `-red` → `-foam` | A sand-coloured play volcano around a glass bottle; the neck pokes out of the top. Mouth (pour target) **(400, 128)**. `-soda`: **`work-soda`** (white heap in the neck; may rise from translateY 30). `-red`: **`work-liquid`** (red, in the neck; may rise from translateY 60). `-foam`: **`work-foam`** (one soft red foam mound over the top with three round drips; grow from scale ~0.2 around **(400, 150)**, then a slow pulse 0.97–1), **`work-foam-bubbles`** (twinkle / small rise). Calm, not an explosion |
| cabbage step 1: heat | `cabbage-pot` → `cabbage-pot-juice` | Open pot on the burner. **`work-liquid`** (surface ellipse; water `#c4e2f7` → purple `#8e4ec6`), **`work-cabbage`** (pieces on the surface; hidden in the base: fade in when the cabbage goes in), **`work-flame`**, **`work-steam`** (hidden in the base, visible in `-juice`). Drop target **(400, 304)** |
| cabbage steps 2–3: turn-pink, turn-green | `glasses` → `glasses-pink` → `glasses-green` | Two glasses, centres x **270** and **530**, surface y 340, drop targets (270, 250) and (530, 250). **`work-liquid-1`**, **`work-liquid-2`** (code-settable: purple `#8e4ec6`, pink `#f7a1c0`, green-blue `#2fa69a`). **`work-lemon`** (lemon slice on glass 1's rim; hidden in the base), **`work-soda`** (white powder in glass 2; hidden until `-green`). One file with the ids is enough if code prefers recolouring |
| purple-ice: pour, pour, freeze | `lolly-mould` → `-red` → `-purple` → `-frozen` | Two clear lolly cups in a rose stand on the wooden mat. Pour targets (300, 222), (500, 222). **`work-liquid`** (both cups; translateY **280 = empty, 130 = half, 0 = full**, surface y 260; red in `-red`, purple in `-purple`). **`work-frost`** (hidden; fade in for the freezer, then crossfade to `-frozen`). `-frozen`: **`work-ice`**, **`work-sticks`** (may slide down from translateY −60), `work-frost` visible |
| lava-lamp: pour, pour, fizz | `lava-bottle` → `-oil` → `-water` → `-blobs` | Big bottle, mouth **(400, 106)**. **`work-oil`** (surface y 230; may rise from translateY 330). `-water`: **`work-water`** (purple layer from y 440; may rise from translateY 116), **`work-drops`** (two sinking drops: move down ~100, fade into the layer). `-blobs`: **`work-blobs`** with **`work-blob-1..4`** (rise ~160 and sink back slowly, out of step), **`work-bubbles`** |
| raisins: pour, drop, wait | `raisin-glass` → `-fizzy` → `-raisins` → `-up` | Tall glass (same as `glass.svg`), pour target (400, 138). **`work-liquid`** (surface y 230), **`work-bubbles`** (rise, fade, loop). **`work-raisins`** holds **`work-raisin-1/2/3`**. Down (`-raisins`) → up: **translateY −268 / −246 / −276**; `-up` has the same ids at the up places (with stuck bubbles), sink back with +268 / +246 / +276. Dance: up and down slowly, out of step |
| milk-colours: pour, drop, swirl | `milk-plate` → `-milk` → `-drops` → `-swirl` | Deep pale-blue plate seen from a little above, target **(400, 440)**. **`work-milk`** (fade in or grow from 0.3 around the centre). **`work-drops`** (six colour drops; pop in one by one). **`work-swirl`**: the red/yellow/blue flower, inside a group flattened to the plate (`translate(400 442) scale(1 0.3)`): rotate it slowly around its own centre (`transform-box: fill-box; transform-origin: center`) and/or grow it from 0.2. **`work-soap`**: the white soap drop in the middle |
| crystals: pour, sprinkle, grow | `crystal-jar` → `-water` → `-salty` → `-string` | Wide jar, no burner (the warm water is the jug). Pour target (400, 196). **`work-liquid`** (surface y 290), **`work-steam`** (in `-water`). `-salty`: **`work-salt`** (grains drift ~40 and fade; the heap may shrink around (400, 556)). `-string`: **`work-pencil`** and **`work-string`** (may lower in from translateY −60), **`work-crystals`** (grow from scale 0 → 1 around **(400, 400)**, slowly, then twinkle) |
| secret-ink: squeeze, paint, warm | `paper` → `paper-lemon` → `paper-star` | White sheet on a little wooden easel; drawing centre **(400, 290)**. **`work-ink`**: the star: in `paper-lemon` almost invisible cream `#fff1dc` (fade in or stroke-dash "painting"); in `paper-star` brown `#b97a48` (grow 0.9 → 1). **`work-glow`**: the warm lamp rays at the upper right (hidden in `paper` and `paper-lemon`: fade in for the lamp, then crossfade to `paper-star`, where it is visible) |
| walking-water: pour, pour, climb | `three-glasses` → `-red` → `-blue` → `-purple` | Three glasses, centres x **190, 400, 610**, pour targets (190, 288), (610, 288). **`work-liquid-1/2/3`** (red, purple, blue; translateY **200 = empty**, 0 = surface y 360). `-purple`: outer ones at y 420, middle at y 440 (from `-blue`: move 1 and 3 down 60, raise 2 from translateY 116 to 0, slowly). **`work-towels`**: the two paper-towel bridges (fade or drop in from −40) |
| rainbow-jar: pour ×3 | `layer-jar` → `-honey` → `-water` → `-oil` | Tall jar, pour target (400, 146). **`work-honey`** (top y 460), **`work-water`** (purple, y 360–460), **`work-oil`** (y 270–360). Each new layer: fade in, or slide down from translateY −40 |

The **extra** item of each recipe (sugar, salt, jar-yellow, still-water, water, sugar-cube, spoon, milk) is a hint: keep the current state file unchanged.

## Goals (`goal/<id>.svg`, 400×300)

Single pictures of the finished thing (like `salt-egg`), except `cabbage` (thing → arrow → result). Where a work drawing is reused at a smaller scale its strokes are scaled up, so they still show at 8.

| id | Picture | Ids |
|---|---|---|
| `volcano` | the play volcano bubbling over with red foam | `goal-foam` (slow pulse, pivot 200, 90). Clip `goal-volcano-clip` |
| `cabbage` | red cabbage → a pink glass and a green-blue glass | `goal-glass-1`, `goal-glass-2` (may hop one after the other) |
| `purple-ice` | purple ice lolly on a stick, two snowflakes | `goal-lolly` (wobble, pivot 200, 280) |
| `lava-lamp` | bottle of golden oil with purple blobs | `goal-blobs` |
| `raisins` | glass of fizzy water, three raisins at different heights | `goal-raisins` (bob) |
| `milk-colours` | plate of milk with the colour flower | `goal-flower` (turn around its own centre) |
| `crystals` | a string of white crystals hanging from a pencil, sparkles | `goal-crystals` (twinkle / grow 0.9 → 1) |
| `secret-ink` | paper with a brown star, a warm lamp shining on it | `goal-star`, `goal-glow` |
| `walking-water` | red, purple and blue glasses joined by paper-towel bridges | `goal-middle` (the purple water; may rise from translateY 60) |
| `rainbow-jar` | tall jar with honey, purple water and oil stripes | `goal-layers` |

## Reveals (`reveal/<id>.svg`, 1200×800)

Same frame and lab-bench background as batches 1–2. Every reveal has **`reveal-move`** and **`reveal-sparkles`** (slow twinkle). The kitten is not drawn inside; code shows `kitten-happy.svg` next to the card. The vessel is the work drawing at (200, 60).

| id | Scene | `#reveal-move` | Other ids |
|---|---|---|---|
| `volcano` | the volcano fizzing over, baking soda box and vinegar beside it | the foam: slow pulse 0.97–1, pivot (600, 300) | — |
| `cabbage` | three glasses: purple, pink, green-blue; a lemon and the red cabbage beside them | the pink and green-blue glasses: a little hop, pivot at their base y 616 | — |
| `purple-ice` | a big purple ice lolly standing in a little snow mound, snowflakes | the lolly and stick: small wobble ±4°, pivot (600, 560) | `reveal-frost` (snowflakes drift / twinkle) |
| `lava-lamp` | the lava lamp working; oil bottle and fizzy tablets beside it | the blobs (`reveal-blob-1..4`): rise ~160 and sink back slowly | `reveal-bubbles` |
| `raisins` | raisins dancing in the glass; fizzy water and the raisin bowl beside it | the raisins (`reveal-raisin-1..3`): bob up and down slowly | — |
| `milk-colours` | the colour flower on the milk; colour drops and dish soap beside it | the flower (in a flattening group `translate(600 502) scale(1 0.3)`): turn slowly around its own centre | — |
| `crystals` | the jar with the crystal string; the salt shaker beside it | the crystals: twinkle, or grow 0.95–1 around (600, 460) | — |
| `secret-ink` | the brown star on the easel, the warm lamp (mirrored) shining on it, a lemon | the star: grow in 0.6 → 1 / small bounce, pivot (600, 342) | `reveal-glow` |
| `walking-water` | the three glasses with the towel bridges, middle purple | the middle water: rise slowly, translateY 80 → 0 (clipped) | — |
| `rainbow-jar` | the three-stripe jar; the honey jar and the oil bottle beside it | the jar: a small happy hop, pivot (600, 616) | — |

## Colours

Everything is from `style.md` §2, `batch-1.md` and `batch-2.md`, except these new ones:

| Use | Hex | Note |
|---|---|---|
| Red cabbage shade, purple shade (lolly) | `#7a3fb0` | new, the one shade tone for `--c-purple` `#8e4ec6` |
| Cabbage veins, frost streaks on purple ice | `#f0e4fc` | `--c-plum-soft` (style.md), new role |
| Green-blue cabbage water (baking soda) | `#2fa69a` | new, a teal clearly apart from green `#2fa66b` and blue `#3e7bfa` |
| Brown secret-ink star (warmed lemon juice) | `#b97a48` | new, a warm brown between the wood line `#d49660` and chocolate `#8a5a3c`; reads clearly on white |

Reused with a new role: purple `#8e4ec6` (cabbage juice, coloured water, lava blobs, walking-water middle, rainbow middle layer), pink `#f7a1c0` (lemon cabbage water, foam bubbles), honey `#e59a00` (`--c-sun-deep`), oil `#f7c21b`, vinegar `#fbe38a` (light yellow), dish soap `#3cae6c` (`--c-grass`), string and the "invisible" lemon ink `#fff1dc` (muzzle cream), raisins in the chocolate tones `#8a5a3c` / `#6f4630`, crystals white with `#c4e2f7` facets, the milk plate `#dff1ff` / `#c4e2f7` with a `#4aa3e6` band.

Transparency stays as in style.md: contact shadows ink 0.1, surface bands (and the pot's surface glint) white 0.3, bubbles white 0.75.

## Notes for L-T4 (layout, not art)

- With **four choices at k = 0.85** and the work area at x 80, the leftmost choice's picture meets the base of the widest work vessels (the volcano, the three glasses, the milk plate: about 600 wide). See the mock-up. Moving the work area to x ≈ 40 for level 3, or k ≈ 0.8, gives them a clear gap.
- The recipe card replaces the goal picture in the bubble (it does not need a bigger bubble). If the goal should stay visible too, the card can go at 360×164 under a smaller goal; say so and I'll check it.
