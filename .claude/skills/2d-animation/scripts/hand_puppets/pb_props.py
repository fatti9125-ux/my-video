import sys,json
sys.path.insert(0,'/home/user/my-video/.claude/skills/2d-animation/scripts')
from sheet_puppet import raster
import numpy as np, scipy.ndimage as nd, cv2
from PIL import Image,ImageDraw
D='/tmp/claude-0/s/292015019286/scratchpad/hand/'; U=D+'up/pb/'; S='/tmp/claude-0/s/292015019286/scratchpad/pb/'; P='/home/user/my-video/public/hate/pr/'; J='/home/user/my-video/src/HATE/props.json'
r=json.load(open(J)); L=lambda p:np.asarray(Image.open(p).convert('RGBA')).copy()
def put(n,a,trim=True,mx=2000):
    if trim: ys,xs=np.nonzero(a[...,3]>30); print('TRIM',n,xs.min(),ys.min(),xs.max()-xs.min()+1,ys.max()-ys.min()+1); a=a[ys.min():ys.max()+1,xs.min():xs.max()+1]
    if a.shape[1]>mx: a=np.asarray(Image.fromarray(a).resize((mx,round(a.shape[0]*mx/a.shape[1])),Image.LANCZOS))
    raster(a,P+n+'.webp'); r[n]=round(a.shape[0]/a.shape[1],4)
def poly(shape,pts,K=4):
    im=Image.new('L',(shape[1]*2,shape[0]*2),0); ImageDraw.Draw(im).polygon([(x*2,y*2) for x,y in pts],fill=255); return np.asarray(im.resize((shape[1],shape[0]),Image.LANCZOS)).astype(float)/255
for n,f in dict(pbcoat='Washington_Coat_Four_Holes',pbletter='Colonial_Letter',musketb='British_Musket',musketc='Continental_Musket',cannonh='Hessian_Field_Cannon',medkit='Period_Medical_Supplies',raft='Yellow_Life_Raft',patrol='Japanese_Patrol_Boat',avenger='TBM_Avenger_Smoking',scoreb='Wood_Scoreboard',notmiss='Did_Not_Miss_Stamp',qcard='Question_Mark_Card',datetag='Battle_Date_Tag').items(): put(n,L(U+f+'.png'))
def parts(f,mn,join=0):
    a=L(U+f+'.png'); m=a[...,3]>60; l,k=nd.label(nd.binary_dilation(m,iterations=join) if join else m); z=np.bincount(l.ravel()); z[0]=0; s=nd.find_objects(l); o=[]
    for i in range(1,k+1):
        if z[i]<mn: continue
        b=a[s[i-1]].copy(); b[...,3]=np.where(l[s[i-1]]==i,b[...,3],0); o.append((s[i-1][0].start,s[i-1][1].start,b)); print(f,len(o)-1,s[i-1][1].start,s[i-1][0].start,b.shape)
    return o
sb=sorted(parts('Sword_And_Boots',20000),key=lambda q:q[1]); put('sabre',sb[0][2]); q1,q2=sb[1:3]; y0=min(q1[0],q2[0]); x0=min(q1[1],q2[1]); B=np.zeros((max(q[0]+q[2].shape[0] for q in (q1,q2))-y0,max(q[1]+q[2].shape[1] for q in (q1,q2))-x0,4),np.uint8)
for q in (q1,q2): v=B[q[0]-y0:q[0]-y0+q[2].shape[0],q[1]-x0:q[1]-x0+q[2].shape[1]]; np.copyto(v,q[2],where=(q[2][...,3]>v[...,3])[...,None])
put('boots',B)
h=sorted(parts('Tricorn_And_Military_Hats',50000),key=lambda q:q[0]); put('tricorn',h[0][2])
sm=parts('Impact_Smoke_And_Splash',20000,6); json.dump([[q[0],q[1],q[2].shape[:2]] for q in sm],open(S+'sm.json','w'))
top=sorted([q for q in sm if q[0]<500],key=lambda q:q[1]); bot=sorted([q for q in sm if q[0]>=400 and q not in top],key=lambda q:q[1])
for i,q in enumerate(top[:3]): put(f'smoke{i+1}',q[2])
put('blast',bot[0][2]); put('splash',bot[-1][2])
# chalkboard: strokes wiped, kept as loose strokes
T=L(U+'Horse_Tally.png'); xs=[(845,955),(965,1075),(1085,1195),(1205,1330)]
m=np.zeros(T.shape[:2],np.uint8)
for i,(a0,a1) in enumerate(xs):
    q=np.zeros_like(m,bool); q[280:650,a0:a1]=T[280:650,a0:a1,:3].max(2)>75; m|=nd.binary_dilation(q,iterations=7).astype(np.uint8)
    if i==0: b=T.copy(); lum=b[...,:3].max(2).astype(float); b[...,3]=(np.clip((lum-60)/110,0,1)*255*q).astype(np.uint8); b[...,:3]=np.maximum(b[...,:3],225); put('chalk1',b)
rgb=cv2.inpaint(T[...,:3],m,9,cv2.INPAINT_TELEA); rng=np.random.default_rng(1); T[...,:3]=np.where((m>0)[...,None],np.clip(cv2.GaussianBlur(rgb,(0,0),6)+rng.normal(0,2.4,T.shape[:2])[...,None],0,255),T[...,:3]); put('tally',T)
# marching redcoat: body + two legs
a=L(D+'pz/Edward_Braddock/2.png'); H,W=a.shape[:2]
right=[(364,240),(358,300),(345,378),(331,396),(327,500),(320,560),(320,640),(325,700),(333,760),(333,812),(331,872),(380,886),(380,945)]
sol=poly((H,W),right+[(0,945),(0,80),(290,80),(300,240)]); b=a.copy(); b[...,3]=(b[...,3]*sol).astype(np.uint8)
ik=Image.new('L',(W*4,H*4),0); d=ImageDraw.Draw(ik); ln=[(321,505),(314,560),(315,640),(320,700),(328,762),(328,808)]; d.line([(x*4,y*4) for x,y in ln],fill=255,width=44,joint='curve'); ik=np.asarray(ik.resize((W,H),Image.LANCZOS)).astype(float)/255*(b[...,3]>0)
b[...,:3]=(b[...,:3]*(1-ik[...,None])+12*ik[...,None]).astype(np.uint8)
legs={'a':[(130,742),(249,742),(226,825),(150,942),(70,938),(70,882),(108,852),(136,812)],'b':[(249,742),(336,742),(336,876),(382,886),(382,945),(290,945),(272,830),(258,772)]}
body=b.copy(); out={}
def big(q):
    l,k=nd.label(q[...,3]>40); z=np.bincount(l.ravel()); z[0]=0; q=q.copy(); q[...,3]=np.where(nd.binary_dilation(l==z.argmax(),iterations=3),q[...,3],0); return q
def rig(n,b,legs,over):
    """ball joints: a disc round the hip stays on the body AND goes with the leg, so a swing never opens a gap"""
    H,W=b.shape[:2]; cut=np.zeros((H,W)); ys,xs=np.nonzero(b[...,3]>30); X0,Y0,X1,Y1=max(0,xs.min()-4),max(0,ys.min()-4),min(W,xs.max()+5),min(H,ys.max()+5); o={'W':int(X1-X0),'H':int(Y1-Y0),'legs':[]}
    yy,xx=np.mgrid[:H,:W]
    for k,(pts,pv,R,am,ph) in legs.items():
        p=poly((H,W),pts); disc=np.clip(R+.5-np.hypot(xx-pv[0],yy-pv[1]),0,1); cut=np.maximum(cut,nd.maximum_filter(p,9)*(1-disc)); q=b.copy(); q[...,3]=(q[...,3]*np.maximum(p,disc)).astype(np.uint8); q=big(q)
        b_,a_=np.nonzero(q[...,3]>20); x0,y0,x1,y1=max(0,a_.min()-2),max(0,b_.min()-2),a_.max()+3,b_.max()+3; raster(q[y0:y1,x0:x1],f'{P}{n}_{k}.webp'); o['legs'].append(dict(k=k,x=int(x0-X0),y=int(y0-Y0),w=int(x1-x0),h=int(y1-y0),px=pv[0]-int(X0),py=pv[1]-int(Y0),a=am,ph=ph))
    c=b.copy(); c[...,3]=(c[...,3]*(1-cut)).astype(np.uint8); raster(big(c)[Y0:Y1,X0:X1],f'{P}{n}_o.webp'); return o
R={}
R['redcoat']=rig('redcoat',b,{'a':(legs['a'],(200,745),46,15,0),'b':(legs['b'],(292,748),38,15,3.1416)},0)
def horse(n,f,L_): R[n]=rig(n,L(S+f),L_,0)
hb={'d':([(1018,722),(1178,728),(1200,840),(1110,890),(940,970),(790,1000),(800,880),(930,838),(1050,800)],(1098,738),76,26,2.4),
    'b':([(500,722),(640,772),(570,860),(430,1010),(340,1110),(230,1100),(260,950),(400,850),(440,780)],(572,745),74,22,.5),
    'a':([(262,672),(425,745),(330,835),(200,1000),(110,1090),(-5,1080),(130,900),(230,720)],(345,712),86,20,0),
    'c':([(1240,600),(1330,640),(1500,860),(1580,1020),(1385,1010),(1360,890),(1240,760)],(1250,690),70,22,2.9)}
hg={'d':([(1040,722),(1185,722),(1190,820),(1080,900),(860,920),(860,800),(960,780),(1050,790)],(1112,735),70,26,2.4),
    'b':([(490,712),(620,775),(540,870),(420,1010),(330,1105),(230,1100),(255,950),(390,850),(430,770)],(560,745),72,22,.5),
    'a':([(250,650),(400,735),(300,820),(190,960),(100,1020),(-5,1030),(-5,930),(110,860),(215,700)],(328,700),84,20,0),
    'c':([(1240,600),(1330,640),(1470,820),(1540,1000),(1370,985),(1340,870),(1240,760)],(1250,690),70,22,2.9)}
horse('gbrown','horse1.png',hb); horse('ggrey','horse3.png',hg)
put('hbrown',L(S+'horse0.png')); put('hgrey',L(S+'horse2.png')); put('hrear',L(S+'horse6.png'))
json.dump(R,open('/home/user/my-video/src/PB/rigs.json','w')); json.dump(r,open(J,'w'),indent=0)
# proof: rest pose + swung legs
def comp(n,t):
    o=R[n]; im=Image.new('RGBA',(o['W']+200,o['H']+200),(90,200,120,255))
    for l in o['legs']:
        g=Image.open(f"{P}{n}_{l['k']}.webp").convert('RGBA'); c=Image.new('RGBA',im.size,(0,0,0,0)); c.paste(g,(l['x']+100,l['y']+100)); c=c.rotate(-l['a']*np.sin(t+l['ph']),center=(l['px']+100,l['py']+100),resample=3); im.alpha_composite(c)
    g=Image.open(f"{P}{n}_o.webp").convert('RGBA'); im.alpha_composite(g,(100,100)); return im.convert('RGB').resize((im.width//3,im.height//3),3)
Z=[comp(n,t) for n in ('gbrown','ggrey') for t in (0,1.1,2.5,4.2)]; o=Image.new('RGB',(2400,1500)); 
for i,z in enumerate(Z): o.paste(z,(i%4*600,i//4*440))
for i in range(5): o.paste(comp('redcoat',i*1.3).resize((260,int(260*1.9))),(i*280,890))
o.save(S+'rigs.png')
