---
name: test
description: Full verification that play-and-learn functionality is actually implemented and fit for young children, not just that checks pass. Covers syntax and JSON checks, the invariant sweep, unit tests of game logic, voice-clip and asset-license coverage, a live browser check with keyboard, touch and controller, active code review against the design rules, and mapping acceptance criteria to evidence. Use after every task (the coordinator's "re-run evidence" step), before /milestone, and whenever "is this really done?" is in question. Args: quick | task <ID> | milestone (default: task, for the most recently reviewed task).
---

"Checks pass" is not the bar. **The bar is: every acceptance criterion has evidence, every invariant holds, a child who can't read could play it, and the diff does what the brief asked, nothing less and nothing more.** Run the stages in order. Each stage reports PASS / FAIL / N/A with the quoted evidence.

## Scope

| Arg | Used by | Stages |
|---|---|---|
| `quick` | implementers, before reporting | 1–3 |
| `task <ID>` (default) | coordinator, ALGOL step 4 "re-run evidence" | 0–4, 6–8; plus **5 and 5b (mandatory, ADR-15)** if the task touches anything a user sees or hears |
| `milestone` | coordinator, before `/milestone` | 0–8 over the whole milestone branch (`git diff main...HEAD`) |

If there's no `index.html` yet, say so, run only stages 0, 2 and 6 (on docs and harness), and stop. Don't scaffold from here.

## Stage 0: Context (what is being verified)

- Task ID(s), brief, owned files and acceptance check from `.claude/docs/ledger.md`.
- The diff: `git diff --stat` and `git status --porcelain --untracked-files=all`. For `milestone`, use `git diff main...HEAD`.
- **Ownership:** every changed product file maps to exactly one task's owned files (in a wave, owned files are disjoint). A file owned by no task, or by the wrong task, is a FAIL. This is also the backstop for product files written by the coordinator through the shell.
- **Harness changes:** list any diff to `scripts/`, `.claude/hooks/`, `.claude/settings.json` or `CLAUDE.md`. Each needs a decisions-log entry; a weakened check is a FAIL unless the user signed it off.

## Stage 1: Static

`bash scripts/check.sh` must exit 0. It runs `node --check` on every JS file, `jq` on every JSON file and the manifest, the unit tests and the invariant sweep. Quote failures. As the coordinator, fix nothing yourself; re-dispatch instead.

## Stage 2: Invariant sweep

- `bash scripts/check-invariants.sh` must exit 0 (also part of stage 1; quote it separately).
- Then check by hand what grep can't:
  - **No personal data** of the children in files, file names, clips or images (invariant 12).
  - **Storage** holds only device settings: read every `storage.js` call site (invariant 4).
  - **Games use the core API** for input, audio and voice, also indirectly (no raw `pointerdown` handlers that bypass focus where the core provides one).
  - **CREDITS.md entries are real:** open two or three source URLs and confirm the license stated matches the source (invariant 9).

## Stage 3: Unit tests

- `node --test tests/` and quote the summary.
- **Must-test areas have tests:** each game's round generation (valid rounds for every level, the correct answer is always among the choices, no duplicate choices), answer checking, path finding / solvability where the game has a map, and the core's focus-direction scoring. A new rule function without a test is a FAIL.
- **Test quality:** tests assert behaviour, not implementation details; no `.only`/`.skip`; no weakened assertions in `git diff` on test files without a stated reason; bug fixes have red-first evidence.
- **Spot check:** for one critical test, ask "would this fail if the rule were broken?" If you can't tell, prove it (sabotage, run, revert).

## Stage 4: Voice and asset coverage

- Every key used in code exists in `lang/hu.json` (grep the keys used by the changed modules).
- Every spoken key has its clip (`check-invariants.sh` INV-6) and the clip is not silent or truncated: play two or three with `afplay` and listen, or check duration with `afinfo`.
- New assets: format (SVG/WebP/M4A/MP3/OGG), size under 1.5 MB, lowercase names, a `CREDITS.md` line each.

## Stage 5: Headless browser run (mandatory for the coordinator, ADR-15) and live browser check

**5a. Headless (required evidence).** Serve with `python3 -m http.server 8000`, then run `node scripts/browser-test.mjs <scenario>` for every scenario in `scripts/browser/` that covers the changed screens or game. If the task added a screen or a game and no scenario covers it yet, **write the scenario first** (from the acceptance criteria, not from the implementer's code). The run must: play every level start to finish with the keyboard and with taps, including one wrong answer per round type; take screenshots at 1920×1080, 820×1180 and 1366×768 at every distinct screen state (start, each phase, wrong feedback, celebration); and report zero console errors. **Open and look at every screenshot** (Read the PNG). Paste the run summary and the screenshot paths into the ledger evidence. A missing or failed run means the task is not done; if the script can't run, the verdict is BLOCKED, never "verified by reading the code".

**5b. UI review of the screenshots.** Go through the "UI quality bar" in the root `CLAUDE.md` item by item for every screenshot, and list each defect found (screen, size, what's wrong). Also compare against the approved style (`css/tokens.css`, and the game's approved style page if it has one). Every defect is a review finding (stage 6 rules apply). "Looks fine" without the item-by-item pass is not a review.

**5c. Live check** in Chrome (Claude in Chrome on `http://localhost:8000`) for what headless can't show. For the changed screens or game:
- **Keyboard only:** arrows move focus visibly, Enter chooses, Escape asks "go home?" during a game, R repeats the instruction.
- **Mouse/touch:** every choice is tappable; the focus ring hides while a pointer is used. Resize to a portrait tablet size (e.g. 820×1180) and a TV size (1920×1080): nothing overflows, targets stay big.
- **Every level** of the changed game played start to finish, including one wrong answer per round type (gentle feedback, retry, never game over).
- **Console:** no errors (`read_console_messages`).
- **Sound and controller** can't be verified headlessly: put them on the manual checklist (stage 8) with exact steps.

## Stage 6: Active code review

Read the full diff as a reviewer, not a summariser. Check it against the brief, the invariants, the ADRs, the design rules for children (`CLAUDE.md`) and the scoped `CLAUDE.md` files:

- **Completeness:** does it do *everything* the brief and acceptance check require, including all three levels, wrong answers, the "hear again" action, back/home, and the celebration? Grep the diff for `TODO`, `FIXME`, and silently swallowed errors (`catch {}`).
- **Children:** could a non-reader play it? Is anything timed, punishing or competitive? Are targets big enough from a sofa? Is anything flashing or suddenly loud?
- **Scope:** nothing beyond the brief: no speculative abstractions, drive-by refactors or reformatting.
- **Correctness:** edge cases (first and last round, every level, rapid repeated presses, pressing during transitions, resizing), timers and listeners cleaned up when leaving a game, no double actions from key + click.
- **Platform:** relative paths, lowercase names, nothing that needs `file://` or a remote URL, service-worker cache version bumped if served files changed.
- **Bug pass:** then run the built-in `/code-review` (medium) on the same diff, and triage each finding as real or not, with a reason. **Any change to `sw.js` always gets this pass**, even in `task` scope: headless runs can't see Safari media Range requests, HTTP-cache staleness on a version bump, the shared `github.io` origin or mid-session update mixing (M0 found all four only by review).

Every review finding is either fixed (re-dispatched, max 2 retries) or written into the ledger as accepted with a reason.

## Stage 7: Acceptance trace

Make a table with one row per acceptance criterion (the brief's check for `task`; the milestone's **Accept:** lines from `docs/PLAN.md` for `milestone`): criterion → evidence (command and output, test name, browser observation, or "manual: user") → verdict. **A criterion with no evidence is not met.** "Should work" is not evidence.

## Stage 8: Report

1. Verdict per stage, and overall: **VERIFIED**, **NOT VERIFIED** (list the blocking items) or **PARTIAL** (list what remains).
2. Manual checklist for the user: exact steps and expected outcomes for anything only a human can confirm (sound, voice quality, controller, the TV, the kid test).
3. Update the ledger's Evidence column (and Status, if this was the review step). Every stage that ran adds a line; nothing is marked done on a NOT VERIFIED verdict.

## Bug-fix workflow

For any bug: first reproduce it (a failing unit test, or exact browser steps that show it), then the fix, then the full `quick` scope, not just the new test. If the cause isn't obvious, dispatch the `bug-investigator` first.
