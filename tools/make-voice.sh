#!/bin/bash
# make-voice.sh: generate Hungarian voice clips from lang/hu.json (ADR-5).
#
# Usage:  bash tools/make-voice.sh        (run from anywhere; works on the repo root)
#
# For every key in lang/hu.json that does not start with "_" it writes
# assets/voice/hu/<key>.m4a (macOS `say -v Tünde` -> AIFF -> `afconvert` AAC, mono).
# assets/voice/hu/clips.json maps key -> SHA-1 of the exact UTF-8 text (no trailing
# newline). Only keys whose hash changed or whose clip is missing are regenerated.
# Clips and index entries for keys no longer in hu.json are removed.
# Needs macOS: say, afconvert, shasum, plus jq. Bash 3.2 compatible.

set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LANG_FILE="$ROOT/lang/hu.json"
OUT="$ROOT/assets/voice/hu"
IDX="$OUT/clips.json"
VOICE="Tünde"
RATE=170

for c in say afconvert shasum jq; do
    command -v "$c" >/dev/null 2>&1 || { echo "make-voice: '$c' not found" >&2; exit 1; }
done
say -v '?' | grep -q "^$VOICE " || { echo "make-voice: voice '$VOICE' is not installed" >&2; exit 1; }
jq -e 'type == "object"' "$LANG_FILE" >/dev/null 2>&1 || { echo "make-voice: $LANG_FILE must be a flat JSON object" >&2; exit 1; }

mkdir -p "$OUT"
[ -f "$IDX" ] || echo '{}' > "$IDX"
TMP="$(mktemp -d "${TMPDIR:-/tmp}/make-voice.XXXXXX")"
trap 'rm -rf "$TMP"' EXIT

made=0; skipped=0; removed=0; failed=0
newidx="$TMP/new-index.json"
echo '{}' > "$newidx"

keys="$(jq -r 'to_entries[] | select(.key | startswith("_") | not) | .key' "$LANG_FILE")"

while IFS= read -r key; do
    [ -n "$key" ] || continue
    case "$key" in
        *[!a-z0-9._-]*|-*|.*) echo "make-voice: bad key '$key' (lowercase [a-z0-9._-])" >&2; failed=$((failed+1)); continue ;;
    esac
    jq -j --arg k "$key" '.[$k]' "$LANG_FILE" > "$TMP/text.txt"
    want="$(shasum -a 1 < "$TMP/text.txt" | cut -c1-40)"
    have="$(jq -r --arg k "$key" '.[$k] // empty' "$IDX")"
    clip="$OUT/$key.m4a"
    if [ "$want" = "$have" ] && [ -s "$clip" ]; then
        skipped=$((skipped+1))
    else
        # -f reads the text from a file: no quoting problems with spaces/quotes/accents
        if say -v "$VOICE" -r "$RATE" -f "$TMP/text.txt" -o "$TMP/clip.aiff" \
           && afconvert -f m4af -d aac -c 1 -b 40000 "$TMP/clip.aiff" "$TMP/clip.m4a"; then
            mv "$TMP/clip.m4a" "$clip"
            echo "made     $key"
            made=$((made+1))
        else
            echo "FAILED   $key" >&2
            failed=$((failed+1))
            continue
        fi
    fi
    jq --arg k "$key" --arg h "$want" '.[$k] = $h' "$newidx" > "$TMP/n.json" && mv "$TMP/n.json" "$newidx"
done <<EOF
$keys
EOF

# remove clips whose key is gone
for f in "$OUT"/*.m4a; do
    [ -e "$f" ] || continue
    k="$(basename "$f" .m4a)"
    if ! printf '%s\n' "$keys" | grep -Fxq -- "$k"; then
        rm -f "$f"; echo "removed  $k"; removed=$((removed+1))
    fi
done

jq -S . "$newidx" > "$IDX"
echo "make-voice: made $made, skipped $skipped, removed $removed, failed $failed"
[ "$failed" -eq 0 ]
