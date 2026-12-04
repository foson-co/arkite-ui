#!/usr/bin/env bash
# Runs the verifier's browser acceptance tests in the repo's `style-browser`
# vitest project. That project only includes src/**/*.style.test.tsx, so the
# specs are copied to src/__verify__/ for the run and removed after, together
# with the published 0.23.1 build they compare against.
#
#   usage: run-acceptance.sh <extracted 0.23.1 package dir>
#
# The directory is the `package/` folder of `npm pack @arkite-ui/core@0.23.1`.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../../../.." && pwd)"
baseline="${1:?path to the extracted 0.23.1 package directory}"
grep -q '"version": "0.23.1"' "$baseline/package.json"
dest="$repo/src/__verify__"
mkdir -p "$dest/baseline-0.23.1"
mkdir -p "$here/../evidence"
# The specs write contrast-report.*.json to the repo root (vitest's root).
# They are reformatted so the repo's `prettier --check .` stays green.
trap 'mv "$repo"/contrast-report.*.json "$here/../evidence/" 2>/dev/null || true; rm -rf "$dest"; (cd "$repo" && pnpm exec prettier --write "$here/../evidence" >/dev/null 2>&1) || true' EXIT
cp "$here"/verify-*.style.test.tsx "$here"/menu-suite.tsx "$dest/"
cp "$baseline"/dist/index.js "$baseline"/dist/chunk-*.js "$dest/baseline-0.23.1/"
cd "$repo"
pnpm vitest run --project style-browser src/__verify__ "${@:2}"
