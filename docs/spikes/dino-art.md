# Dinosaur Detective art spike (D-T0): T. rex

The approved style, the pipeline, and the first creature. The next 19 skeletons must match this exactly.

## Style values (approved from the sample)

| Thing | Value |
|---|---|
| Body silhouette | `#3b2f2a` |
| Bones | `#f3e9d2`, edge `#c9b48a`, edge width 18 source px (paint-order stroke) |
| Dark halo per piece | bones dilated `Disk:16`, closed `Disk:22`, intersected with the body mask |
| Pieces | level 1 = 3, level 2 = 5; no piece under 6% of the bone area; a cut never splits a defining feature |
| Speck filter | only blobs under 20 px are dropped (median real bone fragment is about 120 px) |
| Board | faint body shadow (`#3b2f2a` at 18%) inside a dashed outline (`#8a7a66`) |
| Dirt | patchy soil crust over pieces (`assets/dino/dirt.svg`), partial cover so cleaning reveals bone |
| Size | longest side = 1000 grid units; `viewBox` `0 0 1000 324` for the T. rex |

## What was made (T. rex)

| File | Size | Notes |
|---|---|---|
| `assets/dino/trex-skeleton.svg` | 240 KB | groups: `body-outline`, `full-bones` (assembled, visible), `pieces-l1` (`l1-head`, `l1-body`, `l1-tail`), `pieces-l2` (`l2-head`, `l2-chest`, `l2-hips`, `l2-legs`, `l2-tail`), `board`. The piece groups and `board` are `display="none"`; the game shows what it needs. Each piece group holds its own dark halo and bones at their true position. |
| `assets/dino/dirt.svg` | 10 KB | filters `dirt-full-1..3`, `dirt-mid-1..3`, `dirt-light-1..3`, `sand-ground`. Use as `filter: url(dirt.svg#dirt-full-1)` on a piece group (grid units, so apply inside the 1000-unit skeleton space). Clean = no filter. |
| `assets/dino/trex-life.svg` | 5 KB | "how it looked", drawn from our own outline |
| `assets/dino/photos/trex.webp` | 87 KB | museum photo, 1600x987 |
| `assets/dino/previews/trex.png` | 1.1 MB | check sheet (developer only, not served by the game) |
| `assets/dino/source/trex/` | | reference as published, `source.md`, `cuts.json`, `life.json` |

The SVG is larger than the 150 KB hoped for in the skill (240 KB) because it holds the whole skeleton plus 8 pieces with halos. Under the 300 KB aim and the 1.5 MB limit. If later creatures get heavier, the whole-skeleton `full-bones` group can be dropped and the level 1 pieces shown instead (a small seam shows).

## Piece list (area share of the bone area)

| Level | Piece | Share |
|---|---|---|
| 1 | `l1-head` | 17.6% |
| 1 | `l1-body` (chest, hips, legs, arm with hand) | 58.3% |
| 1 | `l1-tail` | 24.2% |
| 2 | `l2-head` | 17.6% |
| 2 | `l2-chest` (neck base, ribs, arm with hand) | 18.1% |
| 2 | `l2-hips` | 31.2% |
| 2 | `l2-legs` | 9.1% |
| 2 | `l2-tail` | 24.2% |

Smallest piece 9.1%, above the 6% floor. The two-fingered hand is whole in `l1-body` and `l2-chest` (the l2 cut steps around it); the skull is whole in the head piece; the tail tip is whole in the tail piece.

## Anatomy table (plan §4.1: huge skull, big teeth, two fingers, tail level)

| Feature (from plan) | Present? | Where (piece id) | Note |
|---|---|---|---|
| Huge skull | yes | `l1-head`, `l2-head` | skull is about a sixth of the body length, as in the reference |
| Big teeth | yes | `l1-head`, `l2-head` | upper and lower tooth rows traced separately from the jaw |
| Two fingers on the arm | yes | `l1-body`, `l2-chest` | viewed zoomed in the work masks: exactly two clawed fingers, uncut |
| Tail held level, off the ground | yes | `l1-tail`, `l2-tail` | the reference (Sue) carries the tail horizontally and curving gently down at the tip |
| Horizontal posture, two long legs, tiny arms | yes | `l1-body`, `l2-legs` | |

Not invented, not removed: the trace is the reference's own shapes. Simplifications are only visual: potrace smooths the outlines; ribs, vertebrae and gastralia stay (traced from the reference, not merged), with edge-width strokes that make thin bones read as one line.

## "How it looked": decision

Chosen: **our own flat drawing from the skeleton outline** (`trex-life.svg`, back dark green, flank mid green, belly cream, eye, mouth line, nostril).

Why not DBCLS "202007 Tyrannosaurus rex.svg" (CC BY 4.0, license verified on its Commons page): it is a painterly three-quarter view facing right with the mouth open. The game fades the restoration over the left-facing side-view skeleton, so the silhouettes wouldn't line up, and the roaring mouth is not the calm look we want. Its style also differs from the flat diagram look. For the other creatures the DBCLS series would have the same pose problem, so all 20 should probably be drawn from our own outlines (decision for D-U0).

Limits of the drawing: the back/belly shading uses a vertical shift of the outline, so leg edges get shaded on one side rather than top-to-bottom. It reads as a stylised flat look, not a restoration; no skin pattern is added (nothing invented).

## Museum photo

"Sues skeleton white background.jpg" by Connie Ma, CC BY-SA 2.0, the same specimen (Sue, FMNH PR 2081) as the reference reconstruction. Side three-quarter view, plain white background, no people. Resized to 1600 px wide, WebP q80. ShareAlike: the WebP stays CC BY-SA 2.0.

## Licenses

| Item | License | Obligation |
|---|---|---|
| Reference reconstruction, Scott A. Hartman | CC BY 4.0 (file page read 2026-12-12) | credit, link, "modified"; our traced SVGs are CC BY 4.0 too |
| Museum photo, Connie Ma | CC BY-SA 2.0 (file page read 2026-12-12) | credit, link, "modified"; ShareAlike on the WebP |
| DBCLS T. rex | CC BY 4.0, verified, **not used** | none |
| `dirt.svg`, `trex-life.svg` outline colouring, cut files | ours (CC0 / CC BY as in `CREDITS.md`) | |

The in-game credits screen (later task) must show the Hartman and Connie Ma credits.

## Reproduce

The pipeline needs python3 (stdlib only), ImageMagick `magick`, `potrace`, `cwebp` and Chrome. Work files go to `$SKELETON_WORK` (default `/private/tmp/skeleton-work`).

```sh
S=assets/dino/source/trex
# 1. download the reference to $S/ (see source.md); write $S/cuts.json and $S/life.json
tools/skeleton/mask.sh trex $S/tyrannosaurus-sue-skeletal-reconstruction.png 2683x870+0+0   # masks (add `flop` to mirror)
python3 tools/skeleton/build.py trex      # trace + cut + halos -> assets/dino/trex-skeleton.svg  (about 2 minutes)
python3 tools/skeleton/dirt.py            # shared dirt filters (once)
python3 tools/skeleton/life.py trex       # life drawing from the outline
python3 tools/skeleton/sheet.py trex      # preview sheet -> assets/dino/previews/trex.png
cwebp -q 80 photo.png -o assets/dino/photos/trex.webp   # photo resized with magick to 1600 px
```

Next creature: copy the folder layout, set the crop, write `cuts.json` polygons in grid units (read piece boundaries off the preview), run the same commands.

## Open issues

- `SOURCE.md` is named `source.md` because invariant INV-3 flags upper-case names under `assets/`, and the skill says `SOURCE.md`. Either the skill text or INV-3 (exempt `assets/dino/source/`) should change; the coordinator decides.
- `tools/skeleton/build.py` takes about 2 minutes per creature (ImageMagick component labelling on 2683 px masks). Acceptable; not optimised.
- The `sheet.py` spread offsets and the dig layouts are fixed patterns; piece ids differ per creature, so layouts for pieces beyond five are cycled and may need a tweak.
- The reference crop in the preview includes the published "A" label and scale bar (shown as published); the masks drop them.
- The service worker precache lists the T. rex and the six star-1 creatures' files (D-T2a); later batches add theirs.

---

# Star-1 batch (D-T2a): six more creatures

Done 2026-12-12: triceratops, stegosaurus, brachiosaurus, pteranodon, mammoth, smilodon. Same style values as the T. rex (body `#3b2f2a`, bones `#f3e9d2`, edge `#c9b48a`, dark halo, 3 pieces on level 1, 5 on level 2, piece groups `display="none"`). `build.py`, `life.py` and `dirt.py` are unchanged. `sheet.py` was generalised (reference image from `ref.png`, credit text from `sheet.json`, taller page for tall creatures); the T. rex sheet is made the same way.

## New tools

- `tools/skeleton/mask.py <id>` replaces `mask.sh` for references that are not the Hartman diagram. It reads `assets/dino/source/<id>/mask.json` (crop, `flop`, `kind`: `diagram`, `lineart`, `photo`, `alpha`; `bone_thr`, `min_blob`, `erase` polygons, `separators`, `holes`, `bone_close`, `bone_open`, `pad`, `body: {dilate, close, add, cut, smooth}`) and writes the same masks `build.py` reads. Everything is normalised to a longest side of 2683 px, so `build.py` constants stay valid.
- Photo references (triceratops, stegosaurus, mammoth) give a **silhouette**, not separate bones, so those skeletons are less detailed than the diagram ones. The flesh outline for them is derived (dilate, close, smooth) plus hand polygons (`add`, `cut`). `pad` adds a border so the outline is not clipped at the photo edge; it shifts the grid, so cut polygons are written for the padded image and their outer edges are set well outside 0..1000 (stegosaurus and mammoth use it).
- `tools/skeleton/cutview.py <id>` draws the cut polygons on the masks and prints each piece's bone-area share per level (use it to meet the 6 percent floor). `tools/skeleton/zoom.py <id> x0 y0 x1 y1 [step] [--base]` gives a gridded zoom for reading grid coordinates.

## Piece shares (percent of bone area)

| Creature | Level 1 | Level 2 |
|---|---|---|
| Triceratops | head 23.9, body 69.7, tail 6.5 | head 23.9, body 54.1, front-legs 9.3, back-legs 6.3, tail 6.5 |
| Stegosaurus | head 6.1, body 75.0, tail 19.0 | head 6.1, body 55.3, front-legs 12.6, back-legs 7.2, tail 19.0 |
| Brachiosaurus | head 30.1, body 63.5, tail 6.5 | head 7.8, neck 22.3, body 37.5, legs 26.0, tail 6.5 |
| Pteranodon | head 41.1, body 31.5, wings 27.5 | head 41.1, neck 7.4, body 17.9, wings 27.5, legs 6.2 |
| Mammoth | head 29.3, body 57.1, tail 13.7 | head 29.3, body 29.3, front-legs 13.4, back-legs 14.4, tail 13.7 |
| Smilodon | head 12.8, body 80.6, tail 6.7 | head 12.8, body 40.6, front-legs 22.9, back-legs 17.1, tail 6.7 |

## Anatomy tables (must-show features and where they sit)

| Creature | Feature | Piece (level 1 / level 2) | Check |
|---|---|---|---|
| Triceratops | brow horn(s), nasal horn, whole frill | head / head | all inside the head cut; no horn or frill edge crosses it. Side view: the two brow horns overlap, the short nasal horn is the small spike over the beak |
| Stegosaurus | plate row(s) | body / body | plates separated by hand lines so each reads as a plate; none cut |
| Stegosaurus | four tail spikes | tail / tail | all four right of the cut |
| Brachiosaurus | front legs longer than back legs | body / legs | front legs taller in the trace (Giraffatitan proportions) |
| Brachiosaurus | long neck, small head | head / head + neck | the skull is under 1 percent, so the head carries neck vertebrae |
| Pteranodon | long crest and beak | head / head | whole in the head cut |
| Pteranodon | wings | wings / wings | one wing drawn (launch pose); the wing is one piece |
| Mammoth | two curved tusks | head / head | both whole in the head cut |
| Smilodon | both sabre teeth | head / head | both inside the head cut |

## Fix round 1 (coordinator review)

- **Triceratops: stopped, nothing shipped.** The photo silhouette was a cream blob. Commons search (file search, categories Triceratops, Triceratops anatomy, on white / transparent background, Triceratops prorsus) found no Triceratops skeletal diagram under an allowed licence. Rejected: `Triceratops Scale V1.svg` and `Triceratops scale.png` (scale silhouettes, no bones); `Titanoceratops Skeletal.svg` and `Bisticeratops skeletal.png` (other genera); `Triceratops horridus.png`, `Triceratops by Tom Patker-01.jpg`, `Triceratops prorsus Restoration.jpg` (life drawings); `Triceratops Hendrickx.jpg` (skull photo); `Triceratops Skeleton Senckenberg 2 White Background.jpg` (GFDL); `Triceratops Royal Tyrrell (retouched-1).png` and the other mount photos (photos, same blob problem); the 1896 to 1907 plates (pre-1950). The skeleton, life drawing, photo and preview files were removed; `assets/dino/source/triceratops/` is kept to resume.
- **Pteranodon re-posed.** The Witton and Habib drawing has one raised wing. `pteranodon-reposed.png` (made by us from the drawing, see `source.md`) rotates the wing arm about the shoulder to a spread, swept-back position and mirrors it for the second wing, so both wings spread sideways and the figure is about 2.6 times wider than tall. The membrane is a thin band along each wing arm. Crest and toothless beak are untouched. Level pieces: head, neck, body (trunk), wings (both wings, two polygons in one piece), legs (hind limbs). Shares: l1 head 34.3, body 27.0, wings 38.8; l2 head 34.3, neck 8.9, body 12.1, wings 38.8, legs 6.1.
- **Tools:** `build.py` and `cutview.py` accept a piece made of several polygons (a list of polygons); a single polygon works as before. `life.py` has a `features` list in `life.json` (flat polygon, svg path, or our own traced bones clipped to a polygon) to colour defining parts. Without it the output is byte-identical (the T. rex life drawing was regenerated unchanged). `sheet.py` accepts `page_h` in `sheet.json`; its subtitle now says "licensed reference" (the only change in the T. rex sheet).
- **Life looks:** stegosaurus plates (rust) and four tail spikes (ivory); mammoth trunk, ivory tusks, dark belly fringe and domed head; pteranodon spread wing membranes; smilodon unchanged (sabre teeth). The T. rex life drawing is the plain outline plus eye and mouth, as approved.
- **Mammoth:** the head cut now stops at the skull back, so the stray rib fragment is gone.
- **Brachiosaurus photo:** replaced by Matt Wedel's `Brachiosaurus mount.jpg` (CC BY 3.0), a white-background side view of the Brachiosaurus altithorax cast. Note a better skeleton reference now exists too: Gunnar Bivens' `Brachiosaurus altithorax Skeletal.png` (CC BY-SA 4.0) shows the true B. altithorax; the current art is still the Giraffatitan diagram (not swapped, to keep the reviewed skeleton).

## Reference swaps and judgment calls

- **Smilodon:** the planned CC0 photo is a 3/4 angled mount; replaced by Iofry's Smilodon populator diagram (CC BY-SA 4.0). The museum photo is S. fatalis (CC BY-SA 3.0, Momotarou2012).
- **Brachiosaurus:** no complete B. altithorax skeleton exists under an allowed licence; the art is Giraffatitan brancai (Gunnar Bivens, CC BY-SA 4.0), mirrored to face left. The game text must not claim B. altithorax details.
- **Triceratops:** the planned mount photo was a dark 3/4 view; MathKnight's white-background side view (CC BY-SA 3.0) is used for both the trace and the museum photo.
- **Mammoth:** the planned photos were front views. The Hebior cut-out (CC BY-SA 3.0) is used; the mount is a Wisconsin mammoth, close to but not exactly a woolly mammoth.
- **Tail pieces:** the smilodon tail (0.4 percent) is too small, so its tail piece is pelvis plus tail. Mammoth's tail piece is the rump with the pelvis.
- **Licences:** CC BY-SA references make the SVG CC BY-SA (smilodon, brachiosaurus, triceratops, mammoth); stegosaurus is CC BY 4.0, pteranodon CC BY 2.5. See `CREDITS.md` and each `source.md`.
