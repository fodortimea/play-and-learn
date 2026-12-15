#!/usr/bin/env bash
# PreToolUse guard for Edit|Write|MultiEdit|NotebookEdit — ALGOL layer 1 (real-time guardrail).
#   all actors        : never edit .env* or .git/
#   main session      : coordinator writes NO product code — only .claude/, CLAUDE.md files, docs/, scripts/, README, .gitignore, .nojekyll
#   implementer       : only files owned by a ledger task with Status=dispatched; never harness files
#   bug-investigator  : read-only (belt and braces; it has no edit tools)
#   other agent types : no product edits (use the implementer agent)
# Paths outside the repo (scratchpad, memory) are not this hook's business.
. "$(dirname "$0")/lib.sh"

INPUT="$(cat)"
FILE="$(printf '%s' "$INPUT" | jq -r '.tool_input.file_path // .tool_input.notebook_path // empty')"
AGENT_ID="$(printf '%s' "$INPUT" | jq -r '.agent_id // empty')"
AGENT_TYPE="$(printf '%s' "$INPUT" | jq -r '.agent_type // empty')"
[ -n "$FILE" ] || exit 0
REL="$(rel_path "$FILE")"
[ -n "$REL" ] || exit 0

case "$REL" in
    .env|.env.*|*/.env|*/.env.*) deny "Secrets files are never edited by agents (invariant 13)." ;;
    .git/*) deny "Never edit .git/ directly." ;;
esac

if [ -z "$AGENT_ID" ]; then
    is_coordinator_path "$REL" && exit 0
    deny "ALGOL: the coordinator writes no product code ($REL). Brief the implementer agent with this file in its owned files (ledger task, status dispatched)."
fi

case "$AGENT_TYPE" in
    bug-investigator)
        deny "bug-investigator is read-only. Put scratch reproductions under \$TMPDIR, and report findings instead of changing files." ;;
    implementer|skeleton-artist|illustrator)
        OWNS="$(active_owns '^(implementer|skeleton-artist|illustrator)$')"
        # docs/ (e.g. spike findings) may be explicitly owned; .claude/ and CLAUDE.md files never
        case "$REL" in
            docs/*) owned_by "$REL" "$OWNS" && exit 0 ;;
        esac
        is_coordinator_path "$REL" && deny "Harness/planning files ($REL) are coordinator territory. Report the needed change instead."
        [ -n "$OWNS" ] || deny "No ledger task is dispatched to an implementer, so no files are owned. The coordinator must mark your task 'dispatched' in .claude/docs/ledger.md first."
        owned_by "$REL" "$OWNS" && exit 0
        deny "ALGOL: $REL is outside the owned files of every dispatched implementer task. Stop and report the needed change (stop-if)." ;;
    *)
        is_coordinator_path "$REL" && deny "Harness/planning files are coordinator territory."
        deny "Product code is edited only by the 'implementer' agent with a ledger task (agent type was '$AGENT_TYPE')." ;;
esac
