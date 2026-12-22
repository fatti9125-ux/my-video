"""numbered ink components inside the head, for picking face features"""
import sys,json
import numpy as np
from PIL import Image,ImageDraw,ImageFont
import scipy.ndimage as nd
S=sys.argv[1];cs=sys.argv[2:-1];out=sys.argv[-1]
tiles=[]
def comps(a):
    lum=a[...,:3].astype(float)@[.299,.587,.114];ink=(lum<95)&(a[...,3]>120)
    return nd.label(ink,np.ones((3,3)))
for c in cs:
    c,_,ps=c.partition(':')
    for p in (ps or '012'):
        a=np.asarray(Image.open(f'{S}/pz/{c}/{p}.png'));lab,n=comps(a);H,W=lab.shape
        hh=int(H*.56) if p!='x' else H
        im=Image.new('RGB',(W,hh),(90,200,120));I=Image.fromarray(a[:hh]);im.paste(I,(0,0),I);d=ImageDraw.Draw(im);f=ImageFont.load_default(26)
        big=np.bincount(lab.ravel());big[0]=0;m=big.argmax()
        for i,sl in enumerate(nd.find_objects(lab),1):
            if i==m or big[i]<40 or sl[0].start>hh: continue
            ys,xs=sl;d.rectangle([xs.start,ys.start,xs.stop,ys.stop],outline=(255,0,255));d.text((xs.stop+2,ys.start-8),str(i),fill=(0,0,255),font=f,stroke_width=2,stroke_fill=(255,255,255))
        for g in range(0,W,100): d.line([(g,0),(g,hh)],fill=(255,0,0) if g%500==0 else (150,150,150));d.text((g+2,0),str(g),fill=(200,0,0),font=ImageFont.load_default(18))
        for g in range(0,hh,100): d.line([(0,g),(W,g)],fill=(255,0,0) if g%500==0 else (150,150,150));d.text((0,g),str(g),fill=(200,0,0),font=ImageFont.load_default(18))
        d.text((W//2,hh-34),f'{c} {p}',fill=(255,255,0),font=f);tiles.append(im)
cols=3;w=max(t.width for t in tiles);rows=[tiles[i:i+cols] for i in range(0,len(tiles),cols)]
o=Image.new('RGB',(sum(max(r[j].width if j<len(r) else 0 for r in rows) for j in range(cols)),sum(max(t.height for t in r) for r in rows)));y=0
cw=[max(r[j].width if j<len(r) else 0 for r in rows) for j in range(cols)]
for r in rows:
    x=0
    for j,t in enumerate(r): o.paste(t,(x,y));x+=cw[j]
    y+=max(t.height for t in r)
o.save(out);print(o.size)
