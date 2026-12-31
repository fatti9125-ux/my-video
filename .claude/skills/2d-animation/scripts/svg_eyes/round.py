# round.py : far / bitten pupils -> one clean, slightly wobbly pen oval (outline read from the good part of the drawn pupil)
import cv2,numpy as np,re,sys,os
D=os.path.dirname(os.path.abspath(__file__)); R='public/hate/hc/'
for l in open(D+'/list.txt'):
    c,n,i=l.split(); s=open(f'{D}/bak/{c}-{n}e{i}.svg').read(); m=(cv2.imread(f'{D}/r/{c}-{n}e{i}.png',0)<128).astype('uint8')
    k=int(min(m.any(0).sum(),m.any(1).sum())*.62)|1; o=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k)))
    q,lab,st,_=cv2.connectedComponentsWithStats(o); o=(lab==1+np.argmax(st[1:,4])).astype('uint8')
    ys,xs=np.nonzero(o); cx,cy=xs.mean(),ys.mean(); w,v=np.linalg.eigh(np.cov(xs,ys)); a,b=2*np.sqrt(w[1]),2*np.sqrt(w[0]); th=np.arctan2(v[1,1],v[0,1]); 
    if a/b>1.75: b=a/1.75
    if a/b<1.28: a=b*1.28; th=np.pi/2 if abs(np.sin(th))<.8 else th
    a*=1.02;b*=1.02; rng=np.random.default_rng(len(l)*7+int(n)); ph=rng.uniform(0,6.28,3); P=[]
    for t in np.linspace(0,2*np.pi,24,endpoint=False):
        r=1+.012*np.sin(2*t+ph[0])+.010*np.sin(3*t+ph[1])+.006*np.sin(5*t+ph[2]); x,y=a*r*np.cos(t),b*r*np.sin(t); P.append((4+(cx+x*np.cos(th)-y*np.sin(th))/4,4+(cy+x*np.sin(th)+y*np.cos(th))/4))
    N=len(P); d=f'M{P[0][0]:.1f},{P[0][1]:.1f}'
    for j in range(N):
        p0,p1,p2,p3=(np.array(P[(j+z)%N]) for z in(-1,0,1,2)); c1=p1+(p2-p0)/6; c2=p2-(p3-p1)/6; d+=f'C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}'
    hd=re.match(r'<svg[^>]*>',s).group(0).replace('<svg ','<svg overflow="visible" '); open(f'{R}{c}/h/{n}e{i}.svg','w').write(f'{hd}<path fill="#0e0c0c" d="{d}Z"/></svg>')
    print(c,n,i,f'{a/2:.0f}x{b/2:.0f} tilt {np.degrees(th):.0f} box {m.shape[1]//4}x{m.shape[0]//4}')
