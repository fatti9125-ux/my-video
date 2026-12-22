import json
S='/tmp/claude-0/s/292015019286/scratchpad/hate';F='/home/user/my-video/src/HATE/chars.json';o=json.load(open(F))
for c in o:
    m=json.load(open(f'{S}/hd/meta/{c}.json')); o[c]['heads']=m['heads']; o[c]['exp']=m['exp']
    for p,d in o[c]['poses'].items(): d['fit']=m['poses'][p]['fit']; d['chin']=m['poses'][p]['chin']
json.dump(o,open(F,'w'),separators=(',',':'))
