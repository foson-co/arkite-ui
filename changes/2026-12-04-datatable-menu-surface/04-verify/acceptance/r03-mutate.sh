#!/usr/bin/env bash
# usage: dt-mutate.sh <worktree>
set -uo pipefail
wt="$1"
f="$wt/src/components/data-table/DataTable.tsx"
run() {
  local name="$1" from="$2" to="$3"
  python3 - "$f" "$from" "$to" <<'EOF'
import sys
p, a, b = sys.argv[1:]
s = open(p).read()
assert s.count(a) == 2, s.count(a)
open(p, 'w').write(s.replace(a, b))
EOF
  echo "== $name: $(git -C "$wt" diff --numstat -- src)"
  bash "$wt/changes/2026-12-04-datatable-menu-surface/04-verify/acceptance/r03-run.sh" 2>&1 \
    | grep -E "^ FAIL|Tests " | sed -E 's/.*> (DataTable menus — )?//' | sed -E 's/: opaque.*//' | sort | uniq -c
  git -C "$wt" checkout -- src/components/data-table/DataTable.tsx
}
run M1-bg-popover 'bg-card text-card-foreground absolute' 'bg-popover absolute'
run M2-bg-background 'bg-card text-card-foreground absolute' 'bg-background text-card-foreground absolute'
run M3-card-95 'bg-card text-card-foreground absolute' 'bg-card/95 text-card-foreground absolute'
run M4-no-text 'bg-card text-card-foreground absolute' 'bg-card absolute'
echo "== src diff after: $(git -C "$wt" diff --numstat -- src | wc -l)"
