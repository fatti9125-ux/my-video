# strip.sh <mp4> <start> <step> <out.png> [cols rows w]
ffmpeg -v error -y -i $1 -vf "select='gte(n,$2)*not(mod(n-$2,$3))',scale=${7:-400}:-1,tile=${5:-5}x${6:-7}" -frames:v 1 $4
