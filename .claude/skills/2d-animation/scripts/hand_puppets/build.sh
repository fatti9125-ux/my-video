# build.sh <Char>  limbs + heads for one character
D=/tmp/claude-0/s/292015019286/scratchpad/hand; cd /home/user/my-video; Z=.claude/skills/2d-animation/scripts; c=$1; export LIMBS=$D/meta OMP_NUM_THREADS=1
if [ -z "$2" ]; then for p in 0 1 2 7; do [ -f $D/pz/$c/$p.png ] || continue; n=0; [ $p = 2 -o $p = 7 ] && n=1; sp='{}'; [ $p = 2 -o $p = 7 ] && sp='{"nolimb":1}'; [ "$c" = Aaron_Burr ] && sp='{}'; src=$D/pz/$c/$p.png; python3 $Z/sheet_puppet.py $src public hate/hc/$c/$p "$sp" $D/meta/$c.$p.json; done; fi
python3 $Z/sheet_heads.py $D/pz $D/hd/spec.json public hate/hc $D/hd/meta $D/hd/dbg $c 2>&1 | tail -8
