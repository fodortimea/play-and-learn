# Woolly mammoth sources

Checked 2026-12-12 on the Wikimedia Commons file pages (licence read on the page itself).

## Skeleton reference (traced)
- File: `hebior-mammoth-clean.png` (original upload, unmodified)
- Page: https://commons.wikimedia.org/wiki/File:Hebior_Mammoth_Clean.png
- Author: MCDinosaurhunter (25 January 2009, own work)
- License: CC BY-SA 3.0, https://creativecommons.org/licenses/by-sa/3.0
- Description: 1051x659 transparent cut-out of the Hebior (Wisconsin) mammoth mount, lateral view, facing left, both tusks
- Obligations: credit, licence link, say it was modified (traced, simplified, recoloured, cut into pieces); ShareAlike applies where the licence says so.
- Used: masks made by `tools/skeleton/mask.py` (settings in `mask.json`), traced with potrace by `build.py`.

## Museum photo
- Page: https://commons.wikimedia.org/wiki/File:Hebiormammoth.jpg
- Author: 白柯倫 (5 February 2024, own work; Milwaukee Public Museum)
- License: CC0 1.0, https://creativecommons.org/publicdomain/zero/1.0/
- Mount in the Milwaukee Public Museum; game copy ../../photos/mammoth.webp (cropped to 2048x1120, 1600 px wide, WebP q78). Original not kept in the repo.
- Obligations: credit, licence link, say it was modified; ShareAlike applies if the licence says so.

## Reference swap
- Planned HTO photos are front views or close-ups. The Hebior cut-out is a clean side view.

## Life look
- `../../mammoth-life.svg`, drawn by `tools/skeleton/life.py` from our own body outline (`life.json`); no source art. It carries the skeleton's licence: CC BY-SA 3.0 (our traced SVG is CC BY-SA 3.0; the photo copy is CC0).

## Notes
- Low resolution with jagged cut-out edges, so bones were smoothed. The Hebior mount is a Mammuthus (a Columbian-type mammoth from Wisconsin), not a woolly mammoth from Siberia; the body outline is derived (morphology plus hand polygons for torso and trunk). Both tusks are in the head piece.

## Other files here
- `cuts.json`: our own cut polygons. `life.json`: our own colours and eye/mouth positions. `mask.json`: mask settings. `sheet.json`: credit text for the preview sheet.
