import json,sys
S='/tmp/claude-0/s/292015019286/scratchpad/hand/';F='/home/user/my-video/src/HATE/chars.json';o=json.load(open(F))
for c in sys.argv[1:]:
    m=json.load(open(f'{S}hd/meta/{c}.json')); o[c]={'heads':m['heads'],'exp':m['exp'],'ext':'webp','poses':{}}
    for p in m['poses']:
        d=json.load(open(f'{S}meta/{c}.{p}.json')); d.pop('face',None); d['body']={'f':m['poses'][p]['torso'],'x':0,'y':0,'w':d['W'],'h':d['H']}; d['fit']=m['poses'][p]['fit']; d['chin']=m['poses'][p]['chin']; o[c]['poses'][p]=d
json.dump(o,open(F,'w'),separators=(',',':')); print({c:{p:[l['n'] for l in d['limbs']] for p,d in o[c]['poses'].items()} for c in sys.argv[1:]})
