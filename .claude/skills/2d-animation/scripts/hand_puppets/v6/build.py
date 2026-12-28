"""v5_build: puppets from the V5/V6 hand-drawn cut-outs. python3 v5_build.py <up_dir> <spec.json> <public/hate/hc> <meta_dir> <dbg_dir> <Src[:Dst]..>"""
import sys,os,json
import numpy as np, cv2, scipy.ndimage as nd
from PIL import Image
LUM=np.array([.299,.587,.114],np.float32); FIG=1150.0
def rd(f): return np.asarray(Image.open(f).convert("RGBA")).copy()
def big(a,keep=0.0):
    l,n=nd.label(a[...,3]>40,np.ones((3,3))); z=np.bincount(l.ravel()); z[0]=0; m=l==z.argmax(); a=a.copy(); a[...,3]=np.where(nd.binary_dilation(m,iterations=2),a[...,3],0); return a
def crop(a,p=6):
    ys,xs=np.nonzero(a[...,3]>8); y0,x0=max(0,ys.min()-p),max(0,xs.min()-p); return a[y0:ys.max()+p+1,x0:xs.max()+p+1],(x0,y0)
def flat(a,bg=(110,150,190)): k=a[...,3:].astype(np.float32)/255; return a[...,:3]*k+np.array(bg,np.float32)*(1-k)
def disc(r): y,x=np.mgrid[-r:r+1,-r:r+1]; return (x*x+y*y<=r*r).astype(np.uint8)
def match(P,H):
    p=cv2.resize(flat(P),None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA).astype(np.float32); best=(-1,)
    for s in np.arange(.36,.80,.01):
        h=cv2.resize(H,None,fx=s*.25,fy=s*.25,interpolation=cv2.INTER_AREA); 
        if h.shape[0]>=p.shape[0]*.8 or h.shape[1]>=p.shape[1]+30: continue
        q=np.pad(p,((20,20),(20,20),(0,0)),mode="edge"); m=(h[...,3]>128).astype(np.float32); m=np.dstack([m]*3); r=cv2.matchTemplate(q,h[...,:3].astype(np.float32),cv2.TM_CCORR_NORMED,mask=m); d=cv2.matchTemplate(q,h[...,:3].astype(np.float32),cv2.TM_SQDIFF,mask=m)/m.sum()
        _,_,mn,_=cv2.minMaxLoc(d); v=-d[mn[1],mn[0]]
        if best[0]==-1 or v>best[0]: best=(v,s,(mn[0]-20)*4,(mn[1]-20)*4)
    return best
def fill(a,m,grow=4):
    """paint a feature out with the clean colour around it"""
    if not m.any(): return a
    ys,xs=np.nonzero(m); p=70; H,W=m.shape; y0,y1,x0,x1=max(0,ys.min()-p),min(H,ys.max()+p),max(0,xs.min()-p),min(W,xs.max()+p)
    c=a[y0:y1,x0:x1,:3].astype(np.float32); q=nd.binary_dilation(m[y0:y1,x0:x1],iterations=grow); A=a[y0:y1,x0:x1,3]>240
    ring=nd.binary_dilation(q,iterations=14)&~q&A; L=c@LUM; bright=ring&(L>70); med=np.median(c[bright],0) if bright.sum()>50 else np.median(c[ring],0)
    ok=A&~q&(np.abs(c-med).max(2)<34); ok=nd.binary_erosion(ok,iterations=2); out=np.zeros_like(c)+med
    for s in (30,12,5):
        g=nd.gaussian_filter(ok.astype(np.float32),s); v=np.dstack([nd.gaussian_filter(np.where(ok,c[...,i],0),s) for i in range(3)])/(g[...,None]+1e-6); k=np.clip(g/.08,0,1)[...,None]; out=out*(1-k)+v*k
    n=nd.gaussian_filter(np.random.default_rng(3).standard_normal(q.shape),1.7); out+=(n/n.std()*1.9)[...,None]
    other=(L<80)&~q; other=nd.binary_dilation(other,iterations=1); w=(nd.gaussian_filter(q.astype(np.float32),1.4)); w=np.where(q,1,w)*(~other); w=w[...,None]
    b=a.copy(); b[y0:y1,x0:x1,:3]=(c*(1-w)+out*w).clip(0,255); return b
def layer(a,m,f,soft=1.0,dark=True):
    """cut a feature loose: colour of the drawing, alpha from how much it differs from the skin beside it"""
    ys,xs=np.nonzero(m); y0,y1,x0,x1=max(0,ys.min()-5),ys.max()+6,max(0,xs.min()-5),xs.max()+6; c=a[y0:y1,x0:x1,:3].astype(np.float32); q=m[y0:y1,x0:x1]; al=nd.gaussian_filter(nd.binary_dilation(q,iterations=1).astype(np.float32),soft)
    i=nd.distance_transform_edt(~nd.binary_erosion(q,iterations=2) if nd.binary_erosion(q,iterations=2).any() else ~q,return_distances=False,return_indices=True); core=c[i[0],i[1]]; L=c@LUM; edge=~nd.binary_erosion(q,iterations=3); c=np.where(edge[...,None],np.minimum(core,60) if dark else core,c)
    o=np.dstack([c.clip(0,255),al*255]).astype(np.uint8); Image.fromarray(o).save(f,quality=92,method=5,exact=True); return [int(x0),int(y0),int(x1-x0),int(y1-y0)]
def faceregion(a):
    c=a[...,:3].astype(np.float32); r,g,b=c[...,0],c[...,1],c[...,2]; sk=(r>165)&(r-b>45)&(r-g>25)&(g-b>8)&(a[...,3]>240); sk=nd.binary_opening(sk,iterations=2); l,n=nd.label(sk); z=np.bincount(l.ravel()); z[0]=0; m=l==z.argmax(); return m,nd.binary_fill_holes(nd.binary_closing(np.pad(m,30),iterations=20))[30:-30,30:-30]
def comps(a):
    """ink shapes that lie free inside the face"""
    H,W=a.shape[:2]; sk,fc=faceregion(a); ink=((a[...,:3].astype(np.float32)@LUM)<92)&fc; l,n=nd.label(ink); o=[]
    inner=nd.binary_erosion(fc,iterations=2); 
    for i,sl in enumerate(nd.find_objects(l),1):
        q=l[sl]==i; A=q.sum()
        if A<120: continue
        y,x=sl[0].start,sl[1].start; h,w=q.shape; touch=(l==i)[~inner&fc].any(); o.append(dict(i=i,x=x,y=y,w=w,h=h,A=int(A),sol=A/(w*h),free=not touch))
    return l,o,fc
def ell(shape,e): yy,xx=np.mgrid[:shape[0],:shape[1]]; return ((xx-e[0])/e[2])**2+((yy-e[1])/e[3])**2<1
def head(a,fs):
    """find eyes, brows, mouth; fs = hand corrections in head pixels"""
    H,W=a.shape[:2]; l,o,fc=comps(a); R={}
    E=[c for c in o if .6<c["h"]/c["w"]<3 and .0009<c["A"]/(H*W)<.0075 and c["sol"]>.66 and .25*H<c["y"]+c["h"]/2<.72*H and c["h"]<.13*H]
    best=None
    for i,p in enumerate(E):
        for q in E[i+1:]:
            u,v=(p,q) if p["x"]<q["x"] else (q,p); dx=(v["x"]+v["w"]/2)-(u["x"]+u["w"]/2); dy=abs(u["y"]+u["h"]/2-v["y"]-v["h"]/2)
            if .08*W<dx<.38*W and dy<.09*H and .4<v["A"]/u["A"]<2.2:
                sc=dy/H+abs(1-v["A"]/u["A"])*.05
                if best is None or sc<best[0]: best=(sc,u,v)
    R["e"]=[[c["x"]+c["w"]/2,c["y"]+c["h"]/2,c["w"]/2+4,c["h"]/2+4] for c in best[1:]] if best else [[E[0]["x"]+E[0]["w"]/2,E[0]["y"]+E[0]["h"]/2,E[0]["w"]/2+4,E[0]["h"]/2+4]] if E else []
    if len(R["e"])<2 and "e" not in fs:
        ink=((a[...,:3].astype(np.float32)@LUM)<92)&fc; op=cv2.morphologyEx(ink.astype(np.uint8),cv2.MORPH_OPEN,disc(max(4,int(round(.0135*H))))); lo,_=nd.label(op); Q=[]
        for sl in nd.find_objects(lo):
            y,x=sl[0].start,sl[1].start; h_,w_=sl[0].stop-y,sl[1].stop-x
            if .85<h_/w_<2.6 and .022*H<w_<.075*H and .28*H<y+h_/2<.70*H: Q.append([x+w_/2,y+h_/2,w_/2+3,h_/2+3])
        if R["e"]:
            b0=R["e"][0]; Q=[q for q in Q if .07*W<abs(q[0]-b0[0])<.36*W and abs(q[1]-b0[1])<.08*H and .45<q[2]*q[3]/(b0[2]*b0[3])<1.7]
            if Q: R["e"].append(min(Q,key=lambda q:abs(q[1]-b0[1])))
        elif len(Q)>=2:
            pr=[(abs(p[1]-q[1])+abs(p[2]*p[3]-q[2]*q[3])*.1,p,q) for i,p in enumerate(Q) for q in Q[i+1:] if .07*W<abs(p[0]-q[0])<.36*W and abs(p[1]-q[1])<.07*H]
            if pr: R["e"]=list(min(pr,key=lambda t:t[0])[1:])
        R["e"].sort(key=lambda q:q[0])
    if R["e"] and "e" not in fs:
        lid=0
        for e in R["e"]:
            i=l[int(e[1]),int(e[0])]
            if i:
                q=l==i; ys_,xs_=np.nonzero(q); lid+=int(np.ptp(xs_)>1.75*2*(e[2]-3) and np.ptp(ys_)<2.2*2*(e[3]-3))
        if lid: R["ey"]=[[e[0],e[1]] for e in R["e"]]; R["e"]=[]
    if len(R["e"])==1 and "e" not in fs: R["ey"]=[[e[0],e[1]] for e in R["e"]]*2; R["e"]=[]
    if "e" in fs: R["e"]=fs["e"]
    em=[ell((H,W),e)&((a[...,:3].astype(np.float32)@LUM)<100) for e in R["e"]]; ids=set(int(v) for m in em for v in np.unique(l[m]))-{0}; R["em"]=em
    ey=np.mean([e[1] for e in (R["e"] or R.get("ey"))]) if R["e"] or R.get("ey") else fs.get("ey",[[0,H*.5]])[0][1]; ex=[e[0] for e in R["e"]] or [e[0] for e in R.get("ey",[])] or [W*.5]
    br=[]
    for c in o:
        if c["i"] in ids or not c["free"] or c["w"]/c["h"]<1.2 or c["y"]+c["h"]/2>ey or c["y"]<ey-.24*H or c["w"]<.05*W: continue
        br.append(c)
    B=[None,None]
    for k,x in enumerate(ex[:2]):
        d=[(abs(c["x"]+c["w"]/2-x),c) for c in br if abs(c["x"]+c["w"]/2-x)<.13*W]
        if d: B[k]=min(d,key=lambda t:t[0])[1]["i"]
    if B[0]==B[1]: B[1]=None
    if "b" in fs: B=[None if not b else (l[int(b[1]),int(b[0])] or None) for b in fs["b"]]
    R["b"]=[None if b is None else l==b for b in B]; R["lids"]="ey" in R
    if "b" not in fs and not R["e"]:
        EY=fs.get("ey") or R.get("ey") or []
        if any(m is not None and (m&ell((H,W),[e_[0],e_[1],12,12])).any() for m in R["b"] for e_ in EY): R["b"]=[None,None]
    if "m" in fs:
        q=fs["m"]
        if q is None: R["m"]=None
        else:
            x0,y0,x1,y1=[int(v) for v in q]; box=np.zeros((H,W),bool); box[y0:y1,x0:x1]=1; c=a[...,:3].astype(np.float32); ink=((c@LUM)<fs.get("mt",105))&box; m=nd.binary_fill_holes(nd.binary_closing(ink,iterations=3)); ll,_=nd.label(m); z=np.bincount(ll.ravel()); z[0]=0; R["m"]=np.isin(ll,np.nonzero(z>150)[0])&m
            if fs.get("ma"): R["m"]=box&ell((H,W),[(x0+x1)/2,(y0+y1)/2,(x1-x0)/2,(y1-y0)/2])
    else:
        M=[c for c in o if c["free"] and c["w"]<.30*W and c["h"]<.24*H and not any(c["x"]<e[0]<c["x"]+c["w"] and c["y"]<e[1]<c["y"]+c["h"] for e in R["e"]) and c["i"] not in ids and c["i"] not in [b for b in B if b] and c["y"]+c["h"]/2>ey+.13*H and c["w"]>.045*W and (c["w"]/c["h"]>1.6 or c["A"]/(H*W)>.004)]
        R["m"]=None
        if M: c=max(M,key=lambda c:c["y"]+c["h"]/2 if c["w"]/c["h"]>1.6 and c["A"]/(H*W)<.006 else 1e6); m=nd.binary_fill_holes(nd.binary_closing(np.pad(l==c["i"],8),iterations=4))[8:-8,8:-8]; R["m"]=m
    return R
def chin(a,x):
    H,W=a.shape[:2]; q=a[:,max(0,int(x-.06*W)):int(x+.06*W),3]>128; return float(np.nonzero(q.any(1))[0].max())
def one(U,sp,out,mdir,dbg,src,dst):
    D=f"{U}/{src}/"; s0=sp.get(dst,{}); P=big(rd(D+"1.png")); 
    if s0.get("flip"): P=P[:,::-1].copy()
    P,_=crop(P); heads={}; ims=[]; os.makedirs(f"{out}/{dst}/h",exist_ok=True); os.makedirs(f"{out}/{dst}/0",exist_ok=True)
    for f in os.listdir(f"{out}/{dst}/h"): os.remove(f"{out}/{dst}/h/{f}")
    raw={n:crop(big(rd(D+f"{n}.png")))[0].copy() for n in "456"}
    for n in "456":
        q_=s0.get(n,{}); a_=raw[n]
        if q_.get("skin"): z_=np.zeros(a_.shape[:2],np.uint8); cv2.fillPoly(z_,[np.array(q_["skin"],np.int32)],255); g_=z_>0; c_=np.median(a_[g_&(a_[...,3]>240)&((a_[...,:3]@LUM)>120)],0); w_=g_&((a_[...,3]<240)|((a_[...,:3]@LUM)<120)); a_[w_]=c_; a_[g_,3]=255
        for w_,pts in q_.get("ink",[]):
            z_=np.zeros(a_.shape[:2],np.uint8); cv2.polylines(z_,[np.array(pts,np.int32)],False,255,w_,cv2.LINE_AA); k_=(z_/255.)[...,None]; a_[...,:3]=(a_[...,:3]*(1-k_)+np.array([10,10,10])*k_).astype(np.uint8); a_[...,3]=np.maximum(a_[...,3],z_)
    raw=dict(raw); F={n:head(raw[n],s0.get(n,{})) for n in "456"}
    v,s,hx,hy=match(P,raw["4"]); 
    if "seat" in s0: s,hx,hy=s0["seat"]
    ys=np.nonzero((P[...,3]>128).any(1))[0]; top,bot=ys.min(),ys.max(); u=FIG/(bot-top+1)*s0.get("size",1)
    area={n:(raw[n][...,3]>128).sum() for n in "456"}; fit={}; chs={}
    for n in "456":
        a=raw[n]; f=F[n]; e=f["e"]; mx=(np.mean(np.nonzero(f["m"])[1]) if f["m"] is not None and f["m"].any() else (np.mean([q[0] for q in e]) if e else a.shape[1]*.6)); cx=s0.get(n,{}).get("chinx",mx); cy=s0.get(n,{}).get("chin",chin(a,cx)); k=s*np.sqrt(area["4"]/area[n])*s0.get(n,{}).get("ks",1); chs[n]=(cx,cy,k)
    c4=chs["4"]; seat=(hx+c4[0]*s,hy+c4[1]*s)
    base=f"{out}/{dst}/h/"
    # the most open mouth of the sheet is everybody's talking mouth
    for n in "456":
        a=raw[n]; f=F[n]; H,W=a.shape[:2]; h=dict(W=W,H=H,chin=chs[n][1],cx=chs[n][0],v5=1,eyes=s0.get(n,{}).get("ey") or f.get("ey") or [[q[0],q[1]] for q in f["e"]]*(2 if len(f["e"])<2 else 1),open=0); b=a.copy()
        if not h["eyes"]: h["eyes"]=[[W*.5,H*.5]]*2
        h["E"]=[]; h["B"]=[]
        for k,m in enumerate(f["em"]):
            if m.sum()<40: h["E"].append(None); continue
            h["E"].append(layer(a,m,f"{base}{n}e{k}.webp")); b=fill(b,m,3)
        for r_ in s0.get(n,{}).get('ring',[]):
            z_=np.zeros((H,W),np.uint8); cv2.ellipse(z_,(int(r_[0]*4),int(r_[1]*4)),(int(r_[2]*4),int(r_[3]*4)),0,0,360,255,int(r_[4]),cv2.LINE_AA,2); g_=np.zeros((H,W),bool)
            for m in f['em']: g_|=nd.binary_dilation(m,iterations=9)
            z_=z_.astype(np.float32)/255*nd.gaussian_filter(g_.astype(np.float32),1.5); b[...,:3]=(b[...,:3]*(1-z_[...,None])+np.array([12,11,12])*z_[...,None]).astype(np.uint8)
        for k,m in enumerate(f["b"]):
            if m is None: h["B"].append(None); continue
            h["B"].append(layer(a,m,f"{base}{n}b{k}.webp")); b=fill(b,m,3)
        if f["m"] is not None and f["m"].any():
            m=f["m"]; ys_,xs_=np.nonzero(m); h["M"]=layer(a,m,f"{base}{n}m.webp",dark=not s0.get(n,{}).get("ma")); h["open"]=int(np.ptp(ys_)>.035*H and (np.ptp(ys_)/max(1,np.ptp(xs_))>.33)); b=fill(b,m,4)
        Image.fromarray(b).save(f"{base}{n}.webp",quality=93,method=5); heads[n]=h
        f_=chs[n]; fit[n]=dict(s=f_[2]*u,r=0,x=(seat[0]-f_[0]*f_[2])*u,y=(seat[1]-f_[1]*f_[2])*u)
        g=flat(b); im=Image.fromarray(g.clip(0,255).astype(np.uint8)); t=Image.fromarray(flat(a).clip(0,255).astype(np.uint8)); cv=np.asarray(t).copy()
        for e in f["e"]: cv2.ellipse(cv,(int(e[0]),int(e[1])),(int(e[2])+4,int(e[3])+4),0,0,360,(255,0,0),4)
        for m in f["b"]:
            if m is not None: yy,xx=np.nonzero(m); cv2.rectangle(cv,(int(xx.min())-5,int(yy.min())-5),(int(xx.max())+5,int(yy.max())+5),(0,0,255),4)
        if f["m"] is not None and f["m"].any(): yy,xx=np.nonzero(f["m"]); cv2.rectangle(cv,(int(xx.min())-5,int(yy.min())-5),(int(xx.max())+5,int(yy.max())+5),(0,140,0),5)
        cv2.circle(cv,(int(chs[n][0]),int(chs[n][1])),10,(255,0,255),-1)
        for w_ in range(100,W,100): cv2.line(cv,(w_,0),(w_,14 if w_%500 else 34),(90,0,90),3)
        for w_ in range(100,H,100): cv2.line(cv,(0,w_),(14 if w_%500 else 34,w_),(90,0,90),3)
        ims+= [Image.fromarray(cv),im]
    # torso: everything under the head that is thicker than a limb
    hs=np.zeros(P.shape[:2],np.uint8); hm=cv2.resize((raw["4"][...,3]>100).astype(np.uint8),None,fx=s,fy=s,interpolation=cv2.INTER_AREA); y0,x0=int(round(hy)),int(round(hx))
    yy0,xx0=max(0,y0),max(0,x0); q=hm[yy0-y0:yy0-y0+P.shape[0]-yy0,xx0-x0:xx0-x0+P.shape[1]-xx0]; hs[yy0:yy0+q.shape[0],xx0:xx0+q.shape[1]]=q
    sil=P[...,3]>110; rest=sil&~nd.binary_dilation(hs>0,iterations=s0.get("hd",7)); r=s0.get("r",15); core=cv2.morphologyEx(rest.astype(np.uint8),cv2.MORPH_OPEN,disc(r)); lb,_=nd.label(core); z=np.bincount(lb.ravel()); z[0]=0
    keep=np.isin(lb,np.nonzero(z>z.max()*.5)[0]) if not s0.get("all") else core>0; body=nd.binary_dilation(keep,disc(3),iterations=s0.get("grow",4))&rest
    if "cutx" in s0: body[:, :s0["cutx"][0]]=0; body[:, s0["cutx"][1]:]=0
    for w_ in s0.get('wipe',[]): body[w_[1]:w_[3],w_[0]:w_[2]]=0; rest[w_[1]:w_[3],w_[0]:w_[2]]=0
    for q_ in s0.get('paint',[]):
        z_=np.zeros(P.shape[:2],np.uint8); cv2.fillPoly(z_,[np.array(q_['poly'],np.int32)],255); g_=z_>0; src_=P[q_['from'][1]:q_['from'][3],q_['from'][0]:q_['from'][2]]; c_=np.median(src_.reshape(-1,4),0); nz=np.random.default_rng(3).normal(0,1.6,P.shape[:2])
        P[g_,:3]=(c_[:3]+nz[g_][:,None]).clip(0,255); P[g_,3]=255; k_=np.zeros(P.shape[:2],np.uint8); cv2.polylines(k_,[np.array(q_['ink'],np.int32)],False,255,q_['w'],cv2.LINE_AA); t_=(k_/255.)[...,None]; P[...,:3]=(P[...,:3]*(1-t_)+np.array([10,9,9])*t_).astype(np.uint8); P[...,3]=np.maximum(P[...,3],k_); g_|=k_>110; body|=g_; rest|=g_
    limb=rest&~body; ll,_=nd.label(limb); by,bx=np.nonzero(body); cb=[np.nonzero(body[:,x])[0].max() for x in range(body.shape[1]) if body[:,x].any()]; hem=int(s0.get("hem",np.percentile(cb,60))); cx=float(np.mean(bx)); L=[]
    for i,sl in enumerate(nd.find_objects(ll),1):
        q=ll==i; A=q[sl].sum()
        if A<700: continue
        c=nd.binary_dilation(q[max(0,sl[0].start-6):sl[0].stop+6,max(0,sl[1].start-6):sl[1].stop+6],iterations=4)&body[max(0,sl[0].start-6):sl[0].stop+6,max(0,sl[1].start-6):sl[1].stop+6]
        if not c.any(): continue
        ys_,xs_=np.nonzero(c); L.append((q,xs_.mean()+max(0,sl[1].start-6),ys_.mean()+max(0,sl[0].start-6),A))
    legs=sorted([l for l in L if l[2]>hem-40 and np.nonzero(l[0])[0].max()>P.shape[0]-90],key=lambda l:-l[3])[:2]; arms=[l for l in L if l[2]<=hem-40]; A=[]
    for o in (-1,1):
        c=[l for l in arms if (l[1]-cx)*o>0]
        if c: A.append((o,max(c,key=lambda l:l[3])))
    ths=[]; limbs=[]
    for q,*_ in [l for l in legs]: d=nd.distance_transform_edt(q); ths.append(np.percentile(d[q],88)*2)
    lw=float(np.median(ths))*u if ths else 20
    for o,(q,sx,sy,_) in A:
        yy,xx=np.nonzero(q); j=np.hypot(xx-sx,yy-sy).argmax(); T=np.hypot(xx[j]-sx,yy[j]-sy); limbs.append(dict(n="a",kind="arm",side="L" if o<0 else "R",pivot=[sx*u,sy*u],sh=[(sx-o*16)*u,(sy+3)*u],T=(T+16)*u,hang=[abs(xx[j]-sx)*1.0+6,yy[j]-sy],sw=lw,f="",x=0,y=0,w=1,h=1,len=T*u))
    if len(A)<2 and "arms" not in s0: print("ARMS?",dst,len(A))
    if len(legs)<2: print("LEGS?",dst,len(legs))
    for (q,sx,sy,_) in legs: limbs.append(dict(n="l",kind="leg",side="L" if sx<cx else "R",pivot=[sx*u,(hem-8)*u],f="",x=0,y=0,w=1,h=1,len=(bot-hem)*u))
    ar=[l for l in limbs if l["kind"]=="arm"]
    for k_,v_ in s0.get("arms",{}).items():
        limbs=[l for l in limbs if not(l["kind"]=="arm" and l["side"]==k_)]+[dict(n="a",kind="arm",side=k_,pivot=[v_[0]*u,v_[1]*u],sh=[v_[0]*u,v_[1]*u],T=v_[2],hang=v_[3],sw=lw,f="",x=0,y=0,w=1,h=1,len=v_[2])]
    # the coat itself = its painted cloth plus one pen line; what is left over is the root of an arm or a leg
    pen=float(np.median(ths))*s0.get("pen",1) if ths else 14.0; cloth=body&(P[...,3]>240)&((P[...,:3].astype(np.float32)@LUM)>s0.get("ink",36)); cloth=nd.binary_opening(cloth,iterations=2); lc,_=nd.label(cloth); z=np.bincount(lc.ravel()); z[0]=0; cloth=np.isin(lc,np.nonzero(z>260)[0]); coat=nd.binary_closing(np.pad(cloth,40),disc(9),iterations=2)[40:-40,40:-40]|cloth; coat=cv2.dilate(coat.astype(np.uint8),disc(int(round(pen*1.02+2))))>0
    if not s0.get("nocoat"):
        nb=nd.binary_opening(coat&body,disc(4)); rem=body&~nb; print("  coat %.2f"%(nb.sum()/body.sum()),dst)
        for q in limbs:
            if q["kind"]!="arm" or q["side"] in s0.get("arms",{}): continue
            o=-1 if q["side"]=="L" else 1; hx_,hy_=q["sh"][0]/u-o*0+o*q["hang"][0],q["sh"][1]/u+q["hang"][1]; near_=np.zeros_like(rem); yy,xx=np.nonzero(rem); k_=((xx-cx)*o>0)&(yy<hem-40)&(yy>by.min()+4)
            lr,_=nd.label(rem); ids=np.unique(lr[yy[k_],xx[k_]]); py,px=q["pivot"][1]/u,q["pivot"][0]/u; best_=None
            for i_ in ids:
                m_=lr==i_
                if m_.sum()<60: continue
                y_,x_=np.nonzero(m_); d_=np.hypot(y_-py,x_-px).min()
                if d_<26 and (best_ is None or m_.sum()>best_.sum()): best_=m_
            wd_=nb.sum(1); ytop=int(np.nonzero(wd_>=.42*wd_[int(hem)-30:int(hem)-6].mean())[0].min())
            sy=py if best_ is None else min(py,np.nonzero(best_)[0].min()+pen*.8); sy=float(np.clip(sy,ytop+pen*.8,ytop+s0.get('shy',.17)*(hem-ytop))); row=np.nonzero(nb[int(sy)])[0]
            if len(row): sx=row.min()+pen*.55 if o<0 else row.max()-pen*.55; q["sh"]=[sx*u,sy*u]; q["pivot"]=q["sh"]; q["hang"]=[abs(hx_-sx),hy_-sy]; q["T"]=float(np.hypot(hx_-sx,hy_-sy)*u*1.01)
        body=nb
    for q in limbs:
        if "hang" in q and q["side"] not in s0.get("arms",{}): q["hang"]=[q["hang"][0]*u,q["hang"][1]*u]
    ar=[l for l in limbs if l["kind"]=="arm"]
    if len(ar)==2:
        a_,b_=sorted(ar,key=lambda l:l["T"])
        if a_["T"]<.84*b_["T"]: a_["T"]=b_["T"]; a_["hang"]=list(b_["hang"])
    # cloth goes on behind the chin
    t=P.copy(); al=nd.gaussian_filter(body.astype(np.float32),.8); t[...,3]=np.minimum(np.where(nd.binary_dilation(body,iterations=1),P[...,3],0),al*255*1.6).clip(0,255); near=nd.binary_dilation(hs>0,iterations=12); up=int(.07*(bot-top)); t2=t.copy()
    cols=[x for x in range(P.shape[1]) if body[:,x].any() and near[np.nonzero(body[:,x])[0].min(),x]]
    if cols:
        c0,c1=min(cols)+10,max(cols)-10; cx_=[x for x in cols]; cy_=[np.nonzero(body[:,x])[0].min() for x in cols]
        # the strip behind the chin continues each column exactly as it is just below the seam (pen lines stay lines, cloth stays cloth), so a
        # tilting head never uncovers a seam; its free sides get a pen line like every other edge of the drawing
        hdz=s0.get("nd",9); pw=max(5,int(round(pen*.8))); ys0=np.array([np.interp(x,cx_,cy_) for x in range(c0,c1+1)]); ys0=nd.median_filter(ys0,9); fz=np.zeros(P.shape[:2],bool)
        for x in range(c0,c1+1):
            yb=int(round(max(ys0[x-c0],np.interp(x,cx_,cy_))))+hdz; n_=min(up,yb-hdz-1); n_=int(min(n_,min(x-c0,c1-x)*2.2+4)); src=np.median(t[yb:yb+4,x,:3].astype(np.float32),0)
            t2[yb-hdz-n_:yb,x,:3]=src; t2[yb-hdz-n_:yb,x,3]=255; fz[yb-hdz-n_:yb-hdz-1,x]=1
        if s0.get('fy'): c_=t2[...,:3].astype(int); t2[fz&(c_[...,0]-c_[...,2]>45),:3]=(10,9,9)  # gold of a shoulder board never runs up as a stripe
        solid=t2[...,3]>200; seg=t2[...,:3].astype(np.float32); bl=cv2.GaussianBlur(seg,(5,1),0); t2[...,:3]=np.where(fz[...,None],bl,seg).astype(np.uint8)
        side=np.zeros_like(fz)
        for y in np.nonzero(fz.any(1))[0]:
            r_=np.nonzero(solid[y])[0]
            if len(r_): side[y,r_[0]:r_[0]+pw]=1; side[y,r_[-1]-pw+1:r_[-1]+1]=1
        side&=fz; t2[side,:3]=(10,9,9); g_=nd.gaussian_filter(solid.astype(np.float32),1.0)*255; e_=fz&(g_<250); t2[...,3]=np.where(e_,np.minimum(t2[...,3],g_),t2[...,3]).astype(np.uint8)
    tc,(ox,oy)=crop(t2,4); Image.fromarray(tc).save(f"{out}/{dst}/0/t.webp",quality=93,method=5)
    m=dict(W=P.shape[1]*u,H=P.shape[0]*u,ground=float(bot*u),top=float(top*u),cx=cx*u,hem=hem*u,chin=seat[1]*u,body=dict(f=f"hate/hc/{dst}/0/t.webp",x=ox*u,y=oy*u,w=tc.shape[1]*u,h=tc.shape[0]*u),limbs=limbs,fit=fit)
    exp=s0.get("exp",{"n":"4","happy":"4","angry":"6","worried":"5","shock":"5"}); json.dump(dict(v5=1,poses={"0":m},heads=heads,exp=exp),open(f"{mdir}/{dst}.json","w"),default=float)
    # check picture: sheet | torso with joints | the three heads
    j=flat(np.pad(t2,((0,0),(0,0),(0,0)))).clip(0,255).astype(np.uint8).copy()
    for q in limbs: p=q.get("sh",q["pivot"]); cv2.circle(j,(int(p[0]/u),int(p[1]/u)),9,(255,0,0),-1)
    cv2.circle(j,(int(seat[0]),int(seat[1])),9,(255,0,255),-1); cv2.line(j,(0,hem),(j.shape[1],hem),(0,255,0),2)
    ims=[Image.fromarray(flat(P).clip(0,255).astype(np.uint8)),Image.fromarray(j)]+ims; H=430; ims=[i.resize((max(1,int(i.width*H/i.height)),H),1) for i in ims]; W=sum(i.width+8 for i in ims); S=Image.new("RGB",(W,H),(255,255,255)); x=0
    for i in ims: S.paste(i,(x,0)); x+=i.width+8
    S.save(f"{dbg}/{dst}.png"); print("ok",dst,"s=%.3f d=%.0f lw=%.0f T=%s eyes=%s mouth=%s"%(s,-v,lw,[round(l["T"]) for l in limbs if l["kind"]=="arm"],[len(F[n]["e"]) for n in "456"],[int(F[n]["m"] is not None and F[n]["m"].any()) for n in "456"]),flush=True)
def seat_y(s): return int(s[1])
if __name__=="__main__":
    U,sj,out,mdir,dbg=sys.argv[1:6]; sp=json.load(open(sj)); [os.makedirs(d,exist_ok=True) for d in (mdir,dbg)]
    for a in sys.argv[6:]: s,_,d=a.partition(":"); one(U,sp,out,mdir,dbg,s,d or s)
