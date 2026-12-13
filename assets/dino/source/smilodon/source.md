# Sabre-toothed cat (Smilodon) sources

Checked 2026-12-12 on the Wikimedia Commons file pages (licence read on the page itself).

## Skeleton reference (traced)
- File: `smilodon-populator-skeletal.png` (original upload, unmodified)
- Page: https://commons.wikimedia.org/wiki/File:Smilodon_populator_Skeletal.png
- Author: Iofry (7 February 2022, own work)
- License: CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0
- Description: 5666x3508 diagram, lateral view, facing left
- Obligations: credit, licence link, say it was modified (traced, simplified, recoloured, cut into pieces); ShareAlike applies where the licence says so.
- Used: masks made by `tools/skeleton/mask.py` (settings in `mask.json`), traced with potrace by `build.py`.

## Museum photo
- Page: https://commons.wikimedia.org/wiki/File:Smilodon_fatalis_skeleton_(white_background).jpg
- Author: Momotarou2012 (9 December 2012)
- License: CC BY-SA 3.0, https://creativecommons.org/licenses/by-sa/3.0
- 3/4 view of a mounted S. fatalis on white; game copy ../../photos/smilodon.webp (1600 px, WebP q80). Original not kept in the repo.
- Obligations: credit, licence link, say it was modified; ShareAlike applies if the licence says so.

## Reference swap
- Planned a CC0 mounted-skeleton photo (TheUltimateGrass, Smilodon fatalis skeleton.jpg); it is a 3/4 angled mount that cannot be traced as a clean side view. The Iofry diagram is a clean left-facing side view. The species differs from the photo (populator vs fatalis); both are Smilodon and show the same two sabre teeth.

## Life look
- `../../smilodon-life.svg`, drawn by `tools/skeleton/life.py` from our own body outline (`life.json`); no source art. It carries the skeleton's licence: CC BY-SA 4.0 (our traced SVG is CC BY-SA 4.0; the photo copy is CC BY-SA 3.0).

## Notes
- The tail piece is the pelvis plus tail (a rump): the bare tail is only 0.4 percent of the bone area, under the 6 percent floor.

## Other files here
- `cuts.json`: our own cut polygons. `life.json`: our own colours and eye/mouth positions. `mask.json`: mask settings. `sheet.json`: credit text for the preview sheet.
