#!/usr/bin/env bash
# One command for "is the tree green?": syntax, JSON, unit tests, invariant sweep.
# Used by the Stop hook, /test (stage 1) and implementers before reporting.
# No npm needed: Node's own --check and --test, jq, and scripts/check-invariants.sh.
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 2

FAIL=0
files() { git ls-files --cached --others --exclude-standard -- "$@" 2>/dev/null | grep -v '^docs/drafts/'; }

# 1. JavaScript syntax
N=0
if command -v node >/dev/null 2>&1; then
    for f in $(files '*.js' '*.mjs'); do
        [ -f "$f" ] || continue
        N=$((N+1))
        # read as an ES module (ADR-1); plain `node --check x.js` exits 0 on broken files that use export
        node --input-type=module --check < "$f" 2>&1 || { echo "syntax: $f"; FAIL=1; }
    done
    echo "syntax: $N JS file(s) checked"
else
    echo "syntax: node not found, skipped"
fi

# 2. JSON validity
N=0
for f in $(files '*.json' '*.webmanifest'); do
    [ -f "$f" ] || continue
    N=$((N+1))
    jq empty "$f" 2>&1 || { echo "json: $f"; FAIL=1; }
done
echo "json: $N file(s) checked"

# 3. Unit tests (pure logic)
TESTS="$(find tests -name '*.test.js' -o -name '*.test.mjs' 2>/dev/null | sort)"
if [ -n "$TESTS" ]; then
    # shellcheck disable=SC2086
    node --test $TESTS 2>&1 | tail -12
    [ "${PIPESTATUS[0]}" -eq 0 ] || FAIL=1
else
    echo "tests: none yet"
fi

# 4. Invariants
if bash scripts/check-invariants.sh; then echo "invariants: clean"; else FAIL=1; fi

[ "$FAIL" -eq 0 ] && echo "check: GREEN" || echo "check: RED"
exit "$FAIL"
