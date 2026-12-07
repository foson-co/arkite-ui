#!/usr/bin/env bash
# hover-signals round-04: browser-level mutations of the packed package's
# applyTokens()/applySubtreePrimary() (dist/*.js inside a throwaway app, never
# the repo), rerunning the rev 5 scenarios of hover20.mjs in Chromium.
#   usage: r04-mutate-browser.sh <work dir> <candidate tgz>
set -uo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
work="$1"
tgz="$2"
only=AC-17,AC-36,AC-37,AC-38,AC-39,AC-40
m() {
  echo "== $1"
  node "$here/mut-browser.mjs" --work "$work" --cand "$tgz" --file 'dist/*.js' \
    --find "$2" --replace "$3" --only "$only" 2>&1 | grep -v '^  FAIL' | cut -c1-260
}
m 'B1 drop the element branch' '    applySubtreePrimary(element, tokens);' '    void 0;'
m 'B2 invert the <html> check' 'if (element !== element.ownerDocument.documentElement)' 'if (element === element.ownerDocument.documentElement)'
m 'B3 direction ignores the key' '`hsl(${tokens["primary-hover-mix"] ?? "0 0% 0%"})`' '"hsl(0 0% 0%)"'
m 'B4 only two values (no --color-primary-hover-mix)' '  style.setProperty("--color-primary-hover-mix", `hsl(${tokens["primary-hover-mix"] ?? "0 0% 0%"})`);' ''
m 'B5 hsl(var(--primary)) instead of the literal fill' '`hsl(${tokens.primary})`' '"hsl(var(--primary))"'
