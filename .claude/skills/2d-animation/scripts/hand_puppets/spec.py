import json,sys
S='/tmp/claude-0/s/292015019286/scratchpad/hand/hd/'; au=json.load(open(S+'auto.json'))
FIX=json.load(open(S+'fix.json'))
o={}
for c,h in au.items():
    f={}; fx=FIX.get(c,{})
    for n in [q for q in h if not fx.get("face") or q in fx["face"]]:
        q=dict(h[n]); q.update(fx.get('face',{}).get(n,{})); q={k:v for k,v in q.items() if v is not None}
        if 'open' not in q: q['open']=0
        f[n]=q
    o[c]={"heads":fx.get('heads',{"n":3,"happy":4,"angry":5,"worried":6}),"face":f,"donor":fx.get('donor',{}),"poses":fx.get('poses',{"0":{},"1":{},"2":{"rot":1}})}
    for k in ('src','bust','hm'):
        if k in fx: o[c][k]=fx[k]
json.dump(o,open(S+'spec.json','w'))
