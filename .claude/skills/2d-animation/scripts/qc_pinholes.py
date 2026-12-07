"""count / fill tiny enclosed transparent pinholes (<= MAXA px) in RGBA PNGs. usage: pinholes.py [--fix] files..."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
fix = "--fix" in sys.argv; MAXA = 40
tot = 0
for p in [a for a in sys.argv[1:] if a != "--fix"]:
    im = np.array(Image.open(p).convert("RGBA"))
    op = im[..., 3] > 127
    holes = nd.binary_fill_holes(op) & ~op
    hl, n = nd.label(holes)
    if not n: continue
    sz = nd.sum(holes, hl, range(1, n + 1))
    small = np.isin(hl, 1 + np.nonzero(sz <= MAXA)[0])
    k = int((sz <= MAXA).sum())
    if not k: continue
    tot += k
    print(f"{p}: {k} pinholes (max {int(sz[sz <= MAXA].max())} px)")
    if fix:
        _, (iy, ix) = nd.distance_transform_edt(~op, return_indices=True)
        im[small, :3] = im[iy, ix, :3][small]; im[small, 3] = 255
        Image.fromarray(im).save(p)
print("total", tot)
