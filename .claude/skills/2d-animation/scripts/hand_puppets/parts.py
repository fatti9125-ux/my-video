"""split an up.png sheet into parts by x: pose0 pose1 pose2 head0..3 ; writes pz/<c>/<n>.png + meta"""
import sys,os,json
import numpy as np
from PIL import Image
import scipy.ndimage as nd
def parts(S,c):
    im=Image.open(f'{S}/up/{c}.png').convert('RGBA');a=np.asarray(im);A=a[...,3]>120
    sm=A[::4,::4];lab,n=nd.label(nd.binary_dilation(sm,iterations=1),np.ones((3,3)))
    obj=[]
    for i,sl in enumerate(nd.find_objects(lab),1):
        ar=(lab[sl]==i).sum()
        if ar<60: continue
        obj.append([[sl[1].start,sl[0].start,sl[1].stop,sl[0].stop],{i},ar])
    obj.sort(key=lambda o:-o[2]); big=[o for o in obj if o[2]>4000 or o[0][3]-o[0][1]>110]
    for o in obj:
        if o in big: continue
        cx=(o[0][0]+o[0][2])/2; j=min(big,key=lambda b:max(b[0][0]-cx,cx-b[0][2],0)); j[1]|=o[1]; j[0]=[min(j[0][0],o[0][0]),min(j[0][1],o[0][1]),max(j[0][2],o[0][2]),max(j[0][3],o[0][3])]
    big.sort(key=lambda o:o[0][0]); return a,lab,big
def save(S,c):
    a,lab,big=parts(S,c);d=f'{S}/pz/{c}';os.makedirs(d,exist_ok=True);meta=[]
    L=np.kron(lab,np.ones((4,4),lab.dtype))[:a.shape[0],:a.shape[1]]
    L=np.pad(L,((0,a.shape[0]-L.shape[0]),(0,a.shape[1]-L.shape[1])),mode='edge')
    for k,(b,ids,ar) in enumerate(big):
        x0,y0,x1,y1=[v*4 for v in b];x0=max(0,x0-12);y0=max(0,y0-12);x1=min(a.shape[1],x1+12);y1=min(a.shape[0],y1+12)
        p=a[y0:y1,x0:x1].copy();m0=np.isin(L[y0:y1,x0:x1],list(ids));m=nd.binary_dilation(m0,iterations=10)&(m0|(L[y0:y1,x0:x1]==0));p[~m]=0
        q=np.zeros((p.shape[0]+16,p.shape[1]+16,4),np.uint8);q[8:-8,8:-8]=p
        Image.fromarray(q).save(f'{d}/{k}.png');meta.append([x0-8,y0-8,x1+8,y1+8])
    json.dump(meta,open(d+'/meta.json','w'));print(c,len(big),[(m[2]-m[0],m[3]-m[1]) for m in meta])
if __name__=='__main__':
    for c in sys.argv[2:]: save(sys.argv[1],c)
