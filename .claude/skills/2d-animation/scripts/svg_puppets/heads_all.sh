S=/tmp/claude-0/s/292015019286/scratchpad/hate; cd /home/user/my-video; export LIMBS=$S/meta OMP_NUM_THREADS=1
L="$*"; [ -z "$L" ] && L=$(python3 -c "import json;print(' '.join(json.load(open('$S/hd/spec.json'))))")
echo $L | tr ' ' '\n' | xargs -P4 -I{} sh -c "python3 .claude/skills/2d-animation/scripts/sheet_heads.py $S/pz $S/hd/spec.json public hate/ch $S/hd/meta $S/hd/dbg {} > $S/hd/dbg/{}.log 2>&1 || (echo FAIL {}; tail -4 $S/hd/dbg/{}.log)"
python3 - $L <<'P'
from PIL import Image
import sys
D='/tmp/claude-0/s/292015019286/scratchpad/hate/hd/';N=sys.argv[1:]
for suf,k in (('h',4),('p',3)):
    for i in range(0,len(N),k):
        ims=[Image.open(f'{D}dbg/{n}.{suf}.png') for n in N[i:i+k]];W=2400;ims=[m.resize((W,round(m.height*W/m.width)),3) for m in ims]
        o=Image.new('RGB',(W,sum(m.height for m in ims)));y=0
        for m in ims:o.paste(m,(0,y));y+=m.height
        o.save(f'{D}{suf.upper()}{i//k}.png')
P
