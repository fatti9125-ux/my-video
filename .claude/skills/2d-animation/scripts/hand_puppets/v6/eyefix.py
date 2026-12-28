# eyefix.py : the drawn far eye overlaps the nose / brow line on some heads. Give the line back to the face, and the eye its own full oval, so a glance never tears the line.
import json,math
import numpy as np, cv2
from PIL import Image,ImageDraw
R='public/hate/hc/'; J='src/HATE/chars.json'; raw=open(J).read(); C=json.loads(raw)
def q(p0,c,p1,n=12): return [((1-t)**2*p0[0]+2*t*(1-t)*c[0]+t*t*p1[0],(1-t)**2*p0[1]+2*t*(1-t)*c[1]+t*t*p1[1]) for t in [i/n for i in range(n+1)]]
F={ # head: ink = polygons given back to the lines, wipe = leftovers turned to skin, eye = {i:(cx,cy,a,b,tilt)}
 'George_Washington_1755:4':dict(ink=[[(712,517),(714.5,521),(721.5,530),(728.5,541),(722,541),(708,519)]],eye={1:(735,505.5,19,29.5,0)}),
 'George_Washington_1755:5':dict(ink=[q((668,447),(688,461),(709,496))+[(684,493),(676,479),(668,467.6)]],eye={1:(700.8,451.5,19.8,33.3,10)}),
 'George_Washington_1755:6':dict(ink=[[(701,516),(705.7,521.5),(711.5,529),(716.5,537),(711,540),(700,522)]],eye={1:(724.8,507.7,19.5,27.2,0)}),
 'George_Washington_1776:4':dict(wipe=[[(757,519),(766,511),(769,505),(772,508),(766,517),(758,523)]],ink=[[(586,466),(631,466),(630,481.4),(608,480.4),(589,479.4)],[(729,460),(733,455),(765,452),(768,462.6),(764.6,463.3),(748,466.8),(731,471.2),(729,471.5)],[(724,490),(730,496.5),(738.5,507),(745.5,519.5),(741,522),(724,500)]],eye={1:(751.5,487,20.2,30,0)}),
 'George_Washington_1776:5':dict(ink=[q((711,423.6),(734,438.8),(756,472.5))+[(737,479),(723,458.5),(711,443.5)]],eye={1:(743,428,19.9,33.6,8)}),
 'Ulysses_S_Grant_1861:6':dict(ink=[[(473,380),(506,380),(505,391.6),(475,389.3)],[(645,370),(676,366),(675,373),(647,378.6)]],eye={}),
 'Andrew_Jackson_1815:4':dict(wipe=[[(508,562),(521,563),(522,570),(512,578),(507,572)],[(545,567),(554,568),(553,573),(544,573)],[(679,554),(688,562),(692,585),(691,605),(684,616),(675,618),(671,613),(681,600),(683,585),(676,566),(671,558)]],ink=[[(515,550),(552,553),(550,565.3),(534,563.5),(517,561)],[(645,552),(668,545),(679,545),(678,552.2),(664,557),(650,561.6)],q((641,581.5),(655,597),(664,618.5))+[(655,618),(636,585)]],eye={1:(665.7,585.6,19.5,28,0)}),
 'Andrew_Jackson_1815:5':dict(wipe=[[(739,545),(742,530),(749,503),(755,505),(751,530),(745,545)],[(705,499),(707,480),(718,468),(722,474),(715,485),(711,499)],[(600,579),(602,571),(612,555),(620,553),(620,567),(606,581)]],ink=[q((705,504),(723,521),(742,547))+[(735,550),(717,538),(706,523)]],eye={}),
 'Edward_Braddock:4':dict(ink=[q((710,356.3),(732,360.8),(751,372))+q((740,382.5),(727,375),(715,369))],eye={1:(733.5,337.5,20.6,39.7,2)}),
 'Edward_Braddock:5':dict(wipe=[[(625,277),(627,268),(637,257),(642,261),(633,272),(629,279)]],ink=[[(630,332.8),(646,335.2),(662,340.6),(656,345),(643,343),(632,338)]],eye={1:(648,300.5,20.8,40.5,10)}),
 'King_George_II:4':dict(ink=[[(692,331),(703,336.6),(713,344),(706,344),(694,336)]],eye={1:(708.4,305.5,18.8,34.6,2)}),
 'King_George_II:5':dict(wipe=[[(576,295),(583,283),(588,270),(593,273),(589,287),(581,297)],[(474,326),(477,318),(488,304),(496,300),(493,314),(483,328)],[(546,239),(553,227),(558,230),(551,243)]],ink=[[(553,289.3),(565,291),(580,296),(573,299),(560,296)]],eye={1:(567,259.5,17.5,35.5,12)}),
 'French_Regular_1755:5':dict(ink=[[(666,421.3),(673,429.2),(682,439.6),(676,442),(666,430)]],eye={1:(686.4,413.8,15.4,23,0)}),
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
