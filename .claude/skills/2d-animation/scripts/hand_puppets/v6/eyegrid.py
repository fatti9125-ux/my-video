import json,sys
from PIL import Image,ImageDraw
R='public/hate/hc/'; C=json.load(open('src/HATE/chars.json')); out=sys.argv[1]; items=[a.rsplit(':',1) for a in sys.argv[2:]]
cells=[]
for c,n in items:
    h=C[c]['heads'][n]; b=Image.open(f'{R}{c}/h/{n}.webp').convert('RGBA'); sc=b.width/h['W']
    im=b
    for i,bx in enumerate(h['E']):
        if not bx: continue
        p=Image.open(f'{R}{c}/h/{n}e{i}.webp').convert('RGBA').resize((round(bx[2]*sc),round(bx[3]*sc)),Image.LANCZOS); l=Image.new('RGBA',im.size); l.paste(p,(round(bx[0]*sc),round(bx[1]*sc))); im=Image.alpha_composite(im,l)
    (x0,y0),(x1,y1)=h['eyes']; X0=int(min(x0,x1)-60)//20*20; Y0=int(min(y0,y1)-90)//20*20; w,H=300,190; z=3.3
    q=im.crop([round(v*sc) for v in (X0,Y0,X0+w,Y0+H)]).resize((int(w*z),int(H*z)),Image.LANCZOS).convert('RGB'); d=ImageDraw.Draw(q)
    for k in range(0,w,20): d.line([(k*z,0),(k*z,H*z)],fill=(0,120,255) if (X0+k)%100 else (255,0,0),width=1); d.text((k*z+1,1),str(X0+k),fill=(255,0,0))
    for k in range(0,H,20): d.line([(0,k*z),(w*z,k*z)],fill=(0,120,255) if (Y0+k)%100 else (255,0,0),width=1); d.text((1,k*z+1),str(Y0+k),fill=(255,0,0))
    d.text((300,14),f'{c} {n} sc={sc:.2f} eyes={h["eyes"]} E={h["E"]}',fill=(200,0,0)); cells.append(q)
for s in range(0,len(cells),6):
    q=cells[s:s+6]; o=Image.new('RGB',(1984,632*((len(q)+1)//2)))
    for i,w in enumerate(q): o.paste(w,(i%2*994,i//2*632))
    o.save(f'{out}{s//6}.png')
