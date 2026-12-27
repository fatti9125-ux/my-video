"""auto-find eyes and mouth on the drawn heads; writes hd/auto.json and numbered sheets"""
import json,os,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFont
import scipy.ndimage as nd
from multiprocessing import Pool
S='/tmp/claude-0/s/292015019286/scratchpad/hand'
CS=sys.argv[1:] or sorted(os.listdir(S+'/pz'))
HEADS={'Hamilton':[21,23,25,27,29,30],'Hannibal_Hamlin':[3,4,5,6,8,9]}
def one(a_):
    c,p=a_
    a=np.asarray(Image.open(f'{S}/pz/{c}/{p}.png').convert('RGBA'));H,W=a.shape[:2]
    lum=a[...,:3].astype(float)@[.299,.587,.114];lab,n=nd.label((lum<95)&(a[...,3]>120),np.ones((3,3)))
    cnt=np.bincount(lab.ravel());cs=[]
    for i,sl in enumerate(nd.find_objects(lab),1):
        h=sl[0].stop-sl[0].start;w=sl[1].stop-sl[1].start
        cs.append((i,sl[1].start,sl[0].start,sl[1].stop,sl[0].stop,cnt[i]))
    sp={}
    E=[q for q in cs if 14<=q[3]-q[1]<=95 and 14<=q[4]-q[2]<=100 and q[5]/((q[3]-q[1])*(q[4]-q[2]))>.6 and .3*H<q[2]<.68*H and .15*W<q[1]<.95*W and q[5]>250]
    best=None
    for i in range(len(E)):
        for j in range(i+1,len(E)):
            u,v=sorted((E[i],E[j]),key=lambda q:q[1]);dx=(v[1]+v[3]-u[1]-u[3])/2;dy=abs(v[2]+v[4]-u[2]-u[4])/2
            if not 90<dx<330 or dy>45: continue
            s=dy/20+abs(np.log(u[5]/v[5]))-min(u[5],v[5])/1500
            if best is None or s<best[0]: best=(s,u[0],v[0])
    ey=.48*H;ex=W*.55
    if best: sp['el'],sp['er']=[best[1]],[best[2]];b=[q for q in cs if q[0] in best[1:]];ey=max(q[4] for q in b);ex=sum(q[1]+q[3] for q in b)/4
    M=[q for q in cs if q[2]>ey+.1*H and q[3]-q[1]>55 and q[3]-q[1]>(q[4]-q[2])*.7 and abs((q[1]+q[3])/2-ex)<190 and q[5]<.1*H*W and q[4]<.97*H]
    if M: sp['m']=[max(M,key=lambda q:(q[3]-q[1])*(1+.6*(q[4]-q[2])/ (q[3]-q[1])))[0]]
    im=Image.new('RGB',(W,H),(90,200,120));I=Image.fromarray(a);im.paste(I,(0,0),I);d=ImageDraw.Draw(im);f=ImageFont.load_default(24)
    col={**{k:(255,0,0) for k in sp.get('el',[])},**{k:(0,0,255) for k in sp.get('er',[])},**{k:(255,0,255) for k in sp.get('m',[])}}
    for q in cs:
        if q[5]<120 or q[5]==max(cnt[1:]): continue
        k=q[0] in col
        if k: d.rectangle(q[1:5],outline=col[q[0]],width=5)
        elif q[2]>.3*H: d.text((q[3]+2,q[2]-8),str(q[0]),fill=(0,0,200),font=f,stroke_width=2,stroke_fill=(255,255,255))
    for g in range(0,W,100): d.line([(g,0),(g,12)],fill=(255,0,0),width=3);d.text((g+2,8),str(g),fill=(200,0,0),font=ImageFont.load_default(18))
    for g in range(0,H,100): d.line([(0,g),(12,g)],fill=(255,0,0),width=3);d.text((0,g),str(g),fill=(200,0,0),font=ImageFont.load_default(18))
    d.text((90,30),f'{c} {p}',fill=(255,255,0),font=ImageFont.load_default(34),stroke_width=2,stroke_fill=(0,0,0))
    o=Image.new('RGB',(900,1000),(40,40,40));o.paste(im,(0,0));return c,p,sp,o
if __name__=='__main__':
    jobs=[(c,p) for c in CS for p in HEADS.get(c,[n for n in (3,4,5,6) if os.path.exists(f'{S}/pz/{c}/{n}.png')])]
    with Pool(2) as P: R=P.map(one,jobs)
    au={}
    for c,p,sp,_ in R: au.setdefault(c,{})[str(p)]=sp
    P_=S+'/hd/auto.json';old=json.load(open(P_)) if os.path.exists(P_) else {};old.update(au);json.dump(old,open(P_,'w'))
    for k in range(0,len(R),16):
        o=Image.new('RGB',(3600,4000))
        for i,r in enumerate(R[k:k+16]): o.paste(r[3],(i%4*900,i//4*1000))
        o.resize((2160,2400),3).save(f'{S}/hd/au_{CS[0]}_{k//16}.png')
    print(len(R)); print({c:{p:[k for k in ('el','er','m') if k not in s] for p,s in v.items() if len(s)<3} for c,v in au.items() if any(len(s)<3 for s in v.values())})
