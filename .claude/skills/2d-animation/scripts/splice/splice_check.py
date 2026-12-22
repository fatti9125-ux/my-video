import subprocess,sys,numpy as np,glob,os
def fr(f,n,w=480,h=270):
    a=subprocess.run(['ffmpeg','-v','error','-ss',str(max(0,n/30-1/60)),'-i',f,'-frames:v','1','-vf',f'scale={w}:{h}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    return np.frombuffer(a,np.uint8).reshape(h,w,3).astype(int)
F=sys.argv[1]
for n in (600,2000,4300,7000,8700):
    a=fr('raw.mp4',n);b=fr(F,n);print('colour',n,(b-a).mean((0,1)).round(2),'abs',abs(a-b).mean().round(2))
if len(sys.argv)<3:
  for p in sorted(glob.glob('patch/*.mp4')):
    a,b=map(int,os.path.basename(p)[:-4].split('-'))
    print(p,'vs patch',[round(abs(fr(p,n-a)-fr(F,n)).mean(),2) for n in (a,(a+b)//2,b)],'neighbours vs raw',[round(abs(fr('raw.mp4',n)-fr(F,n)).mean(),2) for n in (a-1,b+1)])
