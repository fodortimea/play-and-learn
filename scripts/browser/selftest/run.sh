#!/usr/bin/env bash
# Self-test of the headless driver (H-8): the good scenario must pass, the bad one must fail.
cd "$(dirname "$0")/../../.." || exit 1
D=scripts/browser/selftest
node scripts/browser-test.mjs $D/pass.json --root $D >/dev/null 2>&1; p=$?
node scripts/browser-test.mjs $D/fail.json --root $D >/dev/null 2>&1; f=$?
if [ $p -eq 0 ] && [ $f -ne 0 ]; then echo "browser-test selftest: PASS"; exit 0; fi
echo "browser-test selftest: FAIL (pass scenario exit $p, fail scenario exit $f)"; exit 1
