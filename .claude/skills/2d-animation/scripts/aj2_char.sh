#!/bin/bash
# One GRID-pack character (sheet_grid_cut.py parts), end to end, for Act with full-head expressions:
#   head_fit (neutral 8 on body 0) -> autorig pose 0 (merged into src/VP/vprig.json) -> aj2_heads.py
# Usage: bash aj2_char.sh <key> [heads=8,9,11,12,13,10]   (run from the repo root; then add the key to VKit.HEAD)
set -e
K=$1; H=${2:-8,9,11,12,13,10}
D=$(dirname "$0")
python3 -I $D/head_fit.py src/Thanksgiving3/vp_heads.json $K:0:8 | awk '{print "fit", $3, $4}' | tr '\n' ' '; echo
TMP=$(mktemp -d); mkdir -p public/tg2/vpsel_$K/vp_$K; cp public/tg2/vp/$K/0.png public/tg2/vpsel_$K/vp_$K/0.png
RIG_SCALE=3 python3 -I $D/autorig_sticks.py public tg2/vpsel_$K $TMP/rig.json | sed 's/^/rig /'
python3 - "$TMP/rig.json" <<'PY'
import json, sys
r = json.load(open(sys.argv[1])); R = json.load(open("src/VP/vprig.json")); R.update(r)
json.dump(R, open("src/VP/vprig.json", "w"), indent=0)
PY
rm -rf public/tg2/vpsel_$K $TMP
python3 -I $D/aj2_heads.py $K $H 15
