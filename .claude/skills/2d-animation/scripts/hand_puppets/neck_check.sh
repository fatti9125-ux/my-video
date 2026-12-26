cd /home/user/my-video; S=/tmp/claude-0/s/292015019286/scratchpad/pb/ct; COMP=CastTest SCALE=3 PRE=c node _rstills.mjs $S $@ 2>/dev/null | tail -1
python3 -I - $@ <<'P'
from PIL import Image,ImageDraw
import sys
S='/tmp/claude-0/s/292015019286/scratchpad/pb/ct/'; N=sys.argv[1:]; o=Image.new('RGB',(2000,((len(N)+1)//2)*500))
for j,n in enumerate(N):
    im=Image.open(S+'c%05d.png'%int(n)).convert('RGB'); a=im.crop((170*3-230,830,170*3+230,1290)); b=im.crop((1600*3-430,700,1600*3+30,1160)); w=Image.new('RGB',(1000,500)); w.paste(a.resize((497,497)),(0,0)); w.paste(b.resize((497,497)),(500,0)); ImageDraw.Draw(w).text((4,4),n,fill=(255,0,0),font_size=30); o.paste(w,(j%2*1000,j//2*500))
o.save(S+'n.png')
P
