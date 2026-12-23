import subprocess,sys,numpy as np
W,H=480,270
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={W}:{H}','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,H,W).astype(np.int16)
new=rd(sys.argv[1]); print('frames',len(new))
bl=lambda d:np.abs(d)[:,:H//10*10,:W//10*10].reshape(len(d),H//10,10,W//10,10).mean((2,4)).max((1,2))
if len(sys.argv)>2:
    old=rd(sys.argv[2]); d=bl(new-old); print('differ from old render:',[(int(i),round(float(d[i]))) for i in np.nonzero(d>12)[0]])
a=bl(new[1:-1]-new[:-2]);b=bl(new[2:]-new[1:-1]);c=bl(new[2:]-new[:-2])
print('one-frame spikes:',[(int(i)+1,round(float(min(a[i],b[i]))),round(float(c[i]))) for i in np.nonzero((np.minimum(a,b)>35)&(c<0.4*np.minimum(a,b)))[0]])
