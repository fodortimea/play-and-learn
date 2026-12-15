# Credits

Every file under `assets/` is listed here with its source, author and license (ADR-9).

## assets/shared/icons/

Own work, drawn for this project as SVG; PNGs rendered from the SVGs with ImageMagick.

| File | Source | Author | License | Changes |
|---|---|---|---|---|
| `assets/shared/icons/icon.svg` | original | project author | CC0 | none |
| `assets/shared/icons/icon-maskable.svg` | original | project author | CC0 | full-bleed variant of icon.svg |
| `assets/shared/icons/icon-192.png` | rendered from icon.svg | project author | CC0 | rasterised 192 px |
| `assets/shared/icons/icon-512.png` | rendered from icon.svg | project author | CC0 | rasterised 512 px |
| `assets/shared/icons/icon-maskable-512.png` | rendered from icon-maskable.svg | project author | CC0 | rasterised 512 px |

## assets/dino/ (Dinosaur Detective art)

Skeleton art is made by the scripts in `tools/skeleton/` from licensed references. **Each traced SVG carries the licence of its reference:** the T. rex (Scott A. Hartman) is CC BY 4.0; Smilodon (Iofry), Brachiosaurus/Giraffatitan (Gunnar Bivens) and the mammoth (MCDinosaurhunter) are traced from CC BY-SA references, so those three SVGs, their life drawings and previews are **CC BY-SA** (4.0, 4.0 and 3.0 respectively); Stegosaurus (Maidment et al., NHM London) is CC BY 4.0; Pteranodon (Witton and Habib) is CC BY 2.5. Credit line: "Skeleton art based on Tyrannosaurus Sue skeletal reconstruction by Scott A. Hartman, CC BY 4.0, traced, simplified, recoloured and cut into pieces." (Credit lines for the others follow the same pattern: author, licence, "traced, simplified, recoloured and cut into pieces".) Details per creature: `assets/dino/source/<id>/source.md`.

| File | Source | Author | License | Changes |
|---|---|---|---|---|
| `assets/dino/source/trex/tyrannosaurus-sue-skeletal-reconstruction.png` | https://commons.wikimedia.org/wiki/File:Tyrannosaurus_Sue_skeletal_reconstruction.png | Scott A. Hartman | CC BY 4.0 | none (original upload, kept to reproduce the trace; not loaded by the game) |
| `assets/dino/source/trex/sues-skeleton-white-background.jpg` | https://commons.wikimedia.org/wiki/File:Sues_skeleton_white_background.jpg | Connie Ma | CC BY-SA 2.0 | none (original upload; not loaded by the game) |
| `assets/dino/source/trex/source.md` | original | project author | CC0 | source notes for the two files above |
| `assets/dino/source/trex/cuts.json` | original | project author | CC0 | our puzzle-piece cut polygons |
| `assets/dino/source/trex/life.json` | original | project author | CC0 | our colours and face positions for the life drawing |
| `assets/dino/trex-skeleton.svg` | traced from the Hartman reconstruction above | Scott A. Hartman (reference), project author (tracing, styling, cuts) | CC BY 4.0 | traced with potrace, simplified, recoloured, cut into level 1 and level 2 pieces, dark halo added |
| `assets/dino/trex-life.svg` | drawn from the body outline of the same trace | Scott A. Hartman (outline), project author | CC BY 4.0 | flat-colour life drawing from the outline; no third-party art |
| `assets/dino/dirt.svg` | original | project author | CC0 | shared SVG dirt and sand filters |
| `assets/dino/photos/trex.webp` | https://commons.wikimedia.org/wiki/File:Sues_skeleton_white_background.jpg | Connie Ma | CC BY-SA 2.0 | resized to 1600 px, WebP; ShareAlike applies |
| `assets/dino/previews/trex.png` | check sheet made by `tools/skeleton/sheet.py` (not loaded by the game) | project author, showing the Hartman reference and the Connie Ma photo | CC BY 4.0 and CC BY-SA 2.0 as above | developer preview only |
| `assets/dino/source/stegosaurus/stegosaurus-stenops-mounted-skeleton.jpg` | https://commons.wikimedia.org/wiki/File:Stegosaurus_stenops_mounted_skeleton.jpg | Susannah Maidment et al. and Natural History Museum, London | CC BY 4.0 | none (original upload, kept to reproduce the trace; not loaded by the game) |
| `assets/dino/source/stegosaurus/source.md` | original | project author | CC0 | source notes |
| `assets/dino/source/stegosaurus/cuts.json` | original | project author | CC0 | our puzzle-piece cut polygons |
| `assets/dino/source/stegosaurus/life.json` | original | project author | CC0 | our colours and face positions for the life drawing |
| `assets/dino/source/stegosaurus/mask.json` | original | project author | CC0 | our mask settings for the trace |
| `assets/dino/source/stegosaurus/sheet.json` | original | project author | CC0 | credit text for the preview sheet |
| `assets/dino/stegosaurus-skeleton.svg` | traced from the reference above | Susannah Maidment et al. and Natural History Museum, London (reference), project author (tracing, styling, cuts) | CC BY 4.0 | traced with potrace, simplified, recoloured, cut into level 1 and level 2 pieces, dark halo added |
| `assets/dino/stegosaurus-life.svg` | drawn from the body outline of the same trace | Susannah Maidment et al. and Natural History Museum, London (outline), project author | CC BY 4.0 | flat-colour life drawing from the outline; no third-party art |
| `assets/dino/photos/stegosaurus.webp` | https://commons.wikimedia.org/wiki/File:Stegosaurus_stenops_mounted_skeleton.jpg | Susannah Maidment et al. and Natural History Museum, London | CC BY 4.0 | resized to 1600 px, WebP |
| `assets/dino/previews/stegosaurus.png` | check sheet made by `tools/skeleton/sheet.py` (not loaded by the game) | project author, showing the reference and photo credited above | CC BY 4.0 and CC BY 4.0 | developer preview only |
| `assets/dino/source/brachiosaurus/giraffatitan-brancai-skeletal.png` | https://commons.wikimedia.org/wiki/File:Giraffatitan_brancai_Skeletal.png | Gunnar Bivens | CC BY-SA 4.0 | none (original upload, kept to reproduce the trace; not loaded by the game) |
| `assets/dino/source/brachiosaurus/source.md` | original | project author | CC0 | source notes |
| `assets/dino/source/brachiosaurus/cuts.json` | original | project author | CC0 | our puzzle-piece cut polygons |
| `assets/dino/source/brachiosaurus/life.json` | original | project author | CC0 | our colours and face positions for the life drawing |
| `assets/dino/source/brachiosaurus/mask.json` | original | project author | CC0 | our mask settings for the trace |
| `assets/dino/source/brachiosaurus/sheet.json` | original | project author | CC0 | credit text for the preview sheet |
| `assets/dino/brachiosaurus-skeleton.svg` | traced from the reference above | Gunnar Bivens (reference), project author (tracing, styling, cuts) | CC BY-SA 4.0 | traced with potrace, simplified, recoloured, cut into level 1 and level 2 pieces, dark halo added |
| `assets/dino/brachiosaurus-life.svg` | drawn from the body outline of the same trace | Gunnar Bivens (outline), project author | CC BY-SA 4.0 | flat-colour life drawing from the outline; no third-party art |
| `assets/dino/photos/brachiosaurus.webp` | https://commons.wikimedia.org/wiki/File:Brachiosaurus_mount.jpg | Matt Wedel | CC BY 3.0 | resized to 1600 px, WebP (photo of the Brachiosaurus altithorax cast at Chicago O'Hare, Field Museum) |
| `assets/dino/previews/brachiosaurus.png` | check sheet made by `tools/skeleton/sheet.py` (not loaded by the game) | project author, showing the reference and photo credited above | CC BY-SA 4.0 and CC BY 3.0 | developer preview only |
| `assets/dino/source/pteranodon/pteranodon-skeletal.jpg` | https://commons.wikimedia.org/wiki/File:Pteranodon_skeletal.jpg | Mark P. Witton and Michael B. Habib | CC BY 2.5 | none (original upload, kept to reproduce the trace; not loaded by the game) |
| `assets/dino/source/pteranodon/pteranodon-reposed.png` | derived by us from the Witton and Habib drawing above (https://commons.wikimedia.org/wiki/File:Pteranodon_skeletal.jpg) | Mark P. Witton and Michael B. Habib (drawing), project author (re-posing) | CC BY 2.5 | wing arm rotated to a spread, swept-back pose and mirrored for the second wing; not loaded by the game |
| `assets/dino/source/pteranodon/source.md` | original | project author | CC0 | source notes |
| `assets/dino/source/pteranodon/cuts.json` | original | project author | CC0 | our puzzle-piece cut polygons |
| `assets/dino/source/pteranodon/life.json` | original | project author | CC0 | our colours and face positions for the life drawing |
| `assets/dino/source/pteranodon/mask.json` | original | project author | CC0 | our mask settings for the trace |
| `assets/dino/source/pteranodon/sheet.json` | original | project author | CC0 | credit text for the preview sheet |
| `assets/dino/pteranodon-skeleton.svg` | traced from the reference above | Mark P. Witton and Michael B. Habib (reference), project author (tracing, styling, cuts) | CC BY 2.5 | traced with potrace, simplified, recoloured, cut into level 1 and level 2 pieces, dark halo added |
| `assets/dino/pteranodon-life.svg` | drawn from the body outline of the same trace | Mark P. Witton and Michael B. Habib (outline), project author | CC BY 2.5 | flat-colour life drawing from the outline; no third-party art |
| `assets/dino/photos/pteranodon.webp` | https://commons.wikimedia.org/wiki/File:Pteranodon_longiceps_skeleton.jpg | Mira Mechtley | CC BY-SA 2.0 | resized to 1600 px, WebP; ShareAlike applies |
| `assets/dino/previews/pteranodon.png` | check sheet made by `tools/skeleton/sheet.py` (not loaded by the game) | project author, showing the reference and photo credited above | CC BY 2.5 and CC BY-SA 2.0 | developer preview only |
| `assets/dino/source/mammoth/hebior-mammoth-clean.png` | https://commons.wikimedia.org/wiki/File:Hebior_Mammoth_Clean.png | MCDinosaurhunter | CC BY-SA 3.0 | none (original upload, kept to reproduce the trace; not loaded by the game) |
| `assets/dino/source/mammoth/source.md` | original | project author | CC0 | source notes |
| `assets/dino/source/mammoth/cuts.json` | original | project author | CC0 | our puzzle-piece cut polygons |
| `assets/dino/source/mammoth/life.json` | original | project author | CC0 | our colours and face positions for the life drawing |
| `assets/dino/source/mammoth/mask.json` | original | project author | CC0 | our mask settings for the trace |
| `assets/dino/source/mammoth/sheet.json` | original | project author | CC0 | credit text for the preview sheet |
| `assets/dino/mammoth-skeleton.svg` | traced from the reference above | MCDinosaurhunter (reference), project author (tracing, styling, cuts) | CC BY-SA 3.0 | traced with potrace, simplified, recoloured, cut into level 1 and level 2 pieces, dark halo added |
| `assets/dino/mammoth-life.svg` | drawn from the body outline of the same trace | MCDinosaurhunter (outline), project author | CC BY-SA 3.0 | flat-colour life drawing from the outline; no third-party art |
| `assets/dino/photos/mammoth.webp` | https://commons.wikimedia.org/wiki/File:Hebiormammoth.jpg | 白柯倫 | CC0 1.0 | cropped and resized to 1600 px, WebP |
| `assets/dino/previews/mammoth.png` | check sheet made by `tools/skeleton/sheet.py` (not loaded by the game) | project author, showing the reference and photo credited above | CC BY-SA 3.0 and CC0 1.0 | developer preview only |
| `assets/dino/source/smilodon/smilodon-populator-skeletal.png` | https://commons.wikimedia.org/wiki/File:Smilodon_populator_Skeletal.png | Iofry | CC BY-SA 4.0 | none (original upload, kept to reproduce the trace; not loaded by the game) |
| `assets/dino/source/smilodon/source.md` | original | project author | CC0 | source notes |
| `assets/dino/source/smilodon/cuts.json` | original | project author | CC0 | our puzzle-piece cut polygons |
| `assets/dino/source/smilodon/life.json` | original | project author | CC0 | our colours and face positions for the life drawing |
| `assets/dino/source/smilodon/mask.json` | original | project author | CC0 | our mask settings for the trace |
| `assets/dino/source/smilodon/sheet.json` | original | project author | CC0 | credit text for the preview sheet |
| `assets/dino/smilodon-skeleton.svg` | traced from the reference above | Iofry (reference), project author (tracing, styling, cuts) | CC BY-SA 4.0 | traced with potrace, simplified, recoloured, cut into level 1 and level 2 pieces, dark halo added |
| `assets/dino/smilodon-life.svg` | drawn from the body outline of the same trace | Iofry (outline), project author | CC BY-SA 4.0 | flat-colour life drawing from the outline; no third-party art |
| `assets/dino/photos/smilodon.webp` | https://commons.wikimedia.org/wiki/File:Smilodon_fatalis_skeleton_(white_background).jpg | Momotarou2012 | CC BY-SA 3.0 | resized to 1600 px, WebP; ShareAlike applies |
| `assets/dino/previews/smilodon.png` | check sheet made by `tools/skeleton/sheet.py` (not loaded by the game) | project author, showing the reference and photo credited above | CC BY-SA 4.0 and CC BY-SA 3.0 | developer preview only |

## assets/lab/ (Magic Laboratory art)

Own work: original, hand-drawn SVG made for play-and-learn (no third-party art, no tracing). Style: `docs/spikes/lab-art/style.md`. The PNGs in `assets/lab/previews/` are check sheets rendered from these SVGs and are never loaded by the game.

| File | Source | Author | License | Changes |
|---|---|---|---|---|
| `assets/lab/` | original work for play-and-learn | project author | CC0 | none |

## assets/voice/

Not third-party. The Hungarian voice clips are generated from `lang/hu.json` with macOS `say` (voice Tünde) by `tools/make-voice.sh`.
