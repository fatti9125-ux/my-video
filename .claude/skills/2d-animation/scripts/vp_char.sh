#!/bin/bash
# One flat-sheet character, end to end, for Act (face swap on the front pose 0):
#   head_fit -> autorig pose 0 (merged into src/VP/vprig.json) -> face_swap (+blinks) -> report
# Usage: bash vp_char.sh <key> <neutral,talk,angry,shock,sad,happy>   (sheet part numbers of the six heads)
# Run from the repo root. Parts must already be exported to public/tg2/vp/<key>/ (sheet_export_one.py).
set -e
K=$1; H=$2
D=$(dirname "$0")
python3 -I $D/head_fit.py src/Thanksgiving3/vp_heads.json $K:0:$H | awk '{print "fit", $3, $4}' | tr '\n' ' '; echo
TMP=$(mktemp -d); mkdir -p public/tg2/vpsel_$K/vp_$K; cp public/tg2/vp/$K/0.png public/tg2/vpsel_$K/vp_$K/0.png
RIG_SCALE=3 python3 -I $D/autorig_sticks.py public tg2/vpsel_$K $TMP/rig.json | sed 's/^/rig /'
# autorig writes limb PNGs under public/tg2/rig/vp_<key>/0/ (subdir root is "tg2"); merge the json
python3 - "$TMP/rig.json" <<'EOF'
import json, sys
r = json.load(open(sys.argv[1])); R = json.load(open("src/VP/vprig.json")); R.update(r)
json.dump(R, open("src/VP/vprig.json", "w"), indent=0)
EOF
rm -rf public/tg2/vpsel_$K $TMP
python3 -I $D/face_swap.py src/Thanksgiving3/vp_heads.json src/VP/vprig.json public src/VP/faces.json $K:0:$H 2>&1 | tail -4
