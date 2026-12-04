"""sheet_export_one.py with explicit part order, own-label cutting and splits (AJ sheets).
Same cut as sheet_export_one.py (alpha>=45 kept inside each part, 3x Lanczos, unsharp, alpha ramp, crop) and the
same merge into src/Thanksgiving3/vp_sprites.json (keys vp/<key>/<n>), but:
  - a part takes the dilated-core labels in its box EXCEPT labels that are another detected part (overlapping
    boxes used to pull a neighbouring pose/prop into the crop);
  - "split": one detected part holding several touching items is split into its items (core dilated 2 px,
    pieces < minpx core pixels go to the nearest big piece), numbered in x (or y) order;
  - "merge": extra detected parts (free ticks) joined to this one.
Spec (json): [{"p": 0}, {"p": 7, "split": "x"}, {"p": 6, "merge": [5]}, ...]  -> output numbers 0,1,2,... in order
Usage: python3 -I sheet_export_parts.py <clean.png> <parts.json> <spec.json> <key> <public>"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
import scipy.ndimage as nd

sheet, parts_json, spec_json, key, pub = sys.argv[1:6]
META = "src/Thanksgiving3/vp_sprites.json"
meta = json.load(open(META))
im = np.array(Image.open(sheet).convert("RGBA")).astype(np.float32)
a = im[..., 3]; core = a >= 100
lab, _ = nd.label(nd.binary_dilation(core, iterations=7))
objs = nd.find_objects(lab)
parts = json.load(open(parts_json)); spec = json.load(open(spec_json))
own = {}
for k, (x0, y0, x1, y1, _) in enumerate(parts):
    for i, sl in enumerate(objs, 1):
        if sl and sl[1].start == x0 and sl[0].start == y0 and sl[1].stop == x1 and sl[0].stop == y1: own[k] = i
assert len(own) == len(parts), "part/label mismatch"
H, W = core.shape


def cut(mask, n):
    ys, xs = np.nonzero(mask)
    p = 4; X0, Y0, X1, Y1 = max(0, xs.min() - p), max(0, ys.min() - p), min(W, xs.max() + 1 + p), min(H, ys.max() + 1 + p)
    m = mask[Y0:Y1, X0:X1]
    c = im[Y0:Y1, X0:X1].copy()
    al = c[..., 3] * m
    al[al < 45] = 0
    al = np.clip((al - 45) * 255 / (255 - 45), 0, 255)
    c[..., 3] = al
    img = Image.fromarray(c.astype(np.uint8))
    img = img.resize((img.width * 3, img.height * 3), Image.LANCZOS)
    r, g, b, aa = img.split()
    rgb = Image.merge("RGB", (r, g, b)).filter(ImageFilter.UnsharpMask(2, 60, 2))
    aa = aa.point(lambda v: 0 if v < 70 else min(255, int((v - 70) * 255 / 120)))
    o = Image.merge("RGBA", (*rgb.split(), aa))
    bb = o.getbbox() or (0, 0, 1, 1); o = o.crop(bb)
    o.save(f"{out_dir}/{n}.png", optimize=True)
    meta[f"vp/{key}/{n}"] = [0, 0, o.width, o.height, o.width, o.height]
    print(f"  {n:>3} <- part {e['p']}{' ' + str(e.get('split', '')) if 'split' in e else ''}  {o.width}x{o.height}  sheet box {X0},{Y0},{X1},{Y1}")


out_dir = f"{pub}/tg2/vp/{key}"; os.makedirs(out_dir, exist_ok=True)
n = 0
others = set(own.values())
for e in spec:
    k = e["p"]; x0, y0, x1, y1, _ = parts[k]
    ids = set(np.unique(lab[y0:y1, x0:x1][core[y0:y1, x0:x1]]).tolist()) - {0}
    ids = (ids - others) | {own[k]} | {own[j] for j in e.get("merge", [])}
    mask = np.isin(lab, list(ids))
    if "split" not in e:
        cut(mask, n); n += 1; continue
    sub, sn = nd.label(nd.binary_dilation(core & mask, iterations=2))
    sizes = nd.sum(core & mask, sub, range(1, sn + 1))
    big = [i + 1 for i, s in enumerate(sizes) if s >= e.get("minpx", 1500)]
    cen = nd.center_of_mass(core & mask, sub, range(1, sn + 1))
    remap = np.zeros(sn + 1, int)
    for i in range(1, sn + 1):
        if i in big: remap[i] = i; continue
        cy, cx = cen[i - 1]
        remap[i] = min(big, key=lambda b: (cen[b - 1][0] - cy) ** 2 + (cen[b - 1][1] - cx) ** 2)
    sub = remap[sub]
    # every pixel of the part (soft alpha too) goes to its nearest piece
    _, (iy, ix) = nd.distance_transform_edt(sub == 0, return_indices=True)
    near = sub[iy, ix]
    axis = 1 if e["split"] == "x" else 0
    big.sort(key=lambda b: cen[b - 1][axis])
    for b in big:
        cut(mask & (near == b), n); n += 1
json.dump(meta, open(META, "w"), separators=(",", ":"))
print(key, n, "parts")
