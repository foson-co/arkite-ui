#!/usr/bin/env bash
# AC-33: the repository gates, run on the verified commit's clean tree.
#   usage: ac33.sh <log dir>
set -uo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../../../.." && pwd)"
logs="$1"
mkdir -p "$logs"
cd "$repo"
i=0
for c in "pnpm lint" "pnpm typecheck" "pnpm test" "pnpm vitest run --project style-browser" \
  "pnpm vitest run --project keyboard-browser" "pnpm build" "pnpm format:check" "pnpm verify-changesets"; do
  i=$((i + 1))
  log="$logs/ac33-$i.log"
  $c > "$log" 2>&1
  code=$?
  summary=$(grep -E 'Tests +[0-9]|Test Files|All matched|Passed|problems|warnings found' "$log" | tail -2 | tr '\n' ' ')
  echo "$c => exit $code | $summary"
done
echo "git status after:"
git status --short
