import sys,numpy as np; from PIL import Image; import scipy.ndimage as nd
d,n=sys.argv[1],int(sys.argv[2]); a=np.asarray(Image.open(f'{d}/{n}.png').convert('RGBA')); l,k=nd.label(nd.binary_erosion(a[...,3]>200,iterations=int(sys.argv[3]) if len(sys.argv)>3 else 4)); z=np.bincount(l.ravel()); z[0]=0
big=[i for i in np.argsort(-z)[:2]]; assert z[big[1]]>.3*z[big[0]],z[big]; big.sort(key=lambda i:nd.center_of_mass(l==i)[1])
idx=nd.distance_transform_edt(~np.isin(l,big),return_distances=False,return_indices=True); own=l[tuple(idx)]
for j,i in enumerate(big):
    b=a.copy(); b[own!=i]=0; ys,xs=np.nonzero(b[...,3]>30); b=np.pad(b[ys.min():ys.max()+1,xs.min():xs.max()+1],((16,16),(16,16),(0,0))); Image.fromarray(b).save(f'{d}/{n+j}.png'); print(b.shape)
