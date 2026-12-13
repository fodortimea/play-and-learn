# Stegosaurus sources

Checked 2026-12-12 on the Wikimedia Commons file pages (licence read on the page itself).

## Skeleton reference (traced)
- File: `stegosaurus-stenops-mounted-skeleton.jpg` (original upload, unmodified)
- Page: https://commons.wikimedia.org/wiki/File:Stegosaurus_stenops_mounted_skeleton.jpg
- Author: Susannah Maidment et al. and Natural History Museum, London (27 November 2015; Maidment, Brassey, Barrett 2015, PLoS ONE)
- License: CC BY 4.0, https://creativecommons.org/licenses/by/4.0
- Description: 1956x1176 photo of the NHM 'Sophie' mount on white, lateral view, facing left; used as the silhouette source and the museum photo
- Obligations: credit, licence link, say it was modified (traced, simplified, recoloured, cut into pieces); ShareAlike applies where the licence says so.
- Used: masks made by `tools/skeleton/mask.py` (settings in `mask.json`), traced with potrace by `build.py`.

## Museum photo
- The reference file above is also the game photo (`../../photos/stegosaurus.webp`, WebP q80), same author and licence.

## Reference swap
- none

## Life look
- `../../stegosaurus-life.svg`, drawn by `tools/skeleton/life.py` from our own body outline (`life.json`); no source art. It carries the skeleton's licence: CC BY 4.0 (our traced SVG and the photo copy are CC BY 4.0).

## Notes
- Overlapping plates are split by hand-drawn separator lines so each plate reads as its own bone. The tail piece holds all four tail spikes. The head piece includes the start of the neck to reach the 6 percent floor.

## Other files here
- `cuts.json`: our own cut polygons. `life.json`: our own colours and eye/mouth positions. `mask.json`: mask settings. `sheet.json`: credit text for the preview sheet.
