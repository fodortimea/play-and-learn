#!/usr/bin/env bash
# SubagentStop (matcher: implementer|skeleton-artist|illustrator) — owned-files audit + syntax check before the implementer may report.
# Blocks the stop once, with instructions delivered to the subagent, when:
#   - a changed product file is not owned by an in-flight task, or
#   - a coordinator-path file (harness, ledger, docs, scripts, CLAUDE.md) changed since the coordinator's
#     baseline (snapshot-coord.sh) and the task doesn't explicitly own it — by any route, Bash included.
#     Without a baseline it falls back to "uncommitted coordinator-path changes" (fails safe, may over-report).
. "$(dirname "$0")/lib.sh"

INPUT="$(cat)"
ACTIVE="$(printf '%s' "$INPUT" | jq -r '.stop_hook_active // false')"
[ "$ACTIVE" = "true" ] && exit 0
cd "$ROOT" || exit 0
git rev-parse --git-dir >/dev/null 2>&1 || exit 0

# files of tasks still in flight (dispatched or awaiting review/commit) are legitimately changed
OWNS="$(active_owns '^(implementer|skeleton-artist|illustrator)$' '^(dispatched|review)$')"
STRAY=""; JSFILES=""
while IFS= read -r line; do
    [ -n "$line" ] || continue
    p="${line:3}"; p="${p#\"}"; p="${p%\"}"; case "$p" in *" -> "*) p="${p##* -> }" ;; esac
    is_coordinator_path "$p" && continue      # audited separately below, against the baseline
    owned_by "$p" "$OWNS" || STRAY="${STRAY}  $p\n"
    case "$p" in *.js|*.mjs) [ -f "$p" ] && JSFILES="${JSFILES} $p" ;; esac
done <<EOF
$(git status --porcelain --untracked-files=all 2>/dev/null)
EOF

# coordinator territory: compare with the baseline taken when the coordinator spawned this agent.
# (A function, not inline: bash 3.2 misparses `case … )` inside $( ).)
uncommitted_coord() {
    local l q
    git status --porcelain --untracked-files=all 2>/dev/null | while IFS= read -r l; do
        q="${l:3}"; q="${q#\"}"; q="${q%\"}"
        case "$q" in *" -> "*) q="${q##* -> }" ;; esac
        is_coordinator_path "$q" && echo "$q"
    done
}
if [ -f "$(coord_baseline_file)" ]; then
    CCHANGED="$(coord_changes)"
else
    CCHANGED="$(uncommitted_coord)"
fi
HARNESS=""
while IFS= read -r p; do
    [ -n "$p" ] || continue
    owned_by "$p" "$OWNS" && continue         # e.g. an explicitly owned docs/spikes/ file
    HARNESS="${HARNESS}  $p\n"
done <<EOF
$CCHANGED
EOF

FAIL=""
[ -n "$STRAY" ] && FAIL="${FAIL}Files changed outside every dispatched task's owned files:\n${STRAY}Revert your changes to them, or list them under 'Left undone / risks' if they're needed.\n"
[ -n "$HARNESS" ] && FAIL="${FAIL}Coordinator territory changed while you ran (harness, ledger, docs, scripts or CLAUDE.md files):\n${HARNESS}Implementers never change these, by any route. Revert them and report the change you needed instead.\n"
if [ -n "$JSFILES" ] && command -v node >/dev/null 2>&1; then
    for f in $JSFILES; do
        S="$(node --input-type=module --check < "$f" 2>&1)" || FAIL="${FAIL}syntax error in $f:\n$(printf '%s' "$S" | tail -6)\n"
    done
fi

if [ -n "$FAIL" ]; then
    printf "ALGOL self-check before reporting:\n%b" "$FAIL" >&2
    exit 2
fi
exit 0
