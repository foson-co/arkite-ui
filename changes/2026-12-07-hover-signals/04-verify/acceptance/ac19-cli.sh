#!/usr/bin/env bash
# AC-19: `arkite-ui theme apply` output, verified commit vs the c77bf1b build
# (whose CLI output equals 0.23.1 by the soot change's AC-19).
#   usage: ac19-cli.sh <repo with dist/> <c77bf1b checkout with dist/> <work dir>
set -euo pipefail
cand="$1"; base="$2"; work="$3"
for hex in 2563eb 10b981; do
  for tag in cand base; do
    d="$work/cli-$tag-$hex"; rm -rf "$d"; mkdir -p "$d"
    printf '{ "primary": "#%s" }\n' "$hex" > "$d/arkite.theme.json"
    root="$cand"; [ "$tag" = base ] && root="$base"
    (cd "$d" && node "$root/cli/init.mjs" theme apply > /dev/null)
  done
  echo "== #$hex: diff c77bf1b -> verified"
  diff "$work/cli-base-$hex/src/styles/arkite-theme.css" "$work/cli-cand-$hex/src/styles/arkite-theme.css" || true
done
echo "== #2563eb blocks"
grep -n -E '^(:root|\.dark) \{|primary-hover-mix' "$work/cli-cand-2563eb/src/styles/arkite-theme.css"
