"""Cut every numbered part of ONE flat sheet (parts from sheet_detect.py) and MERGE into vp_sprites.json.
Same cutting as sheet_export.py (alpha>=45 kept inside each part, 3x Lanczos, crisp edge), but for one sheet,
so a new project's characters can be added (with their own key, e.g. wh_andrew_jackson) without rewriting
the existing vp_sprites.json.
Usage: python3 -I sheet_export_one.py <sheet.png> <parts.json> <key> <public_dir>
Writes <public>/tg2/vp/<key>/<n>.png and merges keys vp/<key>/<n> into src/Thanksgiving3/vp_sprites.json."""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
import scipy.ndimage as nd

sheet, parts_json, key, pub = sys.argv[1:5]
META = "src/Thanksgiving3/vp_sprites.json"
meta = json.load(open(META))
im = np.array(Image.open(sheet).convert("RGBA")).astype(np.float32)
a = im[..., 3]; core = a >= 100
lab, _ = nd.label(nd.binary_dilation(core, iterations=7))
parts = json.load(open(parts_json))
out_dir = f"{pub}/tg2/vp/{key}"; os.makedirs(out_dir, exist_ok=True)
for k, (x0, y0, x1, y1, _) in enumerate(parts):
    p = 4; X0, Y0, X1, Y1 = max(0, x0 - p), max(0, y0 - p), min(im.shape[1], x1 + p), min(im.shape[0], y1 + p)
    ids = np.unique(lab[y0:y1, x0:x1][core[y0:y1, x0:x1]])
    m = np.isin(lab[Y0:Y1, X0:X1], ids)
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
    o.save(f"{out_dir}/{k}.png", optimize=True)
    meta[f"vp/{key}/{k}"] = [0, 0, o.width, o.height, o.width, o.height]
json.dump(meta, open(META, "w"), separators=(",", ":"))
print(key, len(parts))
