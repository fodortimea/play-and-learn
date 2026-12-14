#!/usr/bin/env bash
# PreToolUse guard for Bash — ALGOL hard rules + role separation.
#   everyone      : no --no-verify; destructive git and deleting the GitHub repo ask first;
#                   on main only release commits (a merge or squash in progress)
#   coordinator   : may merge, commit the release, push and deploy (user decision 2026-12-14: hobby project, no push/deploy rule)
#   subagents     : the coordinator owns git (no commit/add/branch/checkout/merge/push/reset/stash/rebase)
#   investigator  : no file-writing commands inside the repo (scratch goes to $TMPDIR)
. "$(dirname "$0")/lib.sh"

INPUT="$(cat)"
CMD="$(printf '%s' "$INPUT" | jq -r '.tool_input.command // empty')"
AGENT_ID="$(printf '%s' "$INPUT" | jq -r '.agent_id // empty')"
AGENT_TYPE="$(printf '%s' "$INPUT" | jq -r '.agent_type // empty')"
[ -n "$CMD" ] || exit 0

has() { printf '%s' "$CMD" | grep -Eq -e "$1"; }
SEP='(^|[;&|(]|&&|\|\||\$\()[[:space:]]*'
GIT="git([[:space:]]+-[cC][[:space:]]+[^[:space:]]+)*"

# --- hard rules, every actor ---------------------------------------------------
has "${SEP}gh[[:space:]]+repo[[:space:]]+(delete|archive)\\b" && ask "Deleting or archiving the GitHub repository cannot be undone easily. Confirm?"
has "--no-verify" && deny "Never bypass the pre-commit scan (--no-verify)."
has "${SEP}git[[:space:]]+(reset[[:space:]]+--hard|clean[[:space:]]+-[a-zA-Z]*f|checkout[[:space:]]+--[[:space:]]+\\.|restore[[:space:]]+(--staged[[:space:]]+)?\\.)" \
    && ask "Destructive git command — this can discard work. Confirm?"

# Shell writes: redirect/tee targets, in-place edits, and file-moving commands.
COORD_RE='(\.claude/|(^|[[:space:]/"'"'"'])scripts/|CLAUDE\.md|\.git/|(^|[[:space:]/"'"'"'])docs/|\.gitignore|\.nojekyll|README\.md)'
PRODUCT_RE='((^|[[:space:]"'"'"'=])(\./)?(index\.html|sw\.js|manifest\.webmanifest|package\.json|CREDITS\.md)|(^|[[:space:]"'"'"'=])(\./)?(css|js|lang|assets|tools|tests)/)'
redirect_targets() { printf '%s' "$CMD" | grep -Eo '(>{1,2}|tee([[:space:]]+-a)?)[[:space:]]*[^[:space:]&|;<>]+' | sed -E 's/^(>{1,2}|tee([[:space:]]+-a)?)[[:space:]]*//'; }
writes_to() { # <path-regex> -> 0 if the command obviously writes there
    redirect_targets | grep -Eq -e "$1" && return 0
    has "(sed|perl)[[:space:]]+(-[a-zA-Z]*[[:space:]]+)*-i" && printf '%s' "$CMD" | grep -Eq -e "$1" && return 0
    has "${SEP}(rm|mv|chmod|truncate|ln|unlink)[[:space:]]" && printf '%s' "$CMD" | grep -Eq -e "$1" && return 0
    has "${SEP}(cp|curl|wget)[[:space:]]" && printf '%s' "$CMD" | grep -Eo '(-o|-O|--output)[[:space:]]+[^[:space:]]+|[^[:space:]]+[[:space:]]*($|[;&|])' | grep -Eq -e "$1" && return 0
    return 1
}

# --- coordinator: no product code via the shell either (best effort; review item 4) ----
# Regexes can't see every way to write a file (scripts, interpreters, heredocs into tools).
# This catches the obvious routes and asks; /test stage 0 ownership review is the real backstop.
if [ -z "$AGENT_ID" ] && writes_to "$PRODUCT_RE"; then
    ask "ALGOL: this shell command seems to write product files, and the coordinator writes no product code. Confirm only if it's a reviewed git operation or a read; otherwise brief an implementer."
fi

# --- subagents: coordinator owns git -----------------------------------------
if [ -n "$AGENT_ID" ]; then
    # implementers (and everyone else) never change coordinator territory by shell either (review item 2)
    writes_to "$COORD_RE" && deny "ALGOL: shell writes to coordinator territory (.claude/, scripts/, docs/, CLAUDE.md, .git/, README, .gitignore) are not allowed for subagents. Report the change you need instead."
    if has "${SEP}git[[:space:]]+(commit|add|branch|checkout|switch|merge|push|reset|stash|rebase|cherry-pick|revert|tag|am|apply|mv|rm)\\b"; then
        deny "The coordinator owns git; subagents never commit, stage or change branches. Report your changes instead."
    fi
    if [ "$AGENT_TYPE" = "bug-investigator" ]; then
        has "${SEP}git[[:space:]]+bisect\\b" && ask "git bisect checks out other commits in the shared working tree. Confirm?"
        if has "${SEP}(rm|mv|cp|touch|mkdir|ln|chmod|truncate|curl|wget)[[:space:]]" || has "sed[[:space:]]+-i" || has "--write\\b"; then
            # allow when every path-looking argument is in a temp dir
            printf '%s' "$CMD" | grep -Eq '(\$TMPDIR|/tmp/|/private/tmp/|/var/folders/)' \
                || deny "bug-investigator is read-only: no file-changing commands in the repo. Use \$TMPDIR for scratch files."
        fi
        # redirects into non-temp paths
        if printf '%s' "$CMD" | grep -Eo '>{1,2}[[:space:]]*[^[:space:]&|;]+' | grep -Evq '(/dev/null|\$TMPDIR|/tmp/|/private/tmp/|/var/folders/|&[0-9])'; then
            deny "bug-investigator is read-only: redirect output to \$TMPDIR, not into the repo."
        fi
    fi
fi

# --- commits: milestone branches only (bootstrap exception asks) -------------
if has "${SEP}${GIT}[[:space:]]+commit\\b"; then
    BRANCH="$(git -C "$ROOT" symbolic-ref --short HEAD 2>/dev/null || echo '')"
    if [ "$BRANCH" = "main" ] || [ "$BRANCH" = "master" ]; then
        GITDIR="$(git -C "$ROOT" rev-parse --absolute-git-dir 2>/dev/null)"
        if [ -f "$GITDIR/MERGE_HEAD" ] || [ -f "$GITDIR/SQUASH_MSG" ]; then
            :   # release commit: finishing a merge or squash of a verified milestone branch (user decision 2026-12-13)
        elif git -C "$ROOT" rev-parse --verify -q HEAD >/dev/null 2>&1; then
            deny "No commits on $BRANCH after bootstrap: commit verified tasks on the milestone branch (game/<n>-<name>); on main only the release merge/squash commit."
        else
            ask "Bootstrap commit on $BRANCH (docs/harness only) — the user's explicit go-ahead is required. Proceed?"
        fi
    fi
fi
exit 0
