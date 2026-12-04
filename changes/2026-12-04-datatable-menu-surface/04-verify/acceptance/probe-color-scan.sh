#!/usr/bin/env bash
# Feeds made-up colour utilities, written in the forms a component could use,
# to the implementer's scan (src/styles/color-utilities.test.ts) and prints
# which ones it reports. The probe file is removed afterwards.
set -uo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../../../.." && pwd)"
dest="$repo/src/__verify_probe__"
mkdir -p "$dest"
trap 'rm -rf "$dest"' EXIT
cp "$here/color-scan-probe.tsx.txt" "$dest/probe.tsx"
cd "$repo"
out="$(pnpm vitest run --project unit src/styles/color-utilities.test.ts 2>&1 | sed $'s/\x1b\\[[0-9;]*m//g')"
echo "$out" | grep -E "Tests |Test Files " || true
echo "--- names the scan reported"
echo "$out" | grep -oE '[!a-z0-9_/().:\[\]-]*(zz[A-Za-z_]+|text-align|border-radius|text-decoration|bg-position)[^ ]* \(__verify_probe__' | sed 's/ (__verify_probe__//' | sort -u
echo "--- zz names NOT reported"
for name in $(grep -oE 'zz[A-Za-z_]+' "$here/color-scan-probe.tsx.txt" | sort -u); do
  echo "$out" | grep -q "$name" || echo "$name"
done
