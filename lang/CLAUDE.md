# lang — edge rules

All words a child hears or sees. See ADR-5 and ADR-6.

- **`hu.json` is a flat JSON object: key → Hungarian text.** Keys are lowercase `[a-z0-9._-]`, grouped by prefix (`core.`, `recycling.`, `robot.`…), and stable: a key is also the voice clip's file name (`assets/voice/hu/<key>.m4a`). Keys starting with `_` (e.g. `_meta`) are not spoken and get no clip.
- **Every key gets a current clip.** After adding or changing text, run `tools/make-voice.sh`. It writes `assets/voice/hu/clips.json` (key → SHA-1 of the exact text, UTF-8, no trailing newline). `scripts/check-invariants.sh` (INV-6) fails if a clip is missing or was recorded from older text.
- **Write for a 5-year-old listener:** short sentences, everyday words, one instruction per line, friendly tone, informal address ("te", not "Ön"). Say *what to do*, not *what not to do*. Hints explain the reason ("A banánhéj a barna kukába megy, mert földdé válik.").
- **Correct Hungarian matters**: accents (á é í ó ö ő ú ü ű), not their look-alikes (õ û). Plural, case and article agreement must be right in every combination the game produces; prefer whole sentences per case over gluing words together, because Hungarian suffixes depend on the word.
- **Romanian context** (ADR-14): bin colors, road signs and rules as used in Romania.
- Later languages are added as `lang/ro.json` / `lang/en.json` with the **same keys**.
