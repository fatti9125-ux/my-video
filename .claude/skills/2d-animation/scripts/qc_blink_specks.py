"""blink-only specks: a tiny isolated dark blob in a 0_h*__blink head that was part of a bigger pupil in the open head (an erase leftover). usage: qc_blink_specks.py [--fix] files"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
fix = sys.argv[1] == "--fix"; files = sys.argv[2:] if fix else sys.argv[1:]
L = np.array([.299, .587, .114])
for f in files:
    im = np.asarray(Image.open(f).convert("RGBA")).copy()
    ref = np.asarray(Image.open(f.replace("__blink", "")).convert("RGBA"))
    op = im[..., 3] > 200
    ink = op & ((im[..., :3].astype(np.float32) @ L) < 120)
    rink = (ref[..., 3] > 200) & ((ref[..., :3].astype(np.float32) @ L) < 120)
    lab, n = nd.label(ink, structure=np.ones((3, 3)))
    sl = nd.find_objects(lab); hits = []
    for i, s in enumerate(sl, 1):
        if s is None: continue
        y0, y1 = max(0, s[0].start - 6), s[0].stop + 6; x0, x1 = max(0, s[1].start - 6), s[1].stop + 6
        m = lab[y0:y1, x0:x1] == i
        if m.sum() >= 120: continue
        ring = nd.binary_dilation(m, iterations=4) & ~nd.binary_dilation(m, iterations=1)
        o = op[y0:y1, x0:x1]; k = ink[y0:y1, x0:x1]
        if not ((ring & o).sum() == ring.sum() and not (ring & k).any()): continue
        # a legit tick (ear, nostril) is the same small blob in the open head; a blink leftover is a piece of a pupil
        rl, _ = nd.label(rink[y0 - 0:y1, x0:x1] if False else rink[max(0, y0 - 40):y1 + 40, max(0, x0 - 40):x1 + 40], structure=np.ones((3, 3)))
        oy, ox = y0 - max(0, y0 - 40), x0 - max(0, x0 - 40)
        ids = np.unique(rl[oy:oy + m.shape[0], ox:ox + m.shape[1]][nd.binary_dilation(m, iterations=2)]); ids = ids[ids > 0]
        if not len(ids) or max((rl == j).sum() for j in ids) < 2.5 * m.sum(): continue
        hits.append(int(m.sum()))
        if fix:
            mm = nd.binary_dilation(m, iterations=2)
            sub = im[y0:y1, x0:x1]; sub[mm, :3] = np.median(sub[ring][:, :3], axis=0)
    if hits:
        print(f, hits)
        if fix: Image.fromarray(im).save(f)
