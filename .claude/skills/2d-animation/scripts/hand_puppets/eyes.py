"""eye-acting sheet: every head in 6 states"""
import json,sys,os
from PIL import Image
D='/tmp/claude-0/s/292015019286/scratchpad/hand/';P='/home/user/my-video/public/hate/hc/'
def st(c,n,h,look=(0,0),sy=1,sx=1,brow=0,lid=0):
    L=lambda q:Image.open(f'{P}{c}/h/{n}{q}.webp').convert('RGBA'); o=Image.new('RGBA',(h['W'],h['H']),(190,60,90,255)); a=L(''); o.alpha_composite(a)
    if 'l' not in h: return o
    rm=h['room']
    for q in 'pq':
        if q in h: b=h[q]; o.alpha_composite(L(q),(b[0],max(0,b[1]+brow)))
    if lid and 'k' in h: o.alpha_composite(L('k'),(h['k'][0],h['k'][1])); return o
    for q in 'lr':
        b=h[q]; i=L(q); w,hh=max(2,round(b[2]*sx)),max(2,round(b[3]*sy)); i=i.resize((w,hh)); dx=look[0]*(rm[1] if look[0]>0 else rm[0]); dy=look[1]*(rm[3] if look[1]>0 else rm[2]); o.alpha_composite(i,(int(b[0]+(b[2]-w)/2+dx),int(b[1]+(b[3]-hh)*.6+dy)))
    return o
cs=sys.argv[2:]; rows=[]
for c in cs:
    m=json.load(open(f'{D}hd/meta/{c}.json'))
    for n,h in m['heads'].items():
        print(c,n,{k:h.get(k) for k in ('room',)},[k for k in 'lrpqk' if k in h],end='; ')
        S=[st(c,n,h),st(c,n,h,lid=1,brow=6,sy=.3),st(c,n,h,(1,0)),st(c,n,h,(-1,0)),st(c,n,h,sy=1.25,sx=1.2,brow=-24),st(c,n,h,sy=.6,brow=10)]
        for i in S:
            e=h['eyes']; y=(e[0][1]+e[1][1])/2; x=(e[0][0]+e[1][0])/2; s=h['H']/1000; rows.append(i.crop((int(x-250*s),int(y-230*s),int(x+250*s),int(y+200*s))).convert('RGB').resize((200,172)))
C=12; o=Image.new('RGB',(200*C,172*((len(rows)+C-1)//C)))
for k,i in enumerate(rows): o.paste(i,(k%C*200,k//C*172))
o.save(sys.argv[1])
