import numpy as np,os
from PIL import Image
import scipy.ndimage as nd
S='/tmp/claude-0/s/292015019286/scratchpad/hand/pz/'
# Calhoun: three heads whose hair tips touch
c=S+'John_C_Calhoun/'
if not os.path.exists(c+'5.png'):
    a=np.asarray(Image.open(c+'3.png')); os.rename(c+'4.png',c+'6.png')
    for t in (120,200,250):
        l,n=nd.label(a[...,3]>t); z=np.bincount(l.ravel()); z[0]=0; big=[i for i in np.argsort(z)[::-1][:6] if z[i]>60000]; print(t,[(i,z[i]) for i in big])
        if len(big)==3: break
    if len(big)<3:
        A=a[...,3]>120
        for it in range(2,30):
            e=nd.binary_erosion(A,iterations=it); l,n=nd.label(e); z=np.bincount(l.ravel()); z[0]=0; big=[i for i in range(1,n+1) if z[i]>50000]
            if len(big)==3: print('erode',it); break
        m=np.where(np.isin(l,big),l,0); idx=nd.distance_transform_edt(m==0,return_distances=False,return_indices=True); own=m[tuple(idx)]
    else:
        m=np.where(np.isin(l,big),l,0); idx=nd.distance_transform_edt(m==0,return_distances=False,return_indices=True); own=m[tuple(idx)]
    big=sorted(big,key=lambda i:np.nonzero(own==i)[1].min() if 0 else nd.center_of_mass(l==i)[1])
    for k,i in enumerate(big):
        b=a.copy(); b[own!=i]=0; ys,xs=np.nonzero(b[...,3]>60); q=b[ys.min():ys.max()+1,xs.min():xs.max()+1]; q=np.pad(q,((20,20),(20,20),(0,0))); Image.fromarray(q).save(f'{c}{k+3}.png'); print(q.shape)
# Hamilton: figures drawn ~2x the others; poses scaled to the cast, heads kept at full size
h=S+'Alexander_Hamilton/'; o=S+'Hamilton/'; os.makedirs(o,exist_ok=True)
for k,n in enumerate((4,8,11)):
    im=Image.open(f'{h}{n}.png').convert('RGBa'); im=im.resize((round(im.width*.545),round(im.height*.545)),Image.LANCZOS).convert('RGBA'); im.save(f'{o}{k}.png'); print(im.size)
for k,n in zip((21,23,25,27,29,30),(0,3,5,7,9,10)): Image.open(f'{h}{n}.png').save(f'{o}{k}.png')
