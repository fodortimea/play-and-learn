# assets — edge rules

Images, vectors and sounds. The repository and site are public. See ADR-8 and ADR-9.

- **Allowed licenses only:** CC0 or public domain preferred; CC-BY and CC-BY-SA with attribution. **Never** "personal use only", "editorial use", "free with login" or unclear terms. If in doubt, stop and report: the user decides.
- **Every file is credited in `CREDITS.md`**: file (or a folder for a whole pack), source URL, author, license, and any changes made (e.g. "recolored", "trimmed"). `scripts/check-invariants.sh` (INV-9) fails on an uncredited file.
- **Layout:** `assets/shared/` for UI sounds and icons, `assets/<game>/` per game, `assets/voice/hu/` for generated voice clips only (no third-party files there).
- **Names:** lowercase, words separated by `-`, no spaces (`glass-jar.svg`). GitHub Pages is case-sensitive (INV-3).
- **Formats and size:** SVG or WebP for images (PNG only for small pixel art), M4A/MP3/OGG for sound, mono and short. No file over 1.5 MB (INV-10); aim for far less, because the TV loads everything over Wi-Fi.
- **Consistent style per game:** prefer one pack (e.g. a Kenney set, or OpenMoji) for a whole game rather than mixing looks.
- **No people we know:** no photos or recordings of the children or the family (invariant 12).
- **Children-safe content:** friendly, non-scary pictures and soft sounds; no loud or startling effects.
