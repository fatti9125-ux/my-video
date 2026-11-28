"""Remove the small caption text ("Front (neutral)", "Speaking (AH)" ...) that generated sheets print under
each drawing, so sheet_detect.py does not merge it into the parts. Text = a horizontal row of >=3 small
glyph components (height <= 24 px) with centres within 6 px and gaps <= 16 px, row width >= 34 px.
Eyes, brows and buttons never form such a row inside a drawing.
Usage: python3 -I sheet_strip_labels.py <sheet.png> <out.png> [--check vis.png]"""
import sys
import numpy as np
from PIL import Image
import scipy.ndimage as nd

src, dst = sys.argv[1], sys.argv[2]
im = np.array(Image.open(src).convert("RGBA"))
core = im[..., 3] >= 60
lab, n = nd.label(core)
objs = nd.find_objects(lab)
small = []
for i, sl in enumerate(objs, 1):
    h = sl[0].stop - sl[0].start; w = sl[1].stop - sl[1].start
    if h <= 24 and w <= 40:
        small.append((i, (sl[0].start + sl[0].stop) / 2, sl[1].start, sl[1].stop, sl[0].start, sl[0].stop))
small.sort(key=lambda c: (round(c[1] / 6), c[2]))
kill = set()
used = set()
for a in range(len(small)):
    if small[a][0] in used: continue
    row = [small[a]]
    for b in range(len(small)):
        c = small[b]
        if c[0] in used or c is small[a]: continue
        last = row[-1]
        if abs(c[1] - row[0][1]) <= 6 and 0 <= c[2] - last[3] <= 16 and c[2] > last[2]:
            row.append(c)
    # extend greedily left-to-right only; accept text-like rows
    if len(row) >= 3 and row[-1][3] - row[0][2] >= 24:
        for c in row: kill.add(c[0]); used.add(c[0])
        # every other small glyph (i-dots, descenders, letters split differently) inside the row's band
        y0 = min(c[4] for c in row) - 5; y1 = max(c[5] for c in row) + 5
        x0 = row[0][2] - 22; x1 = row[-1][3] + 22
        for c in small:
            if c[4] >= y0 and c[5] <= y1 and c[2] >= x0 and c[3] <= x1: kill.add(c[0]); used.add(c[0])
# label rows on a sheet share a height band (all captions of one sheet row): any small glyph left inside a
# band ("rm", "Sh", "(ne" where the word split into short pieces) is label text too
bands = []
for c in small:
    if c[0] in kill: bands.append((c[4] - 3, c[5] + 3))
for c in small:
    if c[0] in kill: continue
    if sum(1 for b in bands if c[4] >= b[0] and c[5] <= b[1]) >= 3: kill.add(c[0])
mask = np.isin(lab, list(kill))
mask = nd.binary_dilation(mask, iterations=2)
out = im.copy(); out[mask, 3] = 0
Image.fromarray(out).save(dst)
if "--check" in sys.argv:
    vis = im.copy(); vis[mask] = [255, 0, 0, 255]
    bg = Image.new("RGBA", (im.shape[1], im.shape[0]), (230, 230, 230, 255)); bg.alpha_composite(Image.fromarray(vis))
    bg.convert("RGB").save(sys.argv[sys.argv.index("--check") + 1])
print(src.split("/")[-1], "text components removed:", len(kill))
