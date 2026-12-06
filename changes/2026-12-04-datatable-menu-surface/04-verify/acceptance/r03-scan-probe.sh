#!/usr/bin/env bash
# Round 03: plant r03-scan-probe.tsx.txt as src/__verify_r03_probe__/probe.tsx,
# run the shipped scan (src/theme/color-utilities.test.ts), list which planted
# qqNN utilities it reported, then remove the probe.
set -uo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../../../.." && pwd)"
dest="$repo/src/__verify_r03_probe__"
trap 'rm -rf "$dest"' EXIT
mkdir -p "$dest"
cp "$here/r03-scan-probe.tsx.txt" "$dest/probe.tsx"
cd "$repo"
out="$(pnpm exec vitest run --project unit src/theme/color-utilities.test.ts 2>&1)"
echo "$out" | grep -E "Tests "
seen="$(echo "$out" | grep -oE '[a-z!-]*qq[0-9]+[^ "]*' | sed -E 's/.*(qq[0-9]+).*/\1/' | sort -u)"
for n in $(seq -w 1 27); do
  if echo "$seen" | grep -qx "qq$n"; then echo "qq$n caught"; else echo "qq$n MISSED"; fi
done
