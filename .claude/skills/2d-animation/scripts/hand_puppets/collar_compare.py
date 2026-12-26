import sys
from PIL import Image,ImageDraw
R='/home/user/my-video/public/hate/hc/'; Z='/tmp/claude-0/s/292015019286/scratchpad/hand/'
def g(p,b,k=3):
    im=Image.open(p).convert('RGBA'); o=Image.new('RGBA',im.size,(80,200,120,255)); o.alpha_composite(im); o=o.crop(b).resize(((b[2]-b[0])*k,(b[3]-b[1])*k),Image.LANCZOS); d=ImageDraw.Draw(o)
    for x in range(-(-b[0]//50)*50,b[2],50): d.line(((x-b[0])*k,0,(x-b[0])*k,9999),fill=(255,0,255)); d.text(((x-b[0])*k+2,2),str(x),fill=(255,0,0),font_size=20)
    for y in range(-(-b[1]//50)*50,b[3],50): d.line((0,(y-b[1])*k,9999,(y-b[1])*k),fill=(255,0,255)); d.text((2,(y-b[1])*k),str(y),fill=(255,0,0),font_size=20)
    return o.convert('RGB')
rows=[]
for a in sys.argv[2:]:
    c,p,*b=a.split(':'); b=tuple(map(int,b)); rows.append((g(f'{Z}pz/{c}/{p}.png',b),g(f'{R}{c}/{p}/torso.webp',b)))
W=sum(r[0].width for r in rows)+4*len(rows); hh=max(r[0].height for r in rows); o=Image.new('RGB',(W,2*hh+4)); x=0
for a,b in rows: o.paste(a,(x,0)); o.paste(b,(x,hh+4)); x+=a.width+4
o.save(sys.argv[1])
