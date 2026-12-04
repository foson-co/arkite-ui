#!/usr/bin/env bash
# Runs the verifier's browser acceptance tests in the repo's `style-browser`
# vitest project. That project only includes src/**/*.style.test.tsx, so the
# two spec files are copied to src/__verify__/ for the run and removed after.
#
#   usage: run-browser-acceptance.sh <extracted 0.23.1 package dir>
#
# The directory is the `package/` folder of `npm pack @arkite-ui/core@0.23.1`.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../../../.." && pwd)"
baseline="${1:?path to the extracted 0.23.1 package directory}"
test -f "$baseline/src/styles/index.css"
grep -q '"version": "0.23.1"' "$baseline/package.json"
dest="$repo/src/__verify__"
mkdir -p "$dest"
trap 'rm -rf "$dest"' EXIT
cp "$here"/verify-*.style.test.tsx "$dest/"
cp "$baseline/src/styles/index.css" "$dest/baseline-index-0.23.1.css"
cd "$repo"
pnpm vitest run --project style-browser src/__verify__
