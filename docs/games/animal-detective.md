# 🐾 Ki járt itt? (Animal Detective): design

Status: **v1 draft, waiting for the user's approval.** Expands `docs/PLAN.md` §3, game 8. Milestone 3, branch `game/3-animal-detective`. Game id `animals`; files `js/games/animals*.js`, `css/animals.css`, `assets/animals/`; text keys `an.*`.

Decided by the user (2026-12-16):
- Animal Detective is next. The Robot Factory is lowest priority because it overlaps with a coding app the kids already have.
- A **puppy detective** with a magnifying glass is the one mascot. **Real animal sounds** with a clear licence. Name **Ki járt itt?** ("Who was here?").
- **The choices are always close relatives.** A dove's call comes only with other birds; a bear's print comes only with other paws.
- **No lowering the bar for the younger child** (she is very perceptive). The game must be hard enough that they learn, and deep enough that they **still want to open it next year**.

So replay value comes from **a big pool (62 animals), many clue kinds and look-alike choices**. Nothing is saved between sessions (no progress, unlocks or scores: invariant 4).

---

## 1. What the child does

**One session = a few cases** (⭐ 6, ⭐⭐ 5, ⭐⭐⭐ 4), then the celebration: about 4–5 minutes.

Each case:

1. **The clue** 🔍: the puppy says "Valaki járt itt! Ki lehetett?" ("Someone was here! Who could it be?") and shows the clue in its speech bubble (a footprint, a feather, a shadow…) or plays it (a sound). The clue can be heard or seen again at any time (Y / R / 👂, or tapping the clue).
2. **The suspects**: 3 or 4 big animal cards on the bottom row, all from **the same family**. The child moves between them and picks one.
3. **Not that one: a lesson about the difference.** The wrong animal is named, and the puppy says **its own trait for this kind of clue**: "Ez a hiúz. A macskafélék behúzzák a karmukat, ezért a nyomukon nincs karomnyom. Nézd meg újra!" ("That's the lynx. Cats pull their claws in, so their prints have no claw marks. Look again!"). That card gently dims; the child tries again. No limit, no counting.
4. **Solved** ✨: the animal steps out into its home (forest, farm, sea…) in a small reveal scene, the puppy wags, and says **one surprising, true fact** about it.

**What it teaches:** observing and comparing (sounds, prints, patterns); grouping animals into families and noticing what makes members different; habitats, food and day/night life; animals of Romania and the Carpathians alongside farm and faraway animals; reasoning from several clues (⭐⭐⭐: each clue rules some suspects out).

## 2. Levels

| | ⭐ | ⭐⭐ | ⭐⭐⭐ |
|---|---|---|---|
| Cases per session | 6 | 5 | 4 |
| Clue | **1 clue: a sound or a shadow** (silhouette) | **1 clue: a footprint, fur/feather/scale close-up, home/nest, or food** | **2–3 clues of different kinds**, shown one after another in a clue strip; any kind, plus **where it lives** and **day or night** |
| Suspects | 3, same family | 4, same family | 4, same family; the first clue alone fits at least 2 of them, and each later clue rules out at least one more |
| Wrong pick | that animal's own trait for this clue kind, then "Nézd meg újra!" | same | the hint names a clue that animal does **not** fit ("A róka nem éjjel…" style, from the clue lines) |
| Help | after 2 wrong picks in a row, the clue is played/pulsed again | after 3 | after 3 |

**The one rule for choosing suspects** (pure logic, tested): the target plus animals **from the same family whose value for this clue differs** from the target's, so exactly one card fits. At ⭐⭐⭐, the clue sequence is built so that the target is the only animal that fits *all* clues, while at least two fit the first clue.

Families are look-alike groups (§3). The same family appears with different clue kinds at different levels, so the kids meet the same animals from new angles.

## 3. The animals (62) and their families

Columns: **sound** = a real recording is needed (⭐ sound clue). **foot** = footprint type (⭐⭐). **cover** = fur/feather/scale close-up (⭐⭐). **home** = nest/burrow/den (⭐⭐). **food** = the food picture (⭐⭐). **where** (⭐⭐⭐): farm, forest, mountains, river, sea, polar, jungle, savanna, village. **time**: day / night (⭐⭐⭐). Every animal has a **shadow**.

### Farm and home (14)

| id | Hungarian | family | sound | foot | cover | home | food | where | time | fact (gist) |
|---|---|---|---|---|---|---|---|---|---|---|
| cow | tehén | hooves | moo | cloven hoof | brown-white patches | barn | grass | farm | day | Its stomach has four parts, and it chews its food twice. |
| horse | ló | hooves | neigh | single hoof | — | stable | hay | farm | day | It can sleep standing up. |
| donkey | szamár | hooves | bray | small single hoof | — | stable | hay | farm | day | Its long ears hear far and help it stay cool. |
| sheep | juh | hooves | baa | cloven hoof | curly wool | barn | grass | farm | day | Its wool keeps growing, so it needs a haircut every year. |
| goat | kecske | hooves | bleat | cloven hoof | — | barn | leaves | farm | day | Its pupils are rectangles, so it sees almost all around. |
| pig | disznó | hooves | oink | cloven hoof with dewclaws | bristly pink skin | sty | everything | farm | day | It rolls in mud to cool off, because it can hardly sweat. |
| dog | kutya | dog family | bark | paw with claw marks | — | kennel | meat and bones | village | day | Its nose print is unique, like our fingerprints. |
| cat | macska | cat family | meow | paw without claw marks | striped tabby fur | house | mouse | village | night | Its whiskers measure whether it fits through a gap. |
| rabbit | házinyúl | small mammals | — | long hind feet | soft fur | hutch | carrot | farm | day | Its front teeth never stop growing. |
| rooster | kakas | farm birds | crow | three-toed bird foot | shiny tail feathers | henhouse | grain | farm | day | It crows in the morning, but also during the day. |
| hen | tyúk | farm birds | cluck | three-toed bird foot | brown feathers | henhouse, egg | grain | farm | day | A good laying hen lays almost one egg a day. |
| duck | kacsa | farm birds | quack | webbed foot | waterproof feathers | nest by water, greenish egg | water plants | river | day | Its feathers are oiled, so water rolls off them. |
| goose | liba | farm birds | honk | big webbed foot | white feathers | nest, big egg | grass | farm | day | Wild geese fly in a V shape. |
| turkey | pulyka | farm birds | gobble | big three-toed foot | fan of tail feathers | — | grain | farm | day | The skin flap on its beak changes colour with its mood. |

### Wild birds of Romania (11)

| id | Hungarian | family | sound | foot | cover | home | food | where | time | fact (gist) |
|---|---|---|---|---|---|---|---|---|---|---|
| dove | galamb | wild birds | coo | bird foot | grey feathers | — | seeds | village | day | Pigeons find their way home from very far away. |
| cuckoo | kakukk | wild birds | cuckoo call | bird foot (two toes forward, two back) | barred feathers | egg in another bird's nest | caterpillars | forest | day | It lays its eggs in other birds' nests. |
| owl | macskabagoly | wild birds | hoot | feathered foot | soft brown feathers | tree hole | mouse | forest | night | It flies without a sound and can turn its head very far round. |
| crow | dolmányos varjú | wild birds | caw | bird foot | grey-black feathers | — | everything | village | day | Crows are very clever and can use sticks as tools. |
| magpie | szarka | wild birds | chatter | bird foot | black-white feathers | domed nest | everything | village | day | It recognises itself in a mirror. |
| woodpecker | harkály | wild birds | drumming | two toes forward, two back | black-white-red feathers | hole in a tree | insects | forest | day | It drums on trees to find insects and to call. |
| stork | gólya | wild birds | bill clattering | long-toed foot | white-black feathers | big nest on a pole or roof | frog | village | day | It barely has a voice and clatters its bill instead; it spends winter in Africa. |
| swallow | füsti fecske | wild birds | twitter | tiny foot | blue-black feathers | mud nest under the eaves | insects | village | day | It catches insects while flying and flies to Africa for winter. |
| eagle | rétisas | wild birds | call | big foot with talons | brown feathers | huge nest | fish | river | day | It is one of Europe's biggest eagles and nests in the Danube Delta. |
| heron | szürke gém | wild birds | croak | long-toed foot | grey feathers | nest in a tree colony | fish | river | day | It stands perfectly still in the water, waiting for a fish. |
| sparrow | házi veréb | wild birds | chirp | tiny foot | brown streaked feathers | nest in a wall hole | seeds | village | day | It bathes in dust to keep its feathers clean. |

### Forest, mountain and river animals of Romania (17)

| id | Hungarian | family | sound | foot | cover | home | food | where | time | fact (gist) |
|---|---|---|---|---|---|---|---|---|---|---|
| bear | barnamedve | paws | growl | wide five-toed paw with long claws | thick brown fur | winter den | honey and berries | forest | — | Romania has more brown bears than any other country in Europe outside Russia; in winter it sleeps in a den. |
| wolf | farkas | dog family | howl | big paw with claw marks | grey fur | den | meat | forest | night | Wolves live in a family pack and howl to call each other. |
| jackal | aranysakál | dog family | yipping howl | small paw with claw marks | golden-grey fur | den | everything | river | night | Jackals howl together, like a choir. |
| fox | vörös róka | dog family | bark-scream | small oval paw with claw marks | red fur, white tail tip | burrow | mouse | forest | night | It hears a mouse under the snow and jumps on it. |
| lynx | hiúz | cat family | — | round paw without claw marks | spotted fur | — | hare | mountains | night | It has tufts on its ears, and its big furry paws work like snowshoes. |
| red-deer | gímszarvas | hooves | autumn roar | big cloven hoof | brown fur | — | grass | forest | day | The stag grows new antlers every year; in autumn it roars. |
| roe-deer | őz | hooves | bark | small cloven hoof | fawn with white spots | — | leaves | forest | day | The fawn has white spots so it can hide in the sunny grass. |
| chamois | zerge | hooves | whistle | split hoof that grips rock | — | — | grass | mountains | day | It jumps on steep Carpathian rocks; its hooves grip like rubber. |
| boar | vaddisznó | hooves | grunt | cloven hoof with dewclaws | piglet with stripes | — | acorns | forest | night | Its piglets are striped, and it digs with its snout. |
| squirrel | mókus | small mammals | chatter | tiny paw | red fur, bushy tail | drey (twig nest) | nuts | forest | day | It buries nuts, forgets some, and new trees grow from them. |
| hedgehog | sün | small mammals | snuffle | tiny five-toed paw | spines | leaf nest | insects | village | night | It has thousands of spines and sleeps through winter. |
| badger | borz | paws | — | wide paw with long claws | black-white striped face | big burrow | worms | forest | night | Its burrows can be used by the family for many years. |
| beaver | hód | small mammals | — | webbed hind foot | brown fur, flat tail | lodge of sticks | tree bark | river | night | It builds dams; its front teeth are orange and very strong. |
| hare | mezei nyúl | small mammals | — | long hind feet | brown fur | hollow in a field | grass | farm | night | Baby hares are born with fur and open eyes, unlike rabbits. |
| bat | denevér | small mammals | — | — | — | cave | insects | village | night | It is the only mammal that can truly fly; it finds its way by echoes. |
| otter | vidra | paws | whistle | webbed five-toed paw | sleek wet fur | riverbank burrow | fish | river | night | It closes its ears and nose under water. |
| frog | béka | water animals | croak | webbed foot | smooth green skin | frogspawn | insects | river | night | It starts life as a tadpole. |

### Sea (6)

| id | Hungarian | family | sound | foot | cover | home | food | where | time | fact (gist) |
|---|---|---|---|---|---|---|---|---|---|---|
| dolphin | delfin | sea animals | clicks and whistles | — | smooth grey skin | — | fish | sea | day | It breathes air through a hole on its head and sleeps with half its brain. |
| whale | kék bálna | sea animals | whale song | — | — | — | krill | sea | day | The blue whale is the biggest animal that has ever lived. |
| seal | fóka | sea animals | bark | flipper | spotted grey fur | — | fish | sea | day | It feels fish in dark water with its whiskers. |
| shark | cápa | sea animals | — | — | rough skin | — | fish | sea | day | It grows new teeth all its life. |
| octopus | polip | sea animals | — | — | — | — | crab | sea | night | It has three hearts and blue blood. |
| sea-turtle | tengeri teknős | sea animals | — | flipper tracks in sand | shell | eggs buried in sand | jellyfish | sea | day | It comes back to lay eggs on the kind of beach where it hatched. |

### Cold lands (5)

| id | Hungarian | family | sound | foot | cover | home | food | where | time | fact (gist) |
|---|---|---|---|---|---|---|---|---|---|---|
| polar-bear | jegesmedve | paws | growl | huge furry paw | white fur | snow den | seal | polar | day | Under its white fur, its skin is black. |
| penguin | pingvin | sea animals | trumpeting | webbed foot | black-white feathers | egg on the father's feet | fish | polar | day | It cannot fly, but it swims fast; the emperor penguin father keeps the egg warm on his feet. |
| walrus | rozmár | sea animals | bellow | flipper | wrinkly skin | — | clams | polar | day | It uses its tusks to pull itself up onto the ice. |
| reindeer | rénszarvas | hooves | grunt | wide cloven hoof | thick grey-brown fur | — | lichen | polar | day | Both the males and the females grow antlers. |
| arctic-fox | sarki róka | dog family | bark | furry paw | white winter fur | burrow | lemming | polar | day | Its fur is brown in summer and turns white in winter. |

### Faraway warm lands (9)

| id | Hungarian | family | sound | foot | cover | home | food | where | time | fact (gist) |
|---|---|---|---|---|---|---|---|---|---|---|
| elephant | elefánt | big animals | trumpet | huge round footprint | wrinkly grey skin | — | leaves and grass | savanna | day | Its trunk has tens of thousands of muscles. |
| lion | oroszlán | cat family | roar | big paw without claw marks | golden fur and mane | — | meat | savanna | night | Lions live in groups, and a roar can be heard kilometres away. |
| tiger | tigris | cat family | chuff | big paw without claw marks | orange fur with black stripes | — | meat | jungle | night | Even its skin is striped, and no two tigers have the same stripes. |
| giraffe | zsiráf | big animals | — | big cloven hoof | brown patches | — | high leaves | savanna | day | Its neck has as many bones as ours: seven. |
| zebra | zebra | big animals | bark-whinny | single hoof | black-white stripes | — | grass | savanna | day | Every zebra's stripes are different. |
| hippo | víziló | big animals | grunt | four-toed print | thick grey skin | — | grass | river | night | It can't really swim; it walks along the river bottom. |
| monkey | majom | jungle animals | hoots | hand-like foot | — | — | bananas | jungle | day | Some monkeys hold on with their tail like a fifth hand. |
| parrot | papagáj | jungle animals | squawk | two toes forward, two back | bright red-blue feathers | tree hole | fruit and nuts | jungle | day | Some parrots can copy words they hear. |
| crocodile | krokodil | jungle animals | — | clawed track with tail line | bumpy scales | eggs in a nest mound | fish | river | night | It cannot stick its tongue out. |

(Snake, mole, wildcat and peacock were considered; left out to keep the art manageable. Easy to add later.)

**Families (look-alike groups for the suspects):** farm birds (5) · wild birds (11) · hooves (11) · dog family (5) · cat family (4) · paws (bear, badger, otter, polar bear) · small mammals (6) · sea animals (8) · big animals (4) · jungle animals (3) · water animals (frog). Small families borrow from the closest one (paws + dog family + cat family make one "paws" pool of 13 for footprints, as the user asked; the frog joins the river/sea pool). Every clue kind used at a level needs, for each target, at least 2 (⭐) or 3 (⭐⭐, ⭐⭐⭐) family members with a *different* value: the logic tests check this for every animal and clue.

**Day or night** is used only where it is clear-cut (a bear, for example, is active both by day and by night, so it has none).

**Sounds** (⭐): about 45 animals have a "sound" above. Each needs a recording under CC0, public domain, CC BY or CC BY-SA (never NC/ND or "personal use"). Likely sources: Wikimedia Commons, Freesound (CC0/CC BY filter), xeno-canto (birds; only the CC BY / CC BY-SA ones). Animals without a usable recording simply don't get the sound clue; the ⭐ shadow clue covers them. The user sees the final list with licences before anything ships.

## 4. Screens, controls and layout

- **Top left:** the puppy detective with its speech bubble; the bubble holds the clue picture (⭐⭐⭐: the **clue strip**, 2–3 clue cards in a row, each tappable to hear it again).
- **Bottom:** the suspects, 3 or 4 big animal cards (≥ 12% of screen height, as large as fits), in a row on TV/desktop, a 2×2 grid on tablet portrait.
- **Reveal:** the animal's home scene fills the stage, the animal walks or hops in, the fact plays, then "next".

| Phase | Move | Choose | Hear again |
|---|---|---|---|
| Clue | — | — | the clue |
| Suspects | between the cards | accuse this one | the clue (⭐⭐⭐: all clues) |
| Reveal | — | next | the fact |

Touch: tap a card. No dragging. A dimmed (already ruled out) card stays focusable but is skipped by the move order, as in the lab.

## 5. Art (illustrator agent, original SVG)

> **Changed 2026-12-16 by the user's decision ("Your proposal is accepted"):** the **animals are real photos**, not drawings: the suspect card portraits (`assets/animals/photo/<id>.jpg`), the reveal (a photo of the animal in its home, replacing the drawn scene where a good one exists), and the **covers** (fur/feather/scale close-ups) where a sharp photo exists, else drawn. Photos come from Wikimedia Commons (CC0, PD, CC BY, CC BY-SA, no login), are cropped to one uniform card framing, each credited per file, and the user approves a photo sheet before any is used (nothing hunting, eating or injured; no people). **Drawn** in the approved A-S1 style: the puppy detective, the **shadows** (drawn silhouettes, deliberately not traced from the photo's pose, so the child recognises the shape, not the outline), **footprints** (all on the same mud; snow only for polar animals), homes, foods, time/place cards. A-S1 style notes stand for all drawn art. The table below is the original all-drawn plan; read "animal/<id>.svg" as superseded by the photo, and "shadow" as drawn directly, not generated.

The lab's approved style is the baseline (ink outline, flat fills, one shade tone, round friendly shapes, cute faces), adapted for animals: **friendly but true to the animal**, so a wolf is recognisably a wolf, not a dog; proportions, ears, tails and markings right, since telling look-alikes apart is the point. A short style spike (the puppy, 3 sample animals, 2 footprints, 1 reveal) comes first for the user's approval.

| Path | What | viewBox |
|---|---|---|
| `assets/animals/scene/<where>.svg` | 9 home scenes (farm, forest, mountains, river, sea, polar, jungle, savanna, village) | 0 0 1200 800 |
| `assets/animals/puppy.svg`, `puppy-happy.svg` | the mascot | 0 0 400 400 |
| `assets/animals/animal/<id>.svg` | each animal, card portrait, standing | 0 0 400 400 |
| `assets/animals/shadow/<id>.svg` | each silhouette (generated from the animal file by a tool, so it always matches) | 0 0 400 400 |
| `assets/animals/foot/<id>.svg` | footprints (a pair or short trail) in mud/snow/sand | 0 0 400 300 |
| `assets/animals/cover/<id>.svg` | fur/feather/scale close-up in a round "magnifier" frame | 0 0 400 300 |
| `assets/animals/home/<id>.svg` | nest, burrow, den, egg | 0 0 400 300 |
| `assets/animals/food/<food>.svg` | shared food pictures (grass, nuts, fish, mouse, honey…) | 0 0 400 300 |
| `assets/animals/time/day.svg`, `night.svg`; `where/<where>.svg` | the ⭐⭐⭐ clue cards for time and place | 0 0 400 300 |

About 62 animals + 62 shadows (generated) + ~50 footprints + ~45 covers + ~30 homes + ~25 foods + 9 scenes + 11 clue cards. Drawn in batches by level, each with a preview sheet the coordinator reviews.

**Sound files:** `assets/animals/sound/<id>.m4a` (trimmed, mono, quiet-normalised, a few seconds), each credited in `CREDITS.md` with its source, author and licence.

## 6. Words (Hungarian; `an.` keys in `lang/hu.json`, each with a voice clip)

- Flow: `an.name` ("Ki járt itt?"), `an.intro`, `an.case` ("Valaki járt itt! Ki lehetett?"), `an.look-again` ("Nézd meg újra!"), `an.listen-again`, `an.solved` ("Megvan!"), per clue kind a short lead-in (`an.clue.sound` "Hallgasd!", `an.clue.foot` "Nézd ezt a nyomot!", …).
- Per animal `<id>`: `an.animal.<id>` (the name), `an.fact.<id>`, and `an.trait.<id>.<kind>` for every clue kind the animal has (spoken when it is picked wrongly: "Ez a hiúz. A macskafélék behúzzák a karmukat…").
- ⭐⭐⭐ clue lines per value: `an.where.<where>` ("Az erdőben él."), `an.time.day` / `an.time.night`, `an.food.<food>` ("Diót eszik."), and the matching "not" lines for the hint (`an.not.where.<where>`…), or a shared pattern if the lines read naturally.
- Roughly 450 lines. Facts are checked against reliable sources before recording; nothing frightening (no hunting scenes, no "dangerous animal" framing).

## 7. Code structure

| File | Contents | Tested |
|---|---|---|
| `js/games/animals-data.js` | `LEVELS`; the 62 animals as data (family, and per clue kind its value + asset + trait key); foods, places | via logic tests |
| `js/games/animals-logic.js` | Pure: `pickCases(level, rng)` (distinct targets, varied families and clue kinds), `suspects(target, kind, level, rng)` (same family, different value), `buildCase(target, level, rng)` (⭐⭐⭐ clue sequence: ≥2 fit the first clue, only the target fits all), `judge(case, animal)` → right / ruled out by which clue + line key | `tests/games/animals.test.js`: every animal × kind has enough suspects; every generated ⭐⭐⭐ case has a unique answer; no repeats in a session |
| `js/games/animals.js` | rendering and flow, core API only; clue playback (sounds through the core audio API), reveal | coordinator headless scenarios |
| `css/animals.css` | tokens only | screenshots |

## 8. Accept (in addition to `docs/PLAN.md` §3)

1. All three levels play with controller, keyboard and touch; every case has exactly one fitting suspect; wrong picks teach the difference and never fail.
2. Suspects are always from the same family; ⭐⭐⭐ cases are generated with a unique answer (tested over many seeds).
3. Every animal has a reveal with a true, checked fact; every sound has a recorded licence the user saw.
4. Art follows the approved style; animals are recognisable as themselves; headless screenshots at TV, tablet and desktop reviewed against the UI quality bar.
5. Coordinator headless scenarios pass for every level, including wrong picks and a ⭐⭐⭐ case.
6. The user plays it, then the kid test; findings fixed or accepted.

## 9. Build order (for the milestone plan, after this design is approved)

1. **Spikes, in parallel:** the art style spike (puppy + 3 animals + 2 footprints + 1 reveal) for the user's approval; **sound sourcing** (find and licence-check recordings, list for the user).
2. Data and logic with tests (all 62 animals, families, clue values), and the Hungarian lines with clips.
3. Art in batches: ⭐ (animals + shadows), ⭐⭐ (prints, covers, homes, foods), ⭐⭐⭐ (places, time, scenes).
4. The game, level by level, each verified headless and offered as a preview.
