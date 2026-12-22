# Frame strip of one numbered clip. <dir>/strips/<out>.jpg. Step 1 for swaps/FX, 2-3 for blinks and talk loops, 6+ for staging.
# strip.py S out clip start step count cols tilew [x y w h normalised crop]  -> grid, each tile labelled with frame no.
import sys,subprocess,glob
from PIL import Image,ImageDraw,ImageFont
import os
S,out,clip,st,step,cnt,cols,tw=sys.argv[1:9]; st,step,cnt,cols,tw=map(int,(st,step,cnt,cols,tw))
os.makedirs(S+"/strips",exist_ok=True)
cr=list(map(float,sys.argv[9:13])) or [0,0,1,1]
f=glob.glob(f"{S}/[ab]/**/{clip}.mp4",recursive=True)[0]
raw=subprocess.run(["ffmpeg","-v","error","-i",f,"-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
W,H=426,240; n=len(raw)//(W*H*3); box=(int(cr[0]*W),int(cr[1]*H),int((cr[0]+cr[2])*W),int((cr[1]+cr[3])*H))
th=int(tw*(box[3]-box[1])/(box[2]-box[0])); ids=[i for i in range(st,min(n,st+step*cnt),step)]
G=Image.new("RGB",(tw*cols,th*((len(ids)+cols-1)//cols))); font=ImageFont.load_default(16)
for k,i in enumerate(ids):
    im=Image.frombytes("RGB",(W,H),raw[i*W*H*3:(i+1)*W*H*3]).crop(box).resize((tw,th),Image.LANCZOS); d=ImageDraw.Draw(im)
    d.rectangle((0,0,34,17),fill="black"); d.text((2,0),str(i),font=font,fill="yellow"); G.paste(im,((k%cols)*tw,(k//cols)*th))
G.save(f"{S}/strips/{out}.jpg",quality=88)
