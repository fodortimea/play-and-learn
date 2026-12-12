#!/usr/bin/env bash
# Stop (main session) — the "done means proven" gate.
# Runs scripts/check.sh (syntax, JSON, unit tests, invariant sweep). A failure blocks stopping once
# (stop_hook_active loop protection); a stale ledger adds a reminder.
. "$(dirname "$0")/lib.sh"

INPUT="$(cat)"
ACTIVE="$(printf '%s' "$INPUT" | jq -r '.stop_hook_active // false')"
[ "$ACTIVE" = "true" ] && exit 0
cd "$ROOT" || exit 0

FAIL=""
C="$(bash scripts/check.sh 2>&1)" || FAIL="$(printf '%s' "$C" | tail -30)"

# ledger freshness: product files changed but ledger untouched
STALE=""
if git rev-parse --git-dir >/dev/null 2>&1; then
    CHANGED="$(product_changes | head -1)"
    LEDGER_CHANGED="$(git status --porcelain -- .claude/docs/ledger.md 2>/dev/null)"
    [ -n "$CHANGED" ] && [ -z "$LEDGER_CHANGED" ] && STALE="Product files changed but .claude/docs/ledger.md was not updated — ALGOL updates the ledger at every state change."
fi

if [ -n "$FAIL" ]; then
    REASON="$(printf "Stop gate failed — 'done' needs green evidence (bash scripts/check.sh):\n%s\n%s" "$FAIL" "$STALE")"
    jq -n --arg r "$REASON" '{decision:"block", reason:$r}'
    exit 0
fi
if [ -n "$STALE" ]; then
    jq -n --arg c "$STALE" '{hookSpecificOutput:{hookEventName:"Stop", additionalContext:$c}}'
fi
exit 0
