# v4_build.sh <Char>: limbs + torso + faces of one V4 character (heads kept exactly as drawn, patches for blink / gaze / brows / mouth)
D=/tmp/claude-0/s/292015019286/scratchpad/hand; V=/tmp/claude-0/s/292015019286/scratchpad/pb/v4; cd /home/user/my-video; Z=.claude/skills/2d-animation/scripts; c=$1; export LIMBS=$D/meta OMP_NUM_THREADS=1
for p in 0 7; do [ $p = 7 -a $c != James_Monroe_1776 ] && continue; sp='{}'; [ $p = 7 ] && sp='{"nolimb":1}'; python3 $Z/sheet_puppet.py $D/pz/$c/$p.png public hate/hc/$c/$p "$sp" $D/meta/$c.$p.json; done
python3 $Z/hand_puppets/v4_heads.py $D/pz $V/faces.json public/hate/hc $D/hd/meta $V/dbg $c && ONLY=poses python3 $Z/sheet_heads.py $D/pz $V/spec.json public hate/hc $D/hd/meta $D/hd/dbg $c 2>&1 | tail -6
