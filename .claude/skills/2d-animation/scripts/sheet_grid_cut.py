"""Cut a 4x4 GRID character sheet on WHITE (the "video style 8K" Jackson pack: 7680x5120, grey caption under every
cell, title on top) into 16 transparent parts and MERGE them into vp_sprites.json.
Cell order on the sheet: row0 front, three-quarter right, right profile, walking; row1 sitting, pointing, story
action, lying; row2 heads neutral, speaking, pleased, angry; row3 heads shocked, worried, strained, blink.
Output numbering: 0 = THREE-QUARTER RIGHT standing (the Act body: the expression heads are drawn three-quarter right,
so face_swap fits them on this pose), 1 = front, 2..15 as on the sheet.
White is removed by flood fill from each cell's border over near-white (so enclosed whites - cravats, eye whites,
shirts - stay), the 2 px fringe gets alpha from darkness (un-premultiplied against white). Caption rows and the
title are outside the cell boxes. Writes <key>/_offsets.json: each part's crop origin inside its cell, so the
expression heads (drawn on one shared grid) can be placed consistently (aj2_heads.py). Components smaller than 40 px are dropped (paper specks).
Usage: [ROWS=...] python3 -I sheet_grid_cut.py <sheet.png> <key> <public_dir> [scale]"""
import json, os, sys
import numpy as np
from PIL import Image
import scipy.ndimage as nd

sheet, key, pub = sys.argv[1:4]
scale = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
META = "src/Thanksgiving3/vp_sprites.json"
meta = json.load(open(META))
im = np.array(Image.open(sheet).convert("RGB")).astype(np.float32)
H, W = im.shape[:2]
fy = H / 5120
ROWS = [(130, 1232), (1318, 2462), (2548, 3692), (3778, 4922)]
if os.environ.get("ROWS"):   # other sheet layouts (family pack): ROWS="y0,y1;y0,y1;y0,y1;y0,y1" in 5120-px units, each
    ROWS = [tuple(int(v) for v in r.split(",")) for r in os.environ["ROWS"].split(";")]   # band ending above its captions
ORDER = [1, 0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]   # sheet cell index -> output number
out_dir = f"{pub}/tg2/vp/{key}"; os.makedirs(out_dir, exist_ok=True)
offs = {}
for cell in range(16):
    r, c = divmod(cell, 4)
    y0, y1 = int(ROWS[r][0] * fy), int(ROWS[r][1] * fy)
    x0, x1 = int(c * W / 4) + 8, int((c + 1) * W / 4) - 8
    cr = im[y0:y1, x0:x1]
    mn = cr.min(axis=2)
    white = mn >= 236
    lab, _ = nd.label(white)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, edge[edge > 0])
    fg = ~bg
    fl, n = nd.label(fg)
    if n == 0: print("empty cell", cell); continue
    sz = nd.sum(fg, fl, range(1, n + 1))
    keep = np.isin(fl, 1 + np.nonzero(sz >= 40)[0])
    fg = keep
    near = nd.binary_dilation(fg, iterations=2) & ~fg     # light AA pixels just outside the fill boundary
    ring = fg & ~nd.binary_erosion(fg, iterations=2)
    a = np.zeros(fg.shape, np.float32); a[fg] = 1
    lum = mn
    a[near] = np.clip((255 - lum[near]) / 200.0, 0, 1)
    a[ring] = np.clip((255 - lum[ring]) / 100.0, 0, 1)
    rgb = cr.copy()
    sel = (a > 0) & (a < 1)
    rgb[sel] = np.clip((rgb[sel] - (1 - a[sel])[:, None] * 255) / a[sel][:, None], 0, 255)
    ys, xs = np.nonzero(a > 0.02)
    p = 6
    Y0, Y1, X0, X1 = max(0, ys.min() - p), min(a.shape[0], ys.max() + p + 1), max(0, xs.min() - p), min(a.shape[1], xs.max() + p + 1)
    rgba = np.dstack([rgb, a * 255])[Y0:Y1, X0:X1]
    img = Image.fromarray(rgba.astype(np.uint8), "RGBA")
    if scale != 1.0:
        img = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    k = ORDER[cell]
    img.save(f"{out_dir}/{k}.png", optimize=True)
    offs[k] = [round((X0 + 8) * scale, 2), round((Y0) * scale, 2)]   # crop origin inside its cell (heads share one grid)
    meta[f"vp/{key}/{k}"] = [0, 0, img.width, img.height, img.width, img.height]
    print(f"{key}/{k}: {img.width}x{img.height}")
json.dump(meta, open(META, "w"), separators=(",", ":"))
json.dump(offs, open(f"{out_dir}/_offsets.json", "w"))
