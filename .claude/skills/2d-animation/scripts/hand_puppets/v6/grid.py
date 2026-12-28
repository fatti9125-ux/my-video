# python3 grid.py out.png Char:456 ... : the heads in their own pixels with a 100 px grid (labels every 100)
import sys; from build import *; from PIL import ImageDraw
ims=[]
for a in sys.argv[2:]:
    c,_,ns=a.partition(':')
    for n in ns or '456':
        h=crop(big(rd(f'up/{c}/{n}.png')))[0]; im=Image.fromarray(flat(h).clip(0,255).astype(np.uint8)); d=ImageDraw.Draw(im)
        for v in range(100,im.width,100): d.line((v,0,v,im.height),fill=(0,110,60),width=1); d.text((v+3,2),str(v),fill=(0,0,120),font_size=26)
        for v in range(100,im.height,100): d.line((0,v,im.width,v),fill=(0,110,60),width=1); d.text((2,v+2),str(v),fill=(0,0,120),font_size=26)
        ims.append(im)
W=2000; x=y=h=0; pos=[]
for i in ims:
    if x+i.width>W*1.45: x=0; y+=h; h=0
    pos.append((x,y)); x+=i.width+8; h=max(h,i.height+8)
o=Image.new('RGB',(max(p[0]+i.width for p,i in zip(pos,ims)),y+h),'white'); [o.paste(i,p) for i,p in zip(ims,pos)]; o.save(sys.argv[1]); print(o.size)
