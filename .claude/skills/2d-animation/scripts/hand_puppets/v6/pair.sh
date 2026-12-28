S=/tmp/claude-0/s/292015019286/scratchpad/pb/v6; cd $S/ds
for i in "$@"; do ( for k in $((i*600)) $((i*600+300)); do n=$(printf %05d $k); f=$(ls $S/dr/*/Pb7_$n.mp4 2>/dev/null); [ -n "$f" ] && bash $S/dsheet.sh $f $n.png; done
python3 -c "
import os,sys;from PIL import Image
a=[Image.open(f) for f in ('%05d.png'%($i*600),'%05d.png'%($i*600+300)) if os.path.exists(f)]
o=Image.new('RGB',(a[0].width,sum(x.height for x in a)));y=0
for x in a: o.paste(x,(0,y));y+=x.height
o.save('p$i.png')" ) & done; wait
