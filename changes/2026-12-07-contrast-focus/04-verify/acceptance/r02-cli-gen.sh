#!/usr/bin/env bash
# contrast-focus round-02 (AC-45): run the real CLI `arkite-ui theme apply`
# (cli/init.mjs -> built dist/theme.js) for every three-digit hex, each in its
# own temp project with an arkite.theme.json, and collect the written CSS
# files into one JSON map { hex: css } for r02-ac45.style.test.tsx.
#   usage: r02-cli-gen.sh <out.json>     (needs `pnpm build` first)
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
repo="$(cd "$here/../../../.." && pwd)"
out="${1:?out.json}"
[ -f "$repo/dist/theme.js" ] || { echo "dist/theme.js missing: run pnpm build" >&2; exit 2; }
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
hexd=0123456789abcdef
for (( i=0; i<4096; i++ )); do
  h="#${hexd:$((i/256)):1}${hexd:$((i/16%16)):1}${hexd:$((i%16)):1}"
  d="$work/${h#\#}"
  mkdir -p "$d"
  printf '{ "primary": "%s" }\n' "$h" > "$d/arkite.theme.json"
  echo "$d"
done | xargs -P 8 -I{} sh -c 'cd "{}" && node "'"$repo"'/cli/init.mjs" theme apply >/dev/null'
node -e '
const fs=require("fs"),path=require("path");const w=process.argv[1],o={};
for(const d of fs.readdirSync(w).sort()) o["#"+d]=fs.readFileSync(path.join(w,d,"src/styles/arkite-theme.css"),"utf8");
fs.writeFileSync(process.argv[2],JSON.stringify(o));console.log(Object.keys(o).length+" CLI outputs")' "$work" "$out"
