#!/usr/bin/env bash
# Deterministic invariant checks for play-and-learn (root CLAUDE.md invariants + hard rules).
# Used by: the PostToolUse hook (per edited file), scripts/check.sh (Stop hook, /test) and later CI.
#
# Usage:
#   scripts/check-invariants.sh                 # whole tree
#   scripts/check-invariants.sh --file <path>   # one file
# Exit: 0 = clean, 1 = violations (printed as "INV-x path:line message"), 2 = usage error.
# bash 3.2 compatible (macOS). Needs grep, perl, jq.

set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 2

MAX_ASSET_BYTES=1572864   # 1.5 MB (invariant 10)
REMOTE_RE="https?://"
REMOTE_OK_RE="https?://www\\.w3\\.org/"   # XML namespaces (createElementNS, inline SVG) are not requests
ROOT_ABS_RE="(src|href|action)=[\"']/[^/]|url\\([\"']?/[^/]|from[[:space:]]+[\"']/|import\\([\"']/|fetch\\([\"']/|navigator\\.serviceWorker\\.register\\([\"']/"
STORAGE_RE="localStorage|sessionStorage|indexedDB|document\\.cookie"
SPEECH_RE="speechSynthesis|SpeechSynthesisUtterance"
AUDIOCTX_RE="AudioContext"
INPUT_RE="addEventListener\\([[:space:]]*[\"'](keydown|keyup|keypress|gamepadconnected|gamepaddisconnected)[\"']|getGamepads"
BARE_IMPORT_RE="(^|[[:space:]])from[[:space:]]+[\"'][^./\"']|import[[:space:]]+[\"'][^./\"']|import\\([[:space:]]*[\"'][^./\"']"
DIALOG_RE="(^|[^.A-Za-z0-9_\$])(alert|confirm|prompt)\\(|window\\.(alert|confirm|prompt)\\("
SECRET_RE="sk-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{30,}|gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|(api[_-]?key|secret|token)['\"]?[[:space:]]*[:=][[:space:]]*['\"][A-Za-z0-9_./+-]{16,}['\"]"
LAZY_RE="TODO:? *implement|not (yet )?implemented|throw new Error\\(['\"]TODO"
MIC_RE="getUserMedia|SpeechRecognition|MediaRecorder|getDisplayMedia"
FOCUS_RE="\\b(it|test|describe)\\.(only|skip)\\(|only:[[:space:]]*true"

VIOLATIONS=0
report() { echo "$1 $2 $3"; VIOLATIONS=$((VIOLATIONS+1)); }

# grep_report <INV> <regex> <file> <message> [exclude-regex]
grep_report() {
    local inv="$1" re="$2" f="$3" msg="$4" ex="${5:-}" line
    while IFS= read -r line; do
        [ -n "$line" ] || continue
        if [ -n "$ex" ] && printf '%s' "${line#*:}" | grep -Eq -e "$ex"; then
            # drop the allowed matches, then re-test the rest of the line
            printf '%s' "${line#*:}" | sed -E "s#${ex}[^\"' )]*##g" | grep -Eq -e "$re" || continue
        fi
        report "$inv" "$f:${line%%:*}" "$msg"
    done <<EOF
$(grep -nE -e "$re" "$f" 2>/dev/null)
EOF
}

is_served() { case "$1" in index.html|sw.js|manifest.webmanifest|css/*|js/*|lang/*|assets/*) return 0 ;; esac; return 1; }
is_code() { case "$1" in index.html|sw.js|manifest.webmanifest|*.js|*.mjs|*.css|*.html) return 0 ;; esac; return 1; }
is_test() { case "$1" in tests/*|*.test.js|*.test.mjs) return 0 ;; esac; return 1; }

check_name() {   # INV-3: lowercase, space-free names for served files
    local f="$1"
    is_served "$f" || return 0
    case "$f" in */CLAUDE.md) return 0 ;; esac
    printf '%s' "$f" | grep -q '[A-Z ]' && report INV-3 "$f" "served file names must be lowercase and space-free (GitHub Pages is case-sensitive)"
    return 0
}

check_code() {
    local f="$1"
    [ -f "$f" ] || return 0
    case "$f" in docs/*|.claude/*|scripts/*) return 0 ;; esac
    is_code "$f" || return 0
    if ! is_test "$f"; then
        grep_report INV-1 "$REMOTE_RE" "$f" "remote URL in served code; everything must be local and offline (ADR-8)" "$REMOTE_OK_RE"
        grep_report INV-2 "$ROOT_ABS_RE" "$f" "root-absolute path; the site lives under /play-and-learn/, use relative paths (ADR-2)"
        grep_report INV-14 "$MIC_RE" "$f" "kids never speak: no microphone, recording or speech recognition (ADR-5)"
        # INV-5: Hungarian words belong in lang/*.json — JS, HTML and CSS alike. The manifest is exempt:
        # its app name can't come from a language file.
        if [ "$f" != "manifest.webmanifest" ]; then
            while IFS= read -r n; do
                [ -n "$n" ] && report INV-5 "$f:$n" "Hungarian text in code; put child-facing words in lang/hu.json (ADR-6)"
            done <<EOF
$(perl -CSD -Mutf8 -ne 'print "$.\n" if /[áéíóöőúüűÁÉÍÓÖŐÚÜŰ]/' "$f" 2>/dev/null)
EOF
        fi
    fi
    case "$f" in *.js|*.mjs)
        if ! is_test "$f"; then
            [ "$f" = "js/core/storage.js" ] || grep_report INV-4 "$STORAGE_RE" "$f" "browser storage only in js/core/storage.js, and only for device settings (ADR-7)"
            [ "$f" = "js/core/voice.js" ]   || grep_report INV-7 "$SPEECH_RE" "$f" "speech only through js/core/voice.js (ADR-5)"
            [ "$f" = "js/core/audio.js" ]   || grep_report INV-7 "$AUDIOCTX_RE" "$f" "AudioContext only in js/core/audio.js"
            [ "$f" = "js/core/input.js" ]   || grep_report INV-7 "$INPUT_RE" "$f" "raw keyboard/gamepad input only in js/core/input.js (ADR-4)"
            grep_report INV-11 "$DIALOG_RE" "$f" "no alert/confirm/prompt: they freeze controller input on the TV"
            grep_report LAZY "$LAZY_RE" "$f" "stub presented as code ('No laziness')"
        fi
        if is_test "$f"; then   # tests are never served: Node built-ins (node:test, node:assert) are allowed, nothing else
            grep_report INV-8 "$BARE_IMPORT_RE" "$f" "bare import specifier in a test (only node: built-ins are allowed there)" "node:"
        else
            grep_report INV-8 "$BARE_IMPORT_RE" "$f" "bare import specifier; no runtime dependencies, import with ./ or ../ (ADR-1)"
        fi
        is_test "$f" && grep_report TEST "$FOCUS_RE" "$f" "focused/skipped test (never weaken tests to get green)"
        ;;
    esac
    return 0
}

check_secrets() {   # INV-13
    local f="$1"
    [ -f "$f" ] || return 0
    case "$f" in .env*|*/.env*|*.md|*.m4a|*.mp3|*.ogg|*.wav|*.png|*.webp|*.jpg|*.jpeg|*.gif|*.ico|*.woff*) return 0 ;; esac
    grep_report INV-13 "$SECRET_RE" "$f" "looks like a secret; never commit secrets"
}

check_asset() {   # INV-9 credited, INV-10 size
    local f="$1" d size
    case "$f" in assets/*) ;; *) return 0 ;; esac
    [ -f "$f" ] || return 0
    case "$f" in */CLAUDE.md|*/.gitkeep) return 0 ;; esac
    size=$(wc -c < "$f" | tr -d ' ')
    [ "$size" -gt "$MAX_ASSET_BYTES" ] && report INV-10 "$f" "asset is $size bytes (max $MAX_ASSET_BYTES); compress it (ADR-9)"
    case "$f" in assets/voice/*) return 0 ;; esac   # generated clips, credited as a whole in CREDITS.md
    if [ ! -f CREDITS.md ]; then report INV-9 "$f" "third-party asset but CREDITS.md is missing (ADR-9)"; return 0; fi
    grep -qF -- "$f" CREDITS.md && return 0
    d="$(dirname "$f")"
    while [ "$d" != "." ] && [ "$d" != "assets" ]; do
        # a directory entry credits everything under it, but only as its own table row: "| `assets/x/` |"
        # (a heading or prose that merely mentions the folder credits nothing; tightened 2026-12-21)
        grep -qE -- "^\| \`$(printf '%s' "$d/" | sed 's/[.[\*^$]/\\&/g')\` \|" CREDITS.md && return 0
        d="$(dirname "$d")"
    done
    report INV-9 "$f" "asset not listed in CREDITS.md (file, source, author, license) (ADR-9)"
}

check_voice() {   # INV-6: every spoken key in lang/hu.json has a clip, recorded from the CURRENT text
    # tools/make-voice.sh writes assets/voice/hu/clips.json: { "<key>": "<sha1 of the exact text>" }
    # (UTF-8, no trailing newline). A changed line with an old clip shows up as a hash mismatch.
    local lang="lang/hu.json" idx="assets/voice/hu/clips.json" key want have
    [ -f "$lang" ] || return 0
    command -v jq >/dev/null 2>&1 || return 0
    jq -e 'type == "object"' "$lang" >/dev/null 2>&1 || { report INV-6 "$lang" "must be a flat JSON object of key -> text"; return 0; }
    while IFS= read -r key; do
        [ -n "$key" ] || continue
        printf '%s' "$key" | grep -Eq '^[a-z0-9][a-z0-9._-]*$' || { report INV-6 "$lang" "key '$key' must be lowercase [a-z0-9._-] (it becomes a file name)"; continue; }
        [ -f "assets/voice/hu/$key.m4a" ] || { report INV-6 "$lang" "no voice clip for key '$key' (assets/voice/hu/$key.m4a); run tools/make-voice.sh (ADR-5)"; continue; }
        [ -f "$idx" ] || continue
        want="$(jq -j --arg k "$key" '.[$k]' "$lang" | shasum -a 1 | cut -c1-40)"
        have="$(jq -r --arg k "$key" '.[$k] // empty' "$idx" 2>/dev/null)"
        [ "$want" = "$have" ] || report INV-6 "$lang" "voice clip for '$key' is out of date (text changed since it was recorded); run tools/make-voice.sh"
    done <<EOF
$(jq -r 'to_entries[] | select(.key | startswith("_") | not) | .key' "$lang" 2>/dev/null)
EOF
    [ -f "$idx" ] || report INV-6 "$idx" "missing: tools/make-voice.sh must write the key -> text-hash index, so stale clips can be detected"
}

check_one() {
    local f="$1"
    check_name "$f"; check_code "$f"; check_secrets "$f"; check_asset "$f"
    case "$f" in lang/hu.json|assets/voice/hu/*) check_voice ;; esac
    return 0
}

if [ "${1:-}" = "--file" ]; then
    [ -n "${2:-}" ] || { echo "usage: $0 [--file <path>]" >&2; exit 2; }
    f="$2"; case "$f" in /*) f="$(cd "$(dirname "$f")" 2>/dev/null && pwd)/$(basename "$f")" ;; esac
    case "$f" in "$ROOT"/*) f="${f#"$ROOT"/}" ;; esac
    check_one "$f"
else
    while IFS= read -r f; do
        [ -n "$f" ] || continue
        case "$f" in docs/drafts/*) continue ;; esac
        check_name "$f"; check_code "$f"; check_secrets "$f"; check_asset "$f"
    done <<EOF
$(git ls-files --cached --others --exclude-standard 2>/dev/null)
EOF
    check_voice
fi

if [ "$VIOLATIONS" -gt 0 ]; then
    echo "check-invariants: $VIOLATIONS violation(s)" >&2
    exit 1
fi
exit 0
