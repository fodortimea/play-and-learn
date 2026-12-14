# 🦕 Dinosaur Detective: implementation plan

Status: **draft v3, for the user's review** (2026-12-12). Expands `docs/PLAN.md` §3, game 3.
**Built first**, right after milestone 0 (Foundation), which it depends on (input, focus, voice clips, asset loader, round runner, celebration, design tokens). Milestone branch: `game/1-dinosaur-detective`.

Decided by the user so far: skeletons, not silhouettes · no classification quiz · any creature that can be dug up as a fossil · the **skeletal-diagram look** (light bones inside a dark body outline) · **20 creatures** to start · Smilodon is "kardfogú tigris" · a dedicated **skeleton-artist agent + `skeleton-art` skill** make the stylised skeletons · the two game modes below.

---

## 1. What the child does

### Mode A: one creature (⭐ and ⭐⭐)

1. **Dig** 🏜️: bones lie hidden in a field of sand tiles. The child moves over the tiles and brushes one; bone lumps appear and jump into the tray.
2. **Clean** 🖌️: each found bone is still a lump of rock and dirt. The child chooses it and brushes it 2–3 times (separate presses, no speed needed); dirt falls away in steps and the clean bone shines.
3. **Assemble** 🦴: the museum board shows the creature's dashed body outline. Pick a clean bone, then pick where it goes. Correct: it snaps in. Wrong: it bounces back with a spoken hint ("A koponya a fejhez kerül." / "The skull goes at the head.").
4. **How it looked** ✨: the finished skeleton glows, then the creature's **life appearance fades in over the skeleton** (skin, colours, eye), and it says its name and one or two true facts: size compared to something the child knows (a car, a bus, a house, a cat), what it ate, one special feature. Then a **real museum photo** of that skeleton: "Ez egy igazi … csontváz egy múzeumban!" (when a photo exists; see §4.3).

### Mode B: mixed dig (⭐⭐⭐)

Bone lumps of **2 or 3 creatures** are mixed in one big field. After digging and cleaning, the board shows **2–3 dashed outlines side by side**; the child decides which outline each bone belongs to and puts it in place. Wrong outline: the bone bounces back with a hint about the shape ("Ez a csont túl nagy ehhez az állathoz." / "This bone is too big for this animal."; "Ennek a koponyának szarvai vannak." / "This skull has horns."). Then every creature gets its "how it looked" moment.

A game is **3 rounds** at ⭐ and ⭐⭐ (3 creatures) and **one mixed round** at ⭐⭐⭐ (2 creatures to start; 3 only if the kid test shows it's welcome). About 4–5 minutes, then the celebration.

**What it teaches:** observation (bone tips in the sand, shapes of bones), patience (cleaning), spatial reasoning (where each part belongs, turning pieces), comparing shapes and sizes (mode B), body-part words, that scientists dig up real bones and rebuild animals from them, and memorable true facts about 20 real animals, including which ones were *not* dinosaurs.

## 2. Levels

| | ⭐ easy | ⭐⭐ medium | ⭐⭐⭐ tricky |
|---|---|---|---|
| Mode | A | A | B (mixed) |
| Creatures | the 6 ⭐ creatures (§4.1) | ⭐ + ⭐⭐ (13) | all 19; the 2–3 in a round are picked to look clearly different at first |
| Dig field | 4 × 3 tiles | 5 × 3 tiles | 6 × 4 tiles, 2 rocks |
| Pieces per creature | 3 large (head, body with legs, tail; wings/flippers where needed) | 5 | 4–5 each |
| Finding | no bone tips peek out (changed 2026-12-14 by the user: "much too easy"); wiggle hint after 2 empty tiles | none peek; wiggle after 3 | none peek; wiggle after 3 |
| Cleaning | 2 brushes per bone | 3 | 3 |
| Turning | none | 1–2 pieces arrive turned; a "turn" button rotates 90° | 2–3 pieces turned or mirrored |

Never tedious: an empty tile clears in one press, and after a few empty tiles in a row (2 at ⭐, 3 at ⭐⭐ and ⭐⭐⭐) a hiding tile gently wiggles (all levels). No timers, no wrong-answer counting.

## 3. Screens and controls

All input goes through the core (ADR-4).

| Phase | Move (D-pad / arrows) | Choose (A / Enter / tap) | Hear again (Y / R / 👂) |
|---|---|---|---|
| Dig | between tiles | brush the tile | the instruction |
| Clean | between bones in the tray | brush the chosen bone (one press = one stroke) | the instruction |
| Assemble | tray pieces, then outline slots (mode B: across 2–3 outlines); the "turn" button sits next to the tray | 1st press picks, 2nd press places | the instruction |
| How it looked | — | next | name and facts again |

Touch: tap tiles, tap a bone to brush it, tap a piece then a slot. No dragging.

Layout: landscape TV first; field/board about 70% of the height, tray a row of big tiles at the bottom; mode B outlines shrink to fit side by side but never below the design-rule minimum for slots. Everything follows `css/tokens.css` and the UI quality bar (ADR-15).

## 4. Art

### 4.1 The creatures (20 proposed; 19 after Triceratops was dropped 2026-12-13)

Six at ⭐ (Triceratops dropped 2026-12-13), seven at ⭐⭐ and six at ⭐⭐⭐, ordered so the easy level has the most iconic shapes. One is **from Romania** (Hațeg, Transylvania), with another Romanian one in reserve. "Reference" is the free modern skeletal the skeleton-artist traces (diagram first, else a side-on museum mount photo); every license is re-checked on the file page in D-T0/D-T2.

| # | Level | Creature (Hungarian name) | Not a dinosaur? | Skeleton must show | Skeleton reference (Wikimedia Commons) | License |
|---|---|---|---|---|---|---|
| 1 | ⭐ | *Tyrannosaurus rex* (T-rex) | | huge skull, big teeth, **two fingers**, tail level | Tyrannosaurus Sue skeletal reconstruction (Scott Hartman) | CC BY 4.0 |
| 2 | ⭐ | ~~*Triceratops*~~ **dropped 2026-12-13 (user)**: no skeletal diagram under an allowed license; tracing mount photos gave a shapeless result | | | | |
| 3 | ⭐ | *Stegosaurus* | | **two alternating plate rows**, **four tail spikes**, small head | Stegosaurus stenops mounted skeleton ("Sophie", Maidment et al.) | CC BY 4.0 |
| 4 | ⭐ | *Brachiosaurus* | | long raised neck, **front legs longer than back** | Brachiosaurus Composite Skeletal (Slate Weasel) | CC BY 4.0 |
| 5 | ⭐ | *Pteranodon* | flying reptile | toothless beak, **head crest**, wings on one long finger | Pteranodon skeletal (Witton et al.) | CC BY 2.5 |
| 6 | ⭐ | Gyapjas mamut (*Mammuthus primigenius*) | mammal | **long curved tusks**, domed head, sloping back | Mammoth skeleton 01–05 (HTO, mount photos) | public domain |
| 7 | ⭐ | Kardfogú tigris (*Smilodon*) | mammal | **two long sabre teeth**, short tail | Smilodon populator Skeletal (Iofry); Smilodon fatalis skeleton (TheUltimateGrass) | CC BY-SA 4.0; CC0 |
| 8 | ⭐⭐ | *Diplodocus* | | very long neck and **whip tail** | Diplodocus carnegii Skeletal (Slate Weasel) | CC BY 4.0 |
| 9 | ⭐⭐ | *Ankylosaurus* | | wide body, armour, **tail club** | Ankylosaurus Skeleton (Gary Todd, mount photo) | CC0 |
| 10 | ⭐⭐ | *Parasaurolophus* | | long backward **hollow crest** | Parasaurolophus reconstructed skeleton (Scott Hartman) | CC BY 4.0 |
| 11 | ⭐⭐ | *Velociraptor* | | turkey-sized, **big sickle claw** on each foot (feathers shown in the life look) | Velociraptor skeletal reconstruction (Bindellini et al.) | CC BY 4.0 |
| 12 | ⭐⭐ | *Spinosaurus* | | **tall back sail**, long crocodile-like snout, short legs | Digital skeletal reconstruction of Spinosaurus (Sereno et al.) | CC BY 4.0 |
| 13 | ⭐⭐ | *Ichthyosaurus* | sea reptile | dolphin shape, **big eye ring**, flippers, tail fin | Ichthyosaurus communis juvenile Skeletal Reconstruction (Red Natters) | CC BY-SA 4.0 |
| 14 | ⭐⭐ | Barlangi medve (*Ursus spelaeus*) | mammal | big bear, **high domed forehead** | Ursus spelaeus skeleton in the National Museum of Slovenia (Szilas) | CC0 |
| 15 | ⭐⭐⭐ | *Allosaurus* | | three-fingered hands, **small horns above the eyes** | Allosaurus jimmadseni skeletal (Scott Hartman) | CC BY 4.0 |
| 16 | ⭐⭐⭐ | *Iguanodon* | | **thumb spike** | Iguanodon bernissartensis skeletal mount, NHM London (APK, photo) | CC BY 4.0 |
| 17 | ⭐⭐⭐ | *Archaeopteryx* | (early bird) | feathered wings with **clawed fingers**, teeth, long bony tail | Archaeopteryx skeletals (Jaime Headden) | CC BY 3.0 |
| 18 | ⭐⭐⭐ | *Mosasaurus* | sea reptile | long jaws, **paddles**, tail fin | Mosasaurus-Skelett (Bildflut, mount photo) | CC0 |
| 19 | ⭐⭐⭐ | *Dimetrodon* | **older than dinosaurs**, closer to mammals | **back sail**, two kinds of teeth | Gfp-dimetrodon-skeleton (Yinan Chen, photo) | public domain |
| 20 | ⭐⭐⭐ | *Hatzegopteryx* 🇷🇴 | flying reptile, **from Romania** | giant wide skull, wings | Hatzegopteryx skeletal (Witton et al.) | CC BY 2.5 |

**Reserve** (if one above fails the license or accuracy check, or the user prefers): *Balaur bondoc* 🇷🇴 (Romania, skeletal by Jaime Headden, CC BY 4.0), *Plesiosaurus* (museum casts, CC BY-SA 4.0), *Pachycephalosaurus*, *Telmatosaurus* 🇷🇴, *Hungarosaurus* 🇭🇺 (Iharkút, Hungary; reference still to find), *Camarasaurus* (Hartman, CC BY 2.0).

Old public-domain drawings from before about 1950 (Marsh 1896, Matthew 1905, Osborn) stay **rejected** as outdated science.

### 4.2 Making the game skeletons

Done by the **`skeleton-artist` agent** following the **`skeleton-art` skill** (`.claude/skills/skeleton-art/SKILL.md`): verify the license on the file page → mask bones and body outline (ImageMagick) → trace (potrace) → simplify without changing anatomy → style in the approved look → cut into the pieces for each level (one SVG per creature, `<g id="l1-…">` / `<g id="l2-…">` groups) → render a preview sheet and look at it → fill in the anatomy table against the "must show" column above. For mount photos, the body outline comes from a CC0/CC BY PhyloPic silhouette aligned by hand (already verified: T. rex, Triceratops, Stegosaurus (CC BY 3.0), Brachiosaurus, Ankylosaurus, Pteranodon, Parasaurolophus; the rest chosen in D-T2).

**Cleaning art:** the "dirty lump" look is one shared texture overlay (rock and soil) drawn over any bone piece, not 20 separate drawings, so all bones clean the same way.

### 4.3 "How it looked" and the museum photo

- **Life appearance:** one restoration per creature, **in one consistent style**. First choice: the DataBase Center for Life Science (DBCLS) series on Commons (CC BY 4.0; found so far: Triceratops, Brachiosaurus, Ankylosaurus, Pteranodon, Spinosaurus, Archaeopteryx, plus reserves Pachycephalosaurus and Plesiosaurus). For the rest, the agent draws a matching life look **from our own skeleton outline** in the same flat style (filled body, eye, simple markings). Decided at D-U0 from the T. rex sample: if mixing sources looks inconsistent, all 20 are drawn ourselves.
- **Museum photo:** the candidates found in research (e.g. Stegosaurus "Sophie" CC BY 4.0, Ankylosaurus CC0, Velociraptor CC BY 3.0, mammoth public domain, cave bear CC0), resized to WebP under 1.5 MB and credited. Where no good photo exists, the step is skipped for that creature.

### 4.4 Other images and sound

- Sand, tiles, tray, board: CSS/SVG, our own work, from the design tokens.
- Props: OpenMoji (brush, bone, rock, magnifier, museum), CC BY-SA 4.0.
- Sound is optional this milestone: brushing, "pop" on finding, "click" on snapping, soft fanfare (Kenney CC0 packs, verified when chosen, else the core's generated sounds). **No roars** (nobody knows the real sounds, and roars can scare small children).

## 5. Words (Hungarian; drafted in D-T3, reviewed by the user at D-U1)

All lines go into `lang/hu.json` under `dino.` with voice clips. Structure:

- Flow: `dino.intro`, `dino.dig`, `dino.found`, `dino.empty`, `dino.clean`, `dino.clean-done` ("Tiszta és csillog!"), `dino.all-found`, `dino.assemble`, `dino.assemble-mixed` ("Ezek a csontok két különböző állattól származnak. Rakd össze mindkettőt!"), `dino.turn`, `dino.not-here`.
- Hints: `dino.hint.<piece>` (skull, neck, body, front-legs, back-legs, tail, wings, flippers, sail) and for mode B `dino.hint.mixed.<feature>` (too big, too small, horns, sail, wings, flippers, tusks).
- Per creature `<id>`: `dino.name.<id>`, `dino.size.<id>` (compared to a car, bus, house, cat…), `dino.fact.<id>` (one special feature; "not a dinosaur" where true), `dino.real.<id>` (museum line, as a whole sentence so the Hungarian suffixes are right).

Facts stick to well-established science; uncertain things are phrased "a tudósok szerint" ("scientists think").

## 6. Code structure

| File | Contents | Tested |
|---|---|---|
| `js/games/dino-data.js` | 19 creatures: id, level, pieces per level (id, slot, hint key), mode-B features (size class, horns, sail, wings, flippers, tusks), asset paths, text keys | via logic tests |
| `js/games/dino-logic.js` | Pure: `pickCreatures(level, rng)`, `pickMixedSet(level, rng)` (creatures that differ enough), `makeDigSite(level, creatures, rng)`, `wiggleCandidate`, `initialOrientation`, `canPlace(piece, slot, orientation)`, `mixedHint(piece, wrongCreature)` | `tests/games/dino.test.js` |
| `js/games/dino.js` | Rendering and flow, core API only | headless scenario + live check |
| `css/games/dino.css` | Uses `css/tokens.css` values only | headless screenshots |
| `assets/dino/` | `source/<id>/` (references + `source.md`, not loaded), `<id>-skeleton.svg`, `<id>-life.svg` or `.webp`, `photos/<id>.webp`, `dirt.svg`, props, `previews/` (not loaded) | invariants |
| `scripts/browser/dino-*.json` | headless scenarios, **written by the coordinator** (ADR-15) | — |

## 7. Tasks (milestone `game/1-dinosaur-detective`)

| ID | Task | Owner | Owns | Needs | Wave |
|---|---|---|---|---|---|
| D-T0 | Art spike: **T. rex** skeleton (⭐ and ⭐⭐ pieces), dirt overlay, T. rex life look, museum photo; style page `docs/spikes/dino-art.md` with previews | skeleton-artist | `assets/dino/`, `docs/spikes/dino-art.md`, `CREDITS.md` | M0 done | 1 |
| D-T1 | Data + logic + tests (modes A and B) | implementer | `js/games/dino-data.js`, `js/games/dino-logic.js`, `tests/games/dino.test.js` | M0 done | 1 |
| D-U0 | **Style approval** (skeleton, dirt, life look, photo) | user | — | D-T0 | 2 |
| D-T2a/b/c | Remaining 19 skeletons + life looks in 3 batches (⭐, ⭐⭐, ⭐⭐⭐), each with anatomy tables and previews | skeleton-artist | same as D-T0 | D-U0 | 3 (one batch at a time: shared files) |
| D-T3 | Hungarian lines + voice clips | implementer | `lang/hu.json`, `assets/voice/` | M0 done | 3 |
| D-U1 | **Accuracy and wording review** of all 19 | user | — | D-T2c, D-T3 | 4 |
| D-T4 | Game: modes A and B, all levels | implementer | `js/games/dino.js`, `js/games/dino-data.js`, `css/games/dino.css` | D-T1, D-U1 | 5 |
| D-T5 | Offline cache + optional sounds | implementer | `sw.js`, `assets/dino/sounds/`, `CREDITS.md` | D-T4 | 6 |
| D-U2 | **Kid test** on the TV | user | — | D-T5 | 7 |
| D-G | Gate: `/test milestone` (headless scenarios for every level and both modes) + `/milestone` | coordinator | — | all | 8 |

Every visible task is played by the coordinator in headless Chrome and its screenshots are reviewed against the UI quality bar before it is `done` (ADR-15).

Stop-if: a license is unclear or differs from this plan; a "must show" feature can't be shown; the core API lacks something; a file outside Owns is needed.

**Decision envelope (proposed):** exact colours and shapes within the approved style; which reference or photo per creature among equally licensed ones; swapping in a reserve creature only if a listed one fails its license or accuracy check (reported in the ledger). **Not in the envelope:** changing the 20 otherwise; any fact text; licenses outside §4; the level table.

## 8. Accept (in addition to the general list in `docs/PLAN.md` §3)

1. All 19 creatures appear at their levels; each skeleton shows its "must show" features, confirmed by the user (D-U1).
2. Mode A (dig, clean, assemble, how it looked) and mode B (mixed sorting) work with controller, keyboard and touch; a wrong placement always gives a hint and a retry.
3. Every creature's "how it looked" shows its life appearance, name and facts as reviewed; museum photos where available.
4. Headless scenarios pass for every level and mode, with screenshots at TV, tablet and desktop sizes reviewed against the UI quality bar, no open defects.
5. `CREDITS.md` lists every reference, outline, restoration, photo and OpenMoji file with author, license and changes (ShareAlike noted for derived skeletons).

## 9. Open questions for the user

1. **The 20:** approve the list in §4.1, or swap any (reserves include Balaur 🇷🇴 and Hungarosaurus 🇭🇺)?
2. **Museum photo** after the life look: keep it (extra wow, "this is real") or drop it to keep rounds short?
3. **Mode B:** start with 2 creatures mixed and add 3 later (recommended), or 3 from the start?

## Sources consulted

- Wikimedia Commons API searches (2026-12-12): file pages named in §4.1 and §4.3, e.g. [Tyrannosaurus Sue skeletal reconstruction](https://commons.wikimedia.org/wiki/File:Tyrannosaurus_Sue_skeletal_reconstruction.png), [Hatzegopteryx skeletal](https://commons.wikimedia.org/wiki/File:Hatzegopteryx_skeletal.jpg), [Digital skeletal reconstruction of Spinosaurus](https://commons.wikimedia.org/wiki/File:Digital_skeletal_reconstruction_of_Spinosaurus.png), [202007 Triceratops horridus (DBCLS)](https://commons.wikimedia.org/wiki/File:202007_Triceratops_horridus.svg)
- PhyloPic API (build 564), [image usage guide](https://www.phylopic.org/articles/image-usage); [OpenMoji FAQ](https://openmoji.org/faq)
