#!/usr/bin/env bash
# PreToolUse (Agent|Task), main session — fingerprint coordinator territory before a subagent starts,
# so subagent-stop.sh can tell whether the subagent changed the harness, ledger, docs or scripts
# by any route (Edit, Write or Bash). Never blocks.
. "$(dirname "$0")/lib.sh"

INPUT="$(cat)"
AGENT_ID="$(printf '%s' "$INPUT" | jq -r '.agent_id // empty')"
[ -n "$AGENT_ID" ] && exit 0          # only the coordinator's spawns set the baseline
git -C "$ROOT" rev-parse --git-dir >/dev/null 2>&1 || exit 0
coord_snapshot
exit 0
