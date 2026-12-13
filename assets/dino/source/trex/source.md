# T. rex sources

Checked 2026-12-12 on the Wikimedia Commons file pages (license read on the page itself).

## Skeleton reference (traced)
- File: `tyrannosaurus-sue-skeletal-reconstruction.png` (original upload, unmodified, 2683x1326)
- Page: https://commons.wikimedia.org/wiki/File:Tyrannosaurus_Sue_skeletal_reconstruction.png
- Author: Scott A. Hartman (2019; from https://peerj.com/articles/6432/)
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0
- Obligations: credit, license link, say it was modified (traced, simplified, recoloured, cut into pieces).
- Used: view A (lateral), masks traced with potrace by `tools/skeleton/`.

## Museum photo
- File: `sues-skeleton-white-background.jpg` (original, unmodified, 3610x2227); game copy `../../photos/trex.webp` (resized to 1600 px, WebP q80)
- Page: https://commons.wikimedia.org/wiki/File:Sues_skeleton_white_background.jpg
- Author: Connie Ma from Chicago, United States of America (30 June 2012; Sue, Field Museum, Chicago; white background version of File:Sues skeleton.jpg)
- License: CC BY-SA 2.0, https://creativecommons.org/licenses/by-sa/2.0
- Obligations: credit, license link, say it was modified; ShareAlike applies to the WebP copy.

## Life look
- Reviewed, not used: DBCLS "202007 Tyrannosaurus rex.svg" (CC BY 4.0, https://commons.wikimedia.org/wiki/File:202007_Tyrannosaurus_rex.svg). Painterly 3/4 view facing right with an open roaring mouth; it cannot fade over our left-facing side-view skeleton, and the style differs from the flat diagram look.
- Used: `../../trex-life.svg`, drawn by `tools/skeleton/life.py` from our own body outline (`life.json`), so it carries the skeleton's license (CC BY 4.0, derived from Hartman's outline).

## Other files here
- `cuts.json`: our own cut polygons for the puzzle pieces. `life.json`: our own colours and eye/mouth positions.
