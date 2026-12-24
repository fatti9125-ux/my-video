"""split a strip of k touching heads: erode until k big cores, then give every pixel to its nearest core. usage: split.py Char part:k:first ... (last part first)"""
import sys,os,numpy as np
from PIL import Image
import scipy.ndimage as nd
S='/tmp/claude-0/s/292015019286/scratchpad/hand/pz/'
c=sys.argv[1]; d=S+c+'/'
files=sorted([f for f in os.listdir(d) if f.endswith('.png')],key=lambda f:int(f[:-4]))
spec={int(q.split(':')[0]):int(q.split(':')[1]) for q in sys.argv[2:]}
out=[]
for f in files:
    n=int(f[:-4]); im=np.asarray(Image.open(d+f).convert('RGBA'))
    if n not in spec: out.append(im); continue
    k=spec[n]; A=im[...,3]>120; A=nd.binary_fill_holes(A); sm=A[::4,::4]
    for it in range(1,60):
        e=nd.binary_erosion(sm,iterations=it); l,m=nd.label(e); z=np.bincount(l.ravel()); z[0]=0; big=[i for i in range(1,m+1) if z[i]>5000]
        if len(big)==k: break
    else: raise SystemExit(f'{c} {n}: no split')
    core=np.where(np.isin(l,big),l,0)
    # grow back inside the drawing (geodesic) so a hair tip goes with its own head
    g=core.copy()
    while True:
        nxt=nd.grey_dilation(g,size=(3,3)); w=(g==0)&sm&(nxt>0)
        if not w.any(): break
        g[w]=nxt[w]
    idx=nd.distance_transform_edt(g==0,return_distances=False,return_indices=True); own=np.kron(g[tuple(idx)],np.ones((4,4),int)); own=np.pad(own,((0,max(0,im.shape[0]-own.shape[0])),(0,max(0,im.shape[1]-own.shape[1]))),mode='edge')[:im.shape[0],:im.shape[1]]
    for i in sorted(big,key=lambda i:nd.center_of_mass(l==i)[1]):
        b=im.copy(); near=(nd.distance_transform_edt(~((own!=i)&(im[...,3]>120)))); mine=own==i; soft=nd.gaussian_filter(mine.astype(float),7)>.5; cut=near<40; keep=np.where(cut,soft&mine,mine); b[~keep]=0; edge=keep&(nd.distance_transform_edt(keep)<17)&(near<34)&(im[...,3]>120); b[edge,:3]=10; sa=nd.gaussian_filter(keep.astype(float),1.2); b[...,3]=np.where(cut,np.minimum(b[...,3],(sa*2-1).clip(0,1)*255),b[...,3]).astype(np.uint8); ys,xs=np.nonzero(b[...,3]>60); q=b[ys.min():ys.max()+1,xs.min():xs.max()+1]; out.append(np.pad(q,((12,12),(12,12),(0,0))))
    print(c,n,'erode',it)
for f in files: os.remove(d+f)
for i,q in enumerate(out): Image.fromarray(q).save(f'{d}{i}.png')
print(c,len(out),[q.shape[:2][::-1] for q in out])
