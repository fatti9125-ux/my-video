#!/bin/bash
# Vector-sharp copies of character art for 4K close-ups (vec_char.py: traced ink + traced silhouette over a smooth
# fill bitmap). Every PNG under public/tg2/vp/<prefix>* and public/tg2/rig/vp_<prefix>* -> public/tg2/vec/<same
# path>.svg, then src/Thanksgiving3/vec_manifest.json (Kit.SImg prefers the vector copy over the HD/plain PNG).
# usage: vec_chars.sh <prefix e.g. aj2_> [jobs]   (repo root; re-run after any sprite/rig/head change: only stale
# files are redone)
P=${1:-aj2_}; J=${2:-4}; D=$(cd "$(dirname "$0")" && pwd)
L=$(mktemp)
find public/tg2/vp -path "public/tg2/vp/${P}*" -name "*.png" > $L
find public/tg2/rig -path "public/tg2/rig/vp_${P}*" -name "*.png" >> $L
while read f; do o="public/tg2/vec/${f#public/tg2/}"; o="${o%.png}.svg"; [ -f "$o" ] && [ "$o" -nt "$f" ] || echo "$f"; done < $L \
 | xargs -P "$J" -I{} sh -c 'r=$(echo {} | sed "s|^public/tg2/||; s|\.png$|.svg|"); python3 -I '"$D"'/vec_char.py "{}" "public/tg2/vec/$r" || echo "FAIL {}"'
rm -f $L
python3 -c "
import os,json
m=sorted(os.path.relpath(os.path.join(r,f),'public/tg2/vec')[:-4]+'.png' for r,_,fs in os.walk('public/tg2/vec') for f in fs if f.endswith('.svg'))
m=[x for x in m if os.path.exists('public/tg2/'+x)]
json.dump(m,open('src/Thanksgiving3/vec_manifest.json','w'),separators=(',',':'));print(len(m),'vector files')"
