#!/usr/bin/env bash
# Verify round 03: run the round-03 specs inside the vitest projects. Specs are copied to
# src/__verify_r03__/ for the run and removed afterwards (also on failure).
#   usage: r03-run.sh <unit|style|static|probe|all> [extra vitest args]
#     unit    r03-dom.test.tsx: AC-35 SSR DOM with id mapping, names / descriptions vs 0.24.0,
#             hydration without warnings (jsdom)
#     style   r03-focus.style.test.tsx: pointer click draws no frame, Tab draws one (Chromium)
#     static  r03-axe-scope.test.ts: label-title-only is disabled only where AC-36 allows
#     jsdom   unit + static in one run
#     probe   write R03_OUT=<file> (records r03-baseline at a 1b6b106 checkout)
#     all     unit + style + static
set -uo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../../../.." && pwd)"
dest="$repo/src/__verify_r03__"
mode="${1:-all}"
shift || true
trap 'rm -rf "$dest"' EXIT
rm -rf "$dest"; mkdir -p "$dest"
cp "$here"/r02-cases.tsx "$here"/r03-*.tsx "$here"/r03-*.ts "$here"/r03-baseline-1b6b106.json "$dest/" 2>/dev/null
cd "$repo"
run() { CI=1 pnpm exec vitest run --project "$1" "${@:2}"; }
case "$mode" in
  unit) run unit "$dest/r03-dom.test.tsx" "$@" ;;
  style) run style-browser "$dest/r03-focus.style.test.tsx" "$@" ;;
  static) run unit "$dest/r03-axe-scope.test.ts" "$@" ;;
  jsdom) run unit "$dest/r03-dom.test.tsx" "$dest/r03-axe-scope.test.ts" "$@" ;;
  probe) run unit "$dest/r03-probe.test.tsx" "$@" ;;
  all)
    status=0
    run unit "$dest/r03-dom.test.tsx" "$dest/r03-axe-scope.test.ts" "$@" || status=1
    run style-browser "$dest/r03-focus.style.test.tsx" "$@" || status=1
    exit $status ;;
  *) echo "unknown mode $mode" >&2; exit 2 ;;
esac
