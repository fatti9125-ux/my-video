"""Close the far (sliver) eye in blink frames where make_blinks only found one eye.
usage: blink_far.py <dir> <prefix>   e.g. public/tg2/vp/vd_tyler 0   |  public/tg2/rig/vp_vd_tyler/0 body
For each <prefix>_hN__blink.png (+ __fill variant): the near eye = dark pixels in the open file that are gone in
the blink; the sliver = a small dark component on the same row (area < 0.5 near eye, not the nose) -> painted skin,
plus a short closed-lid stroke."""
import sys, glob, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

d, pre = sys.argv[1:3]
for bf in sorted(glob.glob(f"{d}/{pre}_h*__blink.png")) + sorted(glob.glob(f"{d}/{pre}_h*__blink__fill.png")):
    of = bf.replace("__blink", "")
    if not os.path.exists(of):
        continue
    b = np.asarray(Image.open(bf).convert("RGBA")).copy()
    o = np.asarray(Image.open(of).convert("RGBA"))
    dk = lambda a: (a[..., 3] > 128) & (a[..., :3].max(2) < 90)
    gone = dk(o) & ~dk(b)
    gone = ndi.binary_opening(gone, iterations=2)
    lab, n = ndi.label(gone)
    if n == 0:
        print(bf, "no near eye"); continue
    sizes = ndi.sum(gone, lab, range(1, n + 1)); k = int(np.argmax(sizes)) + 1
    ys, xs = np.nonzero(lab == k); ey0, ey1 = ys.min(), ys.max(); eh = ey1 - ey0; ea = sizes[k - 1]
    ex1 = xs.max()
    lb, m = ndi.label(dk(b))
    best = None
    objs = ndi.find_objects(lb)
    for i, s in enumerate(objs):
        h = s[0].stop - s[0].start; w = s[1].stop - s[1].start
        cy = (s[0].start + s[0].stop) / 2; cx = (s[1].start + s[1].stop) / 2
        area = (lb[s] == i + 1).sum()
        if cx <= ex1 or area > 2.5 * ea or w > 1.5 * eh or area < 0.02 * ea:
            continue
        if not (ey0 - 0.3 * eh <= cy <= ey1 + 0.3 * eh) or h > 1.6 * eh:
            continue
        if best is None or abs(cy - (ey0 + ey1) / 2) < abs(best[1] - (ey0 + ey1) / 2):
            best = (i + 1, cy, s)
    if best is None:
        print(bf, "no sliver"); continue
    i, cy, s = best
    mask = ndi.binary_dilation(lb == i, iterations=4)
    ring = ndi.binary_dilation(mask, iterations=6) & ~mask & (b[..., 3] > 200) & ~dk(b)
    col = np.median(b[ring][:, :3], axis=0).astype(np.uint8)
    b[mask, :3] = col
    # closed lid: short dark stroke across the lower part of the sliver box
    w = s[1].stop - s[1].start; cx = (s[1].start + s[1].stop) / 2
    y = int(s[0].start + 0.6 * (s[0].stop - s[0].start))
    hl = max(0.8 * w + 4, 0.22 * eh); t = max(5, 0.3 * eh)
    yy, xx = np.mgrid[0:b.shape[0], 0:b.shape[1]]
    u = (xx - cx) / hl
    curve = y + 0.25 * hl * (1 - u ** 2)          # lid sags in the middle like the near eye's
    lid = (np.abs(u) <= 1) & (np.abs(yy - curve) <= t / 2)
    b[lid, :3] = 20; b[lid, 3] = 255
    Image.fromarray(b, "RGBA").save(bf)
    print(bf, "closed sliver at", s[1].start, int(cy))
