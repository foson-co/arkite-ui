#!/bin/sh
# AC-12 load-robust companion to time-gate.sh: CPU time (user+sys, from
# /usr/bin/time -p) and wall time of the gate alone (dist already built), for
#   base  = all scenarios of the base tree (e58f2fc)
#   head  = all scenarios of the head tree (925d483)
#   head- = head tree, every scenario except export-sizes
# interleaved per round. CPU time barely moves with machine load; wall does.
#
# usage: cpu-gate.sh <base-dir> <head-dir> <rounds> <log>
set -u
BASE=$1
HEAD=$2
ROUNDS=$3
LOG=$4
: >"$LOG"
NOSZ="--scenario tarball-shape --scenario button-only --scenario lazy-route --scenario full --scenario motion --scenario isolation --scenario reverse-control --scenario cjs-shared-state"
i=1
while [ "$i" -le "$ROUNDS" ]; do
  for side in base head head-; do
    case $side in
      base) dir=$BASE; extra= ;;
      head) dir=$HEAD; extra= ;;
      head-) dir=$HEAD; extra=$NOSZ ;;
    esac
    load=$(uptime | sed 's/.*load averages*: //')
    # shellcheck disable=SC2086
    (cd "$dir" && /usr/bin/time -p node scripts/verify-tree-shaking.mjs $extra >/dev/null 2>"$LOG.time")
    real=$(awk '/^real/{print $2}' "$LOG.time")
    cpu=$(awk '/^user/{u=$2} /^sys/{s=$2} END{print u+s}' "$LOG.time")
    echo "round=$i side=$side real_s=$real cpu_s=$cpu load_before=[$load]" | tee -a "$LOG"
  done
  i=$((i + 1))
done
rm -f "$LOG.time"
