# close see-through gaps between the collar and the cloth that runs on behind the chin
import sys,numpy as np; from PIL import Image
for c in sys.argv[1:]:
    f=f'out2/{c}/0/t.webp'; a=np.array(Image.open(f).convert('RGBA')); H=a.shape[0]; n=0
    for x in range(a.shape[1]):
        o=a[:,x,3]>140; y=np.nonzero(o[:int(H*.62)])[0]
        if len(y)<2 : continue
        g=np.nonzero(np.diff(y)>1)[0]
        for i in g:
            y0,y1=y[i],y[i+1]
            if y1-y0<H*.2 and (y1<H*.42): 
                u=a[max(0,y0-4),x,:3].astype(float); a[y0-2:y1+2,x,:3]=np.where(a[y0-2:y1+2,x,3:4]>200,a[y0-2:y1+2,x,:3],u).astype(np.uint8); a[y0-2:y1+2,x,3]=255; n+=y1-y0
    if n: Image.fromarray(a).save(f,'WEBP',quality=92,method=5,alpha_quality=100); print(c,n)
