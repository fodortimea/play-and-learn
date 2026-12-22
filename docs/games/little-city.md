# 🚦 Közlekedj okosan! (Little City: road safety): design

Status: **v1, approved by the user 2026-12-22** ("Plan approved"; name *Közlekedj okosan!*). Expands `docs/PLAN.md` §3, game 13. Milestone 4, branch `game/4-little-city`. Game id `city`; files `js/games/city*.js`, `css/city.css`, `assets/city/`; text keys `city.*`.

Decided by the user (2026-12-22):
- Little City is next (chosen from Little City, Weather Machine, Train Station and Little Farmer).
- **Both ways of moving, on foot first.** The early missions are on foot, because that is how the kids meet traffic today. Later missions in the same level drive a little car.
- **A top-down drawn town**, like a play mat: original SVG art in one consistent style, with a sample sheet first for approval.

Carried over from earlier games: **no lowering the bar** (close choices, real rules, deep pools so it's still worth opening next year). Nothing is saved between sessions (invariant 4).

---

## 1. What the child does

**One session = a few missions** (⭐ 5, ⭐⭐ 5, ⭐⭐⭐ 4), then the celebration: about 4–5 minutes.

Each mission:

1. **The mission** 🗺️: the guide says where to go: "Menjünk el a pékségbe!" ("Let's go to the bakery!"). The destination glows on the map, with its picture in a bubble. Hear again at any time (Y / R / 👂).
2. **On the way, the character walks or drives by itself** along the street. **The child makes the decisions, not the steering:**
   - **Which way?** At a junction it stops, and big arrows show the possible ways. The child picks one, and the destination's glow helps.
   - **Is it safe now?** At a crossing, a red light or a sign it stops, and the child decides when to go. On foot at a zebra crossing, that means **looking left, right, left** (the child presses ⬅ ➡ ⬅, the character turns its head and we see the street) and waiting until no car is coming.
3. **A mistake is never a failure.** Pressing "go" at red, or before looking, does nothing dangerous: the character stays, or the car brakes softly by itself. The guide explains the rule in one sentence ("Piros a lámpa: várunk, amíg zöld lesz.", "The light is red: we wait until it turns green."), and the child tries again. No lives, no crash, no timer.
4. **Arrived** ✨: the shop door opens, a small happy animation plays, and the guide says one short sentence about the rule practised ("Ügyes! A zebrán mindig nézz balra, jobbra, aztán megint balra!", "Well done! At a zebra crossing always look left, right, then left again!").

**What it teaches:** the real rules of Romanian traffic (driving on the right), from the pedestrian's view first and then the driver's; signs; reasoning at junctions (who goes first); finding a way on a map (left/right, following a route).

## 2. Levels

| | ⭐ Lights and crossings | ⭐⭐ Signs | ⭐⭐⭐ Junctions |
|---|---|---|---|
| Map | small town, 1 screen, ~4 shops | bigger town, gentle scrolling | biggest, with a roundabout |
| On foot | pedestrian light (red man / green man; flashing green = don't start), zebra crossing without a light (stop at the kerb, look left-right-left, wait for cars to stop), never cross between parked cars | pedestrian zone, school zone, bus stop (wait on the pavement) | cycle lane (don't walk on it), railway crossing with barriers |
| By car | traffic light (red stop, amber get ready to stop, green go), stop for people at the zebra | **a "sign school" card introduces each sign before it appears:** STOP, give way, priority road, no entry, one-way street, no left / no right turn, children, parking | roundabout (give way to cars already on it, as signed in Romania; take the 2nd exit), unmarked junction (traffic from the right goes first), pull over for an ambulance |
| Missions | 5: about 3 on foot, 2 by car | 5 | 4, longer routes |

Missions are **generated** from the map (destinations × routes × light timing × which cars come), so they keep changing. Every rule fact will be **checked against the current Romanian Highway Code** (OUG 195/2002 and its regulations) before the lines are written.

## 3. Screens, controls and layout

- **Map screen:** the town fills the stage. The character or car is always visible, and the destination is marked with a soft glow and its picture. The top bar matches the other games (home, progress dots, hear again).
- **Decision prompts are big and few:** at a junction, 2–3 big arrow buttons appear next to the character. At a crossing there is **one "Menjünk!" ("Let's go!") button** plus, on foot, the look-left / look-right action.
- **Controls:**
  - D-pad: pick an arrow, or look left or right.
  - A / Enter: confirm, or go.
  - Touch: tap the arrow or the button.
  - Nothing needs speed or two buttons at once (core input layer, ADR-4).
- **Traffic moves calmly:** a few cars at walking pace, lights that change slowly. Nothing flashes. Amber blinks gently, at a rate safe for the "no flashing" rule.
- Rendering: DOM and SVG (only a handful of things move, ADR-12).

## 4. Art (illustrator agent, original SVG)

- **A sample sheet first (C-S1)**, for the user to choose from:
  - **2–3 options for the guide character**: an animal pedestrian with a backpack and a reflective vest, who also drives the little car.
  - **One finished street corner**: road, zebra crossing, pedestrian light and traffic light, a shop, pavement.
  - Proposed palette and line weight.
- **A tile set:** straight road, curve, T-junction, crossroads, roundabout, zebra crossing, pavement, shop fronts seen from above, parked cars, trees.
- **Road signs:** the Romanian signs, drawn to the official shapes and colours (Vienna Convention). They are public-domain official designs, but each source is checked for its licence and credited (INV-9). They are redrawn to match the game's line style only if that keeps them true to the real sign.
- Sounds: soft engine hum, a gentle beep for the pedestrian light, door chime, celebration. CC0 only (Kenney or similar), no horns or screeches.

## 5. Words (Hungarian; `city.` keys in `lang/hu.json`, each with a voice clip)

- Mission lines (one per destination), rule explanations (one per rule and per mistake), arrival lines, sign names and one-sentence meanings, the sign-school cards.
- Hungarian traffic terms as used in Hungarian-speaking Romania: *zebra / gyalogátkelő, járda, jelzőlámpa, piros, sárga, zöld, elsőbbség, körforgalom, STOP tábla*.
- Every rule line is reviewed for truth (Romanian rules) and wording before clips are made.

## 6. Code structure

- `js/games/city-data.js`: maps (tile grids), shops, signs, rule texts by key.
- `js/games/city-logic.js`, **pure and unit-tested**:
  - route finding on the tile graph;
  - mission generation per level;
  - "is it safe to go now?" (light state, car positions, looked left-right-left);
  - the right-of-way judge for ⭐⭐⭐ (from the right, roundabout, priority road).
- `js/games/city.js`: rendering, animation, input through the core API.
- `css/city.css`.

## 7. Accept (in addition to `docs/PLAN.md` §3)

1. Every level is playable by keyboard, touch and controller, at TV, tablet and desktop sizes (coordinator headless scenarios, including deliberate mistakes at every rule).
2. No mistake ever causes a crash animation, a loss or a time-out. Every mistake gets its one-sentence rule and another try.
3. Each rule taught is backed by a cited article of the Romanian rules (in this document's appendix, added in the C-S2 spike).
4. Missions vary between sessions (generated), and no route is impossible.
5. The look-left-right-left action is required at every uncontrolled crossing on foot, and is explained the first time.

## 8. Build order (for the milestone plan, after this design is approved)

1. **Spikes:**
   - C-S1, the art sample sheet (user picks the guide and approves the style).
   - C-S2, the rules check: the Romanian Highway Code articles for every rule above, the sign list, and the Hungarian terms.
   - C-S3, the road sign sources and licences.
2. Data and logic (routes, missions, the safe-to-go judge), with unit tests. Then the ⭐ lines and clips.
3. Art batch 1 (tiles, ⭐ town, the character on foot and in the car, lights).
4. **The game shell + ⭐** (on foot, then by car). Coordinator scenarios. **Preview for the user.**
5. ⭐⭐ signs and the sign school, then ⭐⭐⭐ junctions, each with art, lines, scenarios and a preview.
6. Offline precache, the kid test, the gate.

## Appendix A: rules check (C-S2, 2026-12-22)

The full notes, with quotes and URLs, are in `docs/spikes/city-rules.md`. They are based on consolidated copies of OUG 195/2002 (as of 14 Mar 2024) and HG 1391/2006 (as of 21 Dec 2020). The official site blocked automated reads, so the coordinator spot-checked HG art. 53, 59, 60, 135(d) and 167(1) in a real browser on legislatie.just.ro (consolidated form of the regulation, DetaliiDocumentAfis/223618) on 2026-12-22: all five match the quoted wording.

Every rule in §2 holds. How the game must say it:

| Rule | What the game says | Basis |
|---|---|---|
| Pedestrian light | red = wait, green = go; **flashing green = don't start**; if already crossing, finish briskly (don't turn back, don't run) | HG 59(2), 60 |
| Zebra without lights | wait at the kerb, cross only at the crossing (**law**); look left-right-left, wait until cars stop (**police advice**: phrased as advice, e.g. "Mindig nézz…") | OUG 72(2)–(3), HG 167(1)(c); Poliția Română children's booklet |
| Between parked cars | don't cross there (police advice; in law only "cross at permitted places") | HG 167(1)(d); police leaflet |
| Car light | red = stop; **amber = stop if you can safely** (not "get ready"); red + amber = still wait | HG 53(1); OUG 30(3)(c) |
| Car at the zebra | stop for people crossing on your side; stopping to let people cross is always good; never claim a duty for someone on the far pavement | HG 135(h) |
| Pedestrian zone | for people on foot; cars only to reach a home there, at walking pace (never say "cars are never allowed") | HG 159 |
| Children sign | drivers slow down (30 km/h, 07–22 h); no special pedestrian rule | HG 123(h) |
| Bus stop | wait on the pavement (advice); don't cross in front of or behind a standing bus (law) | HG 167(1)(b) |
| Cycle lane | don't walk on it | HG 167(1)(g), 160(3) |
| Railway barriers | never cross when the barriers are down or moving, or the lights flash | HG 167(1)(f), 136(2) |
| Roundabout | cars already on it go first (**law in Romania**); "take the 2nd exit" is the mission, not a rule | OUG 57(4), HG 135(d) |
| Unmarked junction | from the right goes first: **only between two equal streets without a tram** (the game's ⭐⭐⭐ map is built so that holds) | OUG 57(1) |
| Ambulance | with blue lights **and** siren: give way, pull over; on foot, don't start crossing | OUG 32(1)(b), 61(1); HG 130, 167(1)(a) |

What the game must never say wrongly:
- There is **no legal minimum age** for walking alone.
- No cycling on the road under 14.
- Children up to 135 cm sit in a child seat in the car, so the guide's car has one if the guide is a child-like character.
- Without a pavement, people walk on the left, facing traffic.

Signs:
- Romanian **give way** has a very thick red border with a small white centre, and is drawn that way.
- **Pedestrian zone** is a white panel with a blue disc.
- **One-way** uses the plain blue square with the white arrow (no "SENS UNIC" text plate: no text in the game's art).
- Official sign names are used only in the parent notes, never in the art. The sign codes are Wikimedia file codes, not official ones.

Hungarian words: the standard terms *zebra, járda, járdaszegély, közlekedési lámpa, elsőbbség, körforgalom, egyirányú utca, kerékpársáv, vasúti átjáró, buszmegálló, mentőautó*. The family's everyday words (e.g. *trotuár*, *szemafor*) are to be asked of the user.

## Decided at approval (2026-12-22)

1. **Name: *Közlekedj okosan!*** ("Travel smart!").
2. **The guide character:** after the C-S1 sheet the user asked for **all three at random**: the bear cub, the bunny and the squirrel (2026-12-22). Each mission picks one of the three at random (amended 2026-12-22 after the first preview: repeats allowed, Appendix C). All three need every pose (on foot ahead / look left / look right, in the car, portrait).
3. **Style approved** from the C-S1 corner (2026-12-22): `docs/spikes/city-art/style.md` is binding (120-unit tiles, ink outline, lights drawn standing up so their state is readable).
4. **Words:** standard *járda* and *(közlekedési) lámpa*, as the kids use at home.
5. **Road signs** (C-S3, user "Yes" 2026-12-22): the Romanian signs from Wikimedia Commons in `docs/spikes/city-signs/`, used unchanged (only editor metadata stripped), each author credited in `CREDITS.md`. No "priority to the right" sign exists in Romania: junction lessons use A34 (black X) or no sign.

## Appendix B: ⭐ content for wave 2 (coordinator, 2026-12-22, within the envelope)

The shared contract for C-T1 (data + logic), C-A1 (art batch 1) and C-T2 (lines + clips). Changing a key, a place or a rule id here means changing all three.

### B1. Places (⭐ town)

| id | Hungarian (for lines) | Building art | Bubble icon |
|---|---|---|---|
| `home` | haza / otthon | `house-home` (family house with a garage door) | `icon-home` |
| `bakery` | pékség | `shop-bakery` (as in the C-S1 corner) | `icon-bakery` (bread) |
| `greengrocer` | zöldséges | `shop-greengrocer` (crates of fruit and vegetables under the awning) | `icon-greengrocer` (apple + carrot) |
| `library` | könyvtár | `shop-library` (book above the door, columns) | `icon-library` (open book) |
| `playground` | játszótér | `playground` (fenced, slide + swing + sandpit, seen from above) | `icon-playground` (slide) |

### B2. The ⭐ town map (C-T1 designs it, C-A2 draws its ground)

- One screen, **16×9 tiles** of 120 units (style §5). Right-hand traffic. Roads 2 tiles wide (one lane each way), pavement 1 tile along every road.
- **One crossroads with car lights** (all four approaches), **one mid-block crossing with pedestrian lights** (and car lights for the cars on that road), **at least one zebra without lights**, and **one stretch where cars are parked along the kerb** (on a parking strip/bay, so lanes stay free): there the route offers a tempting short cut straight across between the parked cars.
- Every place has a **door tile** on a pavement; `home` also has a **driveway** to the road; each place has a spot where the car stops (a parking bay or the kerb lane in front).
- Pedestrians walk only on pavements and cross only at crossings. Cars drive only in the right-hand lane of their direction.
- Where possible the guide crosses **facing up** (from the lower pavement), so the guide's left is the screen's left (style §4).

### B3. Rule ids (logic → lines)

| rule id | when | mistake line key | arrival recap key |
|---|---|---|---|
| `foot-red` | on foot, go pressed at the red man | `city.err.foot.red` | `city.done.light` |
| `foot-flash` | on foot, go pressed while the green man fades (flashing) | `city.err.foot.flash` | `city.done.light` |
| `foot-nolook` | zebra without lights, go pressed before left-right-left | `city.err.foot.nolook` | `city.done.zebra` |
| `foot-car` | zebra, go pressed while a car is moving close | `city.err.foot.car` | `city.done.zebra` |
| `foot-parked` | the short-cut arrow between parked cars was chosen | `city.err.foot.parked` | `city.done.parked` |
| `car-red` | car at red | `city.err.car.red` | `city.done.carlight` |
| `car-redamber` | car at red + amber | `city.err.car.redamber` | `city.done.carlight` |
| `car-amber` | car at amber (stopped at the line) | `city.err.car.amber` | `city.done.carlight` |
| `car-zebra` | car at a zebra while a pedestrian is on it or stepping onto it | `city.err.car.zebra` | `city.done.carzebra` |
| `way` | at a junction, a way that is not on a shortest route | `city.err.way` | (none) |

Light cycle (Romania, HG 52–53; OUG 30(3)): car light red → red + amber → green → amber → red. Pedestrian light red → green → green fading ("flashing") → red. Going is right only at car green, pedestrian steady green, or at a zebra after left-right-left with no car moving close.

### B4. ⭐ lines (C-T2 records exactly these; keys under `city.` in `lang/hu.json`)

| key | line |
|---|---|
| `city.name` | Közlekedj okosan! |
| `city.intro` | Szia! Ma bejárjuk a várost. Megmutatom, hogyan közlekedünk okosan és biztonságosan. |
| `city.foot` | Most gyalog megyünk. A járdán sétálunk. |
| `city.car` | Most autóval megyünk. Becsatoljuk a biztonsági övet, és indulunk! |
| `city.go.home` | Menjünk haza! |
| `city.go.bakery` | Menjünk el a pékségbe! |
| `city.go.greengrocer` | Menjünk el a zöldségeshez! |
| `city.go.library` | Menjünk el a könyvtárba! |
| `city.go.playground` | Menjünk el a játszótérre! |
| `city.ask.way` | Merre menjünk? |
| `city.ask.zebra` | Zebrához értünk. Mielőtt átmegyünk, nézz balra, jobbra, aztán megint balra! |
| `city.ask.zebra.short` | Zebra! Nézz körül, aztán indulhatunk. |
| `city.ask.footlight` | Itt lámpa van. Figyeld a lámpát: a zöld emberkénél mehetünk. |
| `city.ask.carlight` | Lámpához értünk. Figyeld a lámpát! |
| `city.ask.carzebra` | Valaki át akar menni a zebrán. Megvárjuk, amíg átér. |
| `city.look.car` | Jön egy autó! Megvárjuk, amíg elmegy. |
| `city.look.clear` | Szabad az út. Mehetünk! |
| `city.ok.go` | Mehetünk! |
| `city.err.foot.red` | Piros a lámpa: várunk, amíg zöld lesz. |
| `city.err.foot.flash` | Villog a zöld emberke: már nem indulunk el. Megvárjuk a következő zöldet. |
| `city.err.foot.nolook` | Előbb nézz balra, jobbra, aztán megint balra! |
| `city.err.foot.car` | Jön egy autó. Várjunk, amíg elmegy, aztán nézzünk körül újra! |
| `city.err.foot.parked` | A parkoló autók között nem megyünk át, mert ott nem látnak minket az autósok. Keressünk zebrát! |
| `city.err.car.red` | Piros a lámpa: megállunk, és várunk, amíg zöld lesz. |
| `city.err.car.redamber` | Piros és sárga: mindjárt zöld lesz, de még várunk. |
| `city.err.car.amber` | Sárga a lámpa: ilyenkor megállunk, ha még meg tudunk állni. |
| `city.err.car.zebra` | Valaki a zebrán megy át. Megvárjuk, amíg átér. |
| `city.err.way` | Arra messzebb van. Nézd, hol ragyog a cél! |
| `city.done.light` | Ügyes! Csak a zöld emberkénél megyünk át. |
| `city.done.zebra` | Ügyes! A zebrán mindig nézz balra, jobbra, aztán megint balra! |
| `city.done.parked` | Ügyes! Zebrán mentünk át, nem a parkoló autók között. |
| `city.done.carlight` | Ügyes! Pirosnál megálltunk, és csak zöldnél indultunk el. |
| `city.done.carzebra` | Ügyes! Megálltunk, hogy a gyalogos biztonságban átérjen. |
| `city.done.plain` | Megérkeztünk! |
| `city.end` | Nagyon ügyesen közlekedtél! Mindenhova biztonságosan eljutottunk. |

Notes: `city.ask.zebra` is said at the first zebra of the session, `city.ask.zebra.short` after that. Every line is true per Appendix A (amber = stop if you still can, HG 53(1); flashing green = don't start, HG 60; zebra advice phrased as what we do). The arrival line is the recap of the rule met on that mission (the first mistake's rule if there was one, otherwise the main crossing on the route), else `city.done.plain`.

## Appendix C: after the first preview (C-U1 findings, coordinator, 2026-12-22)

User feedback on the v11/v12 previews and their decisions:
- v11: the top-down animals "look a bit wonky" → redrawn upright (C-A3). Guide choice: "It could be random. I don't care if it's twice in a row" (replaces item 2's "never twice in a row"; done in C-T6).
- v12: the front-facing figure "only looks at the screen and proceeds to go backwards" → the guide needs **front, back and side views** (C1). "All the tasks repeat … Can we make it more random where the mascot needs to go?" (only 24 distinct sessions) → **four new places** and **varied starting points** (C2–C4). User: "The ideas are ok. Proceed" (2026-12-22), with the coordinator's proposed words *iskola, óvoda, posta, nagymama*.

### C1. The guide in four directions (C-A4 draws, C-T9 uses)
- Files per animal (`bear`, `bunny`, `squirrel`), all `viewBox 0 0 120 120`, feet at the same height as the existing upright front view, same size and style:
  - `guide-<a>-map.svg` (exists): **front**, used walking **down** the screen and standing still facing the viewer.
  - `guide-<a>-map-back.svg` (new): **back**, walking **up**: back of the head with ears, backpack big and central, vest visible at the sides, no face.
  - `guide-<a>-map-side.svg` (new): **side profile facing right**, walking **right**; the code mirrors it (`scaleX(-1)`) for walking left. Snout, eye, one ear in profile, backpack on the back (left side of the drawing), vest, one arm and two feet.
- Ids in every view: `guide-feet` (walking motion), `guide-arm-left`/`guide-arm-right` where visible, `guide-backpack`.
- **Looking at the kerb turns the whole figure** toward the street being checked: side view facing that screen direction on an east–west road; front (down) or back (up) view at z1 on the north–south road. The face slide of C-T6 is retired.

### C2. Four new places (C-T7 defines them, C-A5 draws them)
They replace the four filler plots (`FILLERS` in `city-data.js`). C-T7 decides the exact door tiles, door sides and car stops by the B2 rules (door on a pavement, car stop in a kerb lane clear of every crossing and stop line) and changes the ground map if a door needs pavement (C-A5 then redraws the ground).

| id | Hungarian | Plot now | Building art | Bubble icon |
|---|---|---|---|---|
| `school` | iskola | flats at (3,0), 2×2 | `school` (+ `school-n`): a bigger building with a clock or bell, many windows | `icon-school` (school bag) |
| `kindergarten` | óvoda | flats at (3,7), 2×2 | `kindergarten` (+ `-n`): small, colourful, low fence, sun or toy on the wall | `icon-kindergarten` (building blocks) |
| `post` | posta | flats at (12,1), 2×2 | `post-office` (+ `-n`): post horn sign, yellow letterbox by the door | `icon-post` (envelope) |
| `grandma` | nagymama | house at (14,1), 2×2 | `house-grandma` (+ `-n`): cosy cottage, flowers, bench | `icon-grandma` (glasses + heart, or a cake) |

The town keeps every crossing, light, parked car and the short cut. Trees may move if a door or pavement needs the tile.

### C3. Varied starts (C-T7)
- The foot chain starts at **home, school, kindergarten or grandma** (random); the first spoken line names the start when it is not home (C4). The car missions still start on home's driveway (the car lives there).
- Destinations: any place except the current one and the previous destination; the coverage rule (every ⭐ lesson met in a session) still holds.
- Variety target, tested: at least **200 distinct sessions in 2000** generated (was 24), every place appears as a destination, and every start appears.

### C4. New lines (C-T9 records exactly these; keys under `city.`)

| Key | Hungarian |
|---|---|
| `city.go.school` | Menjünk el az iskolába! |
| `city.go.kindergarten` | Menjünk el az óvodába! |
| `city.go.post` | Menjünk el a postára! |
| `city.go.grandma` | Menjünk el nagymamához! |
| `city.from.school` | Most az iskolánál vagyunk. |
| `city.from.kindergarten` | Most az óvodánál vagyunk. |
| `city.from.grandma` | Most nagymamánál vagyunk. |

Order at the start of a session that does not begin at home: `city.intro`, `city.from.<start>`, `city.foot`, `city.go.<to>`.
