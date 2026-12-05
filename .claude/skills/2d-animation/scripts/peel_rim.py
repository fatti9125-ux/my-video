"""Remove the pale 'sticker' rim some packs draw around every character (the 8K Jackson pack: a 1-3 px light grey line
outside the ink outline). On dark backgrounds it showed as a white halo, and crisp_up turned it into a crisp light line
with hair-coloured flecks. Peels light pixels (min channel > 90) off the silhouette border, at most K passes, so it
stops at the ink outline; the remaining grey border pixels are recoloured to ink. Run on the base PNGs BEFORE hd_chars.sh.
usage: python3 -I peel_rim.py [K=3] <png> [<png> ...]"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
args = sys.argv[1:]
K = int(args.pop(0)) if args and args[0].isdigit() else 3
tot = 0
for f in args:
    a = np.array(Image.open(f).convert("RGBA")).astype(np.int16)
    n0 = 0
    for _ in range(K):
        al = a[..., 3] > 8
        border = al & nd.binary_dilation(~al)
        m = border & (a[..., :3].min(2) > 90)
        if not m.any(): break
        a[..., 3][m] = 0; n0 += int(m.sum())
    # what is left of the rim on the new border: grey anti-aliasing -> ink colour (keeps the outline's soft edge dark)
    al = a[..., 3] > 8
    border = al & nd.binary_dilation(~al)
    g = border & (a[..., :3].max(2) > 50) & (a[..., :3].min(2) <= 90)
    a[..., :3][g] = (22, 20, 20); n0 += int(g.sum())
    # specks of rim left as islands next to the outline
    lab, n = nd.label(a[..., 3] > 8)
    if n > 1:
        sz = nd.sum(np.ones(lab.shape), lab, range(1, n + 1))
        small = np.isin(lab, 1 + np.nonzero(sz < 25)[0])
        a[..., 3][small] = 0; n0 += int(small.sum())
    if n0:
        Image.fromarray(a.astype(np.uint8), "RGBA").save(f); tot += 1
print("peeled", tot, "of", len(args), "files")
