#!/usr/bin/env bash
# AC-12: run the 0.24.0 (1b6b106) versions of AdminLayout.test.tsx,
# Sidebar.test.tsx and current-marker.style.test.tsx, unmodified, against the
# change's product code. The test files are swapped in place and restored
# from HEAD afterwards (also on failure).
set -uo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../../../.." && pwd)"
base=1b6b106
files=(
  src/components/admin-layout/AdminLayout.test.tsx
  src/components/sidebar/Sidebar.test.tsx
  src/theme/current-marker.style.test.tsx
)
cd "$repo"
trap 'git checkout HEAD -- "${files[@]}"' EXIT
for f in "${files[@]}"; do git show "$base:$f" > "$f"; done
pnpm exec vitest run --project unit "${files[0]}" "${files[1]}"
u=$?
pnpm exec vitest run --project style-browser "${files[2]}"
s=$?
echo "unit exit=$u style-browser exit=$s"
