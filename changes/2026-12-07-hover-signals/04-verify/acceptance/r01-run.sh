#!/usr/bin/env bash
# hover-signals round-01: run the verifier's vitest specs inside the repo.
# The `unit` project only includes src/**/*.test.{ts,tsx}, so the specs are
# copied to src/__verify_r01__/ for the run and removed afterwards.
#   usage: r01-run.sh [extra vitest args]
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../../../.." && pwd)"
dest="$repo/src/__verify_r01__"
trap 'rm -rf "$dest"' EXIT
mkdir -p "$dest"
cp "$here"/r01-*.test.ts "$here"/r01-*.test.tsx "$here"/r02-*.test.ts "$here"/r03-*.test.ts "$here"/r04-*.test.ts "$here"/r05-*.test.ts "$dest/"
cd "$repo"
pnpm exec vitest run --project unit src/__verify_r01__ "$@"
