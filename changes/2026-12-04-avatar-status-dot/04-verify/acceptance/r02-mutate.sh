#!/usr/bin/env bash
set -uo pipefail
wt="$1"
f="$wt/src/components/avatar/Avatar.tsx"
run() {
  local name="$1" from="$2" to="$3"
  python3 - "$f" "$from" "$to" <<'EOF'
import sys
p, a, b = sys.argv[1:]
s = open(p).read()
assert s.count(a) == 1, s.count(a)
open(p, 'w').write(s.replace(a, b))
EOF
  echo "== $name: $(git -C "$wt" diff --numstat -- src)"
  bash "$wt/changes/2026-12-04-avatar-status-dot/04-verify/acceptance/r02-run.sh" 2>&1 \
    | grep -E "^ FAIL|Tests " | sed -E "s/.*> (AC-0[0-9]( image| initials)?) .([a-z]+).*/\1 \3/" | sort | uniq -c
  git -C "$wt" checkout -- src/components/avatar/Avatar.tsx
}
run M2-inner-no-overflow 'justify-center overflow-hidden rounded-[inherit]' 'justify-center rounded-[inherit]'
run M3-inner-no-inherit 'overflow-hidden rounded-[inherit]' 'overflow-hidden'
run M5-root-overflow-back "'relative inline-flex items-center justify-center bg-muted'" "'relative inline-flex items-center justify-center overflow-hidden bg-muted'"
echo "== src diff after: $(git -C "$wt" diff --numstat -- src | wc -l)"
