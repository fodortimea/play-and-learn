#!/usr/bin/env bash
# PostToolUse for Edit|Write|MultiEdit — syntax-check and invariant-check the edited file.
# Violations exit 2 so the agent sees them immediately (the edit already happened; it must fix it).
. "$(dirname "$0")/lib.sh"

INPUT="$(cat)"
FILE="$(printf '%s' "$INPUT" | jq -r '.tool_input.file_path // empty')"
[ -n "$FILE" ] || exit 0
REL="$(rel_path "$FILE")"
[ -n "$REL" ] || exit 0
cd "$ROOT" || exit 0
[ -f "$REL" ] || exit 0

# the coordinator's own edits to its territory are legitimate: keep the implementer-audit baseline current
AGENT_ID="$(printf '%s' "$INPUT" | jq -r '.agent_id // empty')"
[ -z "$AGENT_ID" ] && coord_refresh_one "$REL"

OUT=""
case "$REL" in
    docs/drafts/*) : ;;
    *.js|*.mjs)
        if command -v node >/dev/null 2>&1; then
            # read as an ES module (ADR-1); plain `node --check x.js` exits 0 on broken files that use export
            S="$(node --input-type=module --check < "$REL" 2>&1)" || OUT="${OUT}syntax (node --check, module):\n$(printf '%s' "$S" | tail -8)\n"
        fi ;;
    *.json|*.webmanifest)
        J="$(jq empty "$REL" 2>&1)" || OUT="${OUT}invalid JSON:\n${J}\n" ;;
esac
INV="$(bash "$ROOT/scripts/check-invariants.sh" --file "$REL" 2>/dev/null)" || OUT="${OUT}invariant violations:\n${INV}\n"

if [ -n "$OUT" ]; then
    printf "post-edit checks failed for %s — fix before continuing:\n%b" "$REL" "$OUT" >&2
    exit 2
fi
exit 0
