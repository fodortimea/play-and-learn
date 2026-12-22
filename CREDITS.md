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

## assets/animals/ (Ki járt itt? / Animal Detective art)

Own work: original, hand-drawn SVG made for play-and-learn (no third-party art, no tracing). Style: `docs/spikes/animal-art/style.md`. The PNGs in `assets/animals/previews/` are check sheets rendered from these SVGs and are never loaded by the game.

| File | Source | Author | License | Changes |
|---|---|---|---|---|
| `assets/animals/previews/` | original work for play-and-learn | project author | CC0 | none |
| `assets/animals/shadow/` | original work for play-and-learn | project author | CC0 | none |
| `assets/animals/foot/` | original work for play-and-learn | project author | CC0 | none |
| `assets/animals/home/` | original work for play-and-learn | project author | CC0 | none |
| `assets/animals/food/` | original work for play-and-learn | project author | CC0 | none |
| `assets/animals/where/` | original work for play-and-learn | project author | CC0 | none |
| `assets/animals/time/` | original work for play-and-learn | project author | CC0 | none |
| `assets/animals/puppy.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/animals/puppy-happy.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/animals/cover/roe-deer.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/animals/cover/dolphin.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/animals/cover/seal.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/animals/cover/shark.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/animals/cover/penguin.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/animals/cover/reindeer.svg` | original work for play-and-learn | project author | CC0 | none |

Only the rows above are own work. Everything else under `assets/animals/` is **not** covered by them and is credited per file or in its own section: `sound/` (below), `cover/` (mixes photos and drawings, per file), and the photo folders (`photo/`, `reveal/`, per file).

## assets/animals/sound/ (Ki járt itt? / Animal Detective animal sounds)

Real recordings, each trimmed to one clear call and converted by `tools/animal-sounds/` (cut, 200 ms fade-in, 300 ms fade-out, levelled to the same quiet loudness, AAC mono 44.1 kHz). The clips are adaptations, so **every CC BY-SA clip stays under CC BY-SA** (the same licence and version as its source) and every CC BY / CC BY-SA clip needs the author credit below. Licence links: CC BY 3.0 https://creativecommons.org/licenses/by/3.0/, CC BY 4.0 https://creativecommons.org/licenses/by/4.0/, CC BY-SA 3.0 https://creativecommons.org/licenses/by-sa/3.0/, CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/. The source is the Wikimedia Commons file page (the walrus is the USGS page); where the original was an ogg/oga file, the audio was decoded from Commons' own mp3 transcode of that same file. Several files are xeno-canto recordings (the XC number is in the file name), the stork, donkey, dolphin, tiger, pig and cat are re-uploads of Freesound recordings (Commons names the original author and the same licence). The woodpecker is from the British Library (permission via Wikimedia VRT ticket 2015111010010706). The lion is from Growcott et al., Ecology and Evolution, doi 10.1002/ece3.72474.

| File | Source | Author | License | Changes |
|---|---|---|---|---|
| `assets/animals/sound/cow.m4a` | https://commons.wikimedia.org/wiki/File:Boerlaedje_vatches.ogg | Lucyin (Lucien Mahin) | CC BY-SA 4.0 | trimmed (19.95-22.50 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/horse.m4a` | https://commons.wikimedia.org/wiki/File:Wiehern.ogg | Hü | Public domain (author release) | trimmed (0.00-1.85 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/donkey.m4a` | https://commons.wikimedia.org/wiki/File:157763_felix-blume_a-donkey-is-braying-in-his-enclosure-in-south-of-france.wav | felix-blume | CC0 | trimmed (4.40-8.40 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/sheep.m4a` | https://commons.wikimedia.org/wiki/File:Sheep_bleating.ogg | earthcalling | Public domain (author release) | trimmed (3.55-7.55 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/goat.m4a` | https://commons.wikimedia.org/wiki/File:Herd_of_goats_bleating.ogg | stephan | Public domain (author release) | trimmed (2.90-6.90 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/pig.m4a` | https://commons.wikimedia.org/wiki/File:Pig_grunt_-_Erdie.ogg | erdie | CC BY 3.0 | trimmed (0.00-0.67 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/dog.m4a` | https://commons.wikimedia.org/wiki/File:Barking_of_a_dog.ogg | Amada44 | CC BY-SA 3.0 | trimmed (0.00-2.40 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/cat.m4a` | https://commons.wikimedia.org/wiki/File:Meow_of_a_Siamese_cat_-_freemaster2.wav | freemaster2 | CC0 | trimmed (0.10-1.40 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/rooster.m4a` | https://commons.wikimedia.org/wiki/File:Small_rooster_crowing.ogg | alys | Public domain (author release) | trimmed (2.30-5.30 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/hen.m4a` | https://commons.wikimedia.org/wiki/File:Hen_announcing_shes_lain_an_egg.ogg | alys | Public domain (author release) | trimmed (3.65-7.60 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/duck.m4a` | https://commons.wikimedia.org/wiki/File:Anas_platyrhynchos_-_Mallard_-_XC62258.ogg | Jonathon Jongsma | CC BY-SA 3.0 | trimmed (0.00-2.95 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/goose.m4a` | https://commons.wikimedia.org/wiki/File:Anser_anser_-_Greylag_Goose_XC518305.mp3 | Jens Loose | CC BY-SA 4.0 | trimmed (4.85-8.85 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/turkey.m4a` | https://commons.wikimedia.org/wiki/File:Meleagris_gallopavo_-_Wild_Turkey_XC134744.ogg | Jonathon Jongsma | CC BY-SA 3.0 | trimmed (8.50-12.50 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/dove.m4a` | https://commons.wikimedia.org/wiki/File:Streptopelia_decaocto_-_Eurasian_Collared_Dove_XC82758.mp3 | Jonathon Jongsma | CC BY-SA 3.0 | trimmed (5.00-9.00 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/cuckoo.m4a` | https://commons.wikimedia.org/wiki/File:Cuculus_canorus_-_Common_Cuckoo_XC552150.mp3 | Tommy Andriollo | CC BY-SA 4.0 | trimmed (0.30-4.25 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/owl.m4a` | https://commons.wikimedia.org/wiki/File:Strix_aluco_-_Tawny_Owl_XC494801.mp3 | Alvaro Ortiz Troncoso | CC BY-SA 4.0 | trimmed (5.50-9.50 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/crow.m4a` | https://commons.wikimedia.org/wiki/File:Corvus_cornix.ogg | Oona Räisänen (Mysid) | Public domain (author release) | trimmed (0.75-4.75 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/magpie.m4a` | https://commons.wikimedia.org/wiki/File:Pica_pica_-_Eurasian_Magpie_XC537413.mp3 | Benoît Van Hecke | CC BY-SA 4.0 | trimmed (47.90-51.90 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/woodpecker.m4a` | https://commons.wikimedia.org/wiki/File:Great_Spotted_Woodpecker_(Picoides_major)_(W1CDR0001405_BD15).ogg | Lawrence Shove, British Library Board | CC BY-SA 4.0 | trimmed (14.80-17.35 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/stork.m4a` | https://commons.wikimedia.org/wiki/File:Ciconia_ciconia_bill-clattering.ogg | felix.blume | CC BY-SA 3.0 | trimmed (14.75-18.75 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/swallow.m4a` | https://commons.wikimedia.org/wiki/File:Hirundo_rustica_-_Barn_Swallow_XC83449.mp3 | Jonathon Jongsma | CC BY-SA 3.0 | trimmed (7.45-11.40 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/heron.m4a` | https://commons.wikimedia.org/wiki/File:Ardea_cinerea_-_Grey_Heron_XC432919.mp3 | Joost van Bruggen | CC BY-SA 4.0 | trimmed (1.50-5.50 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/sparrow.m4a` | https://commons.wikimedia.org/wiki/File:Passer_domesticus_-_House_Sparrow_XC86749.mp3 | Jonathon Jongsma | CC BY-SA 3.0 | trimmed (0.15-4.10 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/bear.m4a` | https://commons.wikimedia.org/wiki/File:Yellowstone_sound_library_-_Grizzly_Bears_Roar_-_001.mp3 | NPS & MSU Acoustic Atlas / Jennifer Jerrett | Public domain (US federal work, NPS) | trimmed (1.20-5.20 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/wolf.m4a` | https://commons.wikimedia.org/wiki/File:Wolf_howls.ogg | US Fish and Wildlife Service | Public domain (US federal work, USFWS) | trimmed (0.00-3.90 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/jackal.m4a` | https://commons.wikimedia.org/wiki/File:%C5%A0akal_zavija.flac | Bojan Marušič | CC BY-SA 4.0 | trimmed (35.40-39.40 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/fox.m4a` | https://commons.wikimedia.org/wiki/File:Bellender_Fuchs.ogg | Jugrü | CC BY-SA 3.0 | trimmed (0.50-4.50 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/red-deer.m4a` | https://commons.wikimedia.org/wiki/File:Hirsch_roehrt.ogg | Jugrü | CC BY-SA 3.0 | trimmed (1.40-5.40 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/roe-deer.m4a` | https://commons.wikimedia.org/wiki/File:Male_roe_deer_growl.ogg | 1bumer | CC BY-SA 4.0 | trimmed (13.25-16.95 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/boar.m4a` | https://commons.wikimedia.org/wiki/File:Boar.Grwls(1).ogg | GrWolf1129 | CC BY-SA 4.0 | trimmed (14.15-18.00 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/hedgehog.m4a` | https://commons.wikimedia.org/wiki/File:Braunigel_Drohger%C3%A4usche.ogg | Richard Huber | CC BY-SA 4.0 | trimmed (18.15-22.15 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/frog.m4a` | https://commons.wikimedia.org/wiki/File:Pelophylax_ridibundus_at_Mali_lag,_Botevgrad,_Bulgaria.ogg | Dimitǎr Boevski | CC BY-SA 4.0 | trimmed (51.20-55.20 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/dolphin.m4a` | https://commons.wikimedia.org/wiki/File:161691_felixblume_dolphin-screaming-underwater-in-caribbean-sea-mexico.wav | Felix Blume (Freesound 161691) | CC0 | trimmed (35.45-39.40 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/whale.m4a` | https://commons.wikimedia.org/wiki/File:Blue_whale_atlantic3.ogg | NOAA | Public domain (US federal work, NOAA) | trimmed (1.05-5.05 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/penguin.m4a` | https://commons.wikimedia.org/wiki/File:King_Penguin_Rookery_Audio.oga | Hullwarren | CC BY-SA 3.0 | trimmed (25.10-29.10 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/walrus.m4a` | https://www.usgs.gov/media/audio/walruses-hauled-out-northwest-coast-alaska | USGS Alaska Science Center (Anthony Fischbach) | Public domain (US federal work, USGS) | trimmed (5.35-9.35 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/elephant.m4a` | https://commons.wikimedia.org/wiki/File:Elephant_voice_-_trumpeting.ogg | தகவலுழவன் (Info-farmer) | CC0 | trimmed (0.00-1.48 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/lion.m4a` | https://commons.wikimedia.org/wiki/File:Lionroar.wav | Jonathan Growcott, Alex Lobora, Andrew Markham, Charlotte E. Searle, Johan Wahlström, Matthew Wijers, Benno I. Simmons | CC BY 4.0 | trimmed (14.75-18.75 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/tiger.m4a` | https://commons.wikimedia.org/wiki/File:439280_schots_angry-tiger.wav | schots | CC0 | trimmed (21.65-25.65 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/zebra.m4a` | https://commons.wikimedia.org/wiki/File:Gr%C3%A9vys_zebra_(Sound_Effects).ogg | DiegoC472 | CC BY-SA 4.0 | trimmed (0.05-4.05 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/hippo.m4a` | https://commons.wikimedia.org/wiki/File:Various.ungulates.ogg | LokYYs | CC BY-SA 4.0 | trimmed (3.95-6.35 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/monkey.m4a` | https://commons.wikimedia.org/wiki/File:Brown_woolly_monkey_alarm_call.wav | Kai Medina (Mk170101) | CC BY-SA 4.0 | trimmed (4.80-8.80 s of the source), faded, level-normalised, converted to AAC mono |
| `assets/animals/sound/parrot.m4a` | https://commons.wikimedia.org/wiki/File:Scarlet_macaw_01.wav | Ganesh Mohan T | CC BY-SA 4.0 | trimmed (10.80-14.40 s of the source), faded, level-normalised, converted to AAC mono |

## assets/animals/photo/, reveal/, cover/ (photos)

Real photographs from Wikimedia Commons, one animal per file, cropped and resized only (no filters, metadata stripped): `photo/` is the 800x800 card, `reveal/` the 1600x900 habitat picture, `cover/` the 800x600 pattern close-up (only for animals with a cover clue). Licences: [CC0](https://creativecommons.org/publicdomain/zero/1.0/), public domain, [CC BY 2.0/2.5/3.0/4.0](https://creativecommons.org/licenses/by/4.0/) and [CC BY-SA 2.0/2.5/3.0/4.0](https://creativecommons.org/licenses/by-sa/4.0/). The files are adaptations, so **every CC BY-SA file stays under CC BY-SA** (same licence and the credit below); CC BY files need the credit below. Author names are as Commons gives them.

| File | Source | Author | License | Changes |
|---|---|---|---|---|
| `assets/animals/photo/cow.jpg` | https://commons.wikimedia.org/wiki/File:Cow_female_black_white.jpg | Keith Weller/USDA | Public domain (USDA work) | cropped and resized |
| `assets/animals/photo/horse.jpg` | https://commons.wikimedia.org/wiki/File:Chestnut_IMG_5377.jpg | Betty Wills (Atsme) | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/donkey.jpg` | https://commons.wikimedia.org/wiki/File:Une_rencontre_inatendue.JPG | Djamai Wissem | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/photo/sheep.jpg` | https://commons.wikimedia.org/wiki/File:Sheep_in_a_field_in_Alsager_08.jpg | Dominic Nelson | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/goat.jpg` | https://commons.wikimedia.org/wiki/File:Capra_domestica.jpg | PROPOLI87 | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/pig.jpg` | https://commons.wikimedia.org/wiki/File:A_pig_in_Dundaga.jpg | Modris Putns | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/photo/dog.jpg` | https://commons.wikimedia.org/wiki/File:Carpathian_Shepherd_Dog,_the_Carpathian_Mountains,_Romania_(2023-08-20).jpg | Olgierd Rudak | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/cat.jpg` | https://commons.wikimedia.org/wiki/File:Tabby_cat_walking_on_a_wooden_floor_photographed_with_Casio_Exilim_EX-Z75.jpg | Cloud Rise | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/rabbit.jpg` | https://commons.wikimedia.org/wiki/File:Grey_Bunny_walking_in_the_park.jpg | Peachyeung316 | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/rooster.jpg` | https://commons.wikimedia.org/wiki/File:20120128_33_Rooster,_Mendota,_Illinois.jpg | David Wilson from Oak Park, Illinois, USA | CC BY 2.0 | cropped and resized |
| `assets/animals/photo/hen.jpg` | https://commons.wikimedia.org/wiki/File:Altsteirerhenne.jpg | www.newsserver.at / Oswald Hicker | CC BY-SA 2.5 | cropped and resized |
| `assets/animals/photo/duck.jpg` | https://commons.wikimedia.org/wiki/File:Anas_platyrhynchos_DSC_0880.jpg | lwolfartist | CC BY 2.0 | cropped and resized; the water and stone edges are extended a few pixels (mirrored) to make the square |
| `assets/animals/photo/goose.jpg` | https://commons.wikimedia.org/wiki/File:Gans_8285952.jpg | Ermell | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/turkey.jpg` | https://commons.wikimedia.org/wiki/File:Eastern_Wild_Turkey,_City_Island.jpg | RoySmith | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/dove.jpg` | https://commons.wikimedia.org/wiki/File:Feral_pigeon_on_stone_slabs.jpg | Godwin Borg | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/cuckoo.jpg` | https://commons.wikimedia.org/wiki/File:Cuco-canoro,_macho,_Common_Cuckoo,_male_(52777311231)_(cropped).jpg | Luiz Lapa from Oeiras, Portugal | CC BY 2.0 | cropped and resized; the dark background is extended top and bottom (blurred copy of the same photo) to make the square |
| `assets/animals/photo/owl.jpg` | https://commons.wikimedia.org/wiki/File:Tawny_Owl_in_Fife,_Scotland.jpg | Barry Forbes | CC BY-SA 2.0 | cropped and resized |
| `assets/animals/photo/crow.jpg` | https://commons.wikimedia.org/wiki/File:Corneille_mantel%C3%A9e_-_Hooded_crow_-_Gri_le%C5%9F_kargas%C4%B1_03.jpg | Zeynel Cebeci | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/magpie.jpg` | https://commons.wikimedia.org/wiki/File:Common_magpie_(Pica_pica).jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/woodpecker.jpg` | https://commons.wikimedia.org/wiki/File:Greater_Spotted_Woodpecker_(41554059345).jpg | Gerry Zambonini | CC BY-SA 2.0 | cropped and resized |
| `assets/animals/photo/stork.jpg` | https://commons.wikimedia.org/wiki/File:Cigogne_blanche_Ichkeul_NP.jpg | El Golli Mohamed | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/swallow.jpg` | https://commons.wikimedia.org/wiki/File:Barn_swallow_at_Tenn%C5%8Dji_Park_in_Osaka,_June_2016_II.jpg | Laitche | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/eagle.jpg` | https://commons.wikimedia.org/wiki/File:Pygargue_%C3%A0_queue_blanche_(Haliaeetus_albicilla)_(Rhodes).jpg | Gzen92 | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/heron.jpg` | https://commons.wikimedia.org/wiki/File:Grey_heron_2022_04_03_03.jpg | Alexis Lours | CC BY 4.0 | cropped and resized |
| `assets/animals/photo/sparrow.jpg` | https://commons.wikimedia.org/wiki/File:House_sparrow_male_in_Prospect_Park_(53532).jpg | Rhododendrites | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/cow.jpg` | https://commons.wikimedia.org/wiki/File:Behi_frisiarrak.jpg | Vista Alegre baserria | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/reveal/horse.jpg` | https://commons.wikimedia.org/wiki/File:Caballo_color_miel_Bt%C3%A1_N_-_1.jpg | EEIM | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/reveal/donkey.jpg` | https://commons.wikimedia.org/wiki/File:%C3%82nes_(Equus_asinus)_(1).jpg | Gzen92 | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/sheep.jpg` | https://commons.wikimedia.org/wiki/File:Sheep_in_a_field_in_Alsager_08.jpg | Dominic Nelson | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/goat.jpg` | https://commons.wikimedia.org/wiki/File:Capra_bianca_domestica.jpg | PROPOLI87 | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/pig.jpg` | https://commons.wikimedia.org/wiki/File:A_pig_in_Dundaga.jpg | Modris Putns | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/reveal/dog.jpg` | https://commons.wikimedia.org/wiki/File:Carpathian_Shepherd_Dog,_the_Carpathian_Mountains,_Romania_(2023-08-20).jpg | Olgierd Rudak | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/cat.jpg` | https://commons.wikimedia.org/wiki/File:Cat_in_%C4%B0zmir_(04092026)_03.jpg | Kadı | CC BY 4.0 | cropped and resized |
| `assets/animals/reveal/rabbit.jpg` | https://commons.wikimedia.org/wiki/File:Grey_Bunny_walking_in_the_park.jpg | Peachyeung316 | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/rooster.jpg` | https://commons.wikimedia.org/wiki/File:20120128_33_Rooster,_Mendota,_Illinois.jpg | David Wilson from Oak Park, Illinois, USA | CC BY 2.0 | cropped and resized |
| `assets/animals/reveal/hen.jpg` | https://commons.wikimedia.org/wiki/File:Altsteirerhenne.jpg | www.newsserver.at / Oswald Hicker | CC BY-SA 2.5 | cropped and resized |
| `assets/animals/reveal/duck.jpg` | https://commons.wikimedia.org/wiki/File:Anas_platyrhynchos_167935967.jpg | Andy Wilson | CC0 | cropped and resized |
| `assets/animals/reveal/goose.jpg` | https://commons.wikimedia.org/wiki/File:Nabburg_Freilandmuseum_G%C3%A4nse-20190823-RM-141245.jpg | Ermell | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/turkey.jpg` | https://commons.wikimedia.org/wiki/File:Trio_of_Gobblers_(50294785113).jpg | Joseph Gage | CC BY-SA 2.0 | cropped and resized |
| `assets/animals/reveal/dove.jpg` | https://commons.wikimedia.org/wiki/File:Feral_pigeon_on_stone_slabs.jpg | Godwin Borg | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/cuckoo.jpg` | https://commons.wikimedia.org/wiki/File:Cuculus_canorus01(js)_Lodz_(Poland).jpg | Jerzy Strzelecki | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/owl.jpg` | https://commons.wikimedia.org/wiki/File:Waldkauz_im_Baum.jpg | Sonnenscheinsusi | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/crow.jpg` | https://commons.wikimedia.org/wiki/File:Nebelkr%C3%A4he_Corvus_cornix,_Belvedere,_Wien.jpg | Isiwal | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/magpie.jpg` | https://commons.wikimedia.org/wiki/File:Eurasian_magpie_(10860).jpg | Rhododendrites | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/woodpecker.jpg` | https://commons.wikimedia.org/wiki/File:Buntspecht_(2024-02).jpg | Romzig | CC0 | cropped and resized |
| `assets/animals/reveal/stork.jpg` | https://commons.wikimedia.org/wiki/File:Bocianie_gniazdo_w_Podolu_pod_Opatowem,_20210331_1712_6079.jpg | Jakub Hałun | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/swallow.jpg` | https://commons.wikimedia.org/wiki/File:Hirundo_June_2013-4.jpg | Alvesgaspar | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/reveal/eagle.jpg` | https://commons.wikimedia.org/wiki/File:Sea_eagle_LGphoto.jpg | LG Nyqvist | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/heron.jpg` | https://commons.wikimedia.org/wiki/File:Grey_heron_(Ardea_cinerea).jpg | Charles J. Sharp | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/reveal/sparrow.jpg` | https://commons.wikimedia.org/wiki/File:House_sparrow_(Passer_domesticus)_male_2.jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/cow.jpg` | https://commons.wikimedia.org/wiki/File:Cow_female_black_white.jpg | Keith Weller/USDA | Public domain (USDA work) | cropped and resized |
| `assets/animals/cover/sheep.jpg` | https://commons.wikimedia.org/wiki/File:Sheep_in_a_field_in_Alsager_01.jpg | Dominic Nelson | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/pig.jpg` | https://commons.wikimedia.org/wiki/File:A_pig_in_Dundaga.jpg | Modris Putns | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/cover/cat.jpg` | https://commons.wikimedia.org/wiki/File:Cat_in_%C4%B0zmir_(04092026)_03.jpg | Kadı | CC BY 4.0 | cropped and resized |
| `assets/animals/cover/rabbit.jpg` | https://commons.wikimedia.org/wiki/File:Konijn_Susy.jpg | Knijntje143 at Dutch Wikipedia | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/cover/rooster.jpg` | https://commons.wikimedia.org/wiki/File:Chicken_rooster_in_the_Pleasure_Grounds_at_Parham_Park,_West_Sussex,_England_3.jpg | Acabashi | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/hen.jpg` | https://commons.wikimedia.org/wiki/File:Altsteirerhenne.jpg | www.newsserver.at / Oswald Hicker | CC BY-SA 2.5 | cropped and resized |
| `assets/animals/cover/duck.jpg` | https://commons.wikimedia.org/wiki/File:Anas_platyrhynchos_DSC_0880.jpg | lwolfartist | CC BY 2.0 | cropped and resized |
| `assets/animals/cover/goose.jpg` | https://commons.wikimedia.org/wiki/File:Gans_8285952.jpg | Ermell | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/turkey.jpg` | https://commons.wikimedia.org/wiki/File:Eastern_Wild_Turkey,_City_Island.jpg | RoySmith | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/dove.jpg` | https://commons.wikimedia.org/wiki/File:Feral_pigeon_on_stone_slabs.jpg | Godwin Borg | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/cuckoo.jpg` | https://commons.wikimedia.org/wiki/File:Cuco-canoro,_macho,_Common_Cuckoo,_male_(52777311231)_(cropped).jpg | Luiz Lapa from Oeiras, Portugal | CC BY 2.0 | cropped and resized |
| `assets/animals/cover/owl.jpg` | https://commons.wikimedia.org/wiki/File:Tawny_Owl_in_Fife,_Scotland.jpg | Barry Forbes | CC BY-SA 2.0 | cropped and resized |
| `assets/animals/cover/crow.jpg` | https://commons.wikimedia.org/wiki/File:Hooded_crow_(Corvus_cornix)_at_Gulf_of_Trieste.jpg | Petar Milošević | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/magpie.jpg` | https://commons.wikimedia.org/wiki/File:Common_magpie_(Pica_pica).jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/woodpecker.jpg` | https://commons.wikimedia.org/wiki/File:Greater_Spotted_Woodpecker_(41554059345).jpg | Gerry Zambonini | CC BY-SA 2.0 | cropped and resized |
| `assets/animals/cover/stork.jpg` | https://commons.wikimedia.org/wiki/File:Ciconia_ciconia.004_-_Vegacervera_(Leon).JPG | Fernando Losada Rodríguez | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/cover/swallow.jpg` | https://commons.wikimedia.org/wiki/File:Hirundo_rustica_PP2.jpg | Cephas | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/cover/eagle.jpg` | https://commons.wikimedia.org/wiki/File:Pygargue_%C3%A0_queue_blanche_(Haliaeetus_albicilla)_(4).jpg | Gzen92 | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/heron.jpg` | https://commons.wikimedia.org/wiki/File:Grey_heron_2022_04_03_03.jpg | Alexis Lours | CC BY 4.0 | cropped and resized |
| `assets/animals/cover/sparrow.jpg` | https://commons.wikimedia.org/wiki/File:House_sparrow_in_CP_(40176).jpg | Rhododendrites | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/wolf.jpg` | https://commons.wikimedia.org/wiki/File:Scandinavian_grey_wolf_Canis_lupus.jpg | Malene Thyssen | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/reveal/wolf.jpg` | https://commons.wikimedia.org/wiki/File:Eurasian_wolf.JPG | Mas3cf | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/wolf.jpg` | https://commons.wikimedia.org/wiki/File:Loup_commun_DSCF6410.jpg | Musicaline | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/fox.jpg` | https://commons.wikimedia.org/wiki/File:Red_fox_2025_05_30.jpg | Alexis Lours | CC BY 4.0 | cropped and resized |
| `assets/animals/reveal/fox.jpg` | https://commons.wikimedia.org/wiki/File:%D0%9B%D0%B8%D1%81%D0%B0_%D0%B2_%D1%83%D1%81%D1%82%D1%8C%D0%B5_%D0%A1%D0%B0%D1%80%D0%BC%D1%8B.jpg | Discoverynn | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/fox.jpg` | https://commons.wikimedia.org/wiki/File:Volpe_Valmiana_Primavera_(1).jpg | Patrizia Valenziano | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/bear.jpg` | https://commons.wikimedia.org/wiki/File:Brown_Bear,_Silver_Salmon_Creek.jpg | NPS/Kevyn Jalone | Public domain | cropped and resized |
| `assets/animals/reveal/bear.jpg` | https://commons.wikimedia.org/wiki/File:Brown_Bear,_Silver_Salmon_Creek.jpg | NPS/Kevyn Jalone | Public domain | cropped and resized |
| `assets/animals/cover/bear.jpg` | https://commons.wikimedia.org/wiki/File:Brown_bear_walking_on_red_clay.jpg | Joselodos | CC0 | cropped and resized |
| `assets/animals/photo/jackal.jpg` | https://commons.wikimedia.org/wiki/File:033_Golden_jackal_in_Keoladeo_National_Park_Photo_by_Giles_Laurent.jpg | Giles Laurent | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/jackal.jpg` | https://commons.wikimedia.org/wiki/File:033_Golden_jackal_in_Keoladeo_National_Park_Photo_by_Giles_Laurent.jpg | Giles Laurent | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/jackal.jpg` | https://commons.wikimedia.org/wiki/File:033_Golden_jackal_in_Keoladeo_National_Park_Photo_by_Giles_Laurent.jpg | Giles Laurent | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/red-deer.jpg` | https://commons.wikimedia.org/wiki/File:Red_Deer_Cervus_Elaphus_in_Richmond_Park_2023_02.jpg | Julian Herzog (Website) | CC BY 4.0 | cropped and resized |
| `assets/animals/reveal/red-deer.jpg` | https://commons.wikimedia.org/wiki/File:D%C3%BClmen,_Wildpark_--_2011_--_2185.jpg | Dietmar Rabich | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/red-deer.jpg` | https://commons.wikimedia.org/wiki/File:Cerf_%C3%A9laphe_(Cervus_elaphus)_(Rhodes)_(1).jpg | Gzen92 | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/roe-deer.jpg` | https://commons.wikimedia.org/wiki/File:Capreolus_capreolus_Wien_Zentralfriedhof_20221021_05.jpg | Uoaei1 | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/roe-deer.jpg` | https://commons.wikimedia.org/wiki/File:Rehbock_(April_2025).jpg | Romzig | CC0 | cropped and resized |
| `assets/animals/photo/squirrel.jpg` | https://commons.wikimedia.org/wiki/File:Red_squirrel_(21808).jpg | Rhododendrites | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/squirrel.jpg` | https://commons.wikimedia.org/wiki/File:Eichh%C3%B6rnchen_(April_2025)_2.jpg | Romzig | CC0 | cropped and resized |
| `assets/animals/cover/squirrel.jpg` | https://commons.wikimedia.org/wiki/File:Red_squirrel_(21813).jpg | Rhododendrites | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/hedgehog.jpg` | https://commons.wikimedia.org/wiki/File:Erinaceus_europaeus_LC0119.jpg | Jörg Hempel | CC BY-SA 2.0 de | cropped and resized |
| `assets/animals/reveal/hedgehog.jpg` | https://commons.wikimedia.org/wiki/File:Erinaceus_europaeus_4.JPG | kallerna | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/cover/hedgehog.jpg` | https://commons.wikimedia.org/wiki/File:Siili.JPG | kallerna | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/photo/chamois.jpg` | https://commons.wikimedia.org/wiki/File:G%C3%A4mse_(Rupicapra_rupicapra)_auf_dem_Ornach_07.jpg | Stephan Sprinz | CC BY 4.0 | cropped and resized |
| `assets/animals/reveal/chamois.jpg` | https://commons.wikimedia.org/wiki/File:Rupicapra_rupicapra_-_Jah%C5%88aci_%C5%A1t%C3%ADt.jpg | Marcin Białek | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/lynx.jpg` | https://commons.wikimedia.org/wiki/File:Lynx_Nationalpark_Bayerischer_Wald_01.jpg | Aconcagua (talk) | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/reveal/lynx.jpg` | https://commons.wikimedia.org/wiki/File:Lynx_Nationalpark_Bayerischer_Wald_01.jpg | Aconcagua (talk) | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/cover/lynx.jpg` | https://commons.wikimedia.org/wiki/File:Lynx_lynx_186702145.jpg | Christoph Moning | CC BY 4.0 | cropped and resized |
| `assets/animals/photo/hare.jpg` | https://commons.wikimedia.org/wiki/File:Feldhase_(Spiekeroog).jpg | Stephan Sprinz | CC BY 4.0 | cropped and resized |
| `assets/animals/reveal/hare.jpg` | https://commons.wikimedia.org/wiki/File:Zaj%C4%85c_szarak_na_polu_w_Grocholicach_w_gminie_Sadowie_w_wojew%C3%B3dztwie_%C5%9Bwi%C4%99tokrzyskim,_20260419_0913_5156.jpg | Jakub Hałun | CC BY 4.0 | cropped and resized |
| `assets/animals/cover/hare.jpg` | https://commons.wikimedia.org/wiki/File:Zaj%C4%85c_szarak_na_polu_w_Grocholicach_w_gminie_Sadowie_w_wojew%C3%B3dztwie_%C5%9Bwi%C4%99tokrzyskim,_20260419_0913_5156.jpg | Jakub Hałun | CC BY 4.0 | cropped and resized |
| `assets/animals/photo/boar.jpg` | https://commons.wikimedia.org/wiki/File:Bachyn%C4%9B.jpg | Klara.vic | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/boar.jpg` | https://commons.wikimedia.org/wiki/File:Bachyn%C4%9B.jpg | Klara.vic | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/boar.jpg` | https://commons.wikimedia.org/wiki/File:Augen_zu_und_schlafen.JPG | 4028mdk09 | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/photo/dolphin.jpg` | https://commons.wikimedia.org/wiki/File:010_Atlantic_bottlenose_dolphin_jumping_at_Pelican_point_Photo_by_Giles_Laurent.jpg | Giles Laurent | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/dolphin.jpg` | https://commons.wikimedia.org/wiki/File:010_Atlantic_bottlenose_dolphin_jumping_at_Pelican_point_Photo_by_Giles_Laurent.jpg | Giles Laurent | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/sea-turtle.jpg` | https://commons.wikimedia.org/wiki/File:Green_sea_turtle_(Chelonia_mydas)_Moorea.jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/sea-turtle.jpg` | https://commons.wikimedia.org/wiki/File:Green_sea_turtle_(Chelonia_mydas)_Moorea.jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/sea-turtle.jpg` | https://commons.wikimedia.org/wiki/File:Green_sea_turtle_(Chelonia_mydas)_Moorea.jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/walrus.jpg` | https://commons.wikimedia.org/wiki/File:Pacific_Walrus_-_Bull_(8247646168).jpg | Joel Garlich-Miller, U.S. Fish and Wildlife Service | Public domain | cropped and resized |
| `assets/animals/reveal/walrus.jpg` | https://commons.wikimedia.org/wiki/File:Walrus_in_the_Russian_Arctic_National_Park,_Novaya_Zemlya_2015-2.jpg | Nixette | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/walrus.jpg` | https://commons.wikimedia.org/wiki/File:Pacific_Walrus_-_Bull_(8247646168).jpg | Joel Garlich-Miller, U.S. Fish and Wildlife Service | Public domain | cropped and resized |
| `assets/animals/photo/arctic-fox.jpg` | https://commons.wikimedia.org/wiki/File:Vulpes_lagopus_in_Iceland_(cropped_3).jpg | Jonatan Pie (unsplash.com/@r3dmax) | CC0 | cropped and resized |
| `assets/animals/reveal/arctic-fox.jpg` | https://commons.wikimedia.org/wiki/File:Alopex_lagopus_IMG_9019.JPG | Rama | CC BY-SA 2.0 fr | cropped and resized |
| `assets/animals/cover/arctic-fox.jpg` | https://commons.wikimedia.org/wiki/File:Vulpes_lagopus_in_Iceland_(cropped_3).jpg | Jonatan Pie (unsplash.com/@r3dmax) | CC0 | cropped and resized |
| `assets/animals/photo/reindeer.jpg` | https://commons.wikimedia.org/wiki/File:20070818-0001-strolling_reindeer.jpg | Alexandre Buisse (Nattfodd) | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/reveal/reindeer.jpg` | https://commons.wikimedia.org/wiki/File:Barren_ground_caribou_grazing_with_autumn_foliage_in_background.jpg | Bauer, Erwin and Peggy, U.S. Fish and Wildlife Service | Public domain | cropped and resized |
| `assets/animals/photo/tiger.jpg` | https://commons.wikimedia.org/wiki/File:Panthera_tigris_corbetti_(Tierpark_Berlin)_832-714-(118).jpg | Lotse | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/reveal/tiger.jpg` | https://commons.wikimedia.org/wiki/File:Sundarban_Tiger.jpg | Soumyajit Nandy | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/tiger.jpg` | https://commons.wikimedia.org/wiki/File:Panthera_tigris_corbetti_(Tierpark_Berlin)_832-714-(118).jpg | Lotse | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/photo/giraffe.jpg` | https://commons.wikimedia.org/wiki/File:Giraffe_(Giraffa_camelopardalis)_females.jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/giraffe.jpg` | https://commons.wikimedia.org/wiki/File:Giraffe_(Giraffa_camelopardalis)_females.jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/giraffe.jpg` | https://commons.wikimedia.org/wiki/File:Giraffa_camelopardalis_angolensis,_flip.jpg | Hans Hillewaert | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/zebra.jpg` | https://commons.wikimedia.org/wiki/File:Equus_quagga.jpg | Joachim Huber 2007-2025 (R.I.P.) | CC BY-SA 2.0 | cropped and resized |
| `assets/animals/reveal/zebra.jpg` | https://commons.wikimedia.org/wiki/File:Equus_quagga_burchellii_-_Etosha,_2014.jpg | Yathin S Krishnappa | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/cover/zebra.jpg` | https://commons.wikimedia.org/wiki/File:Zebras_in_Tanzania_4310_Nevit.jpg | Nevit Dilmen (talk) | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/photo/parrot.jpg` | https://commons.wikimedia.org/wiki/File:Scarlet_macaw_(Ara_macao_macao)_Yasuni.jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/parrot.jpg` | https://commons.wikimedia.org/wiki/File:Scarlet_macaw_(Ara_macao_cyanopterus)_Copan.jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/parrot.jpg` | https://commons.wikimedia.org/wiki/File:Scarlet_macaw_(Ara_macao_cyanopterus)_head_Copan.jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/octopus.jpg` | https://commons.wikimedia.org/wiki/File:Polpo_nella_Riserva_naturale_statale_Torre_Guaceto_-_DSC_0788M.jpg | Romano Gianluca | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/octopus.jpg` | https://commons.wikimedia.org/wiki/File:Octopus2.jpg | albert kok | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/photo/frog.jpg` | https://commons.wikimedia.org/wiki/File:Marsh_frog_(Pelophylax_ridibundus)_Nazilli.jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/frog.jpg` | https://commons.wikimedia.org/wiki/File:Marsh_frog_(Pelophylax_ridibundus).jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/frog.jpg` | https://commons.wikimedia.org/wiki/File:Marsh_frog_(Pelophylax_ridibundus).jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/polar-bear.jpg` | https://commons.wikimedia.org/wiki/File:Polar_bear_near_Sju%C3%B8yane_with_a_typical_gesture_assessing_the_situation.jpg | Andreas Weith | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/polar-bear.jpg` | https://commons.wikimedia.org/wiki/File:Polar_bear_near_Sju%C3%B8yane_with_a_typical_gesture_assessing_the_situation.jpg | Andreas Weith | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/polar-bear.jpg` | https://commons.wikimedia.org/wiki/File:%D0%91%D0%B5%D0%BB%D1%8B%D0%B9_%D0%BC%D0%B5%D0%B4%D0%B2%D0%B5%D0%B4%D1%8C_%D0%B1%D0%BB%D0%B8%D0%B7_%D0%B3._%D0%A2%D0%BE%D0%BC%D0%B0%D1%81.jpg | Анастасия Игоревна Петухова | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/penguin.jpg` | https://commons.wikimedia.org/wiki/File:SGI-2016-South_Georgia_(Fortuna_Bay)%E2%80%93King_penguin_(Aptenodytes_patagonicus)_04.jpg | Godot13 | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/penguin.jpg` | https://commons.wikimedia.org/wiki/File:SGI-2016-South_Georgia_(Salisbury_Plain)%E2%80%93King_penguin_(Aptenodytes_patagonicus)_02.jpg | Godot13 | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/lion.jpg` | https://commons.wikimedia.org/wiki/File:002_The_lion_king_Snyggve_in_the_Serengeti_National_Park_Photo_by_Giles_Laurent.jpg | Giles Laurent | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/lion.jpg` | https://commons.wikimedia.org/wiki/File:020_The_lion_king_Snyggve_in_the_Serengeti_National_Park_Photo_by_Giles_Laurent.jpg | Giles Laurent | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/lion.jpg` | https://commons.wikimedia.org/wiki/File:011_The_lion_king_Tryggve_in_the_Serengeti_National_Park_Photo_by_Giles_Laurent.jpg | Giles Laurent | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/elephant.jpg` | https://commons.wikimedia.org/wiki/File:African_bush_elephant_(Loxodonta_africana),_Masai_Mara.jpg | Hobbyfotowiki | CC0 | cropped and resized |
| `assets/animals/reveal/elephant.jpg` | https://commons.wikimedia.org/wiki/File:African_bush_elephant_(Loxodonta_africana),_Masai_Mara.jpg | Hobbyfotowiki | CC0 | cropped and resized |
| `assets/animals/cover/elephant.jpg` | https://commons.wikimedia.org/wiki/File:178_Male_African_bush_elephant_in_Etosha_National_Park_Photo_by_Giles_Laurent.jpg | Giles Laurent | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/badger.jpg` | https://commons.wikimedia.org/wiki/File:M%C3%A4yr%C3%A4_%C3%84ht%C3%A4ri_4.jpg | kallerna | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/reveal/badger.jpg` | https://commons.wikimedia.org/wiki/File:European_badger_(Meles_meles_taxus)_Drenthe.jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/badger.jpg` | https://commons.wikimedia.org/wiki/File:European_badger_(Meles_meles_taxus)_head_Drenthe.jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/crocodile.jpg` | https://commons.wikimedia.org/wiki/File:Nile_crocodile_(Crocodylus_niloticus)_Mlilwane.jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/crocodile.jpg` | https://commons.wikimedia.org/wiki/File:Nile_crocodile_(Crocodylus_niloticus)_Mlilwane.jpg | Charles J. Sharp | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/crocodile.jpg` | https://commons.wikimedia.org/wiki/File:Nile_crocodile,_Lake_St_Lucia.jpg | Bernard Gagnon | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/monkey.jpg` | https://commons.wikimedia.org/wiki/File:Macaca_fascicularis_Ao_Nang_6.jpg | kallerna | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/reveal/monkey.jpg` | https://commons.wikimedia.org/wiki/File:Macaca_fascicularis_Ao_Nang_6.jpg | kallerna | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/photo/otter.jpg` | https://commons.wikimedia.org/wiki/File:Eurasian_otter.2.JPG | Erik Christensen | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/otter.jpg` | https://commons.wikimedia.org/wiki/File:Eurasian_otter.2.JPG | Erik Christensen | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/otter.jpg` | https://commons.wikimedia.org/wiki/File:Eurasian_otter.2.JPG | Erik Christensen | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/beaver.jpg` | https://commons.wikimedia.org/wiki/File:Beaver_in_the_Buttercups.jpg | Charlie Marshall | CC BY 2.0 | cropped and resized |
| `assets/animals/reveal/beaver.jpg` | https://commons.wikimedia.org/wiki/File:Beaver_in_the_Buttercups.jpg | Charlie Marshall | CC BY 2.0 | cropped and resized |
| `assets/animals/cover/beaver.jpg` | https://commons.wikimedia.org/wiki/File:Beaver_in_the_Buttercups.jpg | Charlie Marshall | CC BY 2.0 | cropped and resized |
| `assets/animals/photo/shark.jpg` | https://commons.wikimedia.org/wiki/File:Great_White_Shark_(14730709620).jpg | Elias Levy | CC BY 2.0 | cropped and resized |
| `assets/animals/reveal/shark.jpg` | https://commons.wikimedia.org/wiki/File:Great_White_Shark_(14730709620).jpg | Elias Levy | CC BY 2.0 | cropped and resized |
| `assets/animals/photo/whale.jpg` | https://commons.wikimedia.org/wiki/File:A_close-up_of_a_humpback_whale.jpg | Stanislav Stelmakhovich | CC0 | cropped and resized |
| `assets/animals/reveal/whale.jpg` | https://commons.wikimedia.org/wiki/File:A_close-up_of_a_humpback_whale.jpg | Stanislav Stelmakhovich | CC0 | cropped and resized |
| `assets/animals/photo/bat.jpg` | https://commons.wikimedia.org/wiki/File:Aggertalhoehle02.jpg | A.Savin | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/reveal/bat.jpg` | https://commons.wikimedia.org/wiki/File:Aggertalhoehle02.jpg | A.Savin | CC BY-SA 3.0 | cropped and resized |
| `assets/animals/photo/hippo.jpg` | https://commons.wikimedia.org/wiki/File:Hipop%C3%B3tamo_(Hippopotamus_amphibius),_reserva_natural_Mas%C3%A1i_Mara,_Kenia,_2024-05-20,_DD_74.jpg | Diego Delso | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/hippo.jpg` | https://commons.wikimedia.org/wiki/File:Hipop%C3%B3tamo_(Hippopotamus_amphibius),_reserva_natural_Mas%C3%A1i_Mara,_Kenia,_2024-05-20,_DD_74.jpg | Diego Delso | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/cover/hippo.jpg` | https://commons.wikimedia.org/wiki/File:Hipop%C3%B3tamo_(Hippopotamus_amphibius),_reserva_natural_Mas%C3%A1i_Mara,_Kenia,_2024-05-20,_DD_74.jpg | Diego Delso | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/photo/seal.jpg` | https://commons.wikimedia.org/wiki/File:Harbor_seal_hauled_out_on_the_rocks,_Children's_Pool_Beach,_San_Diego,_California.jpg | Christian David | CC BY-SA 4.0 | cropped and resized |
| `assets/animals/reveal/seal.jpg` | https://commons.wikimedia.org/wiki/File:Harbor_seal_hauled_out_on_the_rocks,_Children's_Pool_Beach,_San_Diego,_California.jpg | Christian David | CC BY-SA 4.0 | cropped and resized |

## assets/city/ (Közlekedj okosan! / Little City art)

Own work: original, hand-drawn SVG made for play-and-learn (no third-party art, no tracing). Style: `docs/spikes/city-art/style.md`. Listed file by file because third-party road signs will join this folder later with their own credits.

| File | Source | Author | License | Changes |
|---|---|---|---|---|
| `assets/city/bench.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/block-flats-n.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/block-flats.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/bush.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/car-blue.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/car-green.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/car-van-white.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/car-yellow.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-bear-car.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-bear-happy.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-bear-map-back.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-bear-map-side.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-bear-map.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-bear-portrait.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-bunny-car.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-bunny-happy.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-bunny-map-back.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-bunny-map-side.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-bunny-map.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-bunny-portrait.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-squirrel-car.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-squirrel-happy.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-squirrel-map-back.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-squirrel-map-side.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-squirrel-map.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/guide-squirrel-portrait.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/house-a-n.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/house-a.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/house-b-n.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/house-b.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/house-grandma-n.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/house-grandma.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/house-home-n.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/house-home.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/icon-bakery.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/icon-grandma.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/icon-greengrocer.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/icon-home.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/icon-kindergarten.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/icon-library.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/icon-playground.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/icon-post.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/icon-school.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/kindergarten-n.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/kindergarten.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/light-car.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/light-ped.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/playground-n.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/playground.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/post-office-n.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/post-office.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/school-n.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/school.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/shop-bakery-n.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/shop-bakery.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/shop-greengrocer-n.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/shop-greengrocer.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/shop-library-n.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/shop-library.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/town-1-ground.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/tree.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/walker-cat.svg` | original work for play-and-learn | project author | CC0 | none |
| `assets/city/walker-duck.svg` | original work for play-and-learn | project author | CC0 | none |

## assets/voice/

Not third-party. The Hungarian voice clips are generated from `lang/hu.json` with macOS `say` (voice Tünde) by `tools/make-voice.sh`.
