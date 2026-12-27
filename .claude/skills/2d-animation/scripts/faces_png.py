import sys,glob,re
import numpy as np
from PIL import Image,ImageDraw; import scipy.ndimage as nd
D,S=sys.argv[1:3]; FL=sorted(glob.glob(D+'/*.png')); T=[]
for p in FL:
    f=int(re.search(r'(\d+)\.png',p)[1]); a=np.asarray(Image.open(p).convert('RGB'))
    s=a[::8,::8].astype(int); R,G,B=s[...,0],s[...,1],s[...,2]
    m=(R>1.22*G)&(G>1.12*B)&(R>105)&(R-B>45)&(R<2.1*B); m=nd.binary_opening(m,iterations=3); l,n=nd.label(nd.binary_dilation(m,iterations=2)); z=np.bincount(l.ravel())
    for i in range(1,n+1):
        if z[i]<700: continue
        y,x=nd.center_of_mass(l==i); T.append((f,a,int(x*8),int(y*8)))
P=[]
for f,a,x,y in T:
    w=520; x0=min(max(x-w,0),3840-2*w); y0=min(max(y-w,0),2160-2*w); im=Image.fromarray(a[y0:y0+2*w,x0:x0+2*w]).resize((800,800),3); ImageDraw.Draw(im).text((6,6),str(f),fill=(255,255,0),font_size=34); P.append(im)
print(len(P))
for k in range(0,len(P),6):
    o=Image.new('RGB',(2400,1600))
    for j,im in enumerate(P[k:k+6]): o.paste(im,(j%3*800,j//3*800))
    o.save(f'{S}/f{k//6:02d}.jpg',quality=90)
