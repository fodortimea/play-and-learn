# Magic Laboratory: art batch 2 (L-A2, ⭐⭐)

Status: drawn, waiting for the coordinator's review. Style: `style.md` (approved, binding). Conventions as in `batch-1.md` (same viewBoxes, baselines and scale-1 placement; the 8-unit outline matches everywhere). All files are original, hand-written SVG (no text, fonts, rasters, scripts or external references; `viewBox` set, no root width/height). They are covered by the existing `assets/lab/` folder entry in `CREDITS.md`. Batch-1 files are unchanged. The largest new file is about 5.7 KB.

Names follow `js/games/lab-data.js` exactly: every ⭐⭐ `work`, item, order and reveal path exists (checked by script against `EXPERIMENTS`/`ITEMS`).

Previews (never loaded by the game):
- `assets/lab/previews/batch-2.png`: the new items at 250 px and 120 px; every work vessel with its states side by side ("+" = hidden groups shown, "@" = an id moved or recoloured the way code would); goals in a bubble frame and at 150 px; all reveals at 40%.
- `assets/lab/previews/batch-2-fix.png`: fix round 1: `button-mould.svg` (plain, and with the hidden steam shown) and `button-mould-ice.svg` on the wooden mat. In `batch-2.png` the mould still stands on the burner (rendered before the fix).
- `assets/lab/previews/batch-2-mockup.png`: steam-lid at 1920×1080 (lab-room, kitten with the order bubble, burner/freezer/shelf on the bench, `pot-boiling.svg` in the work area).

## Placement (unchanged from batch 1)

| Kind | viewBox | Placement at scale 1 |
|---|---|---|
| `items/*.svg` | 0 0 400 400 | baseline **y 360**, top-left at (cx − 200, 462); centres 240 apart. Every new item is at most ~220 wide (bowls, cup and jugs were narrowed so neighbours keep a gap for the focus ring) |
| `work/*.svg` | 0 0 800 600 | baseline **y 560**, top-left at (40, 262) |
| `goal/*.svg` | 0 0 400 300 | in the order bubble at (1120, 80) |
| `reveal/*.svg` | 0 0 1200 800 | framed card, rounded frame and outline included; bench surface y 620 in lab scenes |

## Shared conventions in the work area (new)

- **Burner stand.** The vessels where heat is the answer (`pot`, `dog-bowl`, `chocolate-pot`, `pan`) stand on the same small burner: rose base, cream grate, vessel bottom on **y 440**. The stand is identical in all these files, so crossfades never jump.
- **No stand where cold is the answer** (coordinator, fix round 1: a stove under the water would hint "heat it"). `button-mould` and `button-mould-ice` stand on a plain wooden mat (x 164–636, y 520–560), the mould's bottom on y 524. `heart-mould` stands directly on the bench.
- **`#work-flame`**: the three burner flames. Hidden (`opacity="0"`) in the "before" files; shown in `pot-boiling`, `chocolate-pot-melted` and `pan-fried`. Show it for every burner choice in these files (`ok` choices, discoveries and hints). The button mould has no flame: there, the burner shows only `work-steam`. Calm sway or scale only, no flicker.
- **`#work-frost`**: two or three sky-blue snowflakes around the vessel. Hidden in the "before" files (fade in for every freezer choice: `stay-ice`, `stay-hard`, `cold-pot`, the freezer hints, the egg demo `stay-cooked`); visible in `button-mould-ice`, `heart-mould-hard` and `bottle-balloon-shrunk` (twinkle or fade out).
- **`#work-steam`**: soft white steam puffs (same shape as `fx/steam.svg`). Rise and fade.
- **`#work-liquid`**: a liquid group (liquid + white surface band), like `flask.svg`; code may set `fill` on the group where stated.
- Clip-path ids are prefixed by file (`work-<file>-clip`, `item-<file>-clip`, `goal-<id>-clip`, `reveal-<id>-…-clip`), so files can be inlined together.

## Items (`items/<item>.svg`, baseline y 360)

Reused from batch 1: `freezer`, `sunny-window`.

| File | What | Ids |
|---|---|---|
| `burner` | lab burner with a calm flame (scene burner, bigger) | `burner-flame` (sway/scale) |
| `shelf` | small wooden shelf: plum flask, two books ("put it away") | none |
| `kettle` | round red kettle, wooden handle | `kettle-lid` (may rattle). Clip `item-kettle-clip` |
| `cold-pane` | icy glass pane in a wooden foot: frosted corners, snowflake | clip `item-cold-pane-clip` |
| `warm-pane` | the same pane, warm yellow glass, a little sun | `pane-sun` (slow turn) |
| `empty-glass` | empty drinking glass | none |
| `salt` | salt shaker, metal cap with holes (holes around 200, 120) | clip `item-salt-clip` |
| `water` | glass jug of water, glass handle | `jug-water` (translateY 0 → 120 to pour). Clip `item-water-clip` |
| `warm-water` | same jug, **rose** handle, a steam puff | `jug-water`, `jug-steam` (rise, fade). Clip `item-warm-water-clip` |
| `cold-water` | same jug, **sky-blue** handle, ice cubes, snowflake | `jug-water` (incl. the cubes), `jug-snowflake`. Clip `item-cold-water-clip` |
| `ice-cube` | a big and a small ice cube | none |
| `empty-cup` | white teacup on a saucer, empty inside | clip `item-empty-cup-clip` |
| `oil` | tall bottle of golden oil, cork | `bottle-liquid` (translateY 0 → 150). Clip `item-oil-clip` |
| `milk` | round milk bottle, sky-blue cap and band | `bottle-liquid` (translateY 0 → 150). Clip `item-milk-clip` |
| `juice` | yellow juice carton, white top, an orange drawn on the front, straw | clip `item-juice-clip` |
| `hot-water-bowl` | deep white bowl, rose band, steam | `bowl-steam` |
| `ice-water-bowl` | the same bowl, sky-blue band, ice cubes, snowflake | `bowl-snowflake` |

Warm vs cold is shown the same way everywhere: **rose + steam = warm, sky blue + ice/snowflake = cold**.

## Work area (`work/<name>.svg`, 800×600, baseline y 560)

State files are pixel-aligned with their base file: **crossfade** from the base to the state file (as `ice-dish` → `water-dish` in batch 1).

| Experiment / effect | Files | Ids and points |
|---|---|---|
| freeze: `freeze` / `warm` | `button-mould.svg` → `button-mould-ice.svg` | on the wooden mat, no burner and no `work-flame`. Base: `work-water` (water in 4 cups), `work-steam` (hidden; the burner discovery "warm" shows only this small steam puff). Ice: `work-ice` (4 ice buttons with 4 holes; may pop up one by one), `work-frost` (visible) |
| thaw: `melt` / `stay-ice` | `dog-bowl.svg` → `dog-bowl-water.svg` | base: `work-ice` (may shrink a little before the crossfade), `work-flame`, `work-frost` (hidden). Water: `work-water` (ripples). Clips `work-dog-bowl-clip`, `work-dog-bowl-water-clip` |
| steam-lid: `boil` / `cold-pot`; window step 1: `steam` | `pot.svg` → `pot-boiling.svg` | **`pot-lid`** in both. pot.svg: lid closed, pivot at its bottom centre **(400, 290)**; `work-flame`, `work-steam`, `work-frost` hidden. pot-boiling.svg: lid lifted and tilted (inner group); jiggle the outer `#pot-lid` ±4° around **(400, 272)** or bob ~8 units; `pot-bubbles` (may pulse), `work-flame`, `work-steam` visible |
| window step 2: `mist` / `stay-clear` | `window.svg` → `window-misty.svg` | both: `window-glass`; `work-steam` (window.svg: the kettle steam drifting up to the glass). Misty: **`window-mist`** (white 0.75 over the glass; fade in) and **`window-drops`** (slide down slowly ~20). `stay-clear`: keep window.svg, fade the steam out. Clips `work-window-clip`, `work-window-misty-clip` |
| chocolate step 1: `melt` / `stay-hard` | `chocolate-pot.svg` → `chocolate-pot-melted.svg` | base: `work-chocolate` (3 hard pieces), `work-flame`, `work-frost` hidden. Melted: `work-chocolate` (smooth, shiny), `work-flame` visible (hide when off) |
| chocolate step 2: `harden` | `heart-mould.svg` → `heart-mould-hard.svg` | base: `work-chocolate` (runny, ripples), `work-frost` hidden (fade in while it cools). Hard: `work-chocolate` (firm heart, raised a little; may lift to translateY −16), `work-frost` visible. No burner (the burner and sunny-window choices here are hints: nothing happens) |
| egg step 1: `fry`; step 2 demo `stay-cooked` | `pan.svg` → `pan-fried.svg` | base: `work-egg` (raw: clear runny white, yellow yolk), `work-flame`, `work-frost` hidden. Fried: `work-egg` (white with a golden edge), `work-flame` visible; for the demo fade `work-flame` out and `work-frost` in: the egg stays cooked |
| salt-egg: `rise` / `stay-down` | `egg-glass.svg` (one file) | **`egg-glass-egg`**: down = no transform; up = **translateY(−222)** (its top pokes out of the water, surface y 230); bob ±6 at the top. `work-liquid` (fixed colour). `work-salt` (hidden: a salt heap on the bottom, fade in with the salt). `work-ice` (hidden: an ice cube floating at the surface, for the ice discovery). Clip `work-egg-glass-clip` |
| sugar: `dissolve-fast` / `dissolve-slow` | `lemonade-glass.svg` (one file) | **`work-sugar`**: fade out (and shrink, scale around its base **(400, 548)**): fast (~1 s) for warm water; slow and only partly for cold (e.g. opacity 0.6, scale 0.8). `work-liquid` (light yellow, surface y 330; may rise up to translateY −50). Clip `work-lemonade-glass-clip` |
| oil-water: `layer` / `mix-in` | `glass.svg` (one file) | **`work-liquid`** (water, surface y 330): for `mix-in` set `fill` on the group: milk **`#ffffff`**, juice **`#fcc58e`** (the band stays white); may rise up to translateY −40. **`work-oil`** (hidden): golden layer y 262–330 with droplets; fade in, or slide down from −60. Clip `work-glass-clip` |
| balloon: `inflate` / `shrink` | `bottle-balloon.svg` → `bottle-balloon-full.svg` / `bottle-balloon-shrunk.svg` | the same bottle in all three. Base: `work-balloon` (flat, floppy; wobble around the neck top **(400, 244)**). Full: `work-balloon` (grow from ~0.3 around (400, 244), then wobble ±4°), `work-bowl` (hot water, rose band), `work-steam`. Shrunk: `work-balloon` (a dimple sucked into the neck; may sink translateY 0 → 20), `work-bowl` (ice water, cubes, blue band), `work-frost` |

Shelf hints ("nothing happens") use the base file unchanged.

## Goals (`goal/<id>.svg`, 400×300)

Same layout as batch 1 where there is a change to show (thing at the left, rounded ink arrow, result at the right).

| id | Picture | Ids |
|---|---|---|
| `freeze` | water in a button mould → snowman with ice buttons | `goal-snowman`, `goal-buttons` (hide them to show "no buttons yet", then pop them in) |
| `thaw` | a puppy sitting by its red bowl of ice | `goal-dog` (head tilt around 120, 196), `goal-ice` |
| `steam-lid` | a pot with its lid dancing on the steam | `goal-lid` (jiggle, pivot 200, 150) |
| `window` | a misty window with a heart drawn in it, drops | `goal-heart` (stroke-dash draw-in or fade). Clip `goal-window-clip` |
| `chocolate` | chocolate pieces → chocolate heart on a plate | `goal-heart` (bounce, pivot 300, 220) |
| `egg` | whole egg → fried egg on a plate | `goal-egg` |
| `salt-egg` | the egg floating at the top of a glass, a rounded "up" arrow | `goal-egg` (bob ±6). Clip `goal-salt-egg-clip` |
| `sugar` | spoon of sugar → lemonade glass with lemon and straw | `goal-glass`. Clip `goal-sugar-clip` |
| `oil-water` | golden oil drop → glass with the oil layer on top | `goal-layer`. Clip `goal-oil-water-clip` |
| `balloon` | bottle with a floppy balloon → bottle with the balloon round and upright | `goal-balloon` (wobble ±4° around 310, 150) |

## Reveals (`reveal/<id>.svg`, 1200×800)

Every reveal has **`reveal-move`** and **`reveal-sparkles`** (slow twinkle), like batch 1. The kitten is not drawn inside reveals; code shows `kitten-happy.svg` next to the card ("the kitten claps / sips / draws").

| id | Scene | `#reveal-move` | Other ids |
|---|---|---|---|
| `freeze` | a snowman in the snow with a blue bobble hat, red scarf, stick arms waving, three ice buttons | the snowman: gentle sway, pivot at its base (600, 616) | `reveal-buttons` (pop in one by one) |
| `thaw` | the puppy drinks from its red bowl, eyes closed happily, tongue in the water | the head: small drinking dip, rotate ~4° around the neck (600, 540) | `reveal-tail` (slow wag around 700, 560) |
| `steam-lid` | the pot boiling on the burner in the lab, the lid dancing | the lid: rotate ±6° and bob ~10, pivot (600, 310) | `reveal-steam` |
| `window` | the lab window misted, a big heart drawn in the mist, the red kettle steaming on the bench | the heart: draw in (stroke-dash) or grow/fade in around (600, 290) | `reveal-drops`, `reveal-steam` |
| `chocolate` | a shiny chocolate heart on a white plate | the heart: small bounce, pivot (600, 594) | — |
| `egg` | breakfast: fried egg and toast on a plate, a glass of milk | the egg: small wobble, pivot (520, 600) | — |
| `salt-egg` | the egg bobbing at the top of the glass, the salt shaker beside it | the egg: slow bob ±8 | — |
| `sugar` | clear sweet lemonade with a straw and a lemon slice, a lemon beside it | the bubbles in the lemonade: rise ~60 and fade, loop (white 0.75) | — |
| `oil-water` | the glass with the oil layer on top, a wooden spoon stirring, the oil bottle beside it | the spoon: stirring sway ±8° around its top (760, 130) | `reveal-oil` (after the stir, slide back up: translateY 40 → 0) |
| `balloon` | the bottle in the bowl of hot water, the round red balloon upright on it | the balloon: wobble ±5° around the neck (600, 304) | `reveal-steam` |

## Colours

Everything is from `style.md` §2 and `batch-1.md`, except these new ones:

| Use | Hex | Note |
|---|---|---|
| Chocolate / chocolate shade | `#8a5a3c` / `#6f4630` | new, warm brown (chocolate pieces, melted chocolate, the heart) |
| Juice mixed into water (`glass.svg` `#work-liquid` for `mix-in`) | `#fcc58e` | new, a light orange (only set by code) |

Reused with a new role: cookware metal `#c9d1da` / `#aab4c0` (batch-1 metal; pot, saucepan, pan, salt cap); lemonade `#fbe38a` (light yellow from the colour table); oil `#f7c21b` (`--c-yellow`) with its lower edge in `#e59a00` (`--c-sun-deep`); dog-bowl and kettle red `#e5484d` / `#cc3a40` (paint red / the apple shade); heart mould `#ffe4e9` / `#e8637a` (`--c-rose-soft` / `--c-rose`); brown egg, puppy and toast in the wood tones `#f0c08a` / `#e7ac70` / `#d49660` and cream `#fff1dc`; snowman shade `#e6ecf4` (coat shade); ice and water `#dff1ff` / `#c4e2f7`.

Transparency stays as in style.md (contact shadows ink 0.1, surface bands white 0.3, bubbles white 0.75), plus one new use of white 0.75: the **window mist** (`window-mist`, the misty goal and reveal).
