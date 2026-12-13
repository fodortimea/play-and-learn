# Brachiosaurus (drawn as Giraffatitan brancai) sources

Checked 2026-12-12 on the Wikimedia Commons file pages (licence read on the page itself).

## Skeleton reference (traced)
- File: `giraffatitan-brancai-skeletal.png` (original upload, unmodified)
- Page: https://commons.wikimedia.org/wiki/File:Giraffatitan_brancai_Skeletal.png
- Author: Gunnar Bivens (13 October 2022, own work)
- License: CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0
- Description: 6808x6584 diagram, lateral view, facing right (mirrored by us to face left); text, scale bar and person removed
- Obligations: credit, licence link, say it was modified (traced, simplified, recoloured, cut into pieces); ShareAlike applies where the licence says so.
- Used: masks made by `tools/skeleton/mask.py` (settings in `mask.json`), traced with potrace by `build.py`.

## Museum photo
- Page: https://commons.wikimedia.org/wiki/File:Brachiosaurus_mount.jpg
- Author: Matt Wedel (2013; first posted at svpow.com)
- License: CC BY 3.0, https://creativecommons.org/licenses/by/3.0
- Cast of Brachiosaurus altithorax (Field Museum cast at Chicago O'Hare), white background, side view; game copy ../../photos/brachiosaurus.webp (1600 px wide, WebP q80). Replaces the Berlin Giraffatitan photo, which mostly showed the ceiling. Original not kept in the repo.
- Obligations: credit, licence link, say it was modified.

## Reference swap
- Planned Slate Weasel 'Brachiosaurus Composite Skeletal' is only a silhouette with a few bones; no complete B. altithorax skeleton exists under an allowed licence. Giraffatitan brancai (formerly Brachiosaurus brancai) is the animal shown in nearly every museum and is used instead; the game text must call it Brachiosaurus brancai / Giraffatitan, not B. altithorax.

## Life look
- `../../brachiosaurus-life.svg`, drawn by `tools/skeleton/life.py` from our own body outline (`life.json`); no source art. It carries the skeleton's licence: CC BY-SA 4.0 (our traced SVG is CC BY-SA 4.0; the photo copy is CC BY 2.0).

## Notes
- The skull is under 1 percent of the bone area, so the head pieces carry the neck: level 1 head = skull plus the whole neck, level 2 head = skull plus the top of the neck.

## Other files here
- `cuts.json`: our own cut polygons. `life.json`: our own colours and eye/mouth positions. `mask.json`: mask settings. `sheet.json`: credit text for the preview sheet.
