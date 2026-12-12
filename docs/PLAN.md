# Play & Learn: Plan

Educational games for two kids (5.5 and 7 years old) with almost no screen time so far.
Built with plain HTML and vanilla JavaScript (no frameworks, no build step).
Main use: TV with a game controller. Also works on a tablet (touch) and in Chrome (keyboard and mouse).

---

## 1. Principles

- **No reading needed.** Every instruction is spoken aloud. Icons and pictures replace words. A "hear again" button (Y on the controller) repeats the last instruction.
- **One action at a time.** Move with the D-pad or arrows, confirm with A or Enter, or tap. No fast reactions, no timers that punish.
- **No losing.** Mistakes get a gentle sound, "try again", and often a short explanation. Every game can be finished.
- **3 difficulty levels per game**: ⭐ easy, ⭐⭐ medium, ⭐⭐⭐ tricky. Picked freely each time. Nothing is tracked or unlocked.
- **No competition, no tracking.** No player profiles, no scores, no star totals, no leaderboards. A round ends with a celebration, not a result. (A few dots during a game only show how much is left.)
- **Short sessions**: one game takes about 3–5 minutes.
- **Teach something real.** Each game has a clear learning goal, beyond letter matching.
- **Calm presentation.** Soft colors, no flashing, no ads-style rewards.
- **Hungarian first.** All speech and words are in Hungarian. The setting is Romania (signs, bins, rules). Adding Romanian or English later should be easy (all text lives in one language file).
- **Kids never need to speak or read.** Instructions are pre-recorded audio clips.

## 2. Build order (one game at a time)

Each game is finished, tested on the TV and played by the kids before the next one starts.

### Phase A: easy to build
| # | Game | Learning goal |
|---|------|---------------|
| 0 | **Foundation** (shell, input, asset loading) | — |
| 1 | 🦕 Dinosaur Detective (moved first for the wow factor, user decision 2026-12-12) | Noticing details, spatial puzzles, prehistoric life |
| 2 | ♻️ Recycling Factory | Sorting, recycling, ecology |
| 3 | 🤖 Robot Factory | Planning, sequencing, loops |
| 4 | 🧪 Magic Laboratory | Cause and effect, color mixing, states of matter |
| 5 | 🌱 Little Farmer | Plant life cycles, what plants need, seasons |
| 6 | 🥁 Music Adventure | Rhythm, pitch, listening memory |
| 7 | 🎒 Memory Adventure | Working memory, sequences |
| 8 | 🐾 Animal Detective | Animal sounds, footprints, habitats, what animals eat |

### Phase B: doable, with simplified controls
| # | Game | Learning goal |
|---|------|---------------|
| 9 | 🚀 Little Astronaut | Solar system, planets |
| 10 | 🐠 Ocean Explorer | Sea creatures, ocean depth zones |
| 11 | 🌦️ Weather Machine | Rain, snow, clouds, temperature |
| 12 | 🚉 Train Station | Telling time, schedules, daily routines |
| 13 | 🚦 Little City: road safety (extended) | Traffic lights, signs, roundabouts, pedestrians |

---

## 3. Game designs

**Accept, for every game milestone** (plus anything specific listed with the game):
1. All three levels are playable start to finish with controller, keyboard and touch.
2. Every instruction is spoken from a recorded clip; a child who can't read can play without help after the first try.
3. A wrong answer never ends the game: gentle sound, spoken hint, retry.
4. The game's learning goal is visible in play (the parent can say what it teaches after watching).
5. All assets are credited in `CREDITS.md` with an allowed license; `bash scripts/check.sh` is green.
6. Kid test: the user watches both children play on the TV; findings are fixed or explicitly accepted by the user.

### 0. Foundation
- Menus: Home (game tiles) → Level choice (⭐ / ⭐⭐ / ⭐⭐⭐) → Game → Celebration.
- Input: Gamepad API (D-pad or left stick, A/X select, B back, Y repeat), keyboard and TV-remote arrows, touch and mouse. Moving around a screen picks the nearest button in the direction pressed.
- Audio: sound files for effects, music and animal sounds, with sounds made in code as a fallback.
- Voice: pre-recorded Hungarian clips (see section 5), with the browser's built-in Hungarian voice as a fallback.
- Asset loader: preloads each game's images and sounds behind a short loading screen.
- `CREDITS.md`, plus a license check for every asset (see section 4).
- A home button during a game asks "Go home?" first, so a stray press of B doesn't end the game.
- **Accept:** (1) on desktop Chrome at `http://localhost:8000`, the start screen → home → level → demo game → celebration → home loop works with keyboard only, mouse only, and a controller; (2) the same loop works by touch on a tablet; (3) every line the child hears plays from a recorded Hungarian clip, and a deleted clip falls back to the browser's Hungarian voice without an error; (4) back during a game asks "go home?" with "keep playing" focused; (5) after one online visit the app loads with the network off; (6) `bash scripts/check.sh` is green; (7) the user confirms the loop on the real TV with the controller (M0-U1).
- The pre-harness draft (`docs/drafts/core-draft.js`, `docs/drafts/index-draft.html`) covers much of this and is the reference for milestone 0. Still missing: the asset loader, file-based sounds, voice clips, the stylesheet, the switch to JavaScript modules, and removing the star counter.

### 1. ♻️ Recycling Factory
A conveyor belt brings items one by one. Steer each item into the right bin.
- **⭐**: 2 bins (paper 📄 / plastic 🧴), slow belt, very clear-cut items. The belt waits if nobody acts.
- **⭐⭐**: 4 bins (paper, plastic and metal, glass, organic), slightly faster belt.
- **⭐⭐⭐**: 5 bins including mixed waste, trickier items (greasy pizza box, battery → special collection point). Short explanations: "A banánhéjból föld lesz!" ("Banana peels become soil!")
- Romanian bin colors: **blue** = paper and cardboard, **yellow** = plastic and metal, **green** = glass, **brown** = organic, **grey/black** = mixed waste. (Check against the local system before building.)
- Controls: left/right picks a bin, A drops the item. On touch, tap the bin.
- Assets: illustrations of waste items, bins in the colors above, conveyor animation, factory sounds.

### 2. 🤖 Robot Factory
Guide a robot across a factory floor grid to deliver parts.
- **⭐**: Move directly: each arrow moves the robot one square. Small grid, no obstacles.
- **⭐⭐**: Direct moves, bigger grid, obstacles, collect 2 parts before the exit.
- **⭐⭐⭐**: Plan first: build a list of arrow steps, then press ▶ and watch the robot run it. Fix the list if it bumps into something. Later puzzles add a "repeat ×2" block (a first taste of loops).
- Assets: robot sprite with animations, factory floor tiles, crates, conveyor pieces.

### 3. 🦕 Dinosaur Detective (built first)
**Detailed plan: [`docs/games/dinosaur-detective.md`](games/dinosaur-detective.md)** (levels, art sources, words, code, tasks).
Dig up fossil bones, clean them, assemble the skeleton, then see **how the creature looked** with a few true facts (and the real skeleton in a museum photo). 20 real prehistoric creatures, two of them from Romania. No classification quiz.
- **⭐ / ⭐⭐ (mode A):** one creature per round: dig → clean → assemble → how it looked. Fewer peeking bones and turned pieces at ⭐⭐.
- **⭐⭐⭐ (mode B):** bones of 2–3 creatures mixed in one field; sort them onto the right outline and assemble.
- Assets: stylised skeletons in one skeletal-diagram look, made by the `skeleton-artist` agent from free modern references (old outdated drawings rejected); life looks and museum photos under CC0 / CC BY / CC BY-SA / public domain. Sound optional.

### 4. 🧪 Magic Laboratory
A friendly lab with jars, a cauldron, a burner and a freezer.
- **⭐**: Color mixing: pick 2 colors and see the result. Then a goal: "Make green!"
- **⭐⭐**: States of matter: ice → (heat) → water → (heat) → steam, and back with the freezer. "Make it melt!" "Make a cloud!"
- **⭐⭐⭐**: Recipe challenges with 2–3 steps ("Make purple ice": mix red + blue, then freeze), plus a fizzy reaction (baking soda + vinegar).
- Assets: beakers and jars, liquid fill animation (can be drawn in code), bubble, fizz and pop sounds.

### 5. 🌱 Little Farmer
A small garden grid. Plant, water and harvest.
- **⭐**: Plant a seed, water it, watch the stages (seed → sprout → plant → flower → fruit), harvest.
- **⭐⭐**: Plants need water and sun. Too little water makes them droop. Different crops (carrot grows underground, apple grows on a tree).
- **⭐⭐⭐**: Seasons: what to plant in spring, harvest in autumn, nothing grows in winter. Fill an order: "The market needs 3 carrots and 2 pumpkins".
- Assets: soil tiles, plant growth-stage sprites, watering can, weather icons, gentle farm sounds.

### 6. 🥁 Music Adventure
Watch and listen, then repeat.
- **⭐**: Copy a beat on one drum (2–4 hits). Loud vs. quiet.
- **⭐⭐**: 3 instruments (drum, bell, shaker). Repeat a short rhythm, and hear which instrument is playing.
- **⭐⭐⭐**: High vs. low notes on a xylophone (5 notes, colored bars). Repeat a short melody, and recognise instruments by their sound.
- Assets: recorded instrument samples (drum, xylophone, bells, piano, guitar, trumpet, violin) with matching pictures.

### 7. 🎒 Memory Adventure
Pack for a trip, remember what was there.
- **⭐**: 3 objects shown, then hidden, then "Which one was in the backpack?"
- **⭐⭐**: 4–5 objects, "Which one disappeared?"
- **⭐⭐⭐**: Remember the order objects were packed in, or follow a short route on a map from memory.
- Assets: everyday object illustrations, backpack, simple map tiles.

### 8. 🐾 Animal Detective
Clues lead to the animal.
- **⭐**: Hear a sound → pick the animal (farm animals).
- **⭐⭐**: Footprint → animal. Where does it live (farm / forest / sea / jungle / polar)?
- **⭐⭐⭐**: Mystery with 2–3 clues: "It lives in the jungle, eats bananas and swings in trees". Also: what does it eat (plants / meat / both)?
- Assets: animal illustrations, recorded animal sounds, footprint drawings, habitat backgrounds.

### 9. 🚀 Little Astronaut
Fly the rocket between planets on a solar-system map (move from planet to planet, no free steering).
- **⭐**: Visit planets, hear their name and one fact (Mars is red, Saturn has rings).
- **⭐⭐**: Missions: "Fly to the biggest planet", "the planet closest to the Sun".
- **⭐⭐⭐**: Put the planets in order from the Sun. Hot vs. cold planets, moons, why we need spacesuits.
- Assets: planet images (NASA images are public domain), rocket, starfield.

### 10. 🐠 Ocean Explorer
Swim through the ocean one screen at a time, deeper as you go.
- **⭐**: Find and tap sea creatures; hear their names.
- **⭐⭐**: Depth zones: sunlit water → twilight → deep dark (anglerfish with a glowing light). Which animal lives where?
- **⭐⭐⭐**: Rescue missions: clean plastic away from a turtle, bring a lost fish back to the coral reef.
- Assets: sea creature illustrations, underwater backgrounds, bubble and ocean sounds.

### 11. 🌦️ Weather Machine
Dials and buttons control the sky over a little town.
- **⭐**: Sun, clouds, rain buttons, and see what happens (puddles, umbrellas come out).
- **⭐⭐**: Temperature dial: cold + rain = snow, sun + rain = rainbow.
- **⭐⭐⭐**: The water cycle (sun heats the sea → clouds → rain → river → sea). "Make the weather for a picnic / a snowman."
- Assets: sky backgrounds, town scene, rain and snow particles (drawn in code), weather sounds.

### 12. 🚉 Train Station
Run the station clock and send trains on time.
- **⭐**: Daily routine: morning / afternoon / night, and what we do at each (breakfast, school, sleep).
- **⭐⭐**: Whole hours on an analog clock: set the hands so the 3 o'clock train can leave.
- **⭐⭐⭐**: Half and quarter hours. "The train leaves in 2 hours. What time will it be?"
- Assets: analog clock (drawn in code), trains, station scene, whistle and train sounds.

### 13. 🚦 Little City: road safety (extended)
A top-down town map. The car moves along roads on a grid (choose a direction at junctions, never free steering). Missions: "Drive to the bakery", "Take grandma to the park". Breaking a rule doesn't fail the mission: the car stops and a friendly voice explains the rule.
- **⭐ Traffic lights and crossings**: Stop at red, go at green, wait at amber. Let pedestrians cross at zebra crossings. Also played on foot: crossing the street safely (look left, right, left; use the crossing).
- **⭐⭐ Signs** (Romanian signs, Vienna Convention style): STOP, give way, priority road, no entry, one-way street, no left/right turn, pedestrian zone, children/school zone (slow down), parking. A "sign school" minigame introduces each new sign before it appears on the map.
- **⭐⭐⭐ Complex junctions**:
  - **Roundabouts**: give way to traffic already on the roundabout (as signed in Romania), counter-clockwise, take the correct exit ("A második kijáratnál hajts ki!" / "Take the 2nd exit").
  - **Right of way** at junctions without signs: in Romania, traffic coming from the right goes first.
  - **Emergency vehicles**: pull over when an ambulance comes.
  - **Bicycles and cycle lanes**, school buses, railway level crossings.
  - Routes that need several signs together (one-way detours).
- Extra: a "be the pedestrian / be the cyclist" mode, since that's how the kids actually meet traffic today.
- Assets: top-down road tiles (straight, curves, junctions, roundabout), cars, pedestrians, Romanian road sign vectors (Wikimedia Commons), traffic sounds.
- Romania drives on the right.

---

## 4. Assets: sourcing and licensing

Only use assets whose license allows it, and record every one in `CREDITS.md` (source URL, author, license).

Preferred sources (to be checked per asset):
- **Kenney.nl**: CC0 game assets (vehicles, roads, UI, sounds).
- **OpenGameArt.org**: check each asset's license; prefer CC0 or CC-BY.
- **OpenMoji** (CC BY-SA 4.0) / **Twemoji** (CC BY 4.0): consistent illustrated icons for objects and animals.
- **Freesound.org**: filter by CC0 (animal sounds, instruments, ambience).
- **Pixabay / Mixkit**: free sounds and music (check each site's license terms).
- **Wikimedia Commons**: road sign vectors (official signs are usually public domain), dinosaur skeletons, instruments.
- **NASA**: planet imagery (public domain).

Rules:
- Avoid "free for personal use only" assets where a better option exists. This is a family project, but it keeps things simple if you ever share it.
- Keep one art style per game where possible (for example all-Kenney or all-OpenMoji).
- Store files locally in `assets/<game>/` so everything works offline. Compress images (SVG or WebP) and sounds (MP3/OGG, short) so loading is fast on TVs.

## 5. Tech stack and hosting

| Part | Choice | Why |
|---|---|---|
| Code | Plain HTML, CSS and JavaScript **modules**; no frameworks, no build step | GitHub Pages serves the files as they are; works on older TV browsers. |
| Graphics | Normal page elements (DOM/CSS/SVG) for menu and puzzle games; `<canvas>` only where much moves (conveyor belt, city) | Simple where possible, smooth where needed. |
| Sound | Web Audio API with preloaded files; sounds made in code as a fallback | Short delay between press and sound (matters for music and on TVs). |
| Voice | **Pre-recorded Hungarian clips** (MP3/M4A), generated from one text file with a script. First version uses the macOS Hungarian voice *Tünde*; can be swapped for a nicer voice or a human recording later without changing game code. Browser `hu-HU` voice as fallback. | Built-in browser voices differ by device and are often missing on TVs. |
| Controller | Gamepad API (needs HTTPS, which GitHub Pages provides) | Most reliable TV setup: laptop or mini-PC on HDMI with Chrome, or Google TV with a Chromium browser. Smart-TV browsers (Samsung/LG) often lack controller support. Test early. |
| Offline / install | Web app manifest + service worker (offline cache) | Add to the tablet's home screen like an app; works offline once loaded. |
| Storage | Only device settings (sound on/off) in local storage | No accounts, no tracking, no server. |

**Hosting:** GitHub Pages from the public repository `fodortimea/play-and-learn` (branch `main`, root folder).
Site address: `https://fodortimea.github.io/play-and-learn/`. Every push to `main` goes live in about a minute.

Rules that come with hosting:
- The repository and site are public: no names, photos or voices of the kids.
- All file names lowercase (GitHub Pages cares about upper/lowercase, macOS doesn't).
- Relative paths only (the site lives under `/play-and-learn/`).
- `.nojekyll` file in the root, so GitHub serves every file as-is.
- Bump the offline cache version on each release so devices pick up changes.

**Daily workflow:** run `python3 -m http.server 8000` in the project folder and open `http://localhost:8000`. Agents build each game on a branch `game/<n>-<name>` under the ALGOL harness (`CLAUDE.md`); the user merges to `main` and pushes, and GitHub Pages publishes it.

## 6. Project structure

```
index.html              single page; one click unlocks sound for the session
manifest.webmanifest    app icon/name for "add to home screen"
sw.js                   offline cache
css/style.css
js/core/                input, focus, voice, audio, storage, screens, round runner (the only place for platform APIs)
js/games/<game>.js      one module per game; pure logic tested separately
lang/hu.json            all spoken and written text (Hungarian), key -> text
assets/voice/hu/        generated voice clips, one per key
assets/<game>/...       images and sounds per game
assets/shared/...       UI sounds, icons
tools/make-voice.sh     generates voice clips from lang/hu.json
tests/                  unit tests for pure logic (node --test, no npm)
CREDITS.md              asset licenses
CLAUDE.md, .claude/     ALGOL harness: rules, ledger, ADRs, agents, skills, hooks
scripts/                check.sh (all checks), check-invariants.sh
docs/                   this plan, drafts, spike findings
```

## 7. Testing (per game)

0. `bash scripts/check.sh`: syntax, JSON, unit tests and invariants (also run automatically by the harness).
1. Desktop Chrome: keyboard, mouse, and a USB or Bluetooth controller.
2. Tablet: touch, portrait and landscape.
3. TV: the real setup, readable from the sofa, controller.
4. Kid test: watch them play without helping. Note where they get stuck, and adjust difficulty and instructions.

## 8. Decisions

- Language: **Hungarian** (Romanian/English possible later). Setting: **Romania**.
- Kids never have to speak or read. All instructions are pre-recorded clips.
- No profiles, progress tracking, scores or competition.
- Hosting: public GitHub repository `fodortimea/play-and-learn` with GitHub Pages.

## 9. Open questions

1. **TV setup and controller** (laptop on HDMI, Google TV, smart-TV browser? Xbox, PlayStation, generic controller?).
2. **Kids' interests** to use as themes (favorite animals, vehicles, colors).
3. **Voice quality**: is the macOS Hungarian voice good enough, or would you like to record lines yourself or use a paid neural voice later?
