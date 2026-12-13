"""Clean cutout of a 4x4 GRID character sheet on WHITE (the 8K VP packs), for the user's rule "cut characters exactly as
drawn on the sheet: no holes, no white blobs, no recolouring".

Why the old flood fill (sheet_grid_cut.py) failed: on these sheets shirts, collars, hands and cuffs are the SAME white
as the paper. A plain flood fill from the cell border leaks through 1-3 px breaks in an outline and empties a hand
(the scene then shows through it: "red spaces"), while a loop of arm + hip that encloses paper stays white ("white
spaces").

This cut:
  1. Outside paper = near-white pixels reachable from the cell border WITHOUT passing within R px of ink (seals small
     breaks in outlines), then grown back geodesically R+1 px so the paper right against the lines goes too.
  2. Every remaining enclosed white region is classified by the rembg "isnet-anime" segmentation model (a cartoon
     background remover): kept if the model calls it foreground (shirt, hand, cuff, eye white), made transparent if
     it calls it background (gap between an arm and the body).
  3. Edge pixels get alpha from darkness (un-premultiplied against white). Sheet pixels are NOT recoloured.
Output layout and numbering are identical to sheet_grid_cut.py (0 = three-quarter right, 1 = front, 2..15 as on the
sheet), and it merges into vp_sprites.json the same way, so the rest of the pipeline (aj2_char.sh) is unchanged.
Usage: [ROWS=...] [SEAL=4] python3 -I sheet_clean_cut.py <sheet.png> <key> <public_dir> [scale]"""
import json, os, sys
import numpy as np
from PIL import Image
import scipy.ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault("RIM", "10")
from defringe import defringe  # noqa: E402

sheet, key, pub = sys.argv[1:4]
scale = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
META = os.environ.get("META", "src/Thanksgiving3/vp_sprites.json")
meta = json.load(open(META)) if os.path.exists(META) else {}
src = Image.open(sheet).convert("RGB")
im = np.array(src).astype(np.float32)
H, W = im.shape[:2]
fy = H / 5120
R = max(2, int(round(int(os.environ.get("SEAL", "4")) * fy)))
ROWS = [(130, 1232), (1318, 2462), (2548, 3692), (3778, 4922)]
if os.environ.get("ROWS"):
    ROWS = [tuple(int(v) for v in r.split(",")) for r in os.environ["ROWS"].split(";")]
ORDER = [1, 0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]

from rembg import new_session, remove   # noqa: E402  (imported late: slow)
SESSION = new_session("isnet-anime")

out_dir = f"{pub}/tg2/vp/{key}"; os.makedirs(out_dir, exist_ok=True)
offs = {}
disk = nd.generate_binary_structure(2, 1)
for cell in range(16):
    r, c = divmod(cell, 4)
    y0, y1 = int(ROWS[r][0] * fy), int(ROWS[r][1] * fy)
    x0, x1 = int(c * W / 4) + 8, int((c + 1) * W / 4) - 8
    cr = im[y0:y1, x0:x1]
    mn = cr.min(axis=2)
    white = mn >= 236
    ink = ~white
    # 1. outside paper, with outline breaks sealed
    blocked = nd.binary_dilation(ink, structure=disk, iterations=R)
    lab, _ = nd.label(white & ~blocked)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    out = np.isin(lab, edge[edge > 0])
    out = nd.binary_dilation(out, structure=disk, iterations=R + 1, mask=white)   # geodesic regrow, stays in paper
    # 2. enclosed whites: ask the model
    enc = white & ~out
    el, ne = nd.label(enc)
    if ne:
        ra = np.array(remove(Image.fromarray(cr.astype(np.uint8)), session=SESSION, only_mask=True)).astype(np.float32) / 255
        if ra.shape != enc.shape:
            ra = np.array(Image.fromarray((ra * 255).astype(np.uint8)).resize((enc.shape[1], enc.shape[0]))) / 255.0
        mean = nd.mean(ra, el, range(1, ne + 1))
        area = nd.sum(enc, el, range(1, ne + 1))
        gap_ids = 1 + np.nonzero((mean < 0.5) & (area > 60 * fy * fy))[0]
        out |= np.isin(el, gap_ids)
    fg = ~out
    fl, n = nd.label(fg)
    if n == 0: print("empty cell", cell); continue
    sz = nd.sum(fg, fl, range(1, n + 1))
    fg = np.isin(fl, 1 + np.nonzero(sz >= 40)[0])
    # keep only the figure: pieces within ~60 px of its largest part (drops the sheet title / captions in a cell)
    big = fl == (1 + int(np.argmax(sz)))
    dist = nd.distance_transform_edt(~big)
    fl2, n2 = nd.label(fg)
    if n2 > 1:
        mind = nd.minimum(dist, fl2, range(1, n2 + 1))
        fg = np.isin(fl2, 1 + np.nonzero(np.asarray(mind) <= 60 * fy)[0])
    # 3. soft edge from darkness, un-premultiplied against white
    near = nd.binary_dilation(fg, iterations=2) & ~fg
    ring = fg & ~nd.binary_erosion(fg, iterations=2) & white
    a = np.zeros(fg.shape, np.float32); a[fg] = 1
    a[near] = np.clip((255 - mn[near]) / 200.0, 0, 1)
    a[ring] = np.clip((255 - mn[ring]) / 100.0, 0, 1)
    rgb = cr.copy()
    sel = (a > 0) & (a < 1)
    rgb[sel] = np.clip((rgb[sel] - (1 - a[sel])[:, None] * 255) / a[sel][:, None], 0, 255)
    ys, xs = np.nonzero(a > 0.02)
    p = 6
    Y0, Y1, X0, X1 = max(0, ys.min() - p), min(a.shape[0], ys.max() + p + 1), max(0, xs.min() - p), min(a.shape[1], xs.max() + p + 1)
    img = Image.fromarray(np.dstack([rgb, a * 255])[Y0:Y1, X0:X1].astype(np.uint8), "RGBA")
    if scale != 1.0:
        img = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    k = ORDER[cell]
    img.save(f"{out_dir}/{k}.png", optimize=True)
    defringe(f"{out_dir}/{k}.png")  # strip the pale paper rim outside the ink outline (white edge on dark scenes)
    offs[k] = [round((X0 + 8) * scale, 2), round(Y0 * scale, 2)]
    meta[f"vp/{key}/{k}"] = [0, 0, img.width, img.height, img.width, img.height]
    print(f"{key}/{k}: {img.width}x{img.height} enclosed={ne}")
_new = {k: v for k, v in meta.items() if k.startswith(f"vp/{key}/")} if "key" in dir() else None
if _new is not None:  # re-read before writing: other batches may have updated other characters' entries meanwhile
    meta = json.load(open(META)) if os.path.exists(META) else {}; meta.update(_new)
json.dump(meta, open(META, "w"), separators=(",", ":"))
json.dump(offs, open(f"{out_dir}/_offsets.json", "w"))
