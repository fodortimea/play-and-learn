# Közlekedj okosan! (Little City): art style (C-S1)

Status: **proposal, waiting for the user's choice of guide and approval of the look.** Once approved it binds all Little City art (tiles, town, guide, cars, lights, shops). Previews in this folder:

| File | Shows |
|---|---|
| `preview-characters.png` | the three guide options: portrait, top-down on foot (ahead / look left / look right) at 96 px and 64 px and enlarged, and in the car at real size and enlarged |
| `preview-corner.png` | the finished street corner at 1920×1080 (the bear option stands in as the guide) |
| `preview-corner-grid.png` | the same corner with the proposed 120-unit tile grid on top |
| `preview-corner-tablet.png` | a tablet-portrait view (820×1180) of the crossing at full map height |
| `preview-corner-small.png` | the whole corner squeezed to 820 px wide (worst case: a tablet showing the full width) |
| `preview-lights.png` | every light state, enlarged and at real size |

Baseline: the approved lab style (`docs/spikes/lab-art/style.md`) and the Animal Detective style: ink outline, flat fills, at most one shade tone, round friendly shapes, cute faces. Adapted for a **top-down play mat**.

All art is original, hand-written SVG (written by a small generator script so shared parts are identical in every file). No rasters, fonts, text, scripts or external references. Files are lowercase and hyphenated.

## 1. Two scales

| | ViewBox | Outer outline | Inner detail | Used for |
|---|---|---|---|---|
| **Portrait** | 400×400 | 8 | 6 (mouth, vest opening), 5 (band edges, bunny nose) | the guide in speech bubbles, the celebration; same as the lab kitten and the puppy |
| **Map** | 1 tile = 120×120 | **5** | 3.5 (snout, pack flap, car windows, headlights), 3 (vest bands) | everything on the town map: tiles, guide on foot, cars, lights, shops, trees |

The map is drawn so that **1 unit = 1 px on a 1080p TV** (16×9 tiles fill the screen). Map outline 5 therefore renders 5 px on the TV, about 2.2 px when the whole map is squeezed onto a tablet's width (still visible, see `preview-corner-small.png`). A map object placed at another scale divides its stroke widths by that scale (the driver's head in the car is at 0.96 and uses 5.2).

- One outline colour: ink `#3b2f2c` (`--c-ink`). Round caps and joins everywhere.
- **Ground has no outline** (asphalt, pavement, grass, lane paint, zebra stripes). **Things on the ground do** (guide, cars, lights, buildings, trees). This is the play-mat version of the "far scenery has no outline" rule and keeps the ground calm.
- The kerb is the pavement's own edge: a 12-wide band of kerb colour along every pavement/road border, rounded at corners.

## 2. Palette

Tokens from `css/tokens.css` are used as they are. New colours are named.

| Role | Hex | Token / note |
|---|---|---|
| Outline, light housings | `#3b2f2c` | `--c-ink` |
| Lane paint, zebra, stop line, highlights | `#ffffff` | `--c-surface` |
| **Asphalt** | `#6f6b77` | new: warm slate. White paint on it ~5.2:1; ink outlines of cars still read because car fills are bright |
| **Pavement** / slab joints | `#ede3d0` / `#e0d3bb` | new: warm stone, clearly lighter than the road |
| **Kerb** | `#cdb994` | new |
| Grass / grass tufts | `#bfe39b` / `#9fd07c` | grass = animal-art meadow; tufts new |
| Tree leaves / leaf light | `#3cae6c` / `#6cc48a` | `--c-grass` / animal-art leaf light |
| **Roof terracotta / shade / tile lines** | `#e07b56` / `#c9653f` / `#b85733` | new (Romanian tiled roofs) |
| Awning stripes | `#ffc83a` + white | `--c-sun` |
| **Bread / bread segments** | `#f0b25a` / `#d98f3a` | new (bakery pictogram) |
| Door step | `#c9a27a` | animal-art mud |
| **Hi-vis vest / vest shade** | `#e4f04c` / `#c9d63a` | new: fluorescent yellow-green, deliberately not `--c-yellow` so it reads as a safety vest and differs from the yellow car |
| Vest reflective bands | `#ffffff` with ink edge | |
| Backpack / backpack shade | `#4aa3e6` / `#3a86c4` | `--c-sky` / puppy cap brim |
| Cheeks | `#ffb3c0` | as the lab |
| Guide's car / shade | `#e5484d` / `#c4383d` | `--c-red` + shade |
| Other cars | yellow `#f7c21b`/`#d9a40c`, blue `#3e7bfa`/`#2c62d6`, green `#3cae6c`/`#2f8f57` | `--c-yellow`, `--c-blue`, `--c-grass` + shades |
| Car glass / open cabin / headlights / tail lights | `#dff1ff` / `#5d5156` / `#fff4c2` / `#ff8a8e` | `--c-sky-soft`; the rest new |
| Wheels | `#4a3f3c` | new, near-ink |
| Light: red / yellow / green (lit) | `#e5484d` / `#f7c21b` / `#3ccf86` | `--c-red`, `--c-yellow`; green new (brighter than `--c-green` so it glows on the dark housing) |
| Light: unlit lamp / lamp window | `#6b5f63` / `#2a211f` | new |
| **Bear** fur / shade / muzzle / inner ear | `#b47b4c` / `#9a6539` / `#f3dfc3` / `#e7b38a` | new |
| **Bunny** fur / shade / muzzle / inner ear, nose | `#c4bdd0` / `#a89fb8` / `#fdf8f2` / `#ffc2cc`, `#e8637a` | new (cool lilac grey, so it doesn't sink into the warm pavement); nose `--c-rose` |
| **Squirrel** fur / shade / muzzle / inner ear / ear tufts | `#e2793a` / `#c4622a` / `#fff1dc` / `#f6b98e` / `#b6531f` | new; muzzle = lab kitten muzzle |

Contact shadows: ink at opacity 0.1 (0.12 under lights and the bakery sign). Light halos: the lamp colour at opacity 0.35. No gradients, no other transparency.

## 3. Shapes and shading

- Round everything: cars are rounded capsules, buildings have 22-unit corners, pavement corners at junctions are rounded (radius 60), zebra stripes and lane dashes have round ends.
- **One shade tone per shape**, built as in the lab: shade fill, clip, base colour offset up-left, outline on top. Light from the top left (also on the map, so shadows fall down-right).
- **Shadows on the map** fall down-right as a soft ink ellipse or offset copy (trees, cars, the bakery, the guide).
- No text anywhere, no brands, no number plates.

## 4. The guide (three options)

Each option is the **same kit** on a different animal: hi-vis vest with two reflective bands, a sky-blue backpack (straps visible on the shoulders in the portrait, the pack itself on the back in the top-down view), driving the same red open-top car.

| Option | Why | Top-down silhouette |
|---|---|---|
| **Bear cub** | Carpathian brown bear: a local animal for kids in Romania; sturdy, calm, "big friend" feel | round head, two round ears at the sides |
| **Bunny** | Gentle, small, very readable; lilac grey contrasts with the warm ground | long ears lying back over the shoulders |
| **Squirrel** | Lively, common in Romanian parks; strongest colour, unmistakable | pointed ears with tufts, big curled tail behind |

No hedgehog (a well-known road-safety campaign uses one), and none of the three imitates an existing mascot.

- **Portrait** (`guide-<animal>-portrait.svg`, 400×400): front view, same build as the lab kitten (head about half the height), eyes 21×25 with the two white highlights, cheeks, small smile; the viewer's-right arm raised in a "hello".
- **On foot** (`guide-<animal>-map.svg`, one 120×120 tile): seen from straight above, **facing up (north)**; code rotates the whole drawing for the walking direction. Seen from above, the face sits at the front of the head (snout, nose, eyes, cheeks), so the guide still looks friendly from any direction. Body about 84×98 units of the 120 tile.
- **Look left / right** (`-look-left.svg`, `-look-right.svg`): the head group rotated 58° around the head centre (60, 46). In the game this is a CSS/SVG transform on `#guide-head`, not a file swap; the files are there to judge the pose. Left and right are the **guide's** left and right, which match the screen when the guide faces up (crossing from the bottom pavement, as in the corner). Facing down, the look turns are mirrored on screen; the logic should present crossings so the guide faces up where possible, or the code accepts it.
- **In the car** (`guide-<animal>-car.svg`, 120×170, facing up): an open-top cabin with the guide's top-down head and vest shoulders, paws on the steering wheel. The car fits one lane (lane = 120 units), with room between cars.

## 5. Tiles: how the map joins (proposal)

- **Tile = 120×120 units** = 120 px on a 1080p TV; the 1080p screen is **16×9 tiles**. The ⭐ town is one screen; bigger towns scroll by whole tiles.
- **A two-lane road = 2 tiles wide** (each lane 120: a car of 92 body width plus margin). Centre line: white dashes 60 long, 60 apart, 10 thick, on the tile edge between the two lanes. Right-hand traffic: on an east-west road the lower lane goes east, the upper lane goes west.
- **Pavement = 1 tile** along every road, kerb on its road edge. Building blocks and grass fill the rest; buildings may overhang the pavement by up to 50 units (the awning).
- **Every road tile edge is "clean"**: the road band always crosses a tile edge at the same place (rows/columns 0–1 of the 2-tile road), so straight, curve, T-junction, crossroads and roundabout tiles drop in next to each other. Junction corners are rounded by the pavement (radius 60), drawn on the pavement tile.
- **Zebra crossing**: six stripes 160×22 with 16 gaps, across both lanes, centred in a tile column; a 14-wide stop line 44 units before it, only on lanes that have a light.
- **Props** (lights, trees, signs, parked cars) are placed by their base point on a tile and **may overhang the tile above** (a car light is 146 tall on a 120 pavement tile; it stands at the kerb and its head reaches over the road edge, like a real one seen at a slant). Draw order: ground, then props sorted by base y.
- Ground pieces will be cut from the corner into tile files in C-A1; ground ids in `corner.svg` (`city-road`, `city-pavement`, `city-grass`, `city-markings`, `city-zebra`) show the layers.

## 6. Lights: the state is never colour alone

Lights are drawn as their **front face standing on the pavement** (a play-mat cheat: from straight above you'd only see a lid).

- **Car light** (60×146 housing): three lamps r 18 in fixed **positions**, red top, yellow middle, green bottom (the real order, which children learn). The lit lamp is bright, gets a white glint and a **halo** (larger shape); unlit lamps are flat dark grey. So the state reads by position and size as well as colour.
- **Pedestrian light** (60×104 housing): red on top with a **standing** figure (block body, legs together), green below with a **walking** figure (stride). The unlit figure stays visible in dark grey, so the two shapes can be compared; the lit one is bright with a halo.
- **Flashing green** (⭐ rule "don't start"): fade the green lamp's opacity between 1 and 0.35 about once a second (well below any flashing threshold; no on/off hard cut), with the halo off. **Yellow** in the car light is a steady lit lamp; if a blink is needed, the same slow fade.
- Lamps are separate groups so code switches them: in `lights.svg` and `corner.svg`, each light has an id and each lamp `<id>-red`, `<id>-yellow`, `<id>-green`. For C-A1 the proposal is that each lamp group holds an "on" and an "off" layer and code toggles a class; the spike draws the state statically.

## 7. Ids

| id | Files | Use |
|---|---|---|
| `guide-head` | map, look, car files | look left / right: rotate ±58° around (60, 46) (in the car the group is already transformed; rotate inside it) |
| `guide-arm-left`, `guide-arm-right` | portrait, map files | portrait: hello wave (rotate the right arm around the shoulder, about (262, 256)); map: small swing forward/back while walking |
| `guide-backpack` | portrait, map files | static (could bob while walking) |
| `guide-tail` | squirrel files | slow sway |
| `guide-ears` | portrait files | small wiggle |
| `guide-eye-left`, `guide-eye-right`, `guide-mouth` | portrait files | blink (scale Y around the group centre), talking scale while a line plays |
| `car-body`, `car-headlights`, `car-driver` | car files | the car; `car-driver` holds the guide in the car |
| `car-light`, `car-light-red`, `-yellow`, `-green` | `lights.svg`, `corner.svg` | car light and its lamps |
| `ped-light`, `ped-light-red`, `ped-light-green` | `lights.svg` | pedestrian light and its lamps (in the corner: `ped-light-near-…`, `ped-light-far-…`) |
| `shop-bakery`, `shop-awning`, `shop-sign`, `shop-door` | `corner.svg` | the shop; `shop-door` is where the guide arrives (door-open animation, destination glow) |
| `car-stopped`, `car-parked`, `car-waiting`, `guide` | `corner.svg` | sample placements |
| `city-road`, `city-pavement`, `city-grass`, `city-markings`, `city-zebra`, `city-tree` | `corner.svg` | ground layers and the tree |

Clip-path ids are prefixed per file and option (`bear-p-…`, `bear-m-…`, `bear-c-…`, `corner-…`, `bear-s-…`) so several files can be inlined in one page. The three map files of one animal share ids on purpose (in the game they are one drawing with a rotated head).

## 8. Checked

- Every drawing viewed at its real map size (96 and 64 px for the guide, 120 px wide for the car, 1:1 lights) and enlarged.
- Corner viewed at 1920×1080, at tablet-portrait 820×1180 and squeezed to 820 px wide.
- Sizes: every SVG under 18 KB (the corner 17 KB, characters 2.4–4.7 KB).
