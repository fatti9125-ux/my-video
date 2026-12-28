"""neckfix.py [chars]: the cloth hidden under each chin gets flat colours and inked sides (it used to fade out with no outline). tb/<c>.svg -> public/hate/hc/<c>/0/t.svg"""
import sys, numpy as np, cv2, scipy.ndimage as nd
from PIL import Image
V='/tmp/claude-0/s/292015019286/scratchpad/pb/v7/'; LUM=np.array([.299,.587,.114])
def btn(x,y): return f'<circle cx="{x+8}" cy="{y+8}" r="31" fill="#f1c22f" stroke="#0e0c0c" stroke-width="18"/>'
OV={'Jubal_Early':dict(drop=['yellow'],lim=.17,fill='<path fill="#746860" d="M151,93L171,58L230,24L268,98L330,100L350,110L440,230L480,300L484,400L400,400L390,300L300,300L250,300L200,270L205,125Z"/>',top='<path fill="none" stroke="#0e0c0c" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" d="M150,92L172,62L232,24M494,306L440,226L400,170"/>'+btn(247,238)+btn(425,367)),
 'Harry_Truman_1918':dict(drop=['dark'],lim=.2,fill='<path fill="#837440" d="M376,232L408,196L420,150L500,150L502,212L432,284Z"/><circle cx="431" cy="229" r="15" fill="#e8b53c"/>')}
def poly(mask, sig=1.6, mn=40):
    d=''
    m=cv2.GaussianBlur(np.pad(mask,12).astype(np.float32),(0,0),sig); m=cv2.resize(m,None,fx=2,fy=2,interpolation=cv2.INTER_LINEAR)>.5
    for c in cv2.findContours(m.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)[0]:
        if cv2.contourArea(c)<mn*4: continue
        q=cv2.approxPolyDP(c,1.3,True)[:,0]/2-12+8
        if len(q)<3: continue
        n=len(q); mid=(q+np.roll(q,-1,0))/2; d+='M%.1f,%.1f'%tuple(mid[-1])+''.join('Q%.1f,%.1f,%.1f,%.1f'%(q[i][0],q[i][1],mid[i][0],mid[i][1]) for i in range(n))+'Z'
    return d
def one(c):
    R=np.asarray(Image.open(V+f'ras/{c}.png').convert('RGBA')).astype(np.float32); a=R[...,3]>128; rgb=R[...,:3]; L=rgb@LUM; ink=a&(L<27); fill=a&~ink; H,W=a.shape
    S=np.zeros_like(a); first=np.argmax(a,0); o=OV.get(c,{}); lim=int(o.get('lim',.33)*H); inkd=nd.binary_dilation(ink,iterations=1)
    for x in range(W):
        if not a[:,x].any(): continue
        y=first[x]
        if inkd[y:y+4,x].any(): continue
        col=inkd[y:,x]; e=np.argmax(col) if col.any() else H; S[y:y+min(e+3,lim),x]=True
    S&=a
    if S.sum()<200: return f'{c}: no stub'
    ab=cv2.medianBlur(rgb.astype(np.uint8),5).astype(np.float32); rg=max(1,1); rng=np.max([nd.maximum_filter(ab[...,i],7)-nd.minimum_filter(ab[...,i],7) for i in range(3)],0); flat=(rng<13)&nd.binary_erosion(fill,iterations=3)
    pal=[]
    for reg,frac in ((flat&~S,.035),(flat&S,.06)):
        px=ab[reg]
        if len(px)<50: continue
        q=(px//14).astype(int); u,inv,n=np.unique(q,axis=0,return_inverse=True,return_counts=True); inv=inv.ravel()
        for i in np.argsort(-n):
            col=np.median(px[inv==i],0); 
            for p in pal:
                if np.abs(p[0]-col).max()<34: p[1]+=n[i]/len(px); break
            else: pal.append([col,n[i]/len(px)])
        pal=[p for p in pal if p[1]>frac]
    o=OV.get(c,{})
    if 'yellow' in o.get('drop',[]): pal=[p for p in pal if p[0][0]-p[0][2]<70]
    if 'dark' in o.get('drop',[]): pal=[p for p in pal if p[0]@LUM>103]
    P=np.array([p[0] for p in pal]); D=np.linalg.norm(ab[...,None,:]-P,axis=-1); lab=D.argmin(-1); w=S&fill
    vote=np.stack([cv2.GaussianBlur(((lab==i)&w).astype(np.float32),(0,0),4.5) for i in range(len(P))],-1); lab=vote.argmax(-1)
    for i in range(len(P)):
        l,n=nd.label((lab==i)&S)
        for j in range(1,n+1):
            g=l==j
            if g.sum()<.03*S.sum(): v=vote.copy(); v[...,i]=-1; lab[g]=v.argmax(-1)[g]
    # inked sides
    dt=cv2.distanceTransform(ink.astype(np.uint8),cv2.DIST_L2,5); sk=dt[(dt==nd.maximum_filter(dt,5))&(dt>2.5)]; pen=float(np.clip(np.median(sk)*2,10,26)) if len(sk) else 14
    af=cv2.GaussianBlur(a.astype(np.float32),(0,0),5); gx=cv2.Sobel(af,cv2.CV_32F,1,0); gy=cv2.Sobel(af,cv2.CV_32F,0,1); g=np.hypot(gx,gy)+1e-6
    rim=a&~nd.binary_erosion(a)&S; K=np.zeros((H,W),np.uint8); near=nd.binary_dilation(ink,iterations=2)
    for y,x in zip(*np.nonzero(rim)):
        nx,ny=gx[y,x]/g[y,x],gy[y,x]/g[y,x]
        if abs(nx)<.42: continue
        yy,xx=int(y+ny*pen*.3),int(x+nx*pen*.3); cv2.circle(K,(xx,yy),int(round(pen*.5)),1,-1)
    K=K>0
    ov=''.join('<path fill="#%02x%02x%02x" d="%s"/>'%(*[int(v) for v in P[i]],poly(nd.binary_dilation((lab==i)&S,iterations=1)&(a|False),1.5)) for i in np.argsort([-((lab==i)&S).sum() for i in range(len(P))]) if ((lab==i)&S).any())
    ov+=o.get('fill','')
    s=open(V+f'tb/{c}.svg').read(); t='<g transform="scale(.5)"><g fill="url(#g)">'; assert s.count(t)==1,c; s=s.replace(t,f'<g transform="scale(.5)">{ov}</g>'+t)
    if K.any(): j=s.rindex('</g></svg>'); s=s[:j]+f'<path d="{poly(K,1.8,10)}"/>'+s[j:]
    j=s.rindex('</g></svg>'); s=s[:j]+o.get('top','')+s[j:]
    open(f'/home/user/my-video/public/hate/hc/{c}/0/t.svg','w').write(s); return f'{c}: pal {len(P)} pen {pen:.0f} side {int(K.sum())}'
for c in (sys.argv[1:] or open(V+'cast.txt').read().split()): print(one(c))
