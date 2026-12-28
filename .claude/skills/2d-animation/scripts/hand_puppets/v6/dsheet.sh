# dsheet.sh <piece.mp4> <out.png> : every 9th frame of a 300-frame piece with its film frame number (34 pictures)
b=$(basename $1 .mp4); n=$((10#${b#Pb7_}))
ffmpeg -v error -y -i $1 -vf "select='not(mod(n,9))',scale=332:-1,drawtext=text='%{eif\:$n+t*30\:d}':fontsize=18:fontcolor=yellow:box=1:boxcolor=black:x=2:y=2,tile=6x6" -frames:v 1 $2
