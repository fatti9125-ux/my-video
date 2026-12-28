# one-pass CRF in 4 segments, crf corrected after each so the film lands near 365 MB
cd /home/user/my-video/out/pb; set -e; mkdir -p seg; O=Presidents_Who_Almost_Died_in_Battle_Complete_4K.mp4; T=355000000; C=31; done_b=0; done_n=0
V="scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p"
: > seg/all.txt
for i in 0 1 2 3; do sed -n "$((i*28+1)),$(( i==3 ? 113 : i*28+28 ))p" vf.txt > seg/$i.txt; done
sed -i "s#file '#file '#" seg/*.txt
for i in 0 1 2 3; do
 ffmpeg -nostdin -v error -y -f concat -safe 0 -i seg/$i.txt -an -vf "$V" -c:v libx264 -crf $C -maxrate 14000k -bufsize 28000k -preset fast -profile:v high -level:v 5.1 -x264-params keyint=120:min-keyint=1:scenecut=40:ref=4 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv seg/$i.mp4
 echo "file '$PWD/seg/$i.mp4'" >> seg/all.txt
 b=$(stat -c %s seg/$i.mp4); n=$(grep -c file seg/$i.txt); done_b=$((done_b+b)); done_n=$((done_n+n))
 echo "SEG $i crf $C bytes $b $(date +%T)"
 C=$(python3 -c "import math;l=113-$done_n;r=($T-$done_b)/max(l,1);p=$done_b/$done_n;print(max(28,min(34,round($C-6*math.log2(r/p) if l else $C,1))))")
done
ffmpeg -nostdin -v error -y -f concat -safe 0 -i seg/all.txt -i af.m4a -map 0:v -map 1:a -c copy -movflags +faststart "$O"
ls -la "$O"
