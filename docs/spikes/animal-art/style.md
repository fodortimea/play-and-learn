# Ki járt itt? (Animal Detective): art style (A-S1)

Status: **proposal, waiting for the user's approval.** Once approved it binds all ~280 drawings of the game. Previews: `assets/animals/previews/a-s1-sheet.png` (everything at full size, cards at ~200 and ~120 px, shadows) and `a-s1-mockup.png` (a 1920×1080 case screen).

Baseline: the approved lab style (`docs/spikes/lab-art/style.md`): ink outline, flat fills, one shade tone, round friendly shapes, cute faces. Adapted for animals: **friendly but true to the animal**. Telling look-alikes apart is the game, so proportions, ears, muzzle, tail, legs and markings are drawn as the real animal has them; cuteness comes from the eyes, a slightly bigger head, the soft line and the cheeks, never from changing what makes the animal itself.

All art is original, hand-written SVG. No rasters, fonts, text, scripts or external references. `<use>` only points inside the same file. Files are lowercase and hyphenated.

## 1. Outline (same as the lab)

- One outline colour: ink `#3b2f2c` (`--c-ink`).
- **Outer outline 8** at the file's own scale (animals and mascot 400×400, clue cards 400×300, scenes 1200×800 at scale 1). **Inner detail 6** (thigh and elbow lines, mouth, tail-tip line). **Fine detail 5** (puppy toes, vane splits, small flowers, footprint pads). Nothing thinner.
- Round caps and joins everywhere.
- **If a part is drawn at another scale** (the animal head is placed at 1.12; footprint pads at 1.3), its stroke widths are divided by that scale so it still renders 8 / 6 / 5. A comment in the file says so.
- **Far scenery has no outline** (mountains, far forest, sun, clouds, the ground) and paler colours; everything near has the outline. This gives depth without clutter.

## 2. Palette

Tokens are used as they are; the lab colours stay valid. New colours for this game:

| Role | Hex | Notes |
|---|---|---|
| Puppy fur / fur shade | `#f6d29a` / `#e6b26c` | cream-caramel, clearly not the lab kitten's ginger |
| Puppy ears | `#b87a4b` | |
| Puppy muzzle, belly, paws; dog white | `#fff7ea` / `#fffaf0` | |
| Puppy cap / cap brim | `#4aa3e6` (`--c-sky`) / `#3a86c4` | button `#ffc83a` (`--c-sun`) |
| Puppy neckerchief | `#e5484d` (`--c-red`) | |
| Magnifier rim / handle | `#ffc83a` (`--c-sun`) / `#d49660` (lab wood line) | lens `#eef8fd` (lab glass) |
| Wolf grey / shade / saddle / tail tip | `#a59f99` / `#8a847e` / `#77716c` / `#5b5550` | warm "agouti" grey |
| Wolf pale mask, belly, throat | `#f2ece4` | |
| Fox red / shade | `#e3772f` / `#c9611f` | redder than the puppy and the kitten |
| Fox white / socks and ear backs | `#fff7ee` / `#4f3c37` | |
| Dog brown / shade / ears and patch | `#b97a45` / `#a0652f` / `#7f4f2c` | collar `#4aa3e6`, tag `#ffc83a` |
| Nose (all animals) | `#3b2f2c` | with a small white highlight |
| Tongue / open mouth | `#e8637a` (`--c-rose`) | |
| Cheeks | `#ffb3c0` | as the lab |
| Mud / wet mud / pressed print | `#c9a27a` / `#b88f66` / `#8f6947` | pebbles `#a8825d` |
| Snow / drift / pressed print | `#f3f8fd` / `#dff1ff` / `#b4cde4` | |
| Feather black / sheen teal / sheen blue / shaft | `#2d3440` / `#2c8c8a` / `#3e7bfa` (`--c-blue`) / `#5b6472` | |
| Sky | `#dff1ff` (`--c-sky-soft`) | |
| Far ridge / near ridge | `#cfe5e0` / `#b7d8cf` | no outline |
| Far forest back / front | `#9fd3a9` / `#8cc79a` | no outline |
| Meadow / meadow shade / tufts | `#bfe39b` / `#addb89` / `#7cbf62` | |
| Path | `#ecd7ae` | |
| Leaves / leaves light | `#3cae6c` (`--c-grass`) / `#6cc48a` | |
| Spruce / spruce highlight | `#2f8a5a` / `#3f9e68` | |
| Trunk / trunk shade | `#b0784a` / `#95623a` | |
| Sun (far) | `#ffe08a` | soft, no outline |

New animals add their own fur colours to this table (base, one shade, markings), each checked against its look-alikes so no two suspects in one family share a base colour unless the real animals do.

Contact shadows: ink at opacity 0.1 (soft ellipse), as the lab.

## 3. Shapes and shading

- Round everything; no spikes. Pointed things (fox and wolf ears, spruce tops, the feather tip) end in a rounded tip.
- **One shade tone per shape**, built as in the lab: shade fill, clip, base colour offset up-left (about 6 to 16 units), outline on top. Light from the top left.
- **Markings are not shading:** a wolf's darker saddle and tail tip, the fox's socks and white tail tip, the dog's patch and white paws are separate flat areas, clipped to the part.
- **Far legs** (the two legs on the far side) are drawn in the shade tone, behind the body, and **offset so all four legs show** with a gap (needed for the shadow clue).

## 4. Animals (`animal/<id>.svg`, 0 0 400 400)

- **Pose:** standing, **side view facing right, the head turned a little towards the viewer** (3/4), so both eyes show but the profile (muzzle length, ear shape, tail carriage) stays readable. Birds, fish and sea animals follow the same "facing right" rule in their natural pose.
- **Baseline:** paws on **y 358** (outline reaches 362). The contact shadow is centred under the body at y 358. Animals use x 12 to 390 at most and top out around y 60; the card adds ~4% padding on each side.
- **Head:** a little big for cuteness (the wolf head is placed at 1.12), but muzzle and ear shapes stay true: wolf long broad muzzle, fox narrow pointed muzzle, dog short round muzzle.
- **Eyes (all animals):** near eye ink ellipse 11×13 with a white highlight r 4.5 at (−4, −5) and a small one r 2 at (+4, +5); far eye 10×12.5, set just behind the muzzle. Both look ahead (to the right), highlights on the same side. Friendly, never angry brows.
- **Mouth:** a small closed smile; a domestic animal may pant with a little tongue (the dog). Pink cheek under the near eye.
- **Proportions are part of the lesson** and must be kept per family. Canids: wolf long-legged, deep chest, tail hangs straight down, mid-size upright ears, pale mask; fox low and slender, big ears with black backs, black socks, long horizontal brush with a white tip, white chin and chest; dog sturdier, floppy ears, curled tail up over the back, collar.

## 5. Shadows (`shadow/<id>.svg`), generated, never drawn

Each animal file has exactly:
- `#animal-ground`: the contact shadow ellipse (outside the silhouette),
- `#animal-body`: **everything else**, in one group.

The tool (to be written in the build) copies the file, removes `#animal-ground`, and inside `#animal-body` sets every `fill` and `stroke` that is not `none` to ink `#3b2f2c` (opacity 1). Strokes count, so the outline thickens the silhouette exactly as the drawing looks. The preview sheet's shadows were made by exactly this rule. Because of it: **no part of an animal may stick out only as a hairline**, and the parts that tell look-alikes apart (ears, tail, legs, muzzle) must reach the outer edge of the silhouette (e.g. the dog's floppy ear hangs below the jaw so it shows in the shadow).

## 6. Clue cards (0 0 400 300)

- **Footprints (`foot/<id>.svg`):** a rounded card (rect 4,4,392,292, r 32, outline 8) of ground: mud, snow or sand. **Two prints**, upright (toes up), in a stride from lower left to upper right, at the same positions in every file so prints compare directly. Pads filled with the pressed colour of the ground and outlined 5; claw marks are short blunt ink strokes (7) in front of the toes. The print is a `<g>` in `<defs>` reused with `<use>`. Anatomy must be right: canids oval, two middle toes ahead, claw marks; cats round, uneven toe arc, two-lobed front and three-lobed back heel pad, no claws; hooves, bird feet and others as the real track.
- **Covers (`cover/<id>.svg`):** the detective's magnifier, identical in every file: lens centre (170, 134), rim r 118 (`--c-sun`, outline 8), lens r 100 (outline 6), handle to the lower right, white glint at the upper left. Inside: the fur, feathers or scales on `#dff1ff`, shown as **whole recognisable things** (two feathers, a patch of fur with its pattern), not an abstract extreme close-up. Outside the glass is transparent.
- **Homes, foods, places, day/night:** same 400×300 rounded card as the footprints when they have a background, or transparent with a contact shadow when they are an object.
- Clue cards show in the puppy's speech bubble at about 580×435 on a 1080p TV; they must read at 160 px (checked on the sheet).

## 7. Scenes (`scene/<where>.svg`, 0 0 1200 800)

- Far layers without outline (sky, ridges, far trees), near layers with outline 8 at the sides (big tree left, tree or rock right), a calm middle with a path or open ground.
- **The animal stands in the middle at scale 1, paws on y 688** (`translate(400 330)` for a 400×400 animal file). `#reveal-animal-spot` marks the place; `#reveal-animal` holds the animal (code fades or walks it in).
- Clip ids inside scenes are prefixed `scene-…` so a scene and a card can be inlined in one page.

## 8. The mascot: puppy detective

- Front view, chunky (head about half the height), same build as the lab kitten so the app's mascots feel like one family. Cream-caramel fur, brown floppy ears, white muzzle, black nose, red neckerchief, a soft blue cap with a short brim and a sun-yellow button, the magnifying glass held up on the viewer's right. A generic look, no known character.
- Eyes and blink as the lab kitten (21×25, centres 84 apart). Happy: closed arcs, open mouth with tongue, both arms up, tail swung out with two wag lines, three sparkles.

## 9. Ids

| id | Files | Use |
|---|---|---|
| `puppy-tail` | puppy files | wag: rotate ±15° around (142, 340) |
| `puppy-wag-lines` | `puppy-happy.svg` | fade in while wagging |
| `puppy-ears`, `puppy-ear-left`, `puppy-ear-right` | puppy files | flop: small rotation around (120, 104) / (280, 104) |
| `puppy-glass` | puppy files | the raised arm with the magnifier: tilt or raise around the shoulder (258, 262) |
| `puppy-arm-left` | puppy files | hanging (neutral) or raised (happy) |
| `puppy-eye-left`, `puppy-eye-right` | puppy files | blink: scale Y around the group centre |
| `puppy-mouth` | puppy files | talking scale while a line plays |
| `puppy-cap` | puppy files | static (could tip on "solved") |
| `puppy-sparkles` | `puppy-happy.svg` | slow twinkle, never flashing |
| `animal-ground` | every animal | contact shadow; dropped by the shadow tool |
| `animal-body` | every animal | the whole animal; the shadow tool fills it |
| `animal-tail` | every animal | wag or sway (dog pivot (112, 192)) |
| `animal-head`, `animal-eyes` | every animal | small head tilt; blink the eyes group |
| `animal-collar` | `animal-dog.svg` | static |
| `foot-ground`, `foot-prints` | footprint cards | the ground; the prints (could fade in one by one) |
| `cover-handle`, `cover-glass`, `cover-detail` | cover cards | the magnifier parts; the content of the lens |
| `scene-sky`, `scene-far`, `scene-ground`, `scene-near-left`, `scene-near-right` | scenes | static layers |
| `reveal-animal-spot`, `reveal-animal` | scenes | where the animal stands; the animal itself |

Clip-path and defs ids are prefixed per file (`puppy-…`, `wolf-…`, `fox-…`, `dog-…`, `foot-wolf-…`, `cover-magpie-…`, `scene-…`) so several files can be inlined into one page. The two puppy files share their ids on purpose (swap one for the other).

## 10. Card framing in the game (for the implementer)

Suspect cards: white `--c-surface`, radius `--r-l`, `--shadow-2`, the animal image at ~92% of the card, the standard focus ring (`--focus-ring`, `--focus-scale`). A ruled-out card dims as in the lab. See `a-s1-mockup.png`.
