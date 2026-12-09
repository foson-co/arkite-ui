#!/bin/sh
# AC-12 timing: `pnpm verify:treeshake` on a base tree and a head tree,
# interleaved (base, head, base, head, …) so machine load hits both alike.
# Each tree is a `git archive <sha>` extraction with node_modules symlinked to
# the repo's (pnpm-lock.yaml and package.json identical between e58f2fc and
# 925d483). Records load average before each run.
#
# usage: time-gate.sh <base-dir> <head-dir> <rounds> <log>
set -u
BASE=$1
HEAD=$2
ROUNDS=$3
LOG=$4
: >"$LOG"
i=1
while [ "$i" -le "$ROUNDS" ]; do
  for side in base head; do
    if [ "$side" = base ]; then dir=$BASE; else dir=$HEAD; fi
    load=$(uptime | sed 's/.*load averages*: //')
    start=$(perl -MTime::HiRes=time -e 'printf "%.2f", time')
    (cd "$dir" && pnpm verify:treeshake >"$LOG.$side.$i.out" 2>&1)
    code=$?
    end=$(perl -MTime::HiRes=time -e 'printf "%.2f", time')
    secs=$(echo "$end - $start" | bc)
    # scenario-only part: the gate prints no timing, so time the gate alone too
    start2=$(perl -MTime::HiRes=time -e 'printf "%.2f", time')
    (cd "$dir" && node scripts/verify-tree-shaking.mjs >/dev/null 2>&1)
    end2=$(perl -MTime::HiRes=time -e 'printf "%.2f", time')
    secs2=$(echo "$end2 - $start2" | bc)
    echo "round=$i side=$side exit=$code verify_treeshake_s=$secs gate_only_s=$secs2 load_before=[$load]" | tee -a "$LOG"
  done
  i=$((i + 1))
done
