import re,json,sys
d=json.load(open('/home/user/my-video/src/WW/ep/wwf.json')); W={}
for w,l,t in d['words']: W.setdefault(l,[]).append(w)
import glob,os
SF={os.path.basename(x)[:-4] for x in glob.glob('/home/user/my-video/public/tg2/sfx/*.wav')}; PR=json.load(open('/home/user/my-video/src/HATE/props.json'))
bad=0
for f in sys.argv[1:]:
    t=open(f'/home/user/my-video/src/WW/{f}.tsx').read()
    for m in re.finditer(r'(?:\bw\(|\[)(\d+), "([^"]*)"(?:, (\d+)[\)\]])?',t):
        l,w,n=int(m[1]),m[2],int(m[3] or 0)
        if l not in W or w=='' or m[0][0]=='[' and not (re.match(r'\[\d+, "[^"]*", "[a-z_]+", [\d.]+',t[m.start():]) or re.match(r'\[\d+, "[^"]*"(, \d+)?\]',t[m.start():]) and t[max(0,m.start()-3):m.start()]=='sh('): 
            pass
        else:
            h=[x for x in W[l] if x.startswith(w)]
            if len(h)<=n: bad+=1; print(f,l,w,n,W[l])
    for m in re.finditer(r'\[\d+, "[^"]*", "([a-z_]+)", 0?\.',t):
        if m[1] not in SF: bad+=1; print('sfx',m[1])
    for m in re.finditer(r'<PrB? [^>]*?n="([^"]+)"',t):
        if m[1] not in PR: bad+=1; print('prop',m[1])
print('bad',bad)
