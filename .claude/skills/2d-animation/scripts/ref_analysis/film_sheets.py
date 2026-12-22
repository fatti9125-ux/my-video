# film_sheets.py <dir>: overview sheets <dir>/sheets/oNN.jpg, 16 clips per sheet, 4 frames per clip, labelled "clip seconds".
import sys,subprocess,glob,os,io
from PIL import Image,ImageDraw,ImageFont
from concurrent.futures import ThreadPoolExecutor
S=sys.argv[1]; os.makedirs(S+"/sheets",exist_ok=True); T=(320,180)
fs=sorted(glob.glob(S+"/a/**/*.mp4",recursive=True)+glob.glob(S+"/b/**/*.mp4",recursive=True),key=os.path.basename)
font=ImageFont.load_default(18)
def one(f):
    raw=subprocess.run(["ffmpeg","-v","error","-i",f,"-vf","scale=320:180","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
    z=T[0]*T[1]*3; n=len(raw)//z; out=[]
    for q in (.06,.35,.64,.94):
        i=min(n-1,int(q*n)); im=Image.frombytes("RGB",T,raw[i*z:(i+1)*z]); d=ImageDraw.Draw(im)
        t=f"{os.path.basename(f)[:3]} {i/30:.1f}"; d.rectangle((0,162,90,180),fill="black"); d.text((3,161),t,font=font,fill="yellow"); out.append(im)
    return out
with ThreadPoolExecutor(4) as ex: r=list(ex.map(one,fs))
for k in range(0,len(r),16):
    W=Image.new("RGB",(T[0]*8,T[1]*8))
    for j,ims in enumerate(r[k:k+16]):
        for m,im in enumerate(ims): W.paste(im,(((j%2)*4+m)*T[0],(j//2)*T[1]))
    W.save(f"{S}/sheets/o{k//16:02d}.jpg",quality=88)
print(len(r))
