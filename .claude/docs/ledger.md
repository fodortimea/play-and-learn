# Ledger: the single source of run state

The coordinator updates this at **every state change**, not at the end. A fresh session reads it, checks it against the code and git log, and resumes. Statuses: `todo` → `dispatched` → `review` → `done`, or `stuck` (needs the human), or `deferred` (the user moved it out of scope; never counts as passed).

**Hooks read this file.** `guard-edit.sh` lets an implementer edit only files in the **Owns** column of rows whose Status is `dispatched`. `subagent-stop.sh` audits changed files against the same column. Keep the task-table format exact:
- Owns entries are comma-separated, in backticks.
- `dir/` means everything under the directory.
- `!path` excludes a path.

## Current milestone

**Milestone:** 0 (Foundation). **Gate PASS** 2026-12-12; awaiting the user's merge and push (release).
**Branch:** `game/0-foundation`
**Plan approved by user:** yes, 2026-12-12 ("You have my permission to start the implementation according to the plan as the coordinator"), including the decision envelope below
**Accept:** see `docs/PLAN.md` §3, "0. Foundation", **Accept:** line.

### Decision envelope (approved; the coordinator may decide these without asking)
- Internal file layout inside `js/core/`, `css/`, `tests/`; CSS styling within the design rules in `CLAUDE.md`.
- Voice generation parameters (speaking rate, pauses, audio format details) within ADR-5.
- Choice of shared UI sounds and icons, if CC0 or CC-BY and recorded in `CREDITS.md` (ADR-9).
- Hungarian wording of the foundation's UI lines (start, home, level, "go home?", praise, "try again"). The user reviews the wording at the gate.
- **Not in the envelope:** any runtime dependency or npm package; any ADR change; a paid or account-based voice or asset service; any GitHub action (repository, Pages, push); any asset with an unclear license; changes to the Accept criteria.

### Tasks: milestone 0, in waves
Tasks in the same wave share no files and run in parallel. A wave closes only when its evidence is verified (`/test task <ID>`).

| ID | Task | Owner | Owns | Needs | Wave | Status | Evidence | Commit |
|---|---|---|---|---|---|---|---|---|
| M0-T1 | Core engine as ES modules, rebuilt from `docs/drafts/` against ADR-1/3/4/7: `index.html` (including `<link rel="manifest" href="manifest.webmanifest">` and a failure-tolerant registration of `sw.js`, which M0-T3 writes), stylesheet with design tokens in `css/tokens.css` (palette, type scale, spacing scale, radii, shadows, focus ring, motion durations; every other stylesheet uses only these), `js/core/` (app/screens, input + focus, audio with code-generated sounds as fallback for missing files, voice API that plays `assets/voice/hu/<key>.m4a` with `hu-HU` speech fallback, **asset loader** that preloads a game's images and sounds behind a short loading screen and tolerates missing files, storage for settings only, round runner, celebration), a demo game proving the runner, the `{"type":"module"}` `package.json`, and unit tests for the pure parts (focus-direction scoring, round runner, loader bookkeeping) | implementer | `index.html`, `css/`, `js/core/`, `js/games/demo.js`, `tests/core/`, `package.json`, `!js/core/CLAUDE.md` | — | 1 | done | coordinator re-run after fix round 1: check.sh GREEN (23 tests); headless foundation-keyboard/touch/mouse/pad/history all steps pass at their sizes (only expected sw.js/manifest 404 until M0-T3, allow-listed temporarily); pad on start without activation stays + nudges, key unlocks audio (AudioContext running); history back adds no stale entry (red-first shown by implementer); target sizes ≥12% (measured); UI review passed; /code-review findings fixed. Implementer model claude-sonnet-5-5 | 2689cbd |
| M0-T2 | Text and voice pipeline: `lang/hu.json` with the foundation's lines (keys agreed in the brief), `tools/make-voice.sh` (Tünde → m4a, idempotent, regenerates only lines whose text hash changed, writes `assets/voice/hu/clips.json` key → SHA-1 of the text), generated clips | implementer | `lang/hu.json`, `tools/`, `assets/voice/` | — | 1 | done | coordinator re-run: check.sh GREEN; make-voice idempotent (0 made / 24 skipped); change + removal branches verified on a temp copy (hash matches); 24 clips, 336 KB; Hungarian reviewed; implementer model claude-sonnet-5-5 | ab67d07 |
| M0-T3 | Offline and install: `manifest.webmanifest`, `sw.js` (versioned cache of the app shell, `lang/`, the voice clips and shared assets; list built from the files M0-T1 and M0-T2 produced), app icons, shared UI sounds if needed, `CREDITS.md` entries. Does not touch `index.html` (M0-T1 links and registers it) | implementer | `manifest.webmanifest`, `sw.js`, `assets/shared/`, `CREDITS.md`, `tests/sw.test.js` | T1, T2 | 2 | done | fix round 1 (gate review): Range→206 (parseRange tested), precache with cache:reload, activate deletes only play-and-learn-* caches (foreign other-v1 kept, verified by implementer), no skipWaiting/claim (update on next launch), completeness test walks all of assets/. Coordinator re-run: check.sh GREEN (27 tests); foundation-offline under /play-and-learn/: offline Range bytes=0-99 → [206,100,"bytes 0-99/16801"], full → 200, full game offline to celebration; all 8 foundation scenarios PASS, zero console errors. Model claude-sonnet-5-5 | 467b82a, 78ca96c |
| M0-U0 | **Look approval**: the user approves the design tokens (`css/tokens.css`: palette, type, spacing, radii, focus ring, motion) and the home and demo screens, from headless screenshots at TV and tablet sizes | user | — | T1 | 2 | done | user approved the look "as is" 2026-12-12 (TV + tablet screenshots) | |
| M0-U1 | TV and controller check with the manual checklist (the user's real setup) | user | — | T1, T2, T3 | 3 | deferred | user 2026-12-12: TV setup is a mini PC with internal access, "Not in scope" for now. Accept (7) waived for this gate by the user, NOT passed. Open TV risks to check later: real gamepad (edge detection, slow repeat), sound after a controller-only start (needs one key/click/tap), service worker on the TV browser | |
| M0-G | Gate: `/test milestone` + `/milestone`; hand the merge, push, repository creation and Pages setup to the user | coordinator | — | all | 4 | done | /milestone verdict PASS 2026-12-12 (criteria 1 controller + 7 TV waived by the user, recorded as deferred, not passed); harness changes signed off by the user; release handed to the user | |

Stop-if conditions, for every implementer task in this milestone:
- the task needs a runtime dependency, a CDN or any remote URL
- a browser API behaves differently from the brief (e.g. gamepad or autoplay rules), or contradicts an ADR
- the task needs a file outside its Owns
- an asset's license is unclear, or needs an account to download
- any secret, account or credential is needed

### Gate M0 (2026-12-12)
- Accept (1) keyboard ✅ / mouse ✅ (headless, all steps) / controller: logic ✅ with a simulated pad; real controller ⏸ deferred by the user ("as it is a browser game it should work"), waived, not passed
- Accept (2) touch on tablet ✅ · (3) clips + deleted-clip fallback ✅ (foundation-voice, foundation-voice-fallback) · (4) back → keep playing focused ✅ · (5) offline after one visit ✅ (sub-path, Range) · (6) check.sh GREEN ✅ · (7) TV ⏸ deferred by the user (waived, not passed)
- Invariants 1–14 swept clean (with positive controls). UI review passed; look approved by the user (M0-U0)
- Code review: 3 bugs in M0-T1 and 5 in M0-T3 found by /code-review and fixed (1 fix round each)
- **Harness retro:** (a) the coordinator's shell edits of coordinator files while a subagent runs are blamed on the subagent (baseline refreshes only on Edit/Write): refresh the baseline in guard-bash or use Edit/Write during dispatches; (b) stop-gate's "ledger not updated" fires when the ledger change is already committed: compare against the last commit too; (c) headless runs can't see Safari/HTTP-cache/shared-origin service-worker issues: /code-review on every sw.js change is mandatory (add to /test stage 6); (d) shell sweeps must run under bash (zsh doesn't word-split) and include a positive control

## Harness backlog

| ID | Task | Why | Status |
|---|---|---|---|
| H-1 | PreToolUse role guards (coordinator writes no product code; implementer owned files; investigator read-only; no push/deploy) | ALGOL layer-1 guardrail | **done**: `guard-edit.sh`, `guard-bash.sh`; hardened after review (path normalisation, shell writes to coordinator files, coordinator shell writes ask); self-test 108/108 (synthetic input; live check is H-6) |
| H-10 | Coordinator-territory audit: snapshot on spawn, compare at implementer stop | Review item 2: implementers could change the harness by shell unnoticed | **done**: `snapshot-coord.sh`, `subagent-stop.sh`; covered by the self-test; live check is part of H-6 |
| H-2 | Scoped `CLAUDE.md` on edges | Setup-README litmus | **done**: `js/core/`, `js/games/`, `lang/`, `assets/`. Revisit at each `/milestone` retro |
| H-3 | Decide model pinning (coordinator + implementer) | ALGOL: models pinned, never auto | todo (user decision) |
| H-4 | Register play-and-learn under `harness-fixtures/projects/personal/play-and-learn/` | Assurance-harness registry | todo (ask the user) |
| H-5 | Source the `claude_harness` launcher in the shell profile (`~/.zshrc`) | This session was not recorded (no `OTEL_RESOURCE_ATTRIBUTES`) | todo (user decision; outside this repo) |
| H-6 | Live-verify the hooks in a real session: an implementer edit outside Owns is blocked; the coordinator's product edit is blocked; the `Agent` snapshot is written; the SubagentStop `implementer` matcher really fires | Self-test uses synthetic input | partly done: coordinator side verified live 2026-12-12 (guards fired in this session); implementer side at the first dispatch of milestone 0 |
| H-7 | Git pre-commit hook (`harness-scan-diff`) installed via `harness-fixtures/scripts/install-git-hooks.sh` | Invisible-payload and downgrade scan on commits | done (2026-12-12) |
| H-8 | Headless browser test driver `scripts/browser-test.mjs` (Node built-ins + Chrome DevTools Protocol, no npm) and scenario format in `scripts/browser/`; screenshots at 1920×1080, 820×1180, 1366×768; fails on console errors | **Required by ADR-15** (user, 2026-12-12) | **done** 2026-12-12: `scripts/browser-test.mjs` (CDP over Node built-ins; keys, click, tap via synthesized gesture, waits, focus/visibility/eval checks, screenshots at TV/tablet/desktop with automatic overflow/clipping checks; fails on console errors, uncaught exceptions and failed requests; 15 s timeout per CDP command). Self-test `bash scripts/browser/selftest/run.sh` PASS (good scenario passes, planted overflow + console error fail). Note: a missing favicon is reported as a failed request, so the app must declare an icon |
| H-9 | Fixtures, hand-labels and calibration for this repo's agents | Assurance harness; needs real sessions first | later |

## Decisions log

| Date | Decision | By | Within envelope? |
|---|---|---|---|
| 2026-12-12 | Plan (`docs/PLAN.md`): one game at a time, Phase A easy list then Phase B; road safety extended (signs, roundabouts, right of way) | user | n/a (pre-plan) |
| 2026-12-12 | Hungarian first, Romania setting; pre-recorded voice; kids never speak; no tracking or competition; public repo `fodortimea/play-and-learn` on GitHub Pages | user | n/a (pre-plan) |
| 2026-12-12 | ALGOL harness instantiated; pre-harness drafts moved to `docs/drafts/` | coordinator, on the user's request | n/a (pre-plan) |
| 2026-12-12 | Harness review fixes: path normalisation; coordinator-territory snapshot audit; subagent shell writes to coordinator files denied; coordinator shell writes to product ask; INV-5 extended to HTML/CSS; INV-6 checks clip freshness via `clips.json`; new INV-14 (no microphone); rename-aware product-change detection; harness diffs shown at the gate. No check weakened | coordinator, from the user's review | n/a (pre-plan) |
| 2026-12-12 | Bootstrap commit stays as it is (not rewritten) | user | n/a |
| 2026-12-12 | Dinosaur Detective is built first after M0 (milestone `game/1-dinosaur-detective`); skeletons, not silhouettes; no classification step; any fossil creature allowed; detailed plan `docs/games/dinosaur-detective.md` (draft v2) | user | n/a (pre-plan) |
| 2026-12-12 | **Harness change (needs user sign-off):** new `skeleton-artist` agent (`.claude/agents/skeleton-artist.md`, sonnet) and `skeleton-art` skill for Dinosaur Detective art. Guards treat it exactly like the implementer: `guard-edit.sh` and `subagent-stop.sh` owner pattern `^(implementer\|skeleton-artist)$`, SubagentStop matcher `implementer\|skeleton-artist` in `settings.json`. 6 self-test cases added (114/114). No check weakened | coordinator (user asked for an agent + skill) | test-hooks 114/114 |
| 2026-12-12 | Dinosaur Detective v3 direction: 20 creatures; diagram puzzle look approved; Smilodon = "kardfogú tigris"; ⭐/⭐⭐ dig → clean → assemble → life look + info; ⭐⭐⭐ mixed bones of 2–3 creatures to sort and assemble. Tools potrace + ImageMagick installed via Homebrew (user permission) | user | n/a |
| 2026-12-12 | **Harness change (needs user sign-off):** ADR-15 headless browser testing is a hard requirement for the coordinator, plus the UI quality bar. Changed: `CLAUDE.md` (roles, further rules, new "UI quality bar" section, verification, commands), ADR-11 amended + ADR-15, `/test` stage 5 (5a headless run, 5b UI review, 5c live), `/milestone` step 3, `implementer.md` UI section, H-8 now required. M0 plan: `css/tokens.css` added to M0-T1, new M0-U0 look approval. Checks strengthened, none weakened | user | n/a |
| 2026-12-12 | Gate M0: real-controller check skipped by the user (waived, recorded as deferred); **all harness changes on game/0-foundation signed off by the user** (skeleton-artist agent + skill, ADR-15 headless/UI bar, browser-test driver + scenarios, INV-8 node: in tests); verdict PASS | user | /milestone run |
| 2026-12-12 | M0-U0 look approved as is; M0-U1 TV check declared out of scope for now by the user (Accept criterion 7 waived for the M0 gate, recorded as deferred, to be done before the kid test of a game) | user | AskUserQuestion answers |
| 2026-12-12 | **M0 plan and envelope approved**; coordinator may start implementation per plan | user | n/a |
| 2026-12-12 | Dinosaur Detective style approved from the T. rex sample (scratchpad): skeletal-diagram look with dark halo per piece, ⭐ 3 pieces / ⭐⭐ 5 pieces, patchy dirt cleaning; museum board shows the **easier** variant (faint body shadow inside the dashed outline) | user | sample sheet reviewed against UI bar |
| 2026-12-12 | **Harness change (needs user sign-off):** INV-8 in `scripts/check-invariants.sh` now allows `node:` built-in imports **in tests only** (tests are never served; invariant 8 is about runtime dependencies). Probe: `node:test` allowed, `lodash` still flagged in a test. Driver: `tapEval`/`clickEval`, `keyUntil` steps, eval results printed, allow-list also matches log text | coordinator | probe + check.sh GREEN + driver selftest PASS |
| 2026-12-12 | Finding (retro): `subagent-stop.sh` blamed the implementer for coordinator edits made **by shell** while it ran (baseline refreshes only on Edit/Write). Fails safe (over-reports). Fix candidate: refresh the baseline from `guard-bash.sh` when the coordinator writes coordinator files by shell, or have the coordinator use Edit/Write for harness files during a dispatch | coordinator | observed in M0-T1 stop report |
| 2026-12-12 | M0 plan fixes from review: manifest link + SW registration moved into M0-T1; asset loader and code-generated sound fallback added to M0-T1; M0-T3 now needs T1 and T2 | coordinator, from the user's review | n/a (plan not yet approved) |

## Findings and harness retros

*One line per milestone from `/milestone` step 8.*
