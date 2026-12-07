#!/usr/bin/env bash
# Verify round 01: run the verifier's specs inside the vitest projects. The
# projects only include files under src/, so the specs are copied to
# src/__verify_r01__/ for the run and removed afterwards (also on failure).
#   usage: r01-run.sh <unit|keyboard-browser|style-browser|all> [extra vitest args]
#     unit             r01-*.test.tsx (not .style / .keyboard) + r01-*.keyboard.test.tsx in jsdom
#     keyboard-browser r01-*.keyboard.test.tsx in Chromium
#     style-browser    r01-*.style.test.tsx in Chromium with the real stylesheet
#   r01-fix1-names.test.tsx (FIX-1 reproduction, fails at e12db3b) is left out
#   unless WITH_FIX1=1.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../../../.." && pwd)"
dest="$repo/src/__verify_r01__"
project="${1:-all}"
shift || true
trap 'rm -rf "$dest"' EXIT
mkdir -p "$dest"
cp "$here"/r01-*.tsx "$dest/"
[ "${WITH_FIX1:-0}" = 1 ] || rm -f "$dest"/r01-fix1-*.tsx
[ -f "$here/r01-baseline.json" ] && cp "$here/r01-baseline.json" "$dest/"
cd "$repo"
run() { pnpm exec vitest run --project "$1" src/__verify_r01__ "${@:2}"; }
case "$project" in
  all)
    status=0
    run unit "$@" || status=1
    run keyboard-browser "$@" || status=1
    run style-browser "$@" || status=1
    exit $status
    ;;
  *) run "$project" "$@" ;;
esac
