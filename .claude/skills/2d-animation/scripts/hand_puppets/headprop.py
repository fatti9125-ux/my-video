"""headprop.py <pz dir> <public hc dir>: the head cut follows the face outline and can chop a prop held in the mouth (a cigar).
Gives the prop back from the sheet drawing: every pixel inside a capsule (x0,y0 -> x1,y1, radius) comes from the source again. Run after sheet_heads.py."""
import sys, numpy as np
from PIL import Image
CAP = {"John_Nance_Garner": {"3": (550, 565, 683, 650, 40), "4": (645, 575, 775, 628, 40), "5": (595, 585, 735, 658, 42), "6": (605, 575, 740, 655, 42)}}
for c, hs in CAP.items():
    for n, (x0, y0, x1, y1, r) in hs.items():
        s = np.asarray(Image.open(f"{sys.argv[1]}/{c}/{n}.png").convert("RGBA")).copy(); f = f"{sys.argv[2]}/{c}/h/{n}.webp"
        h = np.asarray(Image.open(f).convert("RGBA")).copy(); assert s.shape == h.shape
        yy, xx = np.mgrid[:h.shape[0], :h.shape[1]]; t = np.clip(((xx - x0) * (x1 - x0) + (yy - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1)
        m = (np.hypot(xx - x0 - t * (x1 - x0), yy - y0 - t * (y1 - y0)) <= r) & (s[..., 3] > h[..., 3])
        h[m] = s[m]; Image.fromarray(h).save(f, quality=95, method=6, exact=True); print(c, n, int(m.sum()))
