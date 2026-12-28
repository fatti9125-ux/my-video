"""horse_twist.py <outdir> <name..>: legs that bend out of the body instead of being cut off it.
Every leg is a layer of the drawing; it is turned about its hip by a TWIST (0 inside the joint, full angle one thigh further down), so the line
work runs on unbroken from body to hoof. Baked per angle: <name>_<leg><i>.webp. Body = everything that is not a leg, lines shared by both."""
import sys,json,numpy as np,cv2,scipy.ndimage as nd
from PIL import Image
P='/home/user/my-video/public/hate/pr/'; HS='/tmp/claude-0/s/292015019286/scratchpad/pb/'; RG=json.load(open('/home/user/my-video/src/PB/rigs.json')); out=sys.argv[1]; STEP=2
CFG=json.load(open(HS+'v6/hs.json'))
def disc(r): y,x=np.mgrid[-r:r+1,-r:r+1]; return (x*x+y*y<=r*r+.3).astype(np.uint8)
def rest(n):
    r=RG[n]; W,H=r['W'],r['H']
    if n in('gbrown','ggrey'):
        b=np.asarray(Image.open(HS+('horse1.png' if n=='gbrown' else 'horse3.png')).convert('RGBA')); ys,xs=np.nonzero(b[...,3]>30); X,Y=max(0,xs.min()-4),max(0,ys.min()-4); return b[Y:Y+H,X:X+W].copy()
    im=Image.new('RGBA',(W,H))
    if r.get('p'): im.alpha_composite(Image.open(P+n+'_p.webp').convert('RGBA'))
    for l in r['legs']: im.alpha_composite(Image.open(P+f"{n}_{l['k']}.webp").convert('RGBA').crop((max(0,-l['x']),max(0,-l['y']),l['w'],l['h'])),(max(0,l['x']),max(0,l['y'])))
    im.alpha_composite(Image.open(P+n+'_o.webp').convert('RGBA')); a=np.asarray(im).copy(); m=a[...,3]>235; c=cv2.morphologyEx(np.pad(m,12).astype(np.uint8),cv2.MORPH_CLOSE,disc(7))[12:-12,12:-12]>0; new=c&~m
    # only slits the old cut left: between a leg piece and the body piece
    o_=np.asarray(Image.open(P+n+'_o.webp').convert('RGBA'))[...,3]>60; lg=np.zeros((H,W),bool)
    for l in r['legs']:
        G=np.asarray(Image.open(P+f"{n}_{l['k']}.webp").convert('RGBA'))[...,3]>60; y0,x0=max(0,l['y']),max(0,l['x']); q=G[y0-l['y']:,x0-l['x']:][:H-y0,:W-x0]; lg[y0:y0+q.shape[0],x0:x0+q.shape[1]]|=q
    new&=nd.binary_dilation(o_,iterations=10)&nd.binary_dilation(lg,iterations=10); rgb=cv2.inpaint(a[...,:3],new.astype(np.uint8),4,cv2.INPAINT_TELEA); a[...,:3]=np.where(new[...,None],rgb,a[...,:3]); a[...,3]=np.where(new,255,a[...,3]); return a
def solid(a):
    s=a[...,3]>170; _,(iy,ix)=nd.distance_transform_edt(~s,return_indices=True); a[...,:3]=np.where(s[...,None],a[...,:3],a[iy,ix,:3]); return a
def run(n):
    r=RG[n]; a=solid(rest(n)); H,W=a.shape[:2]; cf=CFG.get(n,{})
    for w_ in cf.get('wipe',[]): z_=np.zeros((H,W),np.uint8); cv2.fillPoly(z_,[np.array(w_,np.int32)],1); a[z_>0,3]=0
    for w_ in cf.get('fillink',[]): z_=np.zeros((H,W),np.uint8); cv2.fillPoly(z_,[np.array(w_,np.int32)],255,cv2.LINE_AA); t_=(z_/255.)[...,None]; a[...,:3]=(a[...,:3]*(1-t_)+np.array([10,9,9])*t_).astype(np.uint8); a[...,3]=np.maximum(a[...,3],z_)
    for w_ in cf.get('line',[]): z_=np.zeros((H,W),np.uint8); cv2.polylines(z_,[np.array(w_[1],np.int32)],False,255,w_[0],cv2.LINE_AA); t_=(z_/255.)[...,None]; a[...,:3]=(a[...,:3]*(1-t_)+np.array([10,9,9])*t_).astype(np.uint8); a[...,3]=np.maximum(a[...,3],z_)
    if '--rest' in sys.argv: Image.fromarray(a).save(f'{out}/rest_{n}.png'); return
    lum=a[...,:3].astype(float)@[.299,.587,.114]; al=a[...,3]>120; ink=al&(lum<cf.get('ink',36)); fill=al&~ink; yy,xx=np.mgrid[:H,:W].astype(np.float32)
    lb,k=nd.label(nd.binary_erosion(fill,iterations=2)); z=np.bincount(lb.ravel()); z[0]=0; lb[z[lb]<160]=0; legs={}; own=np.zeros((H,W),np.uint8); K='abcd'; body=z.argmax(); ring=2*np.pi
    for i,l in enumerate(r['legs']):
        key=l['k']; c=cf.get(key,{}); px,py=c.get('p',(l['px'],l['py'])); R0=c.get('r',70); g=Image.open(P+f"{n}_{key}.webp").convert('RGBA'); m=np.zeros((H,W),bool); G=np.asarray(g)[...,3]>60; y0,x0=max(0,l['y']),max(0,l['x']); q=G[y0-l['y']:,x0-l['x']:][:H-y0,:W-x0]; m[y0:y0+q.shape[0],x0:x0+q.shape[1]]=q
        d=np.hypot(xx-px,yy-py); v=np.zeros((H,W),bool)
        for j in np.unique(lb[m]):
            if j==0: continue
            q=lb==j; f=(q&m).sum()/q.sum()
            if j==body or f<.6:
                # a limb that runs into the body: whatever hangs on the far side of the joint
                t,_=nd.label(q&(d>R0)); zt=np.bincount(t.ravel()); zt[0]=0
                for u in np.unique(t[m&(d>R0+4)]):
                    if u and ((t==u)&m).sum()/zt[u]>.8 and zt[u]>400: v|=t==u
            else: v|=q
        legs[key]=dict(p=(px,py),R0=R0,R1=R0+c.get('d',130),v=v,d=d,a=l['a'],ph=l['ph'],far=key in cf.get('far','bd')); own[v]=i+1
    # a far leg turns about the middle of the line where it goes in under the belly, and that line itself never moves
    for q,g in legs.items():
        if not g['far'] or 'p' in cf.get(q,{}): continue
        b0=(lb>0)&(own==0); t=ink&(nd.distance_transform_edt(~b0)<=17)&(nd.distance_transform_edt(~g['v'])<=17)&(g['d']<230)
        if t.sum()<60: continue
        ys,xs=np.nonzero(t); px,py=xs.mean(),ys.mean(); R0=float(np.clip(np.percentile(np.hypot(xs-px,ys-py),97)+8,50,cf.get(q,{}).get('rm',150))); g.update(p=(px,py),R0=R0,R1=R0+cf.get(q,{}).get('d',130),d=np.hypot(xx-px,yy-py)); print(n,q,round(px),round(py),round(R0))
    # every painted pixel goes to the nearest region; a line belongs to every region it borders
    root=np.zeros((H,W),bool)
    B=(lb>0)&(own==0); reg={q:legs[q]['v'] for q in legs}; reg['o']=B; dist={q:nd.distance_transform_edt(~reg[q]) for q in reg}; near=np.min(list(dist.values()),0); LW=cf.get('lw',17); res={}
    for q in reg:
        m=al&(dist[q]<=near+.5)
        m|=ink&(dist[q]<=LW)
        m=nd.binary_opening(m,disc(2))|(reg[q]); m=nd.binary_dilation(m,iterations=2)&(a[...,3]>0)&(ink|(dist[q]<=near+2.5)|~al)
        if q!='o': m|=(legs[q]['d']<=legs[q]['R0']+1)&al&nd.binary_dilation(m,disc(9)) if legs[q]['far'] else (legs[q]['d']<=legs[q]['R0']+1)&al&nd.binary_dilation(legs[q]['v'],iterations=cf.get('lap',40))
        res[q]=m
    for q in legs:
        if not legs[q]['far']: res['o']|=(legs[q]['d']<=legs[q]['R0']+6)&al
    res['o']=nd.binary_fill_holes(res['o']) if cf.get('fh') else res['o']
    def layer(m,heal=False):
        # big piece only, soft edge kept
        t,_=nd.label(m); z=np.bincount(t.ravel()); z[0]=0; m=z[t]>max(300,0); e=a.copy().astype(np.float32); hole=(cv2.morphologyEx(np.pad(m,12).astype(np.uint8),cv2.MORPH_CLOSE,disc(5))[12:-12,12:-12]>0)&(a[...,3]<252)&heal; m=m|hole; e[hole]=(10,9,9,255); s=nd.gaussian_filter(m.astype(np.float32),.8); s=np.where(m,np.maximum(s,1.0*(nd.binary_erosion(m,iterations=1))),s); e[...,3]=np.minimum(e[...,3],np.clip(s*255*1.25,0,255)); return e
    L={q:layer(res[q],q in cf.get('heal','')) for q in res}; meta=dict(W=W,H=H,tw=1,step=STEP,legs=[]); ims={}
    def save(e,f): Image.fromarray(solid(np.clip(e,0,255).astype(np.uint8))).save(f,'WEBP',quality=92,method=4,exact=True,alpha_quality=100)
    save(L['o'],f'{out}/{n}_o.webp'); ims['o']=L['o']; pad=160
    for q in legs:
        g=legs[q]; N=int(np.ceil(g['a']*1.05/STEP)); src=cv2.copyMakeBorder(L[q],pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=(0,0,0,0)); pm=src.copy(); pm[...,:3]*=pm[...,3:]/255; Y,X=np.mgrid[:H+2*pad,:W+2*pad].astype(np.float32); px,py=g['p'][0]+pad,g['p'][1]+pad; dx,dy=X-px,Y-py; rr=np.hypot(dx,dy); t=np.clip((rr-g['R0'])/(g['R1']-g['R0']),0,1); w=t*t*(3-2*t); fr=[]
        for i in range(-N,N+1):
            th=-np.radians(i*STEP)*w; e=cv2.remap(pm,(px+dx*np.cos(th)-dy*np.sin(th)).astype(np.float32),(py+dx*np.sin(th)+dy*np.cos(th)).astype(np.float32),cv2.INTER_CUBIC); A=np.clip(e[...,3:],0,255); e[...,:3]=e[...,:3]/np.maximum(A,1)*255; e[...,3:]=A; fr.append(np.clip(e,0,255).astype(np.uint8))
        un=np.max([f[...,3] for f in fr],0)>6; ys,xs=np.nonzero(un); x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1
        for i,f in enumerate(fr): save(f[y0:y1,x0:x1],f'{out}/{n}_{q}{i}.webp')
        ims[q]=(fr,N); meta['legs'].append(dict(k=q,x=int(x0-pad),y=int(y0-pad),w=int(x1-x0),h=int(y1-y0),a=g['a'],ph=g['ph'],n=N,far=int(g['far'])))
    meta['legs'].sort(key=lambda l:-l['far']); json.dump(meta,open(f'{out}/{n}.json','w'))
    # proof: a full stride
    sh=[]
    for t in np.arange(8)*2*np.pi/8+.4:
        im=np.zeros((H+2*pad,W+2*pad,3),np.float32); im[:]=(90,200,120)
        def over(e): 
            global_=e[...,3:].astype(np.float32)/255; im[:]=im*(1-global_)+e[...,:3]*global_
        def leg(q): fr,N=ims[q]; over(fr[int(np.clip(round(legs[q]['a']*np.sin(t+legs[q]['ph'])/STEP),-N,N))+N])
        for q in legs:
            if legs[q]['far']: leg(q)
        over(cv2.copyMakeBorder(ims['o'],pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=(0,0,0,0)))
        for q in legs:
            if not legs[q]['far']: leg(q)
        sh.append(im[pad+int(H*.42):,pad//2:-pad//2])
    h,w=sh[0].shape[:2]; o=np.zeros((h*4,w*2,3),np.uint8)
    for i,s in enumerate(sh): o[(i//2)*h:(i//2+1)*h,(i%2)*w:(i%2+1)*w]=np.clip(s,0,255)
    Image.fromarray(o).save(f'{out}/{n}.png'); print(n,'ok',{q:int(legs[q]['v'].sum()) for q in legs})
for n in sys.argv[2:]:
    if n[0]!='-': run(n)
