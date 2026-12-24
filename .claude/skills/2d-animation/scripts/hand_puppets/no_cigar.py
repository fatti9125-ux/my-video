"""no_cigar.py <pristine h dir> <out h dir>: takes the cigar out of John Nance Garner's heads (it read as a brown stick glued to his mouth).
Skin is refilled, the jaw line it crossed is redrawn along the jaw's own curve, everything outside the face goes transparent."""
import sys, os, cv2, numpy as np
from PIL import Image
src, out = sys.argv[1:3]
CIG = {"3": (545, 565, 690, 655), "4": (630, 570, 790, 632), "5": (585, 575, 748, 665), "6": (590, 568, 755, 665)}; MOUTH = {"3": (456, 580), "4": (504, 590), "5": (462, 608), "6": (476, 612)}
def load(n): return np.asarray(Image.open(f"{src}/{n}.webp").convert("RGBA")).astype(np.float32).copy()
def save(a, n): Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(f"{out}/{n}.webp", quality=96, method=6, exact=True)
def refill(rgb, m, ok, s=22):
    """skin under a mask = smooth average of the clean skin round it, with paper grain back on"""
    w = (ok & ~m).astype(np.float32); k = lambda x: cv2.GaussianBlur(x, (0, 0), s); f = np.dstack([k(rgb[..., i] * w) for i in range(3)]) / (k(w)[..., None] + 1e-4)
    g = cv2.GaussianBlur(np.random.default_rng(3).normal(0, 3, rgb.shape[:2]).astype(np.float32), (0, 0), 1.2); return f + g[..., None]
def skin(a): return (a[..., 3] > 250) & (a[..., 0] > 225) & (a[..., 0] - a[..., 2] > 60)
for n, (x0, y0, x1, y1) in CIG.items():
    a = load(n); H, W = a.shape[:2]; yy, xx = np.mgrid[:H, :W].astype(np.float32)
    t = np.clip(((xx - x0) * (x1 - x0) + (yy - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2), 0, 1); m = np.hypot(xx - x0 - t * (x1 - x0), yy - y0 - t * (y1 - y0)) <= 42 + 8 * t
    lb = cv2.connectedComponents(((a[..., :3].sum(2) < 240) & (a[..., 3] > 150)).astype(np.uint8))[1]; mx, my = MOUTH[n]; ids = np.unique(lb[my - 25:my + 25, mx - 25:mx + 25]); ids = [i for i in ids if i and (lb == i).sum() < 20000]
    m &= cv2.dilate(np.isin(lb, ids).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))) == 0    # the mouth itself stays as drawn
    ink = (a[..., 3] > 150) & (a[..., :3].sum(2) < 190); cx, cy = W * 0.52, 440.0; th = np.arctan2(yy - cy, xx - cx); rr = np.hypot(xx - cx, yy - cy)
    T, C, WD = [], [], []
    for d in np.arange(16, 88, 0.5):                                             # the jaw ink along rays right-down from the face centre
        q = np.radians(d); r = np.arange(200, 420, 0.5); X, Y = (cx + r * np.cos(q)).astype(int), (cy + r * np.sin(q)).astype(int); g = (X < W) & (Y < H); X, Y, r = X[g], Y[g], r[g]
        if m[Y, X].any() and m[Y, X][ink[Y, X]].any(): continue
        i = np.flatnonzero(ink[Y, X])
        if len(i) < 8: continue
        e = i[-1]; s = e
        while s > 0 and ink[Y[s - 1], X[s - 1]]: s -= 1
        w = r[e] - r[s]
        if 10 < w < 40: T.append(q); C.append((r[e] + r[s]) / 2); WD.append(w)
    T, C, wd = np.array(T), np.array(C), float(np.median(WD))
    gap = np.unique(np.degrees(th[m & (np.abs(rr - np.median(C)) < 40)]).round()); lo, hi = np.radians(gap.min() - 1), np.radians(gap.max() + 1)
    near = (T > lo - 0.32) & (T < hi + 0.38); p = np.polyfit(T[near], C[near], 3); res = np.abs(np.polyval(p, T[near]) - C[near]); near2 = res < 7; p = np.polyfit(T[near][near2], C[near][near2], 3)
    jr = np.polyval(p, np.clip(th, lo - 0.3, hi + 0.35)); d = rr - jr
    fill = refill(a[..., :3], cv2.dilate(m.astype(np.uint8), np.ones((9, 9))) > 0, skin(a))
    cov = np.clip(wd / 2 + 0.7 - np.abs(d), 0, 1.4) / 1.4; ins = d < 0; soft = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.5)[..., None]
    new = np.zeros_like(a); new[..., :3] = fill * (1 - cov[..., None]) + 8 * cov[..., None]; new[~ins, :3] = 8; new[..., 3] = np.where(ins, 255, 255 * cov)
    a = a * (1 - soft) + new * soft
    if n == "3":                                                                  # grey smudge on the cheek crease
        z = (xx > 335) & (xx < 415) & (yy > 500) & (yy < 545) & (a[..., :3].sum(2) > 330) & (a[..., 0] - a[..., 2] < 75); z = cv2.dilate(z.astype(np.uint8), np.ones((5, 5))) > 0; z &= a[..., :3].sum(2) > 300
        g = refill(a[..., :3], z, skin(a), 14); a[z, :3] = g[z]
    save(a, n); print(n, "jaw width %.1f" % wd, "gap deg", gap.min(), gap.max(), "fit", len(T[near]))
for n in ("4c", "4m", "5c", "5m"):                                                # mouth patches: the cigar's tip (4) and the open mouth's teeth left above a shut mouth
    a = load(n); H, W = a.shape[:2]; yy, xx = np.mgrid[:H, :W]; m = (xx > 228) & (yy > 45) & (yy < 145) if n[0] == "4" else np.zeros((H, W), bool)
    m |= cv2.dilate(((a[..., 2] > 190) & (a[..., 3] > 200) & (yy < 70)).astype(np.uint8), np.ones((9, 9))) > 0; m &= a[..., :3].sum(2) > 330 if n[0] == "5" else True
    f = refill(a[..., :3], m, (a[..., 0] > 225) & (a[..., 2] < 185), 12); s = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.6)[..., None]; a[..., :3] = a[..., :3] * (1 - s) + f * s; save(a, n)
