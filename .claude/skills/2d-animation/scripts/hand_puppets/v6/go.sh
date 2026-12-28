# go.sh <name> <chars..>: build 3 at a time, montage dbg sheets
n=$1; shift; printf '%s\n' "$@" | xargs -P 3 -I{} sh -c 'timeout 90 python3 build.py up spec.json out meta dbg {} 2>&1 | grep -v "^  coat" | tail -3'
python3 - "$n" "$@" <<'P'
import sys; from PIL import Image
fs=[Image.open(f'dbg/{c.split(":")[-1]}.png') for c in sys.argv[2:]]
W=max(f.width for f in fs); o=Image.new('RGB',(W,sum(f.height+6 for f in fs)),'white'); y=0
for f in fs: o.paste(f,(0,y)); y+=f.height+6
o.save(f's/{sys.argv[1]}.png'); print(o.size)
P
python3 tz.py s/$n.t.png $(for a in "$@"; do echo ${a##*:}; done)
