#!/usr/bin/env bash
# Round 02: run the verifier's spec in the `style-browser` project. That project
# only includes src/**/*.style.test.tsx, so the spec is copied to
# src/__verify_r02__/ for the run and removed afterwards.
#   usage: r02-run.sh [extra vitest args]
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../../../.." && pwd)"
dest="$repo/src/__verify_r02__"
trap 'rm -rf "$dest"' EXIT
mkdir -p "$dest"
cp "$here"/r02-*.style.test.tsx "$dest/"
cd "$repo"
pnpm exec vitest run --project style-browser src/__verify_r02__ "$@"
