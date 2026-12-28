# elbows just outside the coat, for arms folded in front of it
import json,os,numpy as np; from PIL import Image
R='/home/user/my-video/'; F=R+'src/HATE/chars.json'; o=json.load(open(F)); n=0
for c,m in o.items():
    if not m.get('v5'): continue
    p=m['poses']['0']; b=p['body']; a=np.array(Image.open(f"{R}public/{b['f']}" if os.path.exists(f"{R}public/{b['f']}") else f"{R}public/hate/hc/{c}/{b['f']}").convert('RGBA'))[...,3]>120; k=b['w']/a.shape[1]
    for l in p['limbs']:
        if l['kind']!='arm': continue
        s=l.get('sh') or l['pivot']; rch=(l.get('T') or 265)-46; up=.47*rch; sg=-1 if l['side']=='L' else 1; y=min(s[1]+up*.9,p['hem']-26); xs=[]
        for d in range(-22,24,4):
            r=int((y+d-b['y'])/k)
            if 0<=r<a.shape[0] and a[r].any(): q=np.nonzero(a[r])[0]; xs.append((q.min() if sg<0 else q.max())*k+b['x'])
        e=(min(xs) if sg<0 else max(xs)) if xs else s[0]
        # a sword or bag on the hip does not move the elbow
        e=min(e,s[0]+70) if sg>0 else max(e,s[0]-70)
        l['el']=[round(e+sg*9,1),round(y,1)]; l['eh']=[round(e+sg*22,1),round(y-6,1)]; n+=1
json.dump(o,open(F+'.t','w'),separators=(',',':')); os.replace(F+'.t',F); print(n,'elbows')
