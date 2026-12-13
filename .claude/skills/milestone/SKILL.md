---
name: milestone
description: Gate-check the current milestone (the foundation or one game) of play-and-learn against its Accept criteria in docs/PLAN.md, before declaring it done or starting the next game. Use at every milestone boundary.
---

Development is milestone-gated (ADR-10): milestone N+1 doesn't start until milestone N's **Accept:** criteria demonstrably pass, including the kid test.

## Procedure

1. **Identify the current milestone from repo state** (branch name `game/<n>-<name>`, what exists, the ledger), not from memory of the conversation. Say which milestone you're checking.
2. **Quote that milestone's Accept criteria** from `docs/PLAN.md` verbatim: the general "Accept, for every game milestone" list plus anything specific to the game (or the Foundation's own **Accept:** line for milestone 0).
3. **Run `/test milestone`** (all stages over `git diff main...HEAD`) and use its acceptance trace. Then confirm each criterion with evidence, not assertion:
   - Checkable criteria: run `bash scripts/check.sh` and quote the result.
   - Browser criteria: quote the headless run (`scripts/browser-test.mjs`: scenario, result, screenshot paths) and what you observed in the live check (which screen, which input, what happened). No headless run for the milestone's screens means BLOCKED (ADR-15).
   - UI quality: the stage 5b item-by-item UI review is done for every screen of the milestone with no open defects, or each remaining one accepted by the user in the ledger.
   - Human criteria (sound, voice quality, controller on the TV, the kid test): give the user a short manual checklist with exact steps and expected outcomes, and don't mark these passed yourself until the user reports back.
4. **Run the invariant sweep** (root `CLAUDE.md`, invariants 1–14). Put the sweep in a script file and run it with **bash** (zsh doesn't word-split `$VAR` lists, so greps silently search nothing; macOS grep has no `-P`, use perl for Unicode classes), and include a **positive control** per scan type (a pattern that must match) so an empty result proves something. For each invariant, give a concrete check, for example:
   - `grep -rnE 'https?://' index.html css js sw.js manifest.webmanifest`
   - `git ls-files | grep -E '[A-Z ]'` on served folders
   - every `assets/` file appears in `CREDITS.md`
   - no child's name, photo or voice in the repo
5. **Ledger check** (`.claude/docs/ledger.md`): every task in the milestone is `done`, with evidence and a commit. None is `stuck` or silently missing. Each commit message on the branch carries its task ID (`git log main..HEAD --oneline`). The decisions log has no decision outside the approved envelope that the user didn't sign off.
   - **Harness diff for sign-off:** show the user `git diff main...HEAD --stat -- scripts/ .claude/hooks/ .claude/settings.json CLAUDE.md` and summarise each change in one line, saying explicitly whether any check got weaker. A harness change without a decisions-log entry and the user's sign-off blocks the gate.
6. **Kid-test check:** the user has reported the kid test (both children, the real TV). Findings are fixed or explicitly accepted by the user, and recorded in the ledger.
7. **Verdict:** **PASS** (criteria verified and the manual checklist confirmed by the user), **BLOCKED** (name the failing criterion and what's missing), or **PARTIAL** (list exactly what remains). Never soft-pass with "should work". On PASS, **prepare the release and hand the push to the user**: squash-merge the branch into local `main` and commit it (user decision 2026-12-13), name the branch and the commits it contains, and give the exact push command. The push and the GitHub Pages publication are theirs. Never push yourself.
8. **Harness retro (one line, mandatory):** name what the harness should learn from this milestone. That could be a new pitfall for `bug-investigator.md`, a rule for a `CLAUDE.md`, a scoped `CLAUDE.md` for a new directory, a skill, a hook, an invariant, or an ADR amendment. "Nothing" is acceptable but must be stated. Record it in the ledger's findings section and apply it before the next milestone.
