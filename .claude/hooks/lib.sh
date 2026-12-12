#!/usr/bin/env bash
# Shared helpers for play-and-learn's ALGOL hooks. Sourced, not executed. bash 3.2 compatible.

ROOT="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)}"
LEDGER="${LEDGER_FILE:-$ROOT/.claude/docs/ledger.md}"

# Product paths (served or shipped). Used by session-start / stop-gate to spot product changes.
PRODUCT_PATHS="index.html css js lang assets tools tests sw.js manifest.webmanifest package.json CREDITS.md"

# norm_path <abs-path> -> the path with '.', '..' and duplicate slashes resolved (lexically; no symlinks)
norm_path() {
    printf '%s' "$1" | awk -F/ '{
        n = 0
        for (i = 1; i <= NF; i++) {
            s = $i
            if (s == "" || s == ".") continue
            if (s == "..") { if (n > 0) n--; continue }
            out[++n] = s
        }
        r = ""
        for (i = 1; i <= n; i++) r = r "/" out[i]
        print (r == "" ? "/" : r)
    }'
}

# rel_path <abs-or-rel> -> repo-relative path, or empty if outside the repo.
# Normalised first, so js/core/../../.claude/settings.json is judged as .claude/settings.json.
rel_path() {
    local p="$1"
    case "$p" in /*) ;; *) p="$ROOT/$p" ;; esac
    p="$(norm_path "$p")"
    case "$p" in
        "$ROOT"/*) echo "${p#"$ROOT"/}" ;;
        *) echo "" ;;
    esac
}

# product_changes -> uncommitted changes to product files, one porcelain line each.
# Ignores scoped CLAUDE.md files, and renames whose destination is outside the product
# (e.g. a draft moved from js/ into docs/drafts/ is not product work).
is_product_path() {
    local p
    for p in $PRODUCT_PATHS; do
        case "$1" in "$p"|"$p"/*) return 0 ;; esac
    done
    return 1
}
product_changes() {
    # full status (no pathspec: with one, git shows a move out of js/ as a plain deletion)
    local l p dst
    git -C "$ROOT" status --porcelain --untracked-files=all 2>/dev/null | while IFS= read -r l; do
        p="${l:3}"; p="${p#\"}"; p="${p%\"}"
        case "$p" in
            *" -> "*) dst="${p##* -> }"; dst="${dst#\"}"
                is_product_path "$dst" || continue     # moved out of the product: not product work
                p="$dst" ;;
        esac
        case "$p" in CLAUDE.md|*/CLAUDE.md) continue ;; esac
        is_product_path "$p" && echo "$l"
    done
}

# --- coordinator-territory fingerprint (implementer audit, review item 2) -------
# A snapshot of every coordinator-path file (harness, ledger, docs, scripts, CLAUDE.md files).
# Taken when the coordinator spawns a subagent and refreshed after each coordinator edit;
# compared when an implementer stops. Stored inside .git, which no agent may edit.
coord_baseline_file() { echo "$(git -C "$ROOT" rev-parse --absolute-git-dir 2>/dev/null)/algol-coord-baseline"; }
coord_fingerprint() {
    local f
    git -C "$ROOT" ls-files --cached --others --exclude-standard 2>/dev/null | while IFS= read -r f; do
        is_coordinator_path "$f" || continue
        if [ -f "$ROOT/$f" ]; then
            printf '%s  %s\n' "$(shasum -a 1 "$ROOT/$f" | cut -c1-40)" "$f"
        else
            printf 'deleted  %s\n' "$f"
        fi
    done | sort -k2
}
coord_snapshot() {
    local b; b="$(coord_baseline_file)"
    [ -n "$b" ] && [ "$b" != "/algol-coord-baseline" ] && coord_fingerprint > "$b"
}
# coord_refresh_one <rel> — after a coordinator edit, update only that file's baseline line
# (a full re-snapshot would absorb changes a background implementer made meanwhile).
coord_refresh_one() {
    local r="$1" b line
    b="$(coord_baseline_file)"
    [ -f "$b" ] || return 0
    is_coordinator_path "$r" || return 0
    if [ -f "$ROOT/$r" ]; then line="$(shasum -a 1 "$ROOT/$r" | cut -c1-40)  $r"; else line="deleted  $r"; fi
    { awk -v r="$r" '{ p = $0; sub(/^[^ ]+  /, "", p); if (p != r) print }' "$b"; echo "$line"; } | sort -k2 > "$b.tmp" && mv "$b.tmp" "$b"
}
# coord_changes -> the coordinator-path files that differ from the baseline (one per line), or nothing
coord_changes() {
    local b; b="$(coord_baseline_file)"
    [ -f "$b" ] || return 0
    coord_fingerprint | diff "$b" - 2>/dev/null | awk '/^[<>]/{print $3}' | sort -u
}

# active_owns <owner-regex> [status-regex] -> one line PER TASK, entries separated by ';', from ledger task rows
# (default status: dispatched). Columns: | ID | Task | Owner | Owns | Needs | Wave | Status | Evidence | Commit |
active_owns() {
    local owner_re="$1" status_re="${2:-^dispatched$}"
    [ -f "$LEDGER" ] || return 0
    awk -F'|' -v ore="$owner_re" -v sre="$status_re" '
        function trim(s) { gsub(/^[ \t`]+|[ \t`]+$/, "", s); return s }
        NF >= 10 {
            owner = trim($4); status = trim($8); owns = $5
            if (status ~ sre && owner ~ ore) {
                n = split(owns, parts, ","); line = ""
                for (i = 1; i <= n; i++) { e = trim(parts[i]); gsub(/`/, "", e); if (e != "" && e != "—" && e != "-") line = line (line == "" ? "" : ";") e }
                if (line != "") print line
            }
        }' "$LEDGER"
}

# matches <entry> <rel>  (entry ending in / = directory prefix, else exact path)
matches() {
    local e="$1" r="$2"
    case "$e" in
        */) case "$r" in "$e"*) return 0 ;; esac ;;
        *) [ "$r" = "$e" ] && return 0 ;;
    esac
    return 1
}

# owned_by <rel> <task-lines>  -> 0 if SOME task includes <rel> and that same task doesn't exclude it.
owned_by() {
    local r="$1" lines="$2" line e inc exc rest
    while IFS= read -r line; do
        [ -n "$line" ] || continue
        inc=1; exc=1; rest="$line"
        while [ -n "$rest" ]; do
            e="${rest%%;*}"
            if [ "$e" = "$rest" ]; then rest=""; else rest="${rest#*;}"; fi
            case "$e" in
                '!'*) matches "${e#!}" "$r" && exc=0 ;;
                *) matches "$e" "$r" && inc=0 ;;
            esac
        done
        [ "$inc" -eq 0 ] && [ "$exc" -ne 0 ] && return 0
    done <<OWNS_EOF
$lines
OWNS_EOF
    return 1
}

# coordinator territory: harness, planning docs, drafts, tooling scripts, repo meta files
is_coordinator_path() {
    case "$1" in
        .claude/*|docs/*|scripts/*|README.md|.gitignore|.nojekyll|CLAUDE.md|*/CLAUDE.md) return 0 ;;
    esac
    return 1
}

deny() {  # deny <reason>  (PreToolUse)
    jq -n --arg r "$1" '{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"deny",permissionDecisionReason:$r}}'
    exit 0
}
ask() {   # ask <reason>   (PreToolUse)
    jq -n --arg r "$1" '{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"ask",permissionDecisionReason:$r}}'
    exit 0
}
