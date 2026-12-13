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
    # stale = some changed product file is newer than the ledger (a ledger update that was already
    # committed still counts: its mtime is what matters, not whether it is uncommitted)
    while IFS= read -r line; do
        [ -n "$line" ] || continue
        p="${line:3}"; p="${p#\"}"; p="${p%\"}"; case "$p" in *" -> "*) p="${p##* -> }" ;; esac
        [ -e "$p" ] || continue
        if [ -z "$(find .claude/docs/ledger.md -newer "$p" 2>/dev/null)" ]; then
            STALE="Product files changed after the last ledger update ($p) — ALGOL updates the ledger at every state change."
            break
        fi
    done <<EOF
$(product_changes)
EOF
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
