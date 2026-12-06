#!/usr/bin/env bash
# Round 03: run the verifier's browser spec in the `style-browser` project
# (which only includes src/**/*.style.test.tsx) by copying it to
# src/__verify_r03__/ for the run; removed afterwards.
#   usage: r03-run.sh [extra vitest args]
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../../../.." && pwd)"
dest="$repo/src/__verify_r03__"
trap 'rm -rf "$dest"' EXIT
mkdir -p "$dest"
cp "$here"/r03-*.style.test.tsx "$dest/"
cd "$repo"
pnpm exec vitest run --project style-browser src/__verify_r03__ "$@"
