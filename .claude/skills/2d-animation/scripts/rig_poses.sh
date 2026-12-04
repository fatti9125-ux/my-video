#!/bin/bash
# autorig extra poses of a flat-sheet key (RIG_SCALE=3, same as vp_char.sh does for pose 0) and merge into src/VP/vprig.json
# usage: rig_poses.sh <key> <n,n,...>   (repo root)
K=$1; P=$2; SC=.claude/skills/2d-animation/scripts
TMP=$(mktemp -d); mkdir -p public/tg2/vpsel_$K/vp_$K
for n in ${P//,/ }; do cp public/tg2/vp/$K/$n.png public/tg2/vpsel_$K/vp_$K/$n.png; done
RIG_SCALE=3 python3 -I $SC/autorig_sticks.py public tg2/vpsel_$K $TMP/rig.json | sed 's/^/rig /'
python3 - "$TMP/rig.json" <<'PY'
import json, sys
r = json.load(open(sys.argv[1])); R = json.load(open("src/VP/vprig.json")); R.update(r)
json.dump(R, open("src/VP/vprig.json", "w"), indent=0)
PY
rm -rf public/tg2/vpsel_$K $TMP
