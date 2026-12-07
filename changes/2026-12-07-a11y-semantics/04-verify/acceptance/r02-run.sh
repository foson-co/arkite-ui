#!/usr/bin/env bash
# Verify round 02: run the round-02 specs inside the vitest projects. Specs are copied to
# src/__verify_r02__/ for the run and removed afterwards (also on failure).
#   usage: r02-run.sh <unit|style|obs|record|all> [extra vitest args]
#     unit    r02-names.test.tsx (FIX-1 names, AC-35 SSR) in jsdom
#     style   r02-click.style + r02-pointer-frame.style in Chromium, against the
#             snapshots recorded at 1b6b106 (r02-snapshots/)
#     obs     r02-prevent-default.style (observation only) against 1b6b106 snapshots
#     record  re-record r02-snapshots/ (run this only in a checkout of 1b6b106)
#     all     unit + style
set -uo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../../../.." && pwd)"
dest="$repo/src/__verify_r02__"
mode="${1:-all}"
shift || true
trap 'rm -rf "$dest"' EXIT
rm -rf "$dest"; mkdir -p "$dest/__snapshots__"
cp "$here"/r02-*.tsx "$here"/r02-baseline-1b6b106.json "$dest/"
cp "$here"/r02-snapshots/*.snap "$dest/__snapshots__/" 2>/dev/null || true
cd "$repo"
run() { CI=1 pnpm exec vitest run --project "$1" "${@:2}"; }
case "$mode" in
  unit) run unit "$dest/r02-names.test.tsx" "$@" ;;
  style) run style-browser "$dest/r02-click.style.test.tsx" "$dest/r02-pointer-frame.style.test.tsx" "$@" ;;
  obs) run style-browser "$dest/r02-prevent-default.style.test.tsx" "$@" ;;
  record)
    pnpm exec vitest run --project style-browser "$dest/r02-click.style.test.tsx" "$dest/r02-prevent-default.style.test.tsx" -u "$@"
    mkdir -p "$here/r02-snapshots"; cp "$dest"/__snapshots__/*.snap "$here/r02-snapshots/" ;;
  all)
    status=0
    run unit "$dest/r02-names.test.tsx" "$@" || status=1
    run style-browser "$dest/r02-click.style.test.tsx" "$dest/r02-pointer-frame.style.test.tsx" "$@" || status=1
    exit $status ;;
  *) echo "unknown mode $mode" >&2; exit 2 ;;
esac
