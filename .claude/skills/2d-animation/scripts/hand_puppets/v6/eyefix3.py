# eyefix.py : the drawn far eye overlaps the nose / brow line on some heads. Give the line back to the face, and the eye its own full oval, so a glance never tears the line.
import json,math
import numpy as np, cv2
from PIL import Image,ImageDraw
R='public/hate/hc/'; J='src/HATE/chars.json'; raw=open(J).read(); C=json.loads(raw)
def q(p0,c,p1,n=12): return [((1-t)**2*p0[0]+2*t*(1-t)*c[0]+t*t*p1[0],(1-t)**2*p0[1]+2*t*(1-t)*c[1]+t*t*p1[1]) for t in [i/n for i in range(n+1)]]
F={
 'Doctor_John_Riker:4':dict(wipe=[[(467,352),(470,346),(485,343),(500,342),(500,346),(480,353)],[(500,342),(515,343),(529,345.6),(530,350),(515,350),(500,346)]],ink=[[(462,329),(469,326),(478.7,323.3),(498.6,321.5),(518,323.3),(531,328),(531,345.5),(515,342.5),(500,341.5),(485,342.8),(468,346.7),(462,349.5)]],eye={0:(496.4,323,22.4,35.2,0)}),
 'Doctor_John_Riker:5':dict(wipe=[[(462,357),(468,355),(490,353.5),(490,360),(466,364)],[(490,353.5),(511,354),(512,360),(490,360)]],ink=[[(454,342),(460,339.6),(470.3,336.7),(490,334.5),(510,337),(512,337.4),(512,353.9),(490,353.5),(470,354.8),(455,358.8)]],eye={0:(484,320.2,22.3,36.3,10)}),
}
def mask(shape,poly,k=8):
    h,w=shape; m=Image.new('L',(w,h)); xs=[p[0] for p in poly]; ys=[p[1] for p in poly]; x0,y0=int(min(xs))-3,int(min(ys))-3; W,H=int(max(xs))+4-x0,int(max(ys))+4-y0
    s=Image.new('L',(W*k,H*k)); ImageDraw.Draw(s).polygon([((x-x0+.5)*k,(y-y0+.5)*k) for x,y in poly],fill=255); m.paste(s.resize((W,H),Image.BOX),(x0,y0)); return np.asarray(m).astype(float)/255
for key,o in F.items():
    c,n=key.split(':'); h=C[c]['heads'][n]; p=f'{R}{c}/h/{n}.webp'; a=np.asarray(Image.open(p).convert('RGBA')).astype(float); rgb=a[...,:3].copy(); sh=a.shape[:2]
    if o.get('wipe'):
        w=sum(mask(sh,q_) for q_ in o['wipe'])>0; w=cv2.dilate(w.astype(np.uint8),np.ones((3,3)))
        # skin is taken from clean skin only: ink around the hole is masked out as well while filling
        lum=rgb.sum(2); dark=cv2.dilate((lum<430).astype(np.uint8),np.ones((5,5))); f=cv2.inpaint(rgb.astype(np.uint8),((w|dark)*255).astype(np.uint8),6,cv2.INPAINT_TELEA).astype(float); f=cv2.GaussianBlur(f,(0,0),1.6)
        s=cv2.GaussianBlur(w.astype(np.float32),(0,0),.8)[...,None]; s=np.maximum(s,w[...,None]); rgb=rgb*(1-s)+f*s
    ink=np.array([5.,4.,5.])
    for q_ in o['ink']: m=mask(sh,q_)[...,None]; m=np.maximum(m,0); rgb=rgb*(1-m)+ink*m
    # a pale hairline of the old cut along the new ink becomes ink too
    if o['ink']:
        near=cv2.dilate(sum((mask(sh,q_)>.02) for q_ in o['ink']).astype(np.uint8),np.ones((5,5))); g=rgb.astype(np.uint8); cl=cv2.morphologyEx(g,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(4,4))); rgb=np.where(near[...,None]>0,cl.astype(float),rgb)
    a[...,:3]=rgb; Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(p,lossless=True,method=6)
    rng=np.random.default_rng(len(key)*7)
    for i,(cx,cy,ra,rb,t) in o['eye'].items():
        t=-math.radians(t); ph=rng.uniform(0,6.28,3); pts=[]
        for k in range(90):
            u=k/90*2*math.pi; r=1+.012*math.sin(2*u+ph[0])+.009*math.sin(3*u+ph[1])+.005*math.sin(5*u+ph[2]); X,Y=ra*r*math.cos(u),rb*r*math.sin(u); pts.append((cx+X*math.cos(t)-Y*math.sin(t),cy+X*math.sin(t)+Y*math.cos(t)))
        xs=[p_[0] for p_ in pts]; ys=[p_[1] for p_ in pts]; b=[int(min(xs))-5,int(min(ys))-5]; b+=[int(max(xs))+6-b[0],int(max(ys))+6-b[1]]
        m=cv2.GaussianBlur(mask(sh,pts),(0,0),.7)[b[1]:b[1]+b[3],b[0]:b[0]+b[2]]; e=np.zeros((b[3],b[2],4),np.uint8); e[...,:3]=ink; e[...,3]=np.clip(m*255,0,255)
        Image.fromarray(e).save(f'{R}{c}/h/{n}e{i}.webp',lossless=True,method=6,exact=True); h['E'][i]=b; h['eyes'][i]=[cx,cy]
    print(key,'ok')
s=json.dumps(C,separators=(',',':') if '": ' not in raw[:300] else None); json.loads(s); open(J+'.tmp','w').write(s+('\n' if raw.endswith('\n') else '')); import os; os.replace(J+'.tmp',J)
