D=$1; cd /home/user/my-video; export OMP_NUM_THREADS=1 SR_THREADS=1
( for b in 14 18 20 22 24 25 27; do echo "$(ls $D/x/*/Backgrounds/${b}_*/Original.png) $D/up/bg/$b.png"; done
for n in Calendar Coin_Pouch Gavel Sealed_Letter Stagecoach TV Hate_O_Meter; do f=$(ls -d $D/x/*/Props/$n 2>/dev/null) && echo "$f/Original.png $D/up/pr/$n.png"; done ) | while read a b; do [ -f "$b" ] || echo "$a $b"; done | xargs -P2 -L1 sh -c 'python3 .claude/skills/2d-animation/scripts/hand_up.py $0 $1.t.png && mv $1.t.png $1 && echo DONE $1'
echo ALLDONE
