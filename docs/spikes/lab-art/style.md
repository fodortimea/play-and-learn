# Magic Laboratory: art style (L-S1, kitten version L-S2)

Status: **APPROVED, binding for all Magic Laboratory art** (user, 2026-12-15: "Look is approved"). Mascot: the **kitten in a lab coat**; palette and line weight "overall ok"; kitten size and the snow-capped freezer as drawn. Previews: `preview-kitten.png` (the kitten neutral and delighted, at full size and 120 px, the pocket tube close up, and the scene) and `scene-mixing.png` (the scene at 1920×1080).

History, not binding: `mascot-owl*.svg`, `mascot-robot*.svg` and `preview.png` are the L-S1 options and stay untouched for reference. Nothing in this guide applies to them any more.

All art is original, hand-written SVG. No rasters, no fonts, no text, no external references. Files are lowercase and hyphenated.

## 1. Outline

- **One outline colour:** ink `#3b2f2c` (= `--c-ink`). Nothing else is used as an outline.
- **Outer outline: 8 units.** The mascot is drawn in a 400×400 viewBox and placed in scenes at **scale 1**, so the outline is the same in every file. Scenes (1920×1080) use 8 too.
- **Inner detail lines: 6** (lapels, mouth, inner glass rim, shelf brackets, pocket). **Fine details: 5** (whiskers, nose, cork, sparkle outlines). Nothing thinner.
- `stroke-linecap="round"` and `stroke-linejoin="round"` everywhere. No sharp corners.
- **Liquids have no outline.** Their container's outline frames them.

## 2. Palette

Tokens from `css/tokens.css` are used as they are. Lab colours extend them and are listed with the token they come from.

| Role | Hex | Token / extends |
|---|---|---|
| Outline, eyes, arrow | `#3b2f2c` | `--c-ink` |
| White (glass rims, highlights, coat, bubble, snow) | `#ffffff` | `--c-surface` |
| Burner tube | `#fff9ee` | `--c-surface-soft` |
| Wall | `#fdebd0` | between `--c-bg` and `--c-bg-deep` |
| Lower wall | `#f9e2c0` | extends `--c-bg-deep` |
| Wall rail line | `#f0cf9f` | extends `--c-line` |
| Floor | `#f3d6ab` | extends `--c-bg-deep` |
| Wood (bench top, shelf, cork) | `#f0c08a` | new, warm |
| Wood shade (bench front) | `#e7ac70` | new, warm |
| Wood line | `#d49660` | new, warm |
| Glass (jars, flask, pocket tube) | `#eef8fd` | extends `--c-sky-soft` |
| Freezer, snow-cap shine / freezer shade | `#dff1ff` / `#c4e2f7` | `--c-sky-soft` + shade |
| Accent blue (handles, snowflake, coat buttons) | `#4aa3e6` | `--c-sky` |
| Paint red | `#e5484d` | `--c-red` |
| Paint yellow | `#f7c21b` | `--c-yellow` |
| Paint blue | `#3e7bfa` | `--c-blue` |
| Paint orange (results, the goal drop) | `#f7821b` | `--c-orange` |
| Plum soft (shelf flask) | `#f0e4fc` | `--c-plum-soft` |
| Rose (burner, flower pot, nose, open mouth) | `#e8637a` | `--c-rose` |
| Rose soft (book) | `#ffe4e9` | `--c-rose-soft` |
| Leaf, pumpkin stem | `#3cae6c` | `--c-grass` |
| Flame core, sparkles | `#ffc83a` | `--c-sun` |
| Cheeks | `#ffb3c0` | new, soft rose |
| Inner ear | `#ffc2cc` | new, soft rose |
| **Kitten fur / fur shade** | `#f5a65b` / `#e08a3c` | new, ginger |
| **Kitten stripes, tail tip** | `#d9782c` | new |
| **Kitten muzzle, chest** | `#fff1dc` | new |
| Coat shade | `#e6ecf4` | new |

Contact shadows are ink `#3b2f2c` at opacity 0.1 (soft ellipses). The surface band of a liquid and the bubbles are white at opacity 0.3 and 0.75. No other transparency.

**The kitten never shows or matches a colour** (user, 2026-12-15: "no color matching for kitten"). It has no colour-changing part: its pocket test tube is plain, empty glass with a cork, fixed, never set by code. The colour of an order is only ever shown in the order card (the goal drop) and in the jars, flask and reveal. The user confirmed the ginger fur stays even though it is close to the goal orange.

## 3. Shapes and shading

- **Round everything.** Bodies are ellipses or rounded rectangles with a radius of at least a third of the short side. Ears, tails and props are soft curves, never spikes. Tall props get round tops (the freezer is arched, with a snow cap).
- **At most one soft shade tone per shape.** Built the same way everywhere: fill the shape with the shade colour, clip to the shape, draw the base colour again offset up and left (about 10 to 18 units), then draw the outline on top. Light comes from the top left.
- **Highlights** are white: a rounded bar on the left of glass, a small arc on drops and on the snow cap. No gradients.
- **Glass** = `#eef8fd` fill, a white rim on top, a white highlight bar on the left.

## 4. The mascot: kitten in a lab coat

- **Proportions:** chunky. The head is about half of the total height. Short legs, small round paws, feet visible at the bottom. A curled tail behind the body.
- **Eyes:** an ink ellipse 21×25 (rx×ry), with a white highlight circle r 8 offset (−7, −9) and a small white circle r 3.5 offset (+7, +9). Eye centres 88 units apart. Both eyes look straight ahead, highlights on the same side.
- **Happy eyes:** closed upward arcs, ink, width 8, about 38 units wide.
- **Mouth:** neutral is a small cat smile under a rose nose (width 6). Delighted is an open rounded mouth filled rose `#e8637a` with an ink outline.
- **Cheeks:** soft rose ellipses about 17×10, no outline, just below and outside the eyes.
- **Lab coat:** white with one shade tone, lapels down to a cream chest, two sky-blue buttons, a pocket on the viewer's left with the plain glass tube.
- **Delighted pose** (`mascot-kitten-happy.svg`): eyes closed in a smile, mouth open, both arms up, three sun-yellow sparkles (rounded four-point stars, outline width 5).
- **Asking pose** (`mascot-kitten.svg`): the arm on the viewer's right raised (the "hello / look here" gesture), the other arm hangs.

## 5. Lab things

- **Jars (choices):** 176 wide, about 250 tall with the rim (23% of a 1080 screen), 240 apart from centre to centre, so a focus ring fits between them. Liquid fills the lower 60%, with a flat top and a 16-unit white band at 0.3 opacity as the surface.
- **Flask:** an Erlenmeyer flask with a white lip, the same glass and highlight rules.
- **Bubbles:** white circles at opacity 0.75, r 3 to 6, no outline, inside the liquid.
- **Flames:** a rounded teardrop, orange `#f7821b` with an outline, with a sun `#ffc83a` inner teardrop without an outline. Small and calm. Animate only a slow, gentle sway or scale (no flicker).
- **Freezer:** slim (220 wide), arched top, a white snow cap with a soft scalloped edge, sky-blue handles and a snowflake on the upper door. One shade tone.
- **Frost / cold:** sky-blue snowflake made of rounded strokes (width 12, no outline).
- **Order card:** a white speech bubble from the kitten, outline 8, with a **short, rounded tail** that points at the kitten's head (no long pointed wedge). Inside: the thing to change (drawn white, outline only), a rounded ink arrow, and the goal (a paint drop of the goal colour).
- **Composition:** the lower middle of the scene (jars on the bench, plain bench front below) stays calm, with no pattern or clutter. Decoration (shelf, plant, books) uses soft colours and sits high or at the sides. The kitten stands on the bench at the right, the bubble above it.

## 6. Animation ids

The mascot ids are the same in both kitten files and in the scene. Left and right are as the viewer sees them.

| id | Files | Use |
|---|---|---|
| `mascot-eye-left`, `mascot-eye-right` | kitten files, scene | Blink: scale Y to about 0.1 around the group centre (`transform-box: fill-box; transform-origin: center`). In `-happy` they are the closed arcs |
| `mascot-mouth` | kitten files, scene | Swap between neutral and happy, or a small "talking" scale while a voice line plays |
| `mascot-arm-right` | kitten files, scene | The raised, asking arm. Wave: rotate ±10° around the shoulder pivot (262, 256) |
| `mascot-arm-left` | kitten files, scene | The other arm (hangs in neutral, raised in happy) |
| `mascot-tail` | kitten files, scene | Slow sway around the base (262, 352) |
| `mascot-pocket-tube` | kitten files, scene | Decoration only (could wiggle). **Never recoloured**: plain glass and cork, no settable fill |
| `mascot-sparkles` | `mascot-kitten-happy.svg` | Slow twinkle: opacity 0.6 to 1 or scale 0.9 to 1 over about 1.5 s. Never flashing |
| `jar-red`, `jar-yellow`, `jar-blue` | scene | The choosable jars (focus ring target, lift on select). Origin at the base centre |
| `jar-red-liquid`, `jar-yellow-liquid`, `jar-blue-liquid` | scene | **Code sets `fill`**. Lower the level when pouring by moving the rect inside |
| `flask` / `flask-liquid` | scene | `flask-liquid` is present but hidden (`opacity="0"`). Code sets `fill` and fades it in or raises it as paint is poured |
| `burner` / `burner-flame` | scene | Hide `burner-flame` when the burner is off. Calm sway when it's on |
| `freezer`, `freezer-door` | scene | The cold station. `freezer-door` holds the upper door's handle and snowflake; the door could open |
| `order-card` | scene | The speech bubble with the order |
| `order-pumpkin`, `order-pumpkin-fill` | scene | **Code sets `fill`** on `order-pumpkin-fill` for the reveal (white to orange) |
| `order-goal` | scene | The goal colour drop |
| `mascot` | scene | The whole kitten in the scene, at scale 1 (`translate(1500 440)`) |
| `wall`, `wall-low`, `floor`, `bench`, `shelf` | scene | Static background |

Clip-path ids are prefixed so the files can be inlined into one page: `kitten-head-clip`, `kitten-coat-clip` in the mascot files; `scene-kitten-head-clip`, `scene-kitten-coat-clip`, `jar-clip`, `flask-clip`, `freezer-clip` in the scene. The two kitten files share their ids on purpose (swap one for the other, never inline both at once).
