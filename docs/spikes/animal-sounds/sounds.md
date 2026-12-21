# Animal sounds: sourcing spike (task A-S2, milestone 3, "Ki járt itt?")

Research only. Nothing was downloaded into the repo. Date of research: 2026-12-16.

**Important limit:** nobody (including this spike) has *listened* to these files. Licence, author, length and species come from the Wikimedia Commons file pages (read via page and API) or the source site. "Quality" notes come from the uploaders' own descriptions. **Every pick must be auditioned by a person before it is trimmed and shipped** (clean? the right call? calm enough for a 5-year-old?).

## 1. Summary

The design lists **51 animals with a sound** (farm 13, wild birds 11, forest 12, sea 3, cold 5, faraway 7).

| Result | Count | Animals |
|---|---|---|
| **Usable, correct species or a faithful equivalent** | **38** | cow, horse, donkey, sheep, goat, pig, dog, cat, rooster, hen, duck, goose, dove, cuckoo, owl, crow, magpie, woodpecker, stork, swallow, heron, sparrow, bear, wolf, jackal, fox, red-deer, roe-deer, boar, hedgehog, frog, dolphin, whale, walrus, lion, parrot, penguin, zebra |
| **Usable but with a caveat the user should accept** (wrong sub-species, wrong call type, very short, or needs trimming from a compilation) | **7** | turkey (wild turkey, call may not be a gobble), elephant (Asian, 1.4 s), tiger (growl, not "chuff"), monkey (woolly monkey alarm call), otter (smooth-coated otter, Asia), hippo (inside a 50 s compilation), eagle (golden eagle instead of white-tailed) |
| **Nothing usable found: shadow clue only** | **6** | chamois, squirrel (Eurasian red), seal, polar-bear, reindeer, arctic-fox |

(38 + 7 + 6 = 51.)

**Needs the user's decision** (details in section 4):
1. **CC BY-SA ShareAlike on audio.** About 30 of the picks are CC BY-SA. A trimmed, re-encoded clip is an "adaptation", so that clip must stay under CC BY-SA and be credited. This does not affect the code. It is fine for a public repo, but the user should know.
2. **The 7 caveat animals** and the **6 with no sound**: accept the shadow-only clue, or allow a stand-in (e.g. golden eagle for white-tailed eagle)?
3. **Yellowstone (NPS) bear recording**: public domain per NPS and Commons, but some of the same recordings appear on the MSU Acoustic Atlas under CC BY-NC. Recommended: use it (the NPS page states "in the public domain"), but it is the one pick with a licence-source disagreement.
4. **Freesound** was not used at all (needs a login). Several picks are Freesound recordings that were re-uploaded to Commons with their CC0/CC BY licence (donkey, tiger, cat, pig, dolphin, stork). The Commons file pages state the licence, so they pass the "no login" rule.
5. **Blue whale**: the real call is infrasound. The NOAA PD file `Blue_whale_atlantic3.ogg` (21 s) is probably speeded up (page does not say). Fine for a child, but it is not what the whale "really" sounds like. Needs the user's okay.

## 2. Table

Legend. File page URLs are `https://commons.wikimedia.org/wiki/File:<name with underscores>` unless another site is named. A direct download for any Commons file is `https://commons.wikimedia.org/wiki/Special:FilePath/<name with underscores>`. "P" = primary, "B" = backup. Lengths are the whole file; "use" says which part to trim (to be decided by listening). "XC" = xeno-canto number (uploaded to Commons by the Commons bot with the recordist as author).

### Farm and home

| id | sound | P: file (page: Commons) | author | licence | len / format | quality note | species match | B: backup |
|---|---|---|---|---|---|---|---|---|
| cow | moo | `Cow in Antefasy.wav` | Gasybeaugosse2020 | CC0 1.0 | 1.7 s WAV | very short, single moo, recorded in Madagascar (zebu); unlistened | cow (Bos), ok | `Mudchute cow 1.ogg`, Secretlondon, GFDL 1.2+ / CC BY-SA 3.0 (own choice), 2.2 s, Irish Moiled cow, cheap mic. **Rejected:** `Single Cow Moo.ogg` (nominated for deletion: said to be a commercial Sound Ideas effect) |
| horse | neigh | `Wiehern.ogg` | Hü | public domain (author release) | 2.3 s OGG | single neigh, 2006 | horse, ok | `Mares-Prefer-the-Voices-of-Highly-Fertile-Stallions-pone.0118468.s004.oga`, Lemasson et al., CC BY 4.0, 3 s (stallion whinny, research clip) |
| donkey | bray | `157763 felix-blume a-donkey-is-braying-in-his-enclosure-in-south-of-france.wav` | Felix Blume (via Freesound) | CC0 | 22 s WAV | real bray in an enclosure; probably some ambience; pick the cleanest bray | donkey, ok | none found |
| sheep | baa | `Sheep bleating.ogg` | earthcalling | public domain (PDSounds) | 8.2 s OGG | ewe calling a lamb, birdsong in the background | sheep, ok | `Sheep bleat.ogg`, Eviatar Bach, CC0 1.0, 0.5 s (one clean bleat) |
| goat | bleat | `Herd of goats bleating.ogg` | stephan (PDSounds #161) | public domain | 43 s OGG | about 30 goats at a fence, 2007; busy, trim a few seconds | goat, ok | `Goat in Antefasy.wav`, Gasybeaugosse2020, CC0, 2 s |
| pig | oink | `Pig grunt - Erdie.ogg` | erdie (Freesound 44274) | CC BY 3.0 | 0.7 s OGG | farm pig recorded for a game, very short; can loop | pig, ok | `Mudchute pig 1.ogg`, Secretlondon, GFDL / CC BY-SA 3.0, 0.3 s oink (Tamworth) |
| dog | bark | `Barking of a dog.ogg` | Amada44 | CC BY-SA 3.0 | 2.6 s OGG | own work, 2011; unlistened | dog, ok | `Barking of a dog 2.ogg`, Amada44, CC BY-SA 3.0, ~4 s |
| cat | meow | `Meow of a Siamese cat - freemaster2.wav` | freemaster2 (Freesound 66518) | CC0 1.0 | 1.5 s WAV | one clean meow, trailing silence already trimmed | cat, ok | `Meow of a pleading cat.oga`, Heismark, public domain, 12 s (Commons licence field; page not individually fetched) |
| rooster | crow | `Small rooster crowing.ogg` | alys (PDSounds #540) | public domain | 7.3 s OGG | bantam rooster crowing, hens clucking in the background (nice on a farm, still check) | rooster, ok | `Rooster crowing.ogg`, Filo gèn', CC BY-SA 4.0, 4 s |
| hen | cluck | `Hen announcing shes lain an egg.ogg` | alys (PDSounds #542) | public domain | 9.2 s OGG | loud rhythmic clucking | hen, ok | `Kokrhající slepice, 2024-04-01, 07 44 58.mp3`, Draceane, CC BY-SA 4.0, 3 s |
| duck | quack | `Anas platyrhynchos - Mallard - XC62258.ogg` | Jonathon Jongsma | CC BY-SA 3.0 | 3.5 s OGG | "quack quack quack quack", city park; domestic duck is a mallard | duck, ok | `Pekin duck & mallard.ogg`, WaderClub, CC BY-SA 4.0, 82 s (unverified content) |
| goose | honk | `Anser anser - Greylag Goose XC518305.mp3` | Jens Loose | CC BY-SA 4.0 | 10.8 s MP3 | greylag (ancestor of the farm goose), a night flight call in a city, high-pass filtered; check for city hum | goose, ok | `Anser anser - Greylag Goose XC436358.mp3`, Joost van Bruggen, CC BY-SA 4.0, 40 s |
| turkey | gobble | `Meleagris gallopavo - Wild Turkey XC134744.ogg` | Jonathon Jongsma | CC BY-SA 3.0 | 29 s OGG | page says "nervous calls from a female", so probably **not** a gobble. Same recordist has XC104532 / XC104533 / XC134155 / XC136045 / XC320490 (CC BY-SA 3.0, 100-260 s), call type not checked: listen for a male gobble | wild turkey (same species), call type uncertain | the others above |

### Wild birds of Romania

| id | sound | P | author | licence | len / format | quality note | species match | B |
|---|---|---|---|---|---|---|---|---|
| dove | coo | `Streptopelia decaocto - Eurasian Collared Dove XC82758.mp3` | Jonathon Jongsma | CC BY-SA 3.0 | 14 s MP3 | male singing on a building, Iowa; the three-note coo (a common Romanian town dove) | dove, ok ("galamb" is generic) | `Columba livia - Rock Dove XC539061.mp3`, Marie-Lan Taÿ Pamart, CC BY-SA 4.0, 38.7 s (feral pigeon at <50 cm, water noise nearby) |
| cuckoo | cuckoo call | `Cuculus canorus - Common Cuckoo XC552150.mp3` | Tommy Andriollo | CC BY-SA 4.0 | 21 s MP3 | song, Switzerland | exact (*Cuculus canorus*) | `... XC542432.mp3`, Benoît Van Hecke, CC BY-SA 4.0, 23 s |
| owl | hoot | `Strix aluco - Tawny Owl XC494801.mp3` | Alvaro Ortiz Troncoso | CC BY-SA 4.0 | 42 s MP3 | male hooting at ~20 m, second male distant, **lots of traffic and aircraft noise**, a female shrieking later: use the first hoots only, or pick the backup | exact (*Strix aluco*) | `Strix aluco - Tawny Owl XC500920.mp3`, same author, CC BY-SA 4.0, 7.9 s "call" (not listened) |
| crow | caw | `Corvus cornix.ogg` | Oona Räisänen (Mysid) | public domain (author release) | 5.2 s OGG | "kraa" in a Finnish suburb, sparrows in the background | exact (*Corvus cornix*) | `Corvus cornix - Hooded Crow XC405788.mp3`, Dimitǎr Boevski, CC BY-SA 4.0, 3.7 s (Bulgaria; jays in the background) |
| magpie | chatter | `Pica pica - Eurasian Magpie XC537413.mp3` | Benoît Van Hecke | CC BY-SA 4.0 | 52 s MP3 | adult calls, parabolic mic; pick a few clean seconds | exact | `... XC475651.mp3`, Marie-Lan Taÿ Pamart, CC BY-SA 4.0, 72 s |
| woodpecker | drumming | `Great Spotted Woodpecker (Picoides major) (W1CDR0001405 BD15).ogg` | Lawrence Shove, British Library Board | CC BY-SA 4.0 | 31.8 s OGG | "the drumming ... Yarmer Wood, Devon"; 1960s tape, may be hissy | exact (great spotted) | no drumming backup found. Other great spotted files are calls only (`XC542957`, `XC560953`, `XC47350`) |
| stork | bill clattering | `Ciconia ciconia bill-clattering.ogg` | felix.blume (Freesound 28243) | CC BY-SA 3.0 | 39 s OGG | displaying white storks clattering at a refuge in France, ambient sound and other birds | exact (*Ciconia ciconia*) | none found |
| swallow | twitter | `Hirundo rustica - Barn Swallow XC83449.mp3` | Jonathon Jongsma | CC BY-SA 3.0 | 18.6 s MP3 | male "twitter-warble song" from 10 ft, Minnesota | exact | `... XC492099.mp3`, Marie-Lan Taÿ Pamart, CC BY-SA 4.0, 38 s |
| eagle | call | **none exact** | | | | no white-tailed eagle (*Haliaeetus albicilla*) audio found on Commons (searched by Latin name, category and English name). Stand-in: `Golden Eagle (Aquila chrysaetos) (W1CDR0001387 BD6).ogg`, Lawrence Shove / British Library Board, CC BY-SA 4.0, 25 s, "call, Kinlochewe, Scotland" | **not the right species** (golden, not white-tailed) | xeno-canto itself was not searched (its API needs a key; its web pages are the follow-up if the user wants an exact match) |
| heron | croak | `Ardea cinerea - Grey Heron XC432919.mp3` | Joost van Bruggen | CC BY-SA 4.0 | 6.4 s MP3 | flight call plus wingbeats, a night recording in a town | exact | `... XC432231.mp3`, same author, CC BY-SA 4.0, 14 s |
| sparrow | chirp | `Passer domesticus - House Sparrow XC86749.mp3` | Jonathon Jongsma | CC BY-SA 3.0 | 11.3 s MP3 | call, a Minneapolis park | exact | `... XC543237.mp3`, Benoît Van Hecke, CC BY-SA 4.0, 35 s |

### Forest, mountain and river

| id | sound | P | author | licence | len / format | quality note | species match | B |
|---|---|---|---|---|---|---|---|---|
| bear | growl | `Yellowstone sound library - Grizzly Bears Roar - 001.mp3` (Commons; NPS source `https://www.nps.gov/yell/learn/photosmultimedia/grizzlysounds.htm`, original `https://www.nps.gov/nps-audiovideo/legacy/mp3/imr/avElement/yell-YELLgrizzlyC20160626SM303143.mp3`) | NPS & MSU Acoustic Atlas / Jennifer Jerrett | public domain (US federal work, PD Mark 1.0) | Commons 11 s MP3 (NPS original 54 s) | two grizzlies roaring at each other over a bison carcass; growls and roars could be loud: **check it is gentle enough** | brown bear (grizzly = *Ursus arctos*), ok; see decision 3 | `Yellowstone sound library - Grizzly Bear vocalizations - 001.mp3` (warning huffs, jaw popping), 65 s, same licence |
| wolf | howl | `Wolf howls.ogg` | US Fish and Wildlife Service (no named person) | public domain (PD-USGov-FWS) | 28 s OGG | clean-sounding howl chorus; Commons flags missing machine-readable author/source | exact (*Canis lupus*) | NPS Yellowstone `yell-YELLWolfvCar20160111T22ms2.mp3` (25 s, one wolf howling as a car passes; PD per NPS page), `https://www.nps.gov/yell/learn/photosmultimedia/sounds-wolves.htm` |
| jackal | yipping howl | `Šakal zavija.flac` | Bojan Marušič | CC BY-SA 4.0 | 69 s FLAC (large file; trim and re-encode) | recorded at night at Opatje Selo, Slovenia, 2020, jackals howling | golden jackal (only jackal in Europe), ok | `Jackal.ogg`, Shajiarikkad, CC BY-SA 3.0, 14 s, Kerala (Asian jackal, not exact) |
| fox | bark-scream | `FuchsSchreit.mp3` | Livlandfahrer | CC BY-SA 4.0 | 39 s MP3 | a fox scream at midnight, Berlin, 2022; the scream is unsettling for small children: **decide if too scary** | exact (*Vulpes vulpes*) | `Bellender Fuchs.ogg`, Jugrü, CC BY-SA 3.0, 9.7 s (barking, gentler). Also `Red Fox (Vulpes vulpes) (W1CDR0001529 BD12).ogg`, Lawrence Shove / British Library Board, CC BY-SA 4.0, 43 s, "barks" |
| red-deer | autumn roar | `Hirsch roehrt.ogg` | Jugrü | CC BY-SA 3.0 | 7.1 s OGG | "red deer mating call", own work 2013 | exact (*Cervus elaphus*) | `Red Deer (Cervus elaphus) (W1CDR0001424 BD3).ogg`, Lawrence Shove / British Library Board, CC BY-SA 4.0, 48 s, "two male red deer calling", 1963 tape. Long rut recording: `Jeleni rut.flac`, Bojan Marušič, CC BY-SA 4.0, 17 min / 210 MB (too big, trim only) |
| roe-deer | bark | `Male roe deer growl.ogg` | 1bumer | CC BY-SA 4.0 | 24 s OGG | Polish caption "Szczekanie samca sarny" = male roe deer **barking**; 24 s, find the clean barks | exact (*Capreolus capreolus*) | `Verso capriolo.theora.ogg`, Mari.sergio, CC BY-SA 3.0 (or GFDL), 19 s, "bramito" (bellow, not the bark) |
| chamois | whistle | **none** | | | | only word pronunciations on Commons | | |
| boar | grunt | `Boar.Grwls(1).ogg` | GrWolf1129 | CC BY-SA 4.0 | 20.8 s OGG | "boar growls", own work 2020; growls rather than grunts, listen | wild boar (*Sus scrofa*), ok | none |
| squirrel | chatter | **none exact** | | | | no Eurasian red squirrel (*Sciurus vulgaris*) audio found. Stand-ins are other species: `American Red Squirrel ... Tamiasciurus hudsonicus ... 2026-08-30.mp3` (Ryan Hodnett, CC BY-SA 4.0, 61 s), `Squirrel calls.wav` (Arunasank, CC BY-SA 4.0, 27 s, Indian palm squirrels, indoor recording) | **not the right species** | recommend: shadow only |
| hedgehog | snuffle | `Braunigel Drohgeräusche.ogg` | Richard Huber | CC BY-SA 4.0 | 31 s OGG | European hedgehog huffing and hissing (threat sounds) while its winter nest was cleaned, 2023; is it "snuffle"? listen | exact (*Erinaceus europaeus*) | `Sleeping Hegehog.ogg` (and 2, 3, 4), Fiver der Hellseher, CC BY-SA 4.0, 3-10 s, snoring or snuffling (contents not checked) |
| otter | whistle | `Smooth-coated otter sound.wav` | Ganesh Mohan T | CC BY-SA 4.0 | 21 s WAV | zoo recording, Trivandrum, 2023 | smooth-coated otter (*Lutrogale*), **not** the Eurasian otter | none |
| frog | croak | `Pelophylax ridibundus at Mali lag, Botevgrad, Bulgaria.ogg` | Dimitǎr Boevski | CC BY-SA 4.0 | 102 s OGG | marsh frog **chorus**, Bulgaria, 2017; a common frog of the Danube basin | marsh frog, ok (a chorus, find a few seconds) | `Marsh frog (Pelophylax ridibundus) call.ogg`, Llivermore, CC BY-SA 4.0 (length not checked) |

### Sea

| id | sound | P | author | licence | len / format | quality note | species match | B |
|---|---|---|---|---|---|---|---|---|
| dolphin | clicks and whistles | `161691 felixblume dolphin-screaming-underwater-in-caribbean-sea-mexico.wav` | Felix Blume (Freesound 161691) | CC0 | 44 s WAV (6.3 MB; trim and compress) | underwater dolphins calling, Caribbean; species not stated | dolphin, ok | `Whales and Dolphins whale nature sounds songs nueva esparta.ogg`, Wilfredo Rodríguez, CC0, 16 min (long, mixed whales and dolphins) |
| whale | whale song | `Blue_whale_atlantic3.ogg` | NOAA | public domain (NOAA work) | 21 s OGG | the classic "blue whale call" on Wikipedia; probably sped up (not stated); see decision 5 | blue whale (*Balaenoptera musculus*) | the same calls at true speed, CC0 "Recorded by NOAA": `Blue whale atlantic3 1x.oga` (3 min 42 s, infrasonic, barely audible) and 5 other "1x" files |
| seal | bark | **none** | | | | nothing on Commons. NOAA Fisheries has harbor and grey seal clips (`https://www.fisheries.noaa.gov/national/science-data/sounds-ocean-mammals`) but the page states **no licence** and the clips come from partners (Cornell, DFO Canada, AWI). Excluded as unclear | | |

### Cold lands

| id | sound | P | author | licence | len / format | quality note | species match | B |
|---|---|---|---|---|---|---|---|---|
| polar-bear | growl | **none** | | | | only `Polar bear sound effect.wav` (uploader Zagzav12, "CC0, own work", 60 s). **Not recommended:** uncategorised, unsourced, uploaded the day it was found; looks like a stock "sound effect", so the "own work" CC0 claim is not credible | | |
| penguin | trumpeting | `King Penguin Rookery Audio.oga` | Hullwarren | CC BY-SA 3.0 | 29.5 s OGG | Lusitania Bay colony, Macquarie Island: a noisy rookery with wind and many birds | king penguin, ok | `Little Penguin (Eudyptula minor).ogg`, Benchill, CC BY 3.0, 16.5 s (dusk calls, camera mic). `Vocal-individuality-cues-in-the-African-penguin ... srep17255 s2.oga`, Favaro et al., CC BY 4.0, 2 s (African penguin bray) |
| walrus | bellow | **USGS (not Commons):** `https://www.usgs.gov/media/audio/walruses-hauled-out-northwest-coast-alaska`, direct `https://d9-wret.s3.us-west-2.amazonaws.com/assets/palladium/production/s3fs-public/atoms/audio/PointLayWalrus2013_1.mp3` | USGS Alaska Science Center (Anthony Fischbach) | public domain (page says "Public Domain"; gallery says all items are PD unless noted) | 20 s MP3 | walruses bellowing while hauled out, Alaska; a group, check for gentleness | exact (*Odobenus rosmarus*) | other USGS PD items: `.../walruses-hauled-out-northwest-coast-alaska-0`, `-2`, `.../large-walrus-herd-resting-alaskan-shore` (80 s, resting herd) |
| reindeer | grunt | **none** | | | | only word pronunciations | | |
| arctic-fox | bark | **none** | | | | only word pronunciations | | |

### Faraway warm lands

| id | sound | P | author | licence | len / format | quality note | species match | B |
|---|---|---|---|---|---|---|---|---|
| elephant | trumpet | `Elephant voice - trumpeting.ogg` | தகவலுழவன் (Info-farmer) | CC0 1.0 | 1.4 s OGG | a single short trumpet, 2011 | **Asian** elephant (*Elephas maximus*); the design does not say which | none found |
| lion | roar | `Lionroar.wav` | Growcott, Lobora, Markham, Searle, Wahlström, Wijers, Simmons | CC BY 4.0 | 42.6 s WAV | a real roaring bout recorded in the wild, 2025 (Ecology and Evolution paper, doi 10.1002/ece3.72474); pick the clearest roars | lion, ok | `Lion raring-sound1TamilNadu178.ogg`, தகவலுழவன் (Info-farmer), public domain (own work), 9.1 s, a male lion in a zoo, edited |
| tiger | chuff | `439280 schots angry-tiger.wav` | schots (Freesound 439280) | CC0 | 65.6 s WAV | **growling and snarling**, caged, lots of reverb: not a chuff, and not calm | tiger, but the wrong call | none found. Recommend: shadow only unless the user accepts a growl |
| zebra | bark-whinny | `Grévys zebra (Sound Effects).ogg` | DiegoC472 | CC BY-SA 4.0 | 11.3 s OGG | caption: "Grévy's zebra braying (combination of hippo and donkey)": "sound effects" in the title, possibly an edited blend. Verify by ear | Grévy's zebra (not the plains zebra of most picture books) | none |
| hippo | grunt | `Various.ungulates.ogg` | LokYYs | CC BY-SA 4.0 | 49.6 s OGG | compilation "a bull, a hippo, a bison, a lamb": the hippo part needs a time stamp found by listening | hippo (inside the compilation) | none |
| monkey | hoots | `Brown woolly monkey alarm call.wav` | Kai Medina (Mk170101) | CC BY-SA 4.0 | 11 s WAV | alarm call, not "hoots" | woolly monkey (a real monkey) | `Lar Gibbon hoots.ogg`, FunkMonk, CC BY-SA 3.0, 9.6 s, "pair of lar gibbons hooting in Copenhagen Zoo": perfect "hoots", but a gibbon is an ape |
| parrot | squawk | `Scarlet macaw 01.wav` | Ganesh Mohan T | CC BY-SA 4.0 | 16.5 s WAV | macaw squawks (zoo, India) | parrot family, ok | `African grey parrot sound.wav`, Ganesh Mohan T, CC BY-SA 4.0, 12 s |

## 3. Attribution text for `CREDITS.md`

Format used for every CC BY / CC BY-SA file (and recommended for the PD ones, though not required):

> `assets/animals/sound/<id>.m4a`: "<file title>" by <author>, <licence + version>, via Wikimedia Commons, <file page URL>. Changes: trimmed, converted to mono M4A, volume normalised.

Required (author must be named, licence named with link, changes indicated): everything CC BY or CC BY-SA above. Licence links: CC BY 3.0 `https://creativecommons.org/licenses/by/3.0/`, CC BY 4.0 `.../by/4.0/`, CC BY-SA 3.0 `.../by-sa/3.0/`, CC BY-SA 4.0 `.../by-sa/4.0/`. Specifically:

- CC BY-SA 3.0: dog (Amada44), duck, swallow, sparrow, dove, turkey (Jonathon Jongsma, "xeno-canto XC...", and note the XC number), stork (felix.blume), red-deer (Jugrü), roe-deer alt (Mari.sergio), penguin king (Hullwarren), monkey alt (FunkMonk), `Mudchute` files (Secretlondon; GFDL 1.2+ also offered, the user may pick CC BY-SA 3.0).
- CC BY-SA 4.0: goose, cuckoo, owl, heron, magpie, woodpecker and eagle stand-in (British Library Board, recordist Lawrence Shove, "permission via Wikimedia VRT ticket 2015111010010706"), jackal, fox, roe-deer, boar, hedgehog, otter, frog, zebra, hippo, monkey, parrot, rooster backup, etc.
- CC BY 3.0: pig (erdie, "Freesound 44274"), little penguin backup.
- CC BY 4.0: lion (full author list above, doi), horse backup, African penguin backup.
- Public domain / CC0 (credit given anyway as courtesy): horse, sheep, goat, hen, rooster, crow, wolf (US Fish and Wildlife Service), bear (US National Park Service / MSU Acoustic Atlas, Jennifer Jerrett), whale (NOAA), walrus (USGS Alaska Science Center), cat, cow, donkey, dolphin, elephant, lion backup.

For the Yellowstone bear file, the credit is "NPS & MSU Acoustic Atlas / Jennifer Jerrett, US National Park Service, public domain".

## 4. Notes and risks

1. **Nobody has listened.** The quality column is the uploaders' description only. Auditioning all ~51 chosen clips (and a handful of backups) is the first step of the build.
2. **How licences were checked.** For most picks: the Commons file page (licence template, author, source, date, deletion notices) was read, and the licence short name was cross-checked with the Commons API metadata (`extmetadata.LicenseShortName`). For the quickly chosen ones in the lists (e.g. xeno-canto mirrors on Commons), the API metadata and the XC description were read but the page was not fetched separately. All xeno-canto files here are only the ones **Commons marks as CC BY-SA 3.0 or 4.0** (these are the recordings whose xeno-canto licence allowed it). No xeno-canto NC file was used. The Macaulay Library, Freesound (direct), Pixabay, Mixkit and OpenGameArt were not used for picks.
3. **Commons laundering risk.** Commons can host files with a wrong licence (a deletion nomination was found for `Single Cow Moo.ogg`, now rejected; `Polar bear sound effect.wav` and `Walrus sound effect.wav` by Zagzav12 look unsourced and were rejected). A few picks are re-uploads of Freesound recordings (donkey, dolphin, tiger, cat, pig, stork). Their Commons pages name the original Freesound author and licence, which matches. Nobody can fully rule out a wrong upload; the recorded licence plus the source link in `CREDITS.md` is the record.
4. **"Sound effect" style uploads** (zebra blend of hippo and donkey, the Zagzav12 files) are the ones most likely to be edited or synthetic. Check them by ear first.
5. **Length and size.** Most are short OGG/MP3; `Šakal zavija.flac`, `Lionroar.wav`, `Scarlet macaw 01.wav` and `Smooth-coated otter sound.wav` are large WAV/FLAC (2-6 MB): only the trimmed few seconds (m4a) go into the repo. Limit is 1.5 MB per asset; trimmed clips will be about 20-80 KB.
6. **Child-safety of sounds.** Likely to need quieting or a different pick: bear roar, fox scream, walrus bellow, tiger snarl, lion roar. The design says "no loud sudden sounds", so the trimming step should fade in and normalise low.
7. **Not searched.** xeno-canto itself (web search for white-tailed eagle; the API needs a key), and the PDSounds archive directly. They would be the next step for the eagle (and the turkey's gobble). For seal, polar bear, reindeer, arctic fox, chamois and the Eurasian red squirrel, Commons, NPS, USGS and USFWS were searched and had nothing usable. Freesound (needs a login, **user decision**) is the last resort for these six and for the tiger "chuff", hippo, and elephant, but those pages were not examined.
8. **The "ShareAlike" question** (decision 1): the animal clips are used as sounds in the game. Under CC BY-SA the adapted clips themselves must carry CC BY-SA and the credit; whether the whole app counts as an adaptation is a legal grey area, but the usual reading is that a collection (the app) is not an adaptation of each clip. If the user wants zero risk, restrict picks to CC0, public domain and CC BY (roughly 20 animals: horse, sheep, goat, hen, rooster, crow, cat, cow, donkey, pig, wolf, bear, whale, walrus, dolphin, elephant, lion), and let the rest use the shadow clue.

## 5. A-S3 result (2026-12-16): the clips

Task A-S3 turned the approved picks into **43 game clips** in `assets/animals/sound/<id>.m4a` (1.35 MB in total, 9-38 KB each, 0.7-4.0 s). The user's decisions applied: CC BY-SA picks are used and credited (the clips stay CC BY-SA); the Yellowstone bear and the sped-up NOAA blue whale are in; no Freesound or login site was used (the donkey, dolphin, tiger, pig, cat and stork are Commons re-uploads of Freesound files, taken from Commons, with the original author credited).

**Audition page:** run `python3 -m http.server 8000` in the repo root and open `http://localhost:8000/docs/spikes/animal-sounds/listen.html`. Rows with a warning sign are the five flagged for the user (turkey, elephant, tiger, hippo, monkey) and the clips the build found doubtful or worth a check, each with its reason. **Nobody has listened to any clip** (the build has no ears): segments were chosen from the energy envelope of each source, and levels were checked by decoding the finished files.

**Dropped (no sound clue, shadow clue only), 8 animals:** eagle (only a golden-eagle stand-in), otter (only an Asian smooth-coated otter) and the six with no recording at all: chamois, squirrel, seal, polar-bear, reindeer, arctic-fox. In `js/games/animals-data.js` these 8 ids must be added to `NO_SOUND` (that file is not part of this task).
**How the clips are made** (`tools/animal-sounds/`, reproducible): `sounds.tsv` lists id, Commons file, start and end second; `fetch.py` downloads into a scratch folder outside the repo and decodes with `afconvert`; `render.py` cuts, fades (200 ms in, 300 ms out), removes DC offset and levels every clip to the **same RMS (-26 dBFS)** with the peak held under -8 dBFS (so nothing is louder than the dove; spiky sources such as the turkey end up quieter, not louder), then encodes AAC mono 44.1 kHz 64 kbps. `make-docs.py` produces the CREDITS rows and the audition page. Measured after decoding the m4a files: RMS between -26.0 and -29.6 dBFS for all clips except the turkey (-36.3) and the dolphin (-32.2), peaks between -6.7 and -16.7 dBFS, all mono 44.1 kHz.

**Cow replaced after the user's audition (fix round 2):** the first cow clip (`Cow in Antefasy.wav`, a Madagascar zebu) sounded off; all other 42 were approved. The cow is now `Boerlaedje vatches.ogg` by Lucyin (Lucien Mahin), CC BY-SA 4.0, a Walloon recording of cows lowing, segment 19.95-22.50 s (2.55 s, one deep clean call). Other candidates considered: `Mudchute cow 1.ogg` (Secretlondon, CC BY-SA 3.0), the same Boerlaedje file at 1.60-5.40 s (two moos), `WWS Cattleshed.ogg` (CC BY 4.0, shed ambience, low confidence). `Single Cow Moo.ogg` was rejected (licence doubt). `tools/animal-sounds/sounds.tsv` reproduces the clip (re-rendered and checked: 2.55 s, RMS -26.0, peak -12.5 dBFS).

**Judgement calls:** the fox is the gentle barking file (`Bellender Fuchs.ogg`, the listed backup), not the midnight scream, because the scream is unsettling for small children (the user can swap it back). The Commons mp3 transcode was used for ogg/oga sources (same file, same licence) and for some large wav files that the Commons upload host throttled (tiger, hippo, parrot, zebra).

**Confidence that the segment is the right call** (from the waveform and the source description only):
- *High:* cat, cow, horse, dog, pig, duck, crow, rooster, elephant, hen, sheep, goat, donkey, cuckoo, sparrow, swallow, magpie, red-deer, roe-deer, jackal, dolphin, lion, parrot, frog (clear calls over a clean background, or short sources that are one call).
- *Medium:* dove (a steady coo song), walrus, bear, wolf, whale (sped up), woodpecker (drumming bursts, old tape), tiger (a growl, not a chuff), monkey (alarm call).
- *Low:* goose (very quiet source, +31 dB of gain), heron (+15 dB), owl (traffic noise), stork, penguin, boar, hedgehog (steady huffing, not a distinct call), turkey (short quiet bursts, not a gobble), zebra (a "sound effects" upload), hippo (one of four animals in a compilation: the second segment was guessed from the pauses, it may be the wrong animal).

**For the user to decide:** (1) listen to the flagged rows and name the clips to drop (each dropped id is added to `NO_SOUND` and its CREDITS row removed). (2) Fox: keep the bark or switch to the scream. (3) Hippo: keep only if it clearly sounds like a hippo.
