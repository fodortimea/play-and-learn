# play-and-learn — Claude Code contract

Simple educational games for two young children (5.5 and 7) who have had almost no screen time. Played on a TV with a game controller, and also on a tablet (touch) and in desktop Chrome. Plain HTML, CSS and vanilla JavaScript. Hungarian first, set in Romania. Hosted on GitHub Pages from the public repository `fodortimea/play-and-learn`.

## Sources of truth

- `docs/PLAN.md` is the concept, the game designs and the build order. Development is **milestone-gated**: one game at a time. Milestone N+1 does not start until milestone N's **Accept:** criteria demonstrably pass, including the kid test. Run `/milestone` to check.
- `.claude/docs/ledger.md` holds the run state: the current milestone plan, tasks, statuses, evidence and decisions. Read it first in every session.
- `.claude/docs/architectural-decisions.md` holds the "why". If a `CLAUDE.md` and an ADR disagree, the ADR wins. Fix the drift in both.
- `docs/drafts/` holds pre-harness drafts (written before ALGOL was set up). They are **reference material for implementers**, not product code, and are never served.

## Orchestration: ALGOL delivery harness (ADR-13)

This repo runs under **ALGOL** (Agent Layered Governance & Observation Loop), the user's harness. The **delivery harness** does the work: a coordinator, implementers, an investigator, the ledger and guardrails. The **assurance harness** checks the agents: sessions are recorded and audited, and an independent judge scores them. Start sessions **from this repo's root** with `claude_harness` so they're recorded. The launcher is defined in `~/projects/harness-fixtures/shell/claude-harness.zsh` and must be sourced in the shell profile. A session launched elsewhere doesn't load this repo's `.claude/`: no hooks, no `implementer` agent type, no `/test` or `/milestone`. The harness is then silently inert.

### Roles

| Role | Who | Does | Never |
|---|---|---|---|
| Human owner | the user | approves each milestone plan and its decision envelope; runs the kid test; pushes (release) | — |
| Coordinator | main session | plans, briefs, re-runs evidence, reviews the code **and plays the game in a headless browser** (ADR-15), keeps the ledger, commits verified tasks | writes product code (`index.html`, `css/`, `js/`, `lang/`, `assets/`, `tools/`, `tests/`, `sw.js`, `manifest.webmanifest`, `package.json`, `CREDITS.md`) |
| Implementer | `implementer` subagent | builds one scoped task within its owned files | edits outside its owned files; approves its own work |
| Investigator | `bug-investigator` subagent | diagnoses, read-only | changes any file |

### Flow per milestone (one game = one milestone)

1. **Plan.** The coordinator drafts the milestone's task list in `.claude/docs/ledger.md`. Each task has an owner, owned files, dependencies, required evidence and stop-if conditions. The plan also includes a **decision envelope**: what the coordinator may decide without asking.
2. **Approve.** The user signs off the plan and the envelope. Nothing is dispatched before that.
3. **Build in waves.** Tasks with no open dependencies and **no shared files** run in parallel. Anything overlapping runs one at a time. A wave closes only when its evidence is verified.
4. **Inside one task:** brief (scope, owned files, stop-if) → build → self-check report → **the coordinator re-runs the evidence** (never trusts the claim) → review the diff against the invariants → commit. A failure is re-dispatched, at most **2 retries**. If it still fails, escalate to the user and never lower the bar.
5. **Record.** Update the ledger at **every state change**, not at the end: to do → dispatched → review → done, or stuck. A fresh session reads it, checks it against the code, and resumes.
6. **Kid test.** The user plays it with the children on the real TV and reports back. Findings become tasks in the same milestone, not "later".
7. **Release.** Work happens on a branch per milestone (`game/<n>-<name>`). The coordinator commits each verified task with its task ID in the message. `/milestone` must PASS (or the user asks for a preview release), and then **the coordinator merges the branch into local `main` (squash) and commits it; the user reviews and pushes** (user decision 2026-12-13). GitHub Pages publishes `main`. Agents never push, create repositories, change Pages settings or open PRs; subagents never use git.

### Guardrails (hooks, `.claude/hooks/`, wired in `.claude/settings.json`)

| Event | Script | Enforces |
|---|---|---|
| SessionStart | `session-start.sh` | Orients from durable state (branch, ledger open tasks); warns if the session isn't recorded or there are product changes on `main` |
| PreToolUse (Edit/Write) | `guard-edit.sh` | **The coordinator can't edit product code. Implementers can edit only `dispatched` ledger Owns.** The investigator is read-only. Nobody edits `.env*` |
| PreToolUse (Bash) | `guard-bash.sh` | No push/PR/`--no-verify`, no GitHub repository, Pages or release changes. Destructive git asks first. Only the coordinator merges (release, locally). Subagents can't use git or write coordinator files by shell. The investigator can't write into the repo. The coordinator is asked before obvious shell writes into product files. On `main` only the release commit (a merge or squash in progress) |
| PreToolUse (Agent) | `snapshot-coord.sh` | Fingerprints coordinator territory (harness, ledger, docs, scripts, `CLAUDE.md` files) when the coordinator spawns a subagent; the coordinator's own edits refresh it file by file |
| PostToolUse (Edit/Write) | `post-edit.sh` | Syntax check (`node --check` for JS, `jq` for JSON) plus `scripts/check-invariants.sh --file`. Violations are fed back immediately |
| Stop | `stop-gate.sh` | `scripts/check.sh` (syntax, JSON, unit tests, invariant sweep) must be green before "done" (blocks once). Reminds if the ledger is stale |
| SubagentStop (implementer) | `subagent-stop.sh` | Owned-files audit, **coordinator-territory audit against the snapshot** (any route, Bash included), plus syntax check, before an implementer may report |

Paths are normalised (`.`, `..`, `//`) before any ownership decision. The self-test is `bash .claude/hooks/test-hooks.sh`. Run it after any hook change. Hooks are guardrails, not proof: the release gate is `/test milestone` plus `/milestone` plus the kid test plus the user's push.

**Known limitations (by design, caught by review instead):**
- **The coordinator can still write product code through the shell** by routes regexes can't see (interpreters, scripts, unusual redirects). `guard-bash.sh` asks on the obvious ones; `/test` stage 0 (every changed product file must belong to a task) is the backstop.
- **While a subagent is dispatched, the coordinator edits coordinator files (ledger, docs, scripts, harness) with Edit/Write, not the shell.** The coordinator-territory baseline refreshes only on Edit/Write; a shell edit would be reported as the subagent's change at its stop audit (fails safe, but noisy). Learned in M0.
- **Guards read the whole command text.** A command that merely *mentions* a forbidden flag or path (e.g. a script whose text contains it) is refused too. Put such text in a file and run the file.
- **Changes to the harness itself can weaken it.** Any diff to `scripts/`, `.claude/hooks/`, `.claude/settings.json` or the invariants in this file is listed in the ledger's decisions log and shown to the user at the gate (`/milestone` step 5) for sign-off. Never weaken a check to get to green.
- **The assurance half needs the launcher.** Until `claude_harness` is sourced in the shell profile (H-5) and the repo is registered (H-4), only the delivery half of ALGOL runs here.

### Always escalate to the user

Decisions outside the approved envelope; any account, credential or external service (GitHub settings, paid voices, asset sites that need a login); any widening of permissions in `.claude/settings.json`; any asset whose license is unclear; irreversible actions; a task failing after 2 retries.

### Further rules

- Briefs are **self-contained**. Subagents don't see this conversation. Include the milestone, the `docs/PLAN.md` and ADR sections, the invariants that apply, the owned files, the stop-if conditions and the acceptance check.
- **Fresh spawn vs resume.** Use a fresh implementer for each new task. For fixes to an agent's just-finished output, resume it with SendMessage.
- **Hard rule: the coordinator tests every playable change in a headless browser, not only by reading the code (ADR-15).** For every task that touches anything a child sees or hears, the coordinator runs `node scripts/browser-test.mjs` (headless Chrome driven over the DevTools protocol, no npm). It plays the changed game with keyboard and touch through every level, including wrong answers. It also takes screenshots at TV (1920×1080), tablet portrait (820×1180) and desktop (1366×768) sizes, and checks the console for errors. The coordinator **looks at every screenshot** and judges it against the UI quality bar below. A task with UI changes is never `done` without this run's output and screenshots in the ledger evidence. The scenarios live in `scripts/browser/` and are written by the coordinator from the acceptance criteria, never by the implementer whose work they test. Claude in Chrome on `http://localhost:8000` is the extra check for what headless can't show (real focus feel, animation smoothness).
- **Models should be pinned, not left on auto.** *Open decision (H-3):* the coordinator runs on whatever the session uses, the implementer on the `sonnet` alias. Until pinning is decided, record the actual model IDs in the ledger when a task completes.
- **Bootstrap exception:** the very first commit (docs and harness only) goes on `main`, with the user's explicit go-ahead. After that, milestone branches only.

### Working with this user

- **One new idea at a time.** Small first version, then layers. Full end-state architectures up front overwhelm, so offer the map only on request.
- **Agree before building.** Propose options and a plan and wait for a decision before writing code. The user has stopped premature work before.

## Core principles

- **Simplicity first.** The minimum code that makes the game fun and teaches its goal. No abstractions for hypothetical future games.
- **Surgical changes.** Touch only what the task requires.
- **No laziness.** No `TODO: implement`, no placeholder art or silent clips presented as done.
- **Surface assumptions.** State what you're assuming (about the design, a browser API, the TV). Ask when something is ambiguous.
- **Verify browser facts.** Gamepad, Web Audio, autoplay and service-worker behaviour differ between Chrome, Safari and TV browsers. Check current documentation, not memory.

## Design rules for children (review-only: no script can check these)

- **No reading needed.** Every instruction a child needs is spoken (a voice clip) and shown with pictures. Text on screen is decoration for the parent at most.
- **Kids never speak.** No microphone, no speech recognition.
- **No losing, no pressure.** No game over, no lives, no timers that punish, no scores, no comparison between children. Mistakes get a gentle sound, a short spoken hint, and another try.
- **One action at a time.** Move (D-pad, arrows, swipe-free taps) and confirm (A, Enter, tap). Nothing needs fast reflexes or two buttons at once.
- **Big and calm.** Targets readable from the sofa (minimum ~12% of screen height for choices), high contrast, no flashing, no loud sudden sounds.
- **Short.** A game takes about 3–5 minutes and ends with a celebration.

## UI quality bar (ADR-15; the user hates sloppy UIs, so this is reviewed as strictly as the invariants)

A screen is not done because it works; it is done when it also looks deliberate and polished. Every reviewer (coordinator at review, implementer before reporting) checks the screenshots against this list, and **any failure is a review finding** that is fixed or explicitly accepted by the user, never waved through.

- **One visual system.** Colours, type sizes, spacing, corner radii, shadows and durations come from the design tokens in `css/tokens.css` (CSS custom properties, defined in milestone 0 and approved by the user). No one-off magic numbers or ad-hoc colours in game CSS.
- **Alignment and rhythm.** Things line up on a clear grid; spacing is even and comes from the spacing scale; groups are visually grouped; nothing is a few pixels off.
- **Nothing broken at any size.** No overflow, clipping, scrollbars, overlapping elements, squashed or stretched images, or layout jumps, at TV, tablet portrait and desktop sizes. Long Hungarian words never break the layout.
- **Polished states.** Focus is clearly visible and looks the same everywhere (a designed ring, not the browser default). Pressed, correct, wrong and disabled states are designed, not default. No browser-default buttons, fonts or outlines anywhere.
- **Calm, smooth motion.** Transitions are short and eased, never janky, and never flash; `prefers-reduced-motion` is respected. No content pops in without a transition where a transition is expected.
- **Images crisp.** SVG or correctly sized raster; nothing blurry or pixelated on a 1080p TV; consistent art style within a game.
- **Hierarchy.** On every screen it is obvious what to look at and what to press; one main action at a time; decoration never competes with the choices.
- **Loading is designed.** No flash of unstyled content and no empty frames; the loading screen looks like part of the game.

## Invariants: violating any of these is a bug, even if the checks pass

1. **Self-contained and offline.** No `http://` or `https://` references in served code (HTML, CSS, JS, manifest, service worker). No CDNs, web fonts, analytics or remote assets (ADR-8).
2. **Relative paths only.** The site lives under `/play-and-learn/`. No root-absolute `src="/…"`, `href="/…"`, `url(/…)` or `import '/…'` (ADR-2).
3. **Lowercase, space-free file names** for everything served (`css/`, `js/`, `lang/`, `assets/`). GitHub Pages is case-sensitive; macOS isn't (ADR-2).
4. **No tracking, profiles or scores.** Browser storage (`localStorage`, `sessionStorage`, `indexedDB`, cookies) is used only in `js/core/storage.js`, and only for device settings such as sound on/off (ADR-7).
5. **All child-facing words live in `lang/<code>.json`.** No Hungarian text in JS, HTML or CSS (no accented Hungarian letters outside `lang/`; the app name in `manifest.webmanifest` is the one exception) (ADR-6).
6. **Every spoken line has a current recorded clip.** Each key in `lang/hu.json` has `assets/voice/hu/<key>.m4a`, and `assets/voice/hu/clips.json` records the hash of the text it was recorded from, so a changed line with an old clip fails (ADR-5).
7. **Speech, audio and input go through the core.** `speechSynthesis` only in `js/core/voice.js`. `AudioContext` only in `js/core/audio.js`. Raw keyboard/gamepad listeners and `getGamepads` only in `js/core/input.js`. Games use the core API (ADR-4).
8. **No runtime dependencies.** No bare import specifiers (`import … from 'lib'`); imports start with `./` or `../`. No frameworks (ADR-1).
9. **Every third-party asset is licensed and credited.** Each file under `assets/` (except the generated `assets/voice/`) is listed in `CREDITS.md` with source, author and license. CC0 preferred, CC-BY with credit, never "personal use only" (ADR-9).
10. **Assets stay small.** No single asset over 1.5 MB (TV loading over Wi-Fi) (ADR-9).
11. **No blocking dialogs.** No `alert(`, `confirm(` or `prompt(`. They freeze controller input on the TV.
12. **No personal data of the children** anywhere in the repo: no names, photos or voice recordings. The repository and site are public.
13. **Secrets are never committed.**
14. **Kids never speak.** No microphone, recording or speech recognition (`getUserMedia`, `SpeechRecognition`, `MediaRecorder`) in served code (ADR-5).

## Hard rules (from the harness)

- **Agents never open or merge PRs, never push, and never run deploy-like actions** (including `gh repo create`, Pages settings and releases). Only the coordinator commits: verified ledger tasks on a milestone branch, and on `main` only the release merge (squash) of a verified branch. The user pushes.
- **Never weaken a check, test or acceptance criterion to get to green.** If a gate is red, either the contract or the code is wrong, and the user decides which.
- **Third-party skills and MCP servers are dependencies.** Audit before adopting. Never connect unvetted ones that get credential or filesystem access.

## Stack

Plain HTML, CSS and JavaScript ES modules; no framework, no build step, no runtime dependencies (ADR-1). DOM/CSS/SVG rendering by default, `<canvas>` only where many things move (ADR-12). Web Audio for sounds, pre-recorded Hungarian voice clips with the browser `hu-HU` voice as fallback (ADR-5). Gamepad API, keyboard, TV remote and touch through one input layer (ADR-4). Web app manifest and service worker for offline use (ADR-8). Node's built-in test runner for pure game logic, with no npm packages (ADR-11).

## Commands

```sh
python3 -m http.server 8000      # serve locally, open http://localhost:8000
node scripts/browser-test.mjs <scenario>   # headless Chrome: play a scenario, screenshots at TV/tablet/desktop (self-test: bash scripts/browser/selftest/run.sh)
bash scripts/check.sh            # syntax + JSON + unit tests + invariants (what the Stop hook runs)
bash scripts/check-invariants.sh # invariant sweep only (--file <path> for one file)
node --test tests/               # unit tests (pure logic only)
bash .claude/hooks/test-hooks.sh # harness self-test
```

`tools/make-voice.sh` (milestone 0) will generate the voice clips from `lang/hu.json`.

## Verification

- **`/test` is full verification, not just running checks.** Static checks, the invariant sweep, unit tests, a **headless browser run with screenshots** (mandatory for the coordinator on anything visible, ADR-15) plus a live browser check (keyboard, touch, and controller where available), a **UI review of the screenshots against the UI quality bar**, active code review of the diff against the design rules, and an acceptance trace mapping each criterion to evidence. Scopes: `quick` (implementers), `task <ID>` (the coordinator's re-run of the evidence), `milestone` (before `/milestone`).
- Game logic (round generation, answer checking, path finding) is written as pure functions in their own module so it can be unit-tested without a browser. These must stay tested.
- Bug-fix workflow: reproduce first (a failing test or a written browser repro), then fix.

## Edge rules (scoped `CLAUDE.md` files load when you work in that area)

`js/core/` (the only place for input, audio, voice, storage) · `js/games/` (one module per game, logic separate from rendering) · `lang/` (text and voice keys) · `assets/` (licensing, size, naming).
