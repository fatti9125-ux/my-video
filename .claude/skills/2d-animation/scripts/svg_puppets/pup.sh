# pup.sh <S> <Char> <poses...>
S=$1;c=$2;shift 2; cd /home/user/my-video
for p in "$@"; do sp=$(python3 -I -c "import json,sys;print(json.dumps(json.load(open('$S/specs.json'))['$c']['$p']))"); python3 -I .claude/skills/2d-animation/scripts/sheet_puppet.py $S/pz/$c/$p.png public hate/ch/$c/$p "$sp" $S/meta/$c.$p.json; done
