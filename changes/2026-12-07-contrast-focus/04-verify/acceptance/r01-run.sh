#!/usr/bin/env bash
# contrast-focus round-01: run the verifier's vitest specs inside the repo.
# vitest projects only include src/**, so the specs are copied to
# src/__verify_r01__/ for the run and removed afterwards.
#   usage: r01-run.sh unit [vitest args]          # jsdom specs (r01-*.test.ts)
#          r01-run.sh style [vitest args]         # style-browser specs, Chromium (repo config)
#          r01-run.sh matrix [vitest args]        # style specs, Chromium + WebKit (vitest.r01.config.ts)
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../../../.." && pwd)"
dest="$repo/src/__verify_r01__"
mode="${1:-unit}"
shift || true
trap 'rm -rf "$dest"' EXIT
rm -rf "$dest"
mkdir -p "$dest"
cp "$here"/r0[0-9]-*.ts "$here"/r0[0-9]-*.tsx "$dest/" 2>/dev/null || true
# round-02: an extra input (the CLI output map for AC-45) copied next to the specs
if [ -n "${R02_EXTRA:-}" ]; then cp "$R02_EXTRA" "$dest/"; fi
cd "$repo"
case "$mode" in
  unit) pnpm exec vitest run --project unit "${@:-src/__verify_r01__}" ;;
  style) pnpm exec vitest run --project style-browser "${@:-src/__verify_r01__}" ;;
  matrix)
    # vitest + the WebKit instance does not always exit after the run; wait for
    # the summary line, then stop it.
    log="$(mktemp)"
    pnpm exec vitest run --config "$here/vitest.r01.config.ts" "$@" >"$log" 2>&1 &
    pid=$!
    until grep -q "Duration" "$log" || ! kill -0 "$pid" 2>/dev/null; do sleep 2; done
    sleep 1
    pkill -P "$pid" 2>/dev/null || true
    kill "$pid" 2>/dev/null || true
    cat "$log"
    rm -f "$log"
    ;;
  *) echo "unknown mode $mode" >&2; exit 2 ;;
esac
