# eyechk.py <out dir> [chars..] : every head's eyes at 3 gazes (as drawn, left, right) at 1:1, from base + eye patches, like V5.tsx does it
import json,sys,os
from PIL import Image,ImageDraw
R='public/hate/hc/'; C=json.load(open('src/HATE/chars.json')); out=sys.argv[1]; os.makedirs(out,exist_ok=True)
names=sys.argv[2:] or [k for k,v in C.items() if v.get('v5')]
cells=[]
for c in names:
    for n,h in C[c]['heads'].items():
        E=h['E']; 
        if not any(E): continue
        b=Image.open(f'{R}{c}/h/{n}.webp').convert('RGBA'); sc=b.width/h['W']
        size=(next(b_ for b_ in E if b_)[2] or 60)-10
        row=[]
        for gx,gy in ((0,0),(-0.8,.1),(0.35,0),(.3,-.7)):
            im=b.copy()
            for i,bx in enumerate(E):
                if not bx: continue
                p=Image.open(f'{R}{c}/h/{n}e{i}.webp').convert('RGBA').resize((round(bx[2]*sc),round(bx[3]*sc)),Image.LANCZOS)
                l=Image.new('RGBA',im.size); l.paste(p,(round((bx[0]+gx*size*.17)*sc),round((bx[1]+gy*size*.17)*sc))); im=Image.alpha_composite(im,l)
            xs=[e[0] for e in h['eyes']]; ys=[e[1] for e in h['eyes']]; x0=min(xs)-75; x1=max(xs)+75; y0=min(ys)-80; y1=max(ys)+80
            bg=Image.new('RGBA',im.size,(90,140,90,255)); im=Image.alpha_composite(bg,im).crop([round(v*sc) for v in (x0,y0,x1,y1)]).convert('RGB'); im=im.resize((round(im.width*150/im.height),150),Image.LANCZOS); row.append(im)
        w=Image.new('RGB',(4*250,168),'white'); 
        for i,r in enumerate(row): w.paste(r.crop((0,0,min(248,r.width),150)),(i*250,18))
        ImageDraw.Draw(w).text((4,2),f'{c} {n}',fill=(200,0,0)); cells.append(w)
per=24; print(len(cells))
for s in range(0,len(cells),per):
    q=cells[s:s+per]; o=Image.new('RGB',(2000,168*((len(q)+1)//2)))
    for i,w in enumerate(q): o.paste(w,(i%2*1000,i//2*168))
    o.save(f'{out}/e{s//per}.png')
