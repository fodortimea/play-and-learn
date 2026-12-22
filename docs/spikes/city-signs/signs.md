# C-S3: Romanian road sign sources (Little City, milestone 4)

Spike result, 2026-12-22. Every sign the game needs has a usable SVG on Wikimedia Commons. All are vector (no embedded raster), all are under an allowed licence (CC0 or CC BY-SA 3.0 / 4.0). Nothing was found only under a disallowed licence.

- Source collection: Commons `Category:SVG road signs in Romania` and its sub-categories (priority, prohibitory, mandatory, warning, information), plus `Category:Diagrams of road signs of Romania`. Sign names and codes (A, B, C, D, G) follow the labelled galleries of the English Wikipedia article "Road signs in Romania" and the Commons descriptions. The codes are the Romanian official codes (OUG 195/2002 regulation annex, 2011 model).
- Licence, author and date were read from each **file page** (the page wikitext, `{{self|cc-by-sa-4.0}}`, `{{self|cc-zero}}` and so on, plus the page's licence metadata). Pages checked as raw wikitext: B01, Prioritate, C24-1, G05, A3 sign, D07, A28, G57. The rest were read from the same page metadata.
- Files are in `svg/` (lowercase, hyphens). `sheet.png` is a Chrome render of all 29 files on a grey card, labelled with the file name.
- Safety check on every saved SVG: no `<script`, no `<image`, no `data:` URIs, no `<foreignObject`, no event handlers, no `href`/`xlink:href` to anything (grep returned nothing). Nothing from the files was executed. See "XML metadata" below for the `http://` strings that are inside them.

## Romanian-specific details (verified on the renders)

- **Warning triangles are white-backed with a red border**, not yellow. This is the Romanian (and Vienna Convention Europe) form, so the signs match the real streets. A game that mixes in signs from other sources (OpenMoji, Kenney) must not use yellow triangles.
- The priority-road diamond is yellow centre, white band, black outline (same as Hungary and most of Europe).
- The mandatory roundabout is the blue disc with three white arrows. In Romania it is paired with a give-way sign (B01) for entering traffic; the A40 triangle is the warning that precedes it.
- Some signs carry Romanian text: `pedestrian-zone`, `pedestrian-zone-end` ("ZONĂ PIETONALĂ"), `one-way-street-plaque` ("SENS UNIC"), `residential-zone` ("ZONA ... max 20km/h"). Fine for a game where the child never reads, but those texts are baked into the vector and are Romanian, not Hungarian.
- `junction-priority-right` (A34, black X in a triangle) is the **crossroads without priority**: the priority-to-the-right rule applies. There is no separate "priority to the right" sign in Romania; the rule comes from this sign (or from no sign at all). `junction-with-priority` (A35) is the crossroads with a priority road for the road the sign stands on.

## The table

Game id is a **suggestion** for the data file (the coordinator can rename). File page URL pattern: `https://commons.wikimedia.org/wiki/File:<Commons name with underscores>`. Licence is exactly as stated on the file page. "BY-SA" means attribution and share-alike are required; "CC0" needs no credit (credit given anyway).

| Sign | Game id | RO code and name | File (in `svg/`) | Commons file and page | Author | Licence | Size | Notes |
|---|---|---|---|---|---|---|---|---|
| STOP | `stop` | B2 Stop | `stop.svg` | `RO road sign B02.svg` https://commons.wikimedia.org/wiki/File:RO_road_sign_B02.svg | Alex:D | CC BY-SA 3.0 | 3.8 KB | Octagon with "STOP" (live shapes; text is paths or font text, check at import). |
| Give way | `give-way` | B1 Cedează trecerea | `give-way.svg` | `RO road sign B01.svg` https://commons.wikimedia.org/wiki/File:RO_road_sign_B01.svg | Alex:D | CC BY-SA 3.0 | 1.5 KB | |
| Priority road | `priority-road` | B3 Drum cu prioritate | `priority-road.svg` | `Prioritate.svg` https://commons.wikimedia.org/wiki/File:Prioritate.svg | Dlphetracks | CC BY-SA 4.0 | 0.9 KB | Alternative by Alex:D: `RO road sign B03.svg` (CC BY-SA 3.0, 1.1 KB). |
| End of priority road | `end-priority-road` | B4 Sfârșitul priorității | `end-priority-road.svg` | `Terminare prioritate.svg` https://commons.wikimedia.org/wiki/File:Terminare_prioritate.svg | Dlphetracks | CC BY-SA 4.0 | 0.9 KB | Uses `<rect transform="rotate(45 ...)">` for the black bar: Chrome renders it correctly, ImageMagick's internal renderer drops the rotation. Alternative: `RO road sign B04.svg` (Alex:D, CC BY-SA 3.0). |
| No entry | `no-entry` | C1 Accesul interzis | `no-entry.svg` | `RO road sign C01.svg` https://commons.wikimedia.org/wiki/File:RO_road_sign_C01.svg | Alex:D | CC BY-SA 3.0 | 0.7 KB | |
| One-way street (traffic goes this way) | `one-way-street` | G4/G5 Sens unic | `one-way-street.svg` | `RO road sign G04.svg` https://commons.wikimedia.org/wiki/File:RO_road_sign_G04.svg | Gigillo83 | CC BY-SA 4.0 | 131 KB | Blue square with white arrow, no text. The English Wikipedia labels G04 "one-way traffic ahead" and G05 "one-way traffic"; I could not confirm which is which against the regulation text (see uncertain list). |
| One-way street (plaque variant) | `one-way-street-plaque` | G5 Sens unic | `one-way-street-plaque.svg` | `RO road sign G05.svg` https://commons.wikimedia.org/wiki/File:RO_road_sign_G05.svg | Gigillo83 | CC BY-SA 4.0 | 140 KB | Arrow plaque with the Romanian text "SENS UNIC". Commons categorises this file under "one-way traffic road signs". |
| No left turn | `no-left-turn` | C24 Întoarcerea la stânga interzisă | `no-left-turn.svg` | `Romania road sign C24-1.svg` https://commons.wikimedia.org/wiki/File:Romania_road_sign_C24-1.svg | Tenervfe | CC0 | 3.6 KB | Uploaded 2025-11-08. Cleanest file of the set. |
| No right turn | `no-right-turn` | C24 Întoarcerea la dreapta interzisă | `no-right-turn.svg` | `Romania road sign C24-2.svg` https://commons.wikimedia.org/wiki/File:Romania_road_sign_C24-2.svg | Tenervfe | CC0 | 3.5 KB | |
| Pedestrian zone | `pedestrian-zone` | G71 Zonă pietonală | `pedestrian-zone.svg` | `RO road sign G71.svg` https://commons.wikimedia.org/wiki/File:RO_road_sign_G71.svg | Gigillo83 | CC BY-SA 4.0 | 183 KB | Text "ZONĂ PIETONALĂ" baked in. |
| End of pedestrian zone | `pedestrian-zone-end` | G72 Sfârșit zonă pietonală | `pedestrian-zone-end.svg` | `RO road sign G72.svg` https://commons.wikimedia.org/wiki/File:RO_road_sign_G72.svg | Gigillo83 | CC BY-SA 4.0 | 183 KB | The red diagonal bar covers part of the text; authentic. |
| Children / school (warning) | `children-school` | A23 Copii | `children-school.svg` | `RO A23.svg` https://commons.wikimedia.org/wiki/File:RO_A23.svg | Dlphetracks | CC BY-SA 4.0 | 3.3 KB | Two children with school bags. Clean hand-built path. |
| Parking | `parking` | G34 Parcare | `parking.svg` | `RO road sign G34.svg` https://commons.wikimedia.org/wiki/File:RO_road_sign_G34.svg | Gigillo83 | CC BY-SA 4.0 | 156 KB | Blue "P". Variant with a car on the kerb: `parking-on-kerb.svg` = `RO road sign G35.svg` (same author and licence, 163 KB). |
| Pedestrian crossing (blue information) | `pedestrian-crossing` | G1 Trecere pentru pietoni | `pedestrian-crossing.svg` | `RO road sign G01.svg` https://commons.wikimedia.org/wiki/File:RO_road_sign_G01.svg | Gigillo83 | CC BY-SA 4.0 | 132 KB | Blue square, white triangle. |
| Pedestrian crossing ahead (warning) | `pedestrian-crossing-ahead` | A22 Trecere pentru pietoni (warning) | `pedestrian-crossing-ahead.svg` | `RO A3 sign.svg` https://commons.wikimedia.org/wiki/File:RO_A3_sign.svg | Dlphetracks | CC BY-SA 4.0 | 4.3 KB | The file is named "A3" but is the pedestrian crossing warning (the English Wikipedia uses it as such). The regulation code of the real sign could not be confirmed: I believe A22, unverified. A second, slightly different drawing by the same author exists: `RO A3.svg` (2.2 KB). |
| Bus stop | `bus-stop` | G14 Stație de autobuz | `bus-stop.svg` | `RO road sign G14.svg` https://commons.wikimedia.org/wiki/File:RO_road_sign_G14.svg | Gigillo83 | CC BY-SA 4.0 | 151 KB | |
| Roundabout (mandatory) | `roundabout` | D7 Sens giratoriu | `roundabout.svg` | `RO road sign D07.svg` https://commons.wikimedia.org/wiki/File:RO_road_sign_D07.svg | Gigillo83 | CC BY-SA 4.0 | 9.8 KB | **Do not use** `Romania road sign D07.svg` (CC0, Tenervfe, 406 KB): it is made of embedded PNG images, not vector. |
| Roundabout ahead (warning) | `roundabout-ahead` | A40 Sens giratoriu (warning) | `roundabout-ahead.svg` | `RO road sign A40.svg` https://commons.wikimedia.org/wiki/File:RO_road_sign_A40.svg | Gigillo83 | CC BY-SA 4.0 | 12 KB | |
| Junction, priority to the right | `junction-priority-right` | A34 Intersecție cu drum fără prioritate | `junction-priority-right.svg` | `RO road sign A34.svg` https://commons.wikimedia.org/wiki/File:RO_road_sign_A34.svg | Gigillo83 | CC BY-SA 4.0 | 10.9 KB | Black X. See the Romanian-specific note above. |
| Junction with a priority road | `junction-with-priority` | A35 Intersecție cu drum cu prioritate | `junction-with-priority.svg` | `RO road sign A35.svg` https://commons.wikimedia.org/wiki/File:RO_road_sign_A35.svg | Gigillo83 | CC BY-SA 4.0 | 11.2 KB | Useful for the priority-road lesson at level 3. |
| Level crossing with barriers (warning) | `level-crossing-barriers` | A41 Trecere la nivel cu calea ferată cu barieră | `level-crossing-barriers.svg` | `RO road sign A41.svg` https://commons.wikimedia.org/wiki/File:RO_road_sign_A41.svg | Gigillo83 | CC BY-SA 4.0 | 13 KB | Barrier-fence pictogram. |
| Traffic lights ahead (warning) | `traffic-lights-ahead` | A28 Semafor | `traffic-lights-ahead.svg` | `RO road sign A28.svg` https://commons.wikimedia.org/wiki/File:RO_road_sign_A28.svg | Gigillo83 | CC BY-SA 4.0 | 12 KB | |
| Cycle path (mandatory) | `cycle-path` | D8 Pistă pentru biciclete | `cycle-path.svg` | `RO road sign D08.svg` https://commons.wikimedia.org/wiki/File:RO_road_sign_D08.svg | Gigillo83 | CC BY-SA 4.0 | 11 KB | |

### Extras downloaded (useful for the levels, not asked for)

| Sign | File (in `svg/`) | Commons file | Author | Licence | Size |
|---|---|---|---|---|---|
| Cyclists ahead (warning, A24) | `cyclists-ahead.svg` | `RO A24.svg` | Dlphetracks | CC BY-SA 4.0 | 2.6 KB |
| Pedestrian path (D10) | `pedestrian-path.svg` | `RO road sign D10.svg` | Gigillo83 | CC BY-SA 4.0 | 11 KB |
| Residential zone, "max 20 km/h" (G38) | `residential-zone.svg` | `RO road sign G38.svg` | Gigillo83 | CC BY-SA 4.0 | 188 KB |
| Playground for children (G57) | `playground.svg` | `RO road sign G57.svg` | มองโกเลีย๔๔ (User:มองโกเลีย๔๔) | CC BY-SA 4.0 | 154 KB |
| No parking (C38) | `no-parking.svg` | `RO road sign C38.svg` | Alex:D | CC BY-SA 3.0 | 1.9 KB |

Largest file is 188 KB, far under the 1.5 MB limit (INV-10). Total of all 29 files is 1.7 MB.

## Licence consequences (for the coordinator and CREDITS.md)

- Two files are CC0 (`no-left-turn`, `no-right-turn`). Everything else is **CC BY-SA 3.0 or 4.0**, which is on the allowed list, but note **share-alike**: if the game edits a sign (recolours, redraws, merges), the edited sign file is itself a derivative and must be released under CC BY-SA (keep the original licence version, 3.0 or 4.0, on the derivative). Using the unmodified file as an image in the page is "collection/aggregation", but the safest course is to keep them unmodified apart from the technical clean-up below, credit each in `CREDITS.md` with the licence name and link, and keep the repo's own code under its own licence. The user should decide if share-alike is acceptable; if not, the only CC0 alternative is to redraw the signs from the Vienna Convention shapes (the designs themselves are official works, but the drawings are the authors').
- Credit line per file, as required: author name, title (file name), licence with link, source URL, and "changes made" (see below).
- The CC BY-SA 4.0 licence URL is https://creativecommons.org/licenses/by-sa/4.0/ and the 3.0 one is https://creativecommons.org/licenses/by-sa/3.0/ (put them in CREDITS.md as text, which is not served).

## XML metadata (needs a technical clean-up on import)

`scripts/check-invariants.sh` allows only `http(s)://www.w3.org/` strings (XML namespaces). 18 of the 29 files carry other `http://` strings in their XML, none of which is ever fetched (they are namespace URIs, a DOCTYPE, or RDF/Creative Commons metadata): `http://purl.org/dc/...`, `http://creativecommons.org/ns#`, `http://www.inkscape.org/namespaces/inkscape`, `http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd`, `http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd` (that last one is allowed by the sweep). When the signs are imported into `assets/city/`, the importing task must strip the `<metadata>` block, the `sodipodi:`/`inkscape:` attributes and namespaces, and the DOCTYPE (for example with a short script or by hand), record this as "removed editor metadata" in CREDITS.md, and re-render to check nothing changed. Files affected: all except `children-school`, `cyclists-ahead`, `end-priority-road`, `priority-road`, which are already clean, and the files with only 1-3 other URLs (`give-way`, `no-entry`, `no-parking`, `stop`, `pedestrian-crossing-ahead`, `no-left-turn`, `no-right-turn`; these are `cc:` licence or DOCTYPE strings).

Also: `bus-stop`, `one-way-street(-plaque)`, `parking(-on-kerb)`, `pedestrian-crossing`, `pedestrian-zone(-end)`, `playground` and `residential-zone` are 130-190 KB each because they are traced outlines with many nodes (G-series, author Gigillo83). They are vectors and crisp, but if load time matters on the TV they can be simplified or the A/D-series style (small, hand-built) can be preferred. They render identically in the game at any size.

## Uncertain or missing

1. **Pedestrian crossing ahead code.** The best-looking vector (`RO A3 sign.svg`, Dlphetracks) is named "A3" on Commons, which is not the regulation code. The Commons series `RO road sign A22.svg` (Gigillo83, CC BY-SA 4.0, 5.9 KB) exists and is probably the same sign drawn in the A-series style, but I could not download it (see item 5) and have not seen it. The chosen file looks right and is clean.
2. **One-way street (G4 vs G5).** The Romanian regulation distinguishes the sign at the start of a one-way street from the "one-way ahead" repeater. The English Wikipedia labels G04 "one-way traffic ahead" and G05 "one-way traffic". Both are saved; C-S2 (rules check) should confirm which one the game shows and which wording to use. For a child, the blue square with an arrow (`one-way-street.svg`) is the clearer picture.
3. **"Priority to the right" has no sign of its own** in Romania. The game's junction lesson should use A34 (crossroads without priority) or no sign at all, and say that traffic from the right goes first. C-S2 should cite the article.
4. **Parking (G34 vs "P" with a car on the kerb G35)** both saved; G34 is the plain one.
5. **Not downloaded:** `RO road sign A21.svg`, `A22.svg`, `A42.svg` (falling-rock warning, a possible second crossing-ahead drawing, level crossing without barriers). Commons' image server rate-limited this client (HTTP 429, 10-minute bans), so I stopped after the signs the game actually needs. All three are CC BY-SA 4.0 on their file pages (metadata read through the API). Level crossing without barriers (A42) is the only one that might be wanted later.
6. **Pedestrian-zone texts are in Romanian**, and `residential-zone` shows "max 20km/h". If the game ever needs these as pure pictograms, they would have to be redrawn (and the result would be a CC BY-SA derivative).
7. **No signs are missing.** Nothing exists only under a licence outside the allowed list.
