#!/usr/bin/env bash
# hover-signals round-05: browser-level mutations of the packed package's
# <body> / <html> check in applyTokens() (dist/*.js inside a throwaway app,
# never the repo), rerunning AC-41, ADV39 and AC-17 (with their references) of
# hover20.mjs in Chromium, then r05-adv.mjs on the same mutated build. Use a work dir of its own: mut-browser.mjs rewrites
# <work>/builds.json.
#   usage: r05-mutate-browser.sh <mutation work dir> <candidate tgz>
set -uo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
work="$1"
tgz="$2"
only=AC-41,AC-41-ref,ADV39,ADV39-ref,AC-17,AC-17-ref,AC-38
cond='if (element !== documentElement && element !== body)'
m() {
  echo "== $1"
  node "$here/mut-browser.mjs" --work "$work" --cand "$tgz" --file 'dist/*.js' \
    --find "$2" --replace "$3" --only "$only" 2>&1 | grep -v '^  FAIL' | cut -c1-400
  # the same mutated build, r05-adv.mjs (iframe / replaced body / SSR / body then #root)
  adv="$(node "$here/r05-adv.mjs" --work "$work" --engine chromium --tag mut 2>&1)"
  echo "   r05-adv: $(printf '%s\n' "$adv" | grep -c '| FAIL |') FAIL lines"
  printf '%s\n' "$adv" | grep '| FAIL |' | cut -d'|' -f3 | sed 's/^/     FAIL/'
}
m 'B6 drop the <body> exclusion (= rev 5)' "$cond" 'if (element !== documentElement)'
m 'B7 judge with the global document' 'const { documentElement, body } = element.ownerDocument;' 'const { documentElement, body } = document;'
m 'B8 invert the <html> check' "$cond" 'if (element === documentElement && element !== body)'
m 'B9 invert the <body> check' "$cond" 'if (element !== documentElement && element === body)'
