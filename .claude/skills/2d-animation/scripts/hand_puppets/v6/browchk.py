import json,sys
from PIL import Image,ImageDraw
R='public/hate/hc/'; C=json.load(open('src/HATE/chars.json')); out=sys.argv[1]; cells=[]
for c,v in C.items():
    if not v.get('v5'): continue
    for n,h in v['heads'].items():
        if not any(h.get('B') or []): continue
        b=Image.open(f'{R}{c}/h/{n}.webp').convert('RGBA'); sc=b.width/h['W']; row=[]
        for d in (0,-20,8):
            im=b.copy()
            for i,bx in enumerate(h['E']):
                if bx: p=Image.open(f'{R}{c}/h/{n}e{i}.webp').convert('RGBA').resize((round(bx[2]*sc),round(bx[3]*sc))); l=Image.new('RGBA',im.size); l.paste(p,(round(bx[0]*sc),round(bx[1]*sc))); im=Image.alpha_composite(im,l)
            for i,bx in enumerate(h['B']):
                if bx: p=Image.open(f'{R}{c}/h/{n}b{i}.webp').convert('RGBA').resize((round(bx[2]*sc),round(bx[3]*sc))); l=Image.new('RGBA',im.size); l.paste(p,(round(bx[0]*sc),round((bx[1]+d)*sc))); im=Image.alpha_composite(im,l)
            bs=[x for x in h['B'] if x]; x0=min(x[0] for x in bs)-40; x1=max(x[0]+x[2] for x in bs)+40; y0=min(x[1] for x in bs)-50; y1=max(x[1]+x[3] for x in bs)+50
            im=Image.alpha_composite(Image.new('RGBA',im.size,(90,140,90,255)),im).crop([round(q*sc) for q in (x0,y0,x1,y1)]).convert('RGB'); k=min(215/im.width,120/im.height); row.append(im.resize((int(im.width*k),int(im.height*k)),1))
        w=Image.new('RGB',(660,136),'white'); [w.paste(r,(i*220,14)) for i,r in enumerate(row)]; ImageDraw.Draw(w).text((3,1),f'{c} {n}',fill=(200,0,0)); cells.append(w)
print(len(cells)); per=42
for s in range(0,len(cells),per):
    q=cells[s:s+per]; o=Image.new('RGB',(1980,136*((len(q)+2)//3))); [o.paste(w,(i%3*660,i//3*136)) for i,w in enumerate(q)]; o.save(f'{out}{s//per}.png')
