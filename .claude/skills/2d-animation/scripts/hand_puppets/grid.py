import sys
from PIL import Image,ImageDraw,ImageFont
D='/tmp/claude-0/s/292015019286/scratchpad/hand/'
T=[]
for a in sys.argv[2:]:
    c,p,x0,y0,x1,y1=a.split(':'); x0,y0,x1,y1=map(int,(x0,y0,x1,y1)); i=Image.open(D+f'pz/{c}/{p}.png'); b=Image.new('RGB',i.size,(80,200,120)); b.paste(i,(0,0),i); b=b.crop((x0,y0,x1,y1)); b=b.resize((b.width*2,b.height*2)); d=ImageDraw.Draw(b); f=ImageFont.load_default(20)
    for g in range((x0//50+1)*50,x1,50): d.line([((g-x0)*2,0),((g-x0)*2,b.height)],fill=(255,0,255)); d.text(((g-x0)*2,0),str(g),fill=(255,0,0),font=f)
    for g in range((y0//50+1)*50,y1,50): d.line([(0,(g-y0)*2),(b.width,(g-y0)*2)],fill=(255,0,255)); d.text((0,(g-y0)*2),str(g),fill=(255,0,0),font=f)
    d.text((60,b.height-24),a,fill=(0,0,0),font=f); T.append(b)
o=Image.new('RGB',(sum(t.width for t in T),max(t.height for t in T))); x=0
for t in T: o.paste(t,(x,0)); x+=t.width
o.save(sys.argv[1])
