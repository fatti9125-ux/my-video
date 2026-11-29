#!/bin/bash
# HD copies of character art for 4K: every PNG under public/tg2/vp/<prefix>* and public/tg2/rig/vp_<prefix>*
# -> public/tg2/hd/<same path> at 2x via crisp_up.py, then public/tg2/hd/manifest.json (Kit.SImg swaps to the
# HD file when listed; the originals stay the pixel reference for head_fit/head_less/autorig).
# usage: hd_chars.sh <prefix e.g. wh_> [jobs]   (repo root)
P=${1:-wh_}; J=${2:-4}; D=$(cd "$(dirname "$0")" && pwd)
find public/tg2/vp -path "public/tg2/vp/${P}*" -name "*.png" > /tmp/hd_list.txt
find public/tg2/rig -path "public/tg2/rig/vp_${P}*" -name "*.png" >> /tmp/hd_list.txt
todo() { while read f; do o="public/tg2/hd/${f#public/tg2/}"; [ -f "$o" ] && [ "$o" -nt "$f" ] || echo "$f"; done < /tmp/hd_list.txt; }
todo | xargs -P "$J" -I{} sh -c 'o="public/tg2/hd/$(echo {} | sed "s|^public/tg2/||")"; mkdir -p "$(dirname "$o")"; python3 -I '"$D"'/crisp_up.py "{}" "$o" 2 >/dev/null || echo "FAIL {}"'
python3 -c "
import os,json
m=sorted(os.path.relpath(os.path.join(r,f),'public/tg2/hd') for r,_,fs in os.walk('public/tg2/hd') for f in fs if f.endswith('.png'))
json.dump(m,open('src/Thanksgiving3/hd_manifest.json','w'),separators=(',',':'));print(len(m),'hd files')"
