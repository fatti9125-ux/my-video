import sys, numpy as np, scipy.ndimage as nd
from PIL import Image, ImageDraw
D=sys.argv[1]
# 14b: the same room without the microphones (a character stands at the lectern)
im=Image.open('public/hate/bg/14.jpg').convert('RGB'); a=np.asarray(im).astype(np.float32); y0,y1,x0,x1=800,1034,1560,2280
c=a[y0:y1,x0:x1]; blue=(c[...,2]>c[...,0]+45)&(c[...,2]>85); blue=nd.binary_erosion(blue,iterations=5)
w=nd.gaussian_filter(blue.astype(np.float32),26)+1e-5; fill=np.dstack([nd.gaussian_filter(np.where(blue,c[...,k],0),26)/w for k in range(3)])
g=nd.gaussian_filter(np.random.default_rng(3).normal(0,1,c.shape[:2]),2.2)[...,None]*9
M=np.zeros(c.shape[:2],np.uint8); I=Image.fromarray(M); d=ImageDraw.Draw(I)
for x,y,r in ((1692,905,68),(1833,895,64),(1966,895,64),(2110,902,68)): d.ellipse([x-r-6-x0,y-r-10-y0,x+r+6-x0,y+r+10-y0],fill=255)
d.polygon([(1625-x0,1021-y0),(1625-x0,930-y0),(2185-x0,930-y0),(2185-x0,1021-y0)],fill=255)
m=nd.gaussian_filter((np.asarray(I)>0).astype(np.float32),1.5)[...,None]; ov=(c.sum(2)<120)&(np.arange(y0,y1)[:,None]<868)&(nd.uniform_filter1d((c.sum(2)<120).astype(float),3,axis=0)>0)
top=np.zeros_like(ov); 
for x in range(ov.shape[1]):   # the oval's own outline stays
    k=0
    while k<ov.shape[0] and (ov[k,x] or c[k,x].sum()>330): k+=1
    top[:k+2,x]=k<60
m=m*(~top)[...,None]; line=np.exp(-((np.arange(x0,x1)-1978-3*np.sin(np.arange(1)*0))/3.2)**2)[None,:,None]*0.55
n=(fill+g)*(1-line*np.array([1,1,1]))+np.array([12,18,40])*line; c[:]=c*(1-m)+n*m
t=a[1014:1030,1615:2195]; t[:]=np.where((t.sum(2)>0)[...,None]&(np.arange(1014,1030)[:,None]>=1019)[...,None],[6,5,5],t)
Image.fromarray(a.clip(0,255).astype(np.uint8)).save('public/hate/bg/14b.jpg',quality=93)
# dial without its painted needle
W=Image.open('public/hate/pr/Hate_O_Meter.webp').convert('RGBA'); A=np.asarray(W).copy(); H_,W_=A.shape[:2]; S=4; bx=(700,560,1230,1100)
cr=W.crop(bx); a8=np.asarray(cr).astype(np.float32); rgb=a8[...,:3]
N=Image.new('L',(cr.width*S,cr.height*S),0); q=lambda p:[((x-bx[0])*S,(y-bx[1])*S) for x,y in p]
ImageDraw.Draw(N).polygon(q([(740,945),(935,806),(1040,732),(1078,700),(1098,712),(1118,738),(1104,752),(1070,790),(985,882),(836,1022),(790,1062)]),fill=255)
d=ImageDraw.Draw(N); d.ellipse(sum(map(list,q([(1078,676),(1158,745)])),[]),fill=255)
yy,xx=np.mgrid[0:cr.height*S,0:cr.width*S]; X=xx/S+bx[0]; Y=yy/S+bx[1]
ink=np.array([8,6,5.]); out=np.zeros(X.shape+(3,),np.float32)
light=(rgb.sum(2)>640)&(rgb[...,2]>170); lw=nd.gaussian_filter(nd.binary_erosion(light,iterations=6).astype(np.float32),30)+1e-5; cream=np.dstack([nd.gaussian_filter(np.where(nd.binary_erosion(light,iterations=6),rgb[...,k],0),30)/lw for k in range(3)])
out[:]=np.asarray(Image.fromarray(cream.clip(0,255).astype(np.uint8)).resize((X.shape[1],X.shape[0]),2)); wob=1.4*np.sin(X/23+Y/31)
E=lambda rx,ry:((X-738)/(rx+wob))**2+((Y-1017)/(ry+wob))**2
band=(E(420,399)<1)&(E(303,279)>1); f=(E(401,382)<1)&(E(319,295)>1); ang=np.degrees(np.arctan2(1027-Y,X-731)); out[band]=ink
c78=np.median(rgb[745-560:765-560,960-700:985-700].reshape(-1,3),0); c89=np.median(rgb[840-560:860-560,1050-700:1075-700].reshape(-1,3),0)
out[f&(ang>=39.4)]=c78; out[f&(ang<39.4)]=c89
th=np.radians(39.4); u=(X-731)*np.cos(th)+(1027-Y)*np.sin(th); v=-(X-731)*np.sin(th)+(1027-Y)*np.cos(th); r0=u[(np.abs(v)<1)&band].min()+4; r1=u[(np.abs(v)<1)&band].max()
out[(np.abs(v)<6+wob*.6)&(u>r0)&(u<r1+26)]=ink
e=lambda cx,cy,rx,ry:((X-cx)/rx)**2+((Y-cy)/ry)**2<1
z=(e(1121,701,33.5,34)&(Y>676))|e(1121,679,20,8); out[z]=ink; hole=e(1120,702,13.5,13); out[hole]=np.array([252,232,205.])
hub=np.hypot(X-731,Y-1027)<95; out[hub]=ink
o=np.asarray(Image.fromarray(out.clip(0,255).astype(np.uint8)).resize(cr.size,Image.LANCZOS)).astype(np.float32)
m=nd.gaussian_filter((np.asarray(N.resize(cr.size,Image.BOX))>127).astype(np.float32),1.2)[...,None]
yy,xx=np.mgrid[bx[1]:bx[3],bx[0]:bx[2]]; gold=np.hypot(xx-731,yy-1027)<74; m[gold]=0
A[bx[1]:bx[3],bx[0]:bx[2],:3]=(rgb*(1-m)+o*m).clip(0,255); R=Image.fromarray(A); R.save('public/hate/pr/dial.webp',quality=94,method=6)
b=Image.new('RGBA',R.size,(190,60,90,255)); b.alpha_composite(R); p=b.convert('RGB').crop((560,560,1360,1160)).resize((1200,900)); q_=Image.open('public/hate/bg/14b.jpg').crop((1450,700,2330,1080)).resize((1200,518))
o=Image.new('RGB',(1200,1418)); o.paste(p,(0,0)); o.paste(q_,(0,900)); o.save(D+'/w14/c3.png')
