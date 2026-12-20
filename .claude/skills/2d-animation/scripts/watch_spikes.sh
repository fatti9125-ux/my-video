#!/bin/bash
# Spike-check every finished chunk of a parts4k.sh run as it lands. Usage: watch_spikes.sh <OUTDIR>
# Results in <OUTDIR>/spikes.log: a "== file" header with no line under it = clean.
S=$(cd "$(dirname "$0")" && pwd)/spikes.py
cd "${1:?outdir}" || exit 1
touch checked.txt
while ! grep -q ALLDONE run.log 2>/dev/null; do
  for f in p*/chunks/e*.mp4; do
    case "$f" in *.tmp.mp4) continue;; esac
    [ -f "$f" ] || continue
    grep -qx "$f" checked.txt && continue
    { echo "== $f"; python3 -I "$S" "$f" | grep spike; } >> spikes.log
    echo "$f" >> checked.txt
  done
  sleep 60
done
