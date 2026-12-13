---
name: skeleton-art
description: Make one stylised game skeleton for play-and-learn's Dinosaur Detective from a licensed modern skeletal reference: verify the source license, trace it (potrace), style it in the approved diagram look (light bones in a dark body outline), cut it into puzzle pieces for each level, render a preview, and check anatomy. Use for every creature in docs/games/dinosaur-detective.md. Args: <creature-id> [--pieces-only] [--preview-only].
---

The goal is a skeleton a child recognises and a paleontologist wouldn't wince at: **simplified, never wrong.** Work in the order below. Each step has a check; don't continue past a failed check.

The spec for each creature (id, reference candidates, required features, piece plan) is in `docs/games/dinosaur-detective.md` §4. The pipeline scripts live in `tools/skeleton/` (built in task D-T0; until then, follow the steps by hand and write down what the scripts must automate).

## 0. Inputs and outputs

- **In:** the creature id and its row in the plan (reference file candidates, feature checklist).
- **Out**, all under `assets/dino/`:
  - `source/<id>/` — the downloaded reference(s) exactly as published, plus `source/<id>/source.md` (file page URL, author, license, date checked). Not loaded by the game.
  - `<id>-skeleton.svg` — the styled skeleton, one file, every puzzle piece its own group (§4).
  - `previews/<id>.png` — the rendered check sheet (§6). Not loaded by the game.
  - `CREDITS.md` lines for the source(s) and the derived SVG.

## 1. Pick and verify the reference

1. Prefer, in order: a **modern skeletal diagram** in side view with bones light on a dark outline (Scott Hartman, Slate Weasel, Gunnar Bivens, Iofry, Red Natters and similar on Wikimedia Commons); then a modern line skeletal; then a **side-on museum mount photo** on a plain background. Never a pre-1950 restoration (outdated anatomy) unless the plan names it for that creature.
2. Open the file page and read the license on the page itself. Allowed: CC0, public domain, CC BY, CC BY-SA. **Not allowed:** anything NC or ND, "all rights reserved", unclear. If the page and the plan disagree, stop and report.
3. Note the obligations: CC BY needs credit, license link and "modified"; **CC BY-SA means our traced SVG is also CC BY-SA** (say so in `CREDITS.md`).
4. Download the largest version to `source/<id>/` with its original file name lowercased and spaces replaced by `-`.

**Check:** `source.md` exists with URL, author, license, date; the license is on the allowed list.

## 2. Prepare the raster

With ImageMagick (`magick`):
1. Crop to the main side view (drop scale bars, labels, top views, second specimens, human figures).
2. Make two masks at the same size: **bones** (the light bone shapes) and **body** (the whole outline, bones + flesh). For a diagram: bones = threshold the light tone; body = threshold "not background". For a photo: bones = the skeleton itself; body = derive from the matching PhyloPic outline (plan §4.2), aligned by hand (scale, offset), because a photo has no flesh outline.
3. Clean specks: remove islands below ~0.05% of the image area; close 1–2 px gaps so thin bones (ribs, fingers) stay connected.
4. Normalise orientation: **head facing left**, standing on a horizontal baseline. Mirror if needed.

**Check:** view both masks (Read the PNGs). The bones mask shows the creature's key features from the plan; nothing important was cropped.

## 3. Trace and style

1. Trace each mask with `potrace` to SVG paths: smooth curves (`--alphamax 1.2` or higher), drop tiny turds (`--turdsize` 10–40 depending on size), `--opttolerance 0.4`. Aim for files under ~150 KB.
2. Simplify for children, without changing anatomy:
   - Ribs, vertebrae and toes may be merged or thinned visually, but **counts that define the animal stay right**: T. rex two fingers, Stegosaurus four tail spikes and two plate rows, Triceratops three horns, mammoth two tusks, sabre-tooth two sabres, and so on (the plan's feature checklist is the authority).
   - No invented bones; no missing defining bones.
3. Apply the approved diagram look (one style for all creatures; values come from the approved T. rex style page `docs/spikes/dino-art.md` once D-U0 is done):
   - body outline: dark warm brown, e.g. `#3b2f2a`
   - bones: warm off-white, e.g. `#f3e9d2`, with a thin darker edge `#c9b48a`
   - no gradients needed; the game adds "dirt" for the cleaning step with an overlay, not by redrawing.
4. Use a `viewBox` with the creature on a common baseline. Scale: all creatures are drawn so their **longest side is 1000 units** (the game scales them; real size is told in words, not drawn).

**Check:** render (§6) and compare side by side with the reference: same proportions, same pose, features present.

## 4. Cut into puzzle pieces

The same file holds the pieces for every level. Structure:

```svg
<svg viewBox="…" data-creature="<id>">
  <g id="body-outline">…</g>                 <!-- dark outline, drawn on the board as the dashed target -->
  <g id="pieces-l1"> <g id="l1-head">…</g> <g id="l1-body">…</g> <g id="l1-tail">…</g> </g>
  <g id="pieces-l2"> <g id="l2-skull">…</g> <g id="l2-neck-ribs">…</g> <g id="l2-front-legs">…</g> <g id="l2-back-legs">…</g> <g id="l2-tail">…</g> </g>
</svg>
```

- Pieces come from cutting the **bones mask** with region polygons (one polygon per piece, written to `source/<id>/cuts.json`), then tracing each region separately so pieces share exact edges and sit at their true positions in the shared `viewBox`.
- ⭐ has 3 pieces; ⭐⭐ and ⭐⭐⭐ have 5–6. Creature-specific pieces: wings (Pteranodon, Archaeopteryx), flippers (Ichthyosaurus, Plesiosaurus, Mosasaurus), sail (Dimetrodon, Spinosaurus), tusks stay with the skull (mammoth).
- Each piece must be **big enough to see and pick** at TV distance: no piece smaller than ~6% of the skeleton's area. Merge small parts (an arm goes with the chest) rather than make crumbs.
- Each piece must be **recognisable on its own** ("that's a head", "that's a tail") — cut at natural joints (neck base, hips, tail base, shoulders).
- **A cut never splits a defining feature.** Cut polygons bend around hands, horns, spikes, sails and tusks instead of running straight through them. (T. rex sample: a straight knee-height cut sliced the two fingers off the arm into the legs piece. The polygon now steps down around the hand.) Look at every piece on its own for stray slivers; a sliver means the cut crossed a bone.
- **Never remove "small components" by area to clean up pieces.** Single vertebrae, teeth, toes and ribs are tiny separate shapes (T. rex: median shape about 120 px). An area filter above about 20 px deletes real bones. Fix slivers by moving the cut, not by filtering.
- Each piece gets a **dark halo backing**: its bones dilated (about 16 px), closed (about 22 px) and kept inside the body mask. Pieces then read as solid chunks on any background without straight-edged flaps of body.

**Check:** the union of each level's pieces equals the whole skeleton (no gaps, no overlaps beyond 1–2 px); piece sizes meet the minimum; ids match the plan's piece list.

## 5. Anatomy check (mandatory)

Fill in this table in `docs/spikes/dino-art.md` for the creature, against the plan's feature checklist:

| Feature (from plan) | Present in skeleton? | Where (piece id) | Note |
|---|---|---|---|

Any "no" is a stop: fix it or report why it can't be shown.

## 6. Preview sheet

Render with headless Chrome (`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome --headless=new --screenshot`) an HTML page that shows, side by side: the reference, the styled skeleton, the ⭐ pieces spread apart, the ⭐⭐ pieces spread apart, and the dashed outline. Save to `assets/dino/previews/<id>.png` and look at it (Read the PNG) before reporting.

## 7. Report

Creature id; reference used (URL, author, license); obligations (credit, ShareAlike); file sizes; piece counts per level; the anatomy table; the preview path; anything simplified and why.
