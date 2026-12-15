# Magic Laboratory: art batch 1 (L-A1, shared + ⭐)

Status: drawn, waiting for the coordinator's review. Style: `style.md` (approved, binding). All files are original, hand-written SVG (no text, fonts, rasters, scripts or external references; `viewBox` set, no root width/height). Credited in `CREDITS.md` under `assets/lab/`.

Previews (never loaded by the game):
- `assets/lab/previews/batch-1.png`: every file of the batch; items at 250 px and 120 px; work area states composed (liquid shown, apple floating and stone sunk, nail at the pull point, prism + rainbow, block + shadow); goals at 400×300 and 160 px; all reveals.
- `assets/lab/previews/batch-1-mockup.png`: a ⭐ screen at 1920×1080 (lab-room, kitten with the order bubble, 3 jars on the bench, the flask in the work area).

## Scale and placement (so the 8-unit outline matches everywhere)

Every file is drawn to be shown at **scale 1** in the 1920×1080 scene, like the kitten:

| Kind | viewBox | Placement at scale 1 |
|---|---|---|
| `scene/lab-room.svg` | 0 0 1920 1080 | full screen. Bench surface: things stand on **y 822**. Free: work area x 0–820, y 260–822; choices on the bench x 760–1480; kitten `translate(1500 440)`; order bubble x 1100–1540, y 60–460 (the spike's bubble path) |
| `kitten.svg`, `kitten-happy.svg` | 0 0 400 400 | top-left at (1500, 440); feet on y 822 |
| `items/*.svg` | 0 0 400 400 | baseline **y 360** → top-left at (cx − 200, 822 − 360 = 462). Jar centres 240 apart (mock-up: 900, 1140, 1380) |
| `work/*.svg` | 0 0 800 600 | baseline **y 560** → top-left at (x, 822 − 560 = 262); mock-up x 40 |
| `goal/*.svg` | 0 0 400 300 | inside the order bubble at (1120, 80) |
| `reveal/*.svg` | 0 0 1200 800 | a framed picture card (rounded frame and outline included); e.g. centred at 1200×800 |
| `grownup.svg` | 0 0 400 300 | the grown-up card picture (no frame; shown here on white) |
| `fx/*.svg` | small | at their viewBox size (bubble 8–12 px, see below) |

Items shown inside the work area (dropped into the tank, hung on the magnet, set on the sunbeam stand) are drawn at **0.6** in the previews (240 px). That thins their outline to about 5 units, which still looks right at that size; say if you want separate small versions instead.

## Files and ids

### Shared
| File | Ids (what code may move or recolour) |
|---|---|
| `scene/lab-room.svg` | `wall`, `wall-low`, `floor`, `bench`, `shelf`: static. No choices on it |
| `kitten.svg`, `kitten-happy.svg` | as in `style.md` §6: `mascot-eye-left/right` (blink, scaleY around the centre), `mascot-mouth`, `mascot-arm-right` (wave ±10° around **262 256**), `mascot-arm-left`, `mascot-tail` (sway around **262 352**), `mascot-pocket-tube` (never recoloured), `mascot-sparkles` (happy only). Clip ids `kitten-head-clip`, `kitten-coat-clip` (shared on purpose: never inline both files at once) |
| `grownup.svg` | `grownup-sparkles` (slow twinkle) |
| `fx/bubble.svg` | `fx-bubble` (white, opacity 0.75; rise and fade) |
| `fx/steam.svg` | `fx-steam` (rise, grow a little, fade). Size 200×160 |
| `fx/snowflake.svg` | `fx-snowflake` (drift, slow turn). Size 120×120 |
| `fx/sparkle.svg` | `fx-sparkle` (twinkle opacity 0.6–1 or scale 0.9–1 over ~1.5 s). Size 60×60 |
| `fx/drop.svg` | **`fx-drop-fill`: code sets `fill`** to the liquid colour. Size 80×110 |

### Items (`items/<item>.svg`, baseline y 360)
| File | Ids |
|---|---|
| `jar-red`, `jar-yellow`, `jar-blue`, `jar-white`, `jar-black` | **`jar-liquid`**: a group holding the liquid and its surface band. Code may set `fill` on the group (the band keeps its own white). Pour: move it down, `translateY(0)` = full (liquid top y 210), `translateY(150)` = empty (it is clipped by the jar). The white jar's liquid carries its own coat-shade tone and is not meant to be recoloured. Clip ids `jar-<colour>-clip` |
| `apple`, `stone`, `nail`, `wooden-spoon`, `prism`, `wood-block` | none (the whole file moves). Clip ids `apple-clip`, `stone-clip` |
| `sunny-window` | `window-sun` (may turn slowly) |
| `freezer` | `freezer-door` (upper door with handle and snowflake). Clip id `item-freezer-clip` |

### Work area (`work/<name>.svg`, 800×600, baseline y 560)
| File | Ids and points |
|---|---|
| `flask.svg` | **`work-liquid`**: hidden (`opacity="0"`). Code sets `fill` on the group, fades it in, and moves it: `translateY(150)` = empty, `75` = half, `0` = full (liquid top y 410). Mouth (pour target) **(400, 168)**. Clip id `work-flask-clip` |
| `tank.svg` | `tank-water` (fixed colour). **Water surface y 300** (floating things settle with their middle about here); **inner floor y 552** (sinking things settle with their base here); inside x 134–666. Clip id `work-tank-clip` |
| `magnet.svg` | `magnet` (the hanging magnet and string; gentle swing around **(440, 150)**). **Pull point (440, 418)**: the top centre of a pulled thing goes here, just under the tips (their outline ends at y 414). The spoon stays put |
| `ice-dish.svg` | `ice-dish` (whole picture), `ice` (the cube; may shrink, scale around its base **(400, 492)**) |
| `water-dish.svg` | `water-dish` (whole picture), `water`. Same dish geometry as `ice-dish.svg`, so the two crossfade cleanly |
| `sunbeam.svg` | `sunbeam` (the light, fade in), `sunbeam-sun`. **Stand point (300, 406)**: the chosen item's baseline centre goes here (item at 0.6 scale) |
| `rainbow-wall.svg` | overlay in the same 800×600 frame: `rainbow-fan` (fade/grow from about (360, 352)) |
| `shadow-wall.svg` | overlay in the same frame: `block-shadow` (fade in) |

### Goals (`goal/<id>.svg`, 400×300)
Colour orders (`orange`, `green`, `purple`, `pink`, `light-blue`, `grey`): the object in white at the left, a rounded ink arrow, the goal drop at the right (centre (338, 168)). Ids: **`goal-fill`** (the white object; code may set `fill`), **`goal-drop`** (the goal colour). The elephant's trunk is a stroke, so setting `fill` on `goal-fill` won't colour it: use the reveal picture for the coloured version.
Others: `float` → `goal-mystery` (the "?" ball, may bob); `magnet` → `goal-mystery`; `melt` → `goal-flower` (the droopy head); `rainbow` → `goal-rainbow`. The "?" is a drawn symbol (two rounded strokes), not a font glyph.

### Reveals (`reveal/<id>.svg`, 1200×800)
Every reveal has **`reveal-move`** (the part code animates) and **`reveal-sparkles`** (slow twinkle). Clip ids are `reveal-<id>-clip` (plus `reveal-float-apple-clip`; `reveal-magnet-nail` is a `<defs>` shape reused with `<use>`).

| id | Scene | `#reveal-move` |
|---|---|---|
| `orange` | orange pumpkin on a hay bale | the pumpkin: a small bounce, pivot at its base (600, 488) |
| `green` | green frog on a stone by a pond with a water lily | the frog: a little hop, pivot at its feet (440, 548) |
| `purple` | purple grapes hanging from a wooden vine beam | the bunch: gentle swing around (600, 168) |
| `pink` | pink piglet in the grass, curly tail | the piglet: a little hop, pivot at its feet (600, 640) |
| `light-blue` | light-blue sky, sun, a white cloud over green hills | the cloud: slow sideways drift (~40 units). Also `reveal-sky` (the sky) |
| `grey` | grey elephant raising its trunk and sprinkling water | the water drops: rise and fade, slow loop |
| `float` | a duck nudges the red apple floating on the pond (water drawn over both) | the duck: nudge right ~24 units and back |
| `magnet` | a big red horseshoe magnet hangs on a short string from a little wooden stand in the lab, three iron nails stuck to its tips; the wooden spoon lies untouched on the bench | string, magnet and nails: gentle swing around the stand's arm (620, 126) |
| `melt` | water from a tipped glass falls on the flower; it stands up and smiles | the flower (stem, leaves, head): happy sway around (560, 456). Also `reveal-drops` |
| `rainbow` | sunbeam through the prism on its stand; a big rainbow across the lab wall | the rainbow: fade/grow in. The lower right wall (x 640–1120, y 430–620) is free if code wants the kitten there |

The kitten is **not** drawn inside reveals (no duplicate mascot ids); code shows `kitten-happy.svg` next to the card as the design says ("the kitten is delighted").

## Colours

Everything else is from `style.md` §2.

**Result colours for L-T1's colour table** (the six ⭐ results, used in the goal drops and the reveals; base / one shade tone):

| Result | Base | Shade | Source |
|---|---|---|---|
| orange | `#f7821b` | `#e36f12` | `--c-orange` (style.md) |
| green | `#2fa66b` | `#258a58` | `--c-green` |
| purple | `#8e4ec6` | (none used) | `--c-purple` |
| pink | `#f7a1c0` | `#e886aa` | new, soft rose-pink (clearly apart from red `#e5484d` and rose `#e8637a`) |
| light blue | `#9fd3f5` | (none used) | new, between `--c-sky-soft` and `--c-sky` |
| grey | `#a8a19d` | `#918985` | new, warm grey to sit with the ink |

Suggestions for the four other mixes (not drawn in batch 1, only so the flask can show them): dark red `#a8323a` · light yellow `#fbe38a` · olive green `#9a9a2e` · dark blue `#2a4a9c`.

Jar paints: red `#e5484d`, yellow `#f7c21b`, blue `#3e7bfa`, white `#ffffff` (shade `#e6ecf4`), black = ink `#3b2f2c`.

**Other colours new in this batch** (all flat, calm): apple shade `#cc3a40` · stone `#b3aaa4` / `#978d87` · metal (nail, magnet tips) `#c9d1da` / `#aab4c0` · water `#c4e2f7` (the freezer shade from style.md, reused) · sunbeam `#fff0b8` · duck shade `#e59a00` (`--c-sun-deep`) · grass and pond backdrops `#e0f6e8` (`--c-grass-soft`) and `#dff1ff` (`--c-sky-soft`) · hands `#f0c08a` (wood) and `#fff1dc` (muzzle cream).

Transparency stays exactly as in style.md: shadows (contact shadows and the wood block's shadow on the wall, `shadow-wall.svg`) are ink at 0.1, surface bands white 0.3, bubbles white 0.75.

## Decisions (coordinator, review round 1; the user gives feedback after playing)

- Grown-up card hands keep the two palette tones (grown-up `#f0c08a`, child `#fff1dc`).
- The drawn "?" in the float and magnet orders is fine.
- Reveal cards keep their own rounded frame and outline.
- No small copies of items: the ~5-unit outline at 0.6 scale in the work area is accepted.
- The top of the room's wall stays plain.
- Fix round 1: `reveal/magnet.svg` redrawn simpler and bigger (was a fishing rod with a nail chain over a tray); `shadow-wall.svg` opacity 0.14 → 0.1. Preview of the two: `assets/lab/previews/batch-1-fix.png`.
