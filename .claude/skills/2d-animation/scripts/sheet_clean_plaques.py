"""Second-pass caption cleaner for the AJ sheets (after sheet_strip_labels.py).
1. Plaque captions: cream rounded rectangles with an ink outline and text (one opaque component each):
   bbox h<=75 & w/h>=1.5 (or the title plaque: w/h>=2.5, h<=170), fill ratio >=0.80, mostly cream -> removed.
2. Leftover caption glyphs ("BOO", parentheses, digits) inside the height band of removed caption text:
   small components (h<=42, w<=60) whose box lies inside a removed text row band (+-8 px y, +-70 px x).
Usage: python3 -I sheet_clean_plaques.py <orig.png> <stripped.png> <out.png> <vis.png>"""
import sys
import numpy as np
from PIL import Image
import scipy.ndimage as nd

orig, strip, dst, vis = sys.argv[1:5]
O = np.array(Image.open(orig).convert("RGBA"))
im = np.array(Image.open(strip).convert("RGBA"))
removed = (O[..., 3] >= 60) & (im[..., 3] < 60)
core = im[..., 3] >= 60
lab, n = nd.label(core)
objs = nd.find_objects(lab)
kill = np.zeros(core.shape, bool)
plaques = []
for i, sl in enumerate(objs, 1):
    h = sl[0].stop - sl[0].start; w = sl[1].stop - sl[1].start
    m = lab[sl] == i
    fill = m.sum() / (h * w)
    ok = (h <= 75 and w / h >= 1.5) or (h <= 210 and w / h >= 2.5)
    if not ok or fill < 0.80 or h < 20: continue
    px = im[sl][m][:, :3].astype(int)
    cream = ((px[:, 0] > 200) & (px[:, 1] > 175) & (px[:, 2] > 130) & (px[:, 0] >= px[:, 2])).mean()
    if cream < 0.45: continue
    plaques.append((sl[1].start, sl[0].start, w, h, round(fill, 2), round(cream, 2)))
    kill[sl] |= m
# plaques touching a drawing (Cannon): a cream, text-holed, wide rectangle at the BOTTOM of a bigger component
if plaques:
    for i, sl in enumerate(objs, 1):
        m = lab[sl] == i
        if kill[sl][m].any() or m.sum() < 5000: continue
        px = im[sl].astype(int)
        cr = m & (px[..., 0] > 200) & (px[..., 1] > 175) & (px[..., 2] > 130) & (px[..., 0] >= px[..., 2])
        cl, cn = nd.label(cr)
        for j, s2 in enumerate(nd.find_objects(cl), 1):
            h = s2[0].stop - s2[0].start; w = s2[1].stop - s2[1].start
            if not (18 <= h <= 70 and w / h >= 1.8): continue
            if m.shape[0] - s2[0].stop > 14: continue            # must sit at the component's bottom
            inner = nd.binary_fill_holes(cl[s2] == j)
            if inner.sum() / (h * w) < 0.85: continue
            full = np.zeros(m.shape, bool); full[s2] = inner
            full = nd.binary_dilation(full, iterations=7) & m
            kill[sl] |= full
            plaques.append(("touching", sl[1].start + s2[1].start, sl[0].start + s2[0].start, w, h))
# caption bands from text removed by sheet_strip_labels
rl, rn = nd.label(nd.binary_dilation(removed, iterations=6))
bands = [(sl[0].start - 8, sl[0].stop + 8, sl[1].start - 70, sl[1].stop + 70) for sl in nd.find_objects(rl)]
for i, sl in enumerate(objs, 1):
    h = sl[0].stop - sl[0].start; w = sl[1].stop - sl[1].start
    if h > 42 or w > 60: continue
    for y0, y1, x0, x1 in bands:
        if sl[0].start >= y0 and sl[0].stop <= y1 and sl[1].start >= x0 and sl[1].stop <= x1:
            kill[sl] |= lab[sl] == i; break
kill = nd.binary_dilation(kill, iterations=2)
out = im.copy(); out[kill, 3] = 0
# crumbs left at a removed plaque's edge (outline slivers) -> removed too
ol, on = nd.label(out[..., 3] >= 60); near = nd.binary_dilation(kill, iterations=10)
for i, sl in enumerate(nd.find_objects(ol), 1):
    mm = ol[sl] == i
    if mm.sum() < 300 and (near[sl] & mm).any(): out[sl][mm, 3] = 0; kill[sl] |= mm
Image.fromarray(out).save(dst)
v = O.copy(); v[kill | removed] = [255, 0, 0, 255]
bg = Image.new("RGBA", (O.shape[1], O.shape[0]), (40, 140, 60, 255)); bg.alpha_composite(Image.fromarray(v))
bg.convert("RGB").save(vis)
print(orig.split("/")[-1], "plaques", len(plaques), plaques[:3])
