D=$1; export D; cd /home/user/my-video; export OMP_NUM_THREADS=1 SR_THREADS=1
U=.claude/skills/2d-animation/scripts/hand_up.py
( for c in Thomas_Jefferson John_Adams James_Madison James_Thomson_Callender Aaron_Burr Dwight_D_Eisenhower Richard_Nixon Alexander_Hamilton George_Clinton John_C_Calhoun Andrew_Jackson George_W_Bush Donald_Rumsfeld Dick_Cheney Alexander_Haig Jimmy_Carter Walter_Mondale Lyndon_B_Johnson Hubert_Humphrey Harry_S_Truman Franklin_D_Roosevelt; do echo "$(ls $D/x/*/Characters/$c/Original.png) $D/up/$c.png"; done
for b in 01 02 03 04 05 06 07 08 10 13 14 17 18 20 22 24 25 27; do echo "$(ls $D/x/*/Backgrounds/${b}_*/Original.png) $D/up/bg/$b.png"; done
mkdir -p $D/up/pr; for q in $D/x/*/Props/*/; do n=$(basename $q); echo "$q/Original.png $D/up/pr/$n.png"; done ) | xargs -P3 -L1 sh -c "python3 $U \$0 \$1.t.png && mv \$1.t.png \$1 && echo DONE \$1"
echo ALLDONE
