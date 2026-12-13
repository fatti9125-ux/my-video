"""Blink frames for a glasses wearer: open frame + each lens interior refilled with skin and a closed-lid arc.
usage: glasses_blink.py <open.png> <blink_out.png> ..."""
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
def lenses(A):
    ink=(A[...,3]>128)&(A[...,:3].astype(int).sum(-1)<450)
    f=nd.binary_fill_holes(ink)&~ink
    lab,n=nd.label(f); res=[]
    for i,sl in enumerate(nd.find_objects(lab)):
        h=sl[0].stop-sl[0].start; w=sl[1].stop-sl[1].start
        if 30<=h<=75 and 30<=w<=75 and 0.7<h/w<1.4 and sl[0].start<A.shape[0]*0.45: res.append((lab==i+1,sl))
    return res
SS=4
args=sys.argv[1:]
for o,b in zip(args[::2],args[1::2]):
    A8=np.array(Image.open(o).convert('RGBA')); A=A8.astype(float); C=A.copy(); L=lenses(A8)
    for m,sl in L:
        ring=nd.binary_dilation(m,iterations=24)&~nd.binary_dilation(m,iterations=12)
        r,bb=A[...,0],A[...,2]
        ring&=(A[...,3]>200)&(r>200)&(r-bb>40)
        skin=np.percentile(A[ring][:,:3],75,axis=0) if ring.sum()>50 else np.array([250,214,184.])
        C[m,:3]=skin
        y0,y1=sl[0].start,sl[0].stop; x0,x1=sl[1].start,sl[1].stop; h=y1-y0; w=x1-x0
        lay=Image.new('L',((w+8)*SS,(h+8)*SS),0); dr=ImageDraw.Draw(lay)
        cx=(w/2+4)*SS; cy=(h*0.40+4)*SS; rx=w*0.36*SS; ry=h*0.20*SS
        dr.arc([cx-rx,cy-ry,cx+rx,cy+ry],15,165,fill=255,width=int(5*SS))
        lay=np.array(lay.resize((w+8,h+8),Image.LANCZOS)).astype(float)/255
        mm=nd.binary_dilation(m,iterations=1)
        sub=C[y0-4:y1+4,x0-4:x1+4]; al=lay*mm[y0-4:y1+4,x0-4:x1+4]
        for c in range(3): sub[...,c]=sub[...,c]*(1-al)+22*al
    Image.fromarray(np.clip(C,0,255).astype(np.uint8)).save(b); print(b,'lenses',len(L))
