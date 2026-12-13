# Pteranodon sources

Checked 2026-12-12 on the Wikimedia Commons file pages (licence read on the page itself).

## Skeleton reference (traced)
- File: `pteranodon-skeletal.jpg` (original upload, unmodified)
- Page: https://commons.wikimedia.org/wiki/File:Pteranodon_skeletal.jpg
- Author: Mark P. Witton and Michael B. Habib (2010, PLoS ONE 5(11):e13982)
- License: CC BY 2.5, https://creativecommons.org/licenses/by/2.5
- Description: 837x921 line drawing in a quadruped launch pose: one wing raised, beak left
- Obligations: credit, licence link, say it was modified (traced, simplified, recoloured, cut into pieces); ShareAlike applies where the licence says so.
- Used: masks made by `tools/skeleton/mask.py` (settings in `mask.json`), traced with potrace by `build.py`.

## Museum photo
- Page: https://commons.wikimedia.org/wiki/File:Pteranodon_longiceps_skeleton.jpg
- Author: Mira Mechtley (12 January 2010; Flickr 4291363661)
- License: CC BY-SA 2.0, https://creativecommons.org/licenses/by-sa/2.0
- Mount in the American Museum of Natural History; game copy ../../photos/pteranodon.webp (1600 px, WebP q78). Original (11 MB) not kept in the repo.
- Obligations: credit, licence link, say it was modified; ShareAlike applies if the licence says so.

## Reference swap
- none

## Life look
- `../../pteranodon-life.svg`, drawn by `tools/skeleton/life.py` from our own body outline (`life.json`); no source art. It carries the skeleton's licence: CC BY 2.5 (our traced SVG: CC BY 2.5, credit Witton and Habib; the photo copy is CC BY-SA 2.0).

## Notes
- The reference is a launch pose with one raised wing. We re-posed it (`pteranodon-reposed.png`): the wing arm is rotated about the shoulder to a spread, swept-back position and mirrored for the second wing (pterosaurs have two symmetric wings), seen as from above and behind. The wings piece is both wings. The membrane is a thin band of our own between the arm bones. Level 2 legs are enlarged to just over 6 percent of the bone area.

## Other files here
- `cuts.json`: our own cut polygons. `life.json`: our own colours and eye/mouth positions. `mask.json`: mask settings. `sheet.json`: credit text for the preview sheet.
