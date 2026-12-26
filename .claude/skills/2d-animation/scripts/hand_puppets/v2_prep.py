import sys,os,shutil
sys.path.insert(0,'/home/user/my-video/.claude/skills/2d-animation/scripts')
import numpy as np, scipy.ndimage as nd
from PIL import Image,ImageDraw
from sheet_heads import wipe,LUM,load
D='/tmp/claude-0/s/292015019286/scratchpad/hand/pz/'
# --- Riker: pupils lifted off the lens rings
R=D+'Doctor_John_Riker/'
if not os.path.exists(R+'raw'): os.makedirs(R+'raw'); [shutil.copy(R+f'{n}.png',R+'raw/') for n in (3,4,5,6)]
tiles=[]
for n in (3,4,5,6):
    a=load(R+f'raw/{n}.png'); lum=a[...,:3].astype(float)@LUM; A=a[...,3]>200
    l,_=nd.label((lum>120)&A); z=np.bincount(l.ravel()); L=[]
    for i,s in enumerate(nd.find_objects(l),1):
        h,w=s[0].stop-s[0].start,s[1].stop-s[1].start
        if 60<w<115 and 60<h<115 and z[i]>.7*w*h: L.append(((s[1].start+s[1].stop)/2,(s[0].start+s[0].stop)/2,(w+h)/4+15))
    L.sort(); print(n,[tuple(round(v) for v in q) for q in L]); assert len(L)==2
    dark=(lum<110)&A; yy,xx=np.mgrid[:a.shape[0],:a.shape[1]]; P=[]
    for j,(cx,cy,r) in enumerate(L):
        if n!=6:
            dd=np.hypot(xx-cx,yy-cy); q=dark&(dd>r-2)&(abs(xx-cx)<56)&(yy<cy-r+14)&(yy>cy-r-52)
            cr=nd.binary_opening(q,np.hypot(*np.mgrid[-9:10,-9:10])<=9); m,_=nd.label(cr); zz=np.bincount(m.ravel()); zz[0]=0; c0=m==zz.argmax(); px=xx[c0].mean(); q=nd.binary_dilation(c0,iterations=5)&dark&(dd>r-1)
            a=wipe(a,q,8); sec=(dd>r-1)&(dd<r+16)&(abs(xx-px)<30)&(yy<cy-r*.62); a[sec,:3]=wipe(a,sec&((a[...,:3].astype(float)@LUM)<150),5)[sec,:3]
            K=4; im=Image.new('L',(a.shape[1]*K,a.shape[0]*K),0); ang=np.degrees(np.arctan2(-r,px-cx)); ImageDraw.Draw(im).arc([(cx-r)*K,(cy-r)*K,(cx+r)*K,(cy+r)*K],ang-34,ang+34,fill=255,width=15*K); im=np.asarray(im.resize((a.shape[1],a.shape[0]),Image.LANCZOS)).astype(float)[...,None]/255; a[...,:3]=(a[...,:3]*(1-im)+9*im).astype(np.uint8)
        else: px=cx-(27 if j==0 else 20)
        P.append((px,cy-np.sqrt(max(0,r*r-(px-cx)**2))-(12 if n!=6 else 7),17.5 if n!=6 else 14.5,20 if n!=6 else 15.5))
    k=4; o=Image.new('L',(a.shape[1]*k,a.shape[0]*k),0); d=ImageDraw.Draw(o)
    for x,b,rx,ry in P: d.ellipse([(x-rx)*k,(b-2*ry)*k,(x+rx)*k,b*k],fill=255)
    o=nd.gaussian_filter(np.asarray(o.resize((a.shape[1],a.shape[0]),Image.LANCZOS)).astype(float),.8)[...,None]/255
    a[...,:3]=(a[...,:3]*(1-o)+8*o).astype(np.uint8); Image.fromarray(a).save(R+f'{n}.png'); tiles.append(a[250:660,330:820])
# --- Jackson before the sword: same drawings without the scar
S,T=D+'Andrew_Jackson_1781/',D+'Andrew_Jackson_Boy/'; os.makedirs(T,exist_ok=True)
for f in os.listdir(S):
    if f[0].isdigit(): shutil.copy(S+f,T+f)
B={3:(400,615,505,725),4:(392,595,492,705),5:(388,598,485,710),6:(362,578,462,695)}
for n,(x0,y0,x1,y1) in B.items():
    a=load(S+f'{n}.png')
    if n==6:   # stray tick between the brows
        lu=a[...,:3].astype(float)@LUM; q=np.zeros(lu.shape,bool); s=lu[370:440,548:582]; q[370:440,548:582]=s<np.median(s)-12; a=wipe(a,nd.binary_dilation(q,iterations=3),8); Image.fromarray(a).save(S+f'{n}.png')
    lum=a[...,:3].astype(float)@LUM; m=np.zeros(lum.shape,bool); s=lum[y0:y1,x0:x1]; m[y0:y1,x0:x1]=s<np.median(s)-7; m=nd.binary_dilation(m,iterations=3)&(nd.binary_dilation(m,iterations=3)); b=wipe(a,m,11); Image.fromarray(b).save(T+f'{n}.png'); tiles.append(b[480:890,330:820])
o=Image.new('RGB',(4*490,2*410),(90,200,120))
for i,t in enumerate(tiles): im=Image.fromarray(t); o.paste(im,(i%4*490,i//4*410),im)
o.save('/tmp/claude-0/s/292015019286/scratchpad/pb/prep.png')
