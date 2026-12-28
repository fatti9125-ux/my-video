# sweep.sh <dir> <scale> <frames..>  3 browsers at once
d=$1; sc=$2; shift 2; mkdir -p $d; a=("$@"); n=${#a[@]}; k=$(( (n+2)/3 )); cd /home/user/my-video
for i in 0 1 2; do f=("${a[@]:$((i*k)):$k}"); [ ${#f[@]} -gt 0 ] && (COMP=${COMP:-Pb7} SCALE=$sc node _rstills.mjs $d ${f[@]} > $d/log$i 2>&1 || tail -5 $d/log$i) & done; wait; ls $d/s*.png | wc -l
