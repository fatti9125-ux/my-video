# One-frame glitches (a frame unlike both neighbours, which are alike) + full decode check. Streams, so long films don't fill the RAM.
# python3 -I glitch_frames.py <film.mp4> [old_render.mp4]
import subprocess,sys,numpy as np
W,H=480,270
def rd(f):
    p=subprocess.Popen(['ffmpeg','-nostdin','-v','error','-i',f,'-an','-vf',f'scale={W}:{H}','-pix_fmt','gray','-f','rawvideo','-'],stdout=subprocess.PIPE)
    while len(b:=p.stdout.read(W*H))==W*H: yield np.frombuffer(b,np.uint8).reshape(H,W).astype(np.int16)
    if p.wait(): print('DECODE ERROR exit',p.returncode)
bl=lambda d:float(np.abs(d).reshape(H//10,10,W//10,10).mean((1,3)).max())
old=rd(sys.argv[2]) if len(sys.argv)>2 else None; n=0; x=y=None; sp=[]; df=[]
for z in rd(sys.argv[1]):
    if old is not None and (o:=next(old,None)) is not None and (q:=bl(z-o))>12: df.append((n,round(q)))
    if x is not None:
        m=min(bl(y-x),bl(z-y))
        if m>35 and (c:=bl(z-x))<0.4*m: sp.append((n-1,round(m),round(c)))
    x,y=y,z; n+=1
print('frames',n); print('one-frame spikes:',sp)
if old is not None: print('differ from old render:',df)
