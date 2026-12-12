# Play & Learn (Játssz és tanulj)

Simple educational games for young children who are new to screens, playable on a TV with a game controller, on a tablet, or in a desktop browser. Hungarian first.

- Plain HTML + vanilla JavaScript, no build step.
- Live site: https://fodortimea.github.io/play-and-learn/
- Plan and game designs: [docs/PLAN.md](docs/PLAN.md)

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
bash scripts/check.sh   # syntax, JSON, unit tests, invariants
```

## How it's built

Built with Claude Code under the ALGOL harness: see [CLAUDE.md](CLAUDE.md) and `.claude/` (ledger, decisions, agents, hooks). One game at a time, each on a `game/<n>-<name>` branch; releases are merged and pushed by a human.

## Controls

| Action | Controller | Keyboard / TV remote | Touch |
|---|---|---|---|
| Move | D-pad / left stick | Arrow keys | — |
| Choose | A | Enter / Space | Tap |
| Back | B | Esc / Backspace | 🏠 button |
| Hear again | Y | R | 👂 button |
