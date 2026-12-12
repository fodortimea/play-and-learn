#!/usr/bin/env bash
# SessionStart — orient the coordinator from durable state (ledger + git), not memory.
# Plain stdout is added to the session's context.
. "$(dirname "$0")/lib.sh"
cd "$ROOT" || exit 0

BRANCH="$(git symbolic-ref --short HEAD 2>/dev/null || echo '?')"
LAST="$(git log -1 --oneline 2>/dev/null || echo 'no commits yet')"
echo "[play-and-learn / ALGOL] branch: $BRANCH · last commit: $LAST"

if [ -f "$LEDGER" ]; then
    awk '/^## Current milestone/{f=1;next} /^### /{f=0} f && /^\*\*/' "$LEDGER" | sed 's/^/  ledger: /'
    OPEN="$(awk -F'|' 'function t(s){gsub(/^[ \t`]+|[ \t`]+$/,"",s);return s}
        NF>=10 && t($2) ~ /^[A-Z][0-9A-Z]*-/ && t($8) != "done" && t($8) != "Status" {print "  open task: " t($2) " [" t($8) "] " t($3)}' "$LEDGER")"
    [ -n "$OPEN" ] && echo "$OPEN"
    echo "  Read .claude/docs/ledger.md and check it against the code before acting."
fi

case "${OTEL_RESOURCE_ATTRIBUTES:-}" in
    *harness.runtime=claude-code*) echo "  assurance: session is recorded (claude_harness)." ;;
    *) echo "  WARNING assurance: session NOT recorded — start sessions with claude_harness (ALGOL part 2)." ;;
esac

if [ "$BRANCH" = "main" ] && [ -n "$(product_changes | head -1)" ]; then
    echo "  WARNING: uncommitted product changes on main — work belongs on a milestone branch (game/<n>-<name>)."
fi
exit 0
