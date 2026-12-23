import subprocess,sys,numpy as np
from PIL import Image
f=sys.argv[1];out=sys.argv[2];rows=[]
for n in map(int,sys.argv[3:]):
    b=subprocess.run(['ffmpeg','-v','error','-ss',f'{(n-1)/30-0.005:.4f}','-i',f,'-frames:v','3','-pix_fmt','rgb24','-f','rawvideo','-'],capture_output=True).stdout
    a=np.frombuffer(b,np.uint8).reshape(-1,1080,1920,3).astype(int)
    m=np.minimum(abs(a[1]-a[0]).max(2),abs(a[1]-a[2]).max(2)); g=m[:1080//40*40,:1920//40*40].reshape(27,40,48,40).mean((1,3))
    y,x=np.unravel_index(g.argmax(),g.shape); print(n,'x',x*40,'y',y*40,'v',round(g.max()),'cells>25',(g>25).sum())
    x0=min(max(x*40-160,0),1560);y0=min(max(y*40-120,0),780); rows.append(np.hstack([q[y0:y0+300,x0:x0+360] for q in a]))
Image.fromarray(np.vstack(rows).astype(np.uint8)).save(out)
