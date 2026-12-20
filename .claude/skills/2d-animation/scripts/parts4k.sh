#!/bin/bash
# 4K delivery of a film made in parts, one part after another, resumable.
# Run from the repo root, detached:  PREFIX=USDPart NAME=USD OUTDIR=out/usd4k PARTS="1 2 3 4 5" \
#   nohup setsid bash .claude/skills/2d-animation/scripts/parts4k.sh > out/usd4k/run.log 2>&1 &
# Each part: render_chunks.mjs (600-frame chunks in 150-frame pieces, fresh browser per piece, High@5.1 yuv420p,
# maxrate 9 Mbps -> ~270 MiB per 5-min part) -> concat -c copy -> loudnorm -16 LUFS AAC -> <NAME>_Part<P>_4K.mp4.
# Re-render ONE chunk after a fix: move <OUTDIR>/p<P>/chunks/e00K.mp4 to p<P>/old/, then ONLY=K PARTS=<P> (same command).
set -o pipefail
: "${PREFIX:?comp id prefix, e.g. USDPart}" "${NAME:?file name prefix}" "${OUTDIR:?output dir}"
cp .claude/skills/2d-animation/scripts/render_chunks.mjs _rchunks.mjs
for P in ${PARTS:-1}; do
  O=$OUTDIR/p$P
  for try in 1 2 3 4; do
    COMP=$PREFIX$P OUT=$O SUB=${SUB:-150} CONC=${CONC:-3} MAXR=${MAXR:-9000k} BUFS=${BUFS:-18000k} node _rchunks.mjs && break
    echo "retry P$P $try"
    ls -dt /tmp/remotion-webpack-bundle-* 2>/dev/null | tail -n +2 | xargs -r rm -rf
  done
  ls $O/chunks/e*.mp4 | sed "s|^|file '$PWD/|; s|$|'|" > $O/vlist.txt
  ffmpeg -y -loglevel error -f concat -safe 0 -i $O/vlist.txt -c copy $O/video.mp4 &&
  ffmpeg -y -loglevel error -i $O/video.mp4 -i $O/audio.wav -map 0:v -map 1:a -c:v copy \
    -af loudnorm=I=-16:TP=-1.5:LRA=9 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart \
    $OUTDIR/${NAME}_Part${P}_4K.mp4 && echo "DONE P$P"
done
echo ALLDONE
