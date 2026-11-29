# Quill in HD with a clean vector beak.
#  - every base pose in public/tg2/Poses/quill is rebuilt at 2048 px with crisp_up.py from the 512 px originals
#    (kept in public/tg2/Poses/quill_512); Spr draws them in the same 512-unit box, so nothing else changes
#  - each talkable pose also gets <pose>__nobeak.png: the drawn beak (outline, fill, mouth) erased to the face
#    cream, lens rings and the glasses bridge protected
#  - src/Thanksgiving3/quill_beak.json: the beak's geometry per pose in 512 units (top centre, half width, length,
#    tilt, stroke, colours) for Kit.QuillBeak, which draws closed / half / open states as vector shapes
# usage: python3 -I quill_hd.py   (run from the repo root)
import json, os, shutil, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

Q = "public/tg2/Poses/quill"
B = "public/tg2/Poses/quill_512"
K = 4
TALK = ["speaking_facing_right", "deadpan_wings_folded", "nervous_side_glance", "scoreboard_facing_left", "pardon_plea"]
HERE = os.path.dirname(os.path.abspath(__file__))
os.makedirs(B, exist_ok=True)
for f in sorted(os.listdir(Q)):
    if f.endswith(".png") and "__" not in f and not os.path.exists(f"{B}/{f}"):
        shutil.copy(f"{Q}/{f}", f"{B}/{f}")
# (old raster beak variants <pose>__open/__closed stay for the legacy Thanksgiving2 kit; Thanksgiving3 no longer uses them)
for f in sorted(os.listdir(B)):
    subprocess.run([sys.executable, "-I", f"{HERE}/crisp_up.py", f"{B}/{f}", f"{Q}/{f}", str(K)], check=True, capture_output=True)

def hexc(c): return "#%02x%02x%02x" % tuple(int(v) for v in c)
geo = {}
for p in TALK:
    a = np.asarray(Image.open(f"{Q}/{p}.png").convert("RGBA")).astype(np.float32)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    op = al > 200
    orange = op & (r > 195) & (g > 115) & (g < 215) & (b < 110) & (r - b > 110)
    mouth = op & (r > 120) & (g < 120) & (b < 130) & (r - g > 45)
    ink = op & ((r + g + b) / 3 < 70)
    lens = op & (b > 185) & (g > 185) & (r > 175) & (b >= r) & (np.abs(b - r) < 40)
    lab, n = nd.label(orange)
    sizes = nd.sum(orange, lab, range(1, n + 1))
    main = lab == (1 + int(np.argmax(sizes)))
    ys, xs = np.nonzero(main)
    y0, y1 = ys.min(), ys.max()
    box = np.zeros_like(main); box[max(0, y0 - 4):y1 + 260, max(0, xs.min() - 120):xs.max() + 120] = True
    beak = (orange | mouth) & box
    beak = beak & (np.arange(beak.shape[0])[:, None] >= y0 - 2)
    blab, bn = nd.label(nd.binary_dilation(beak, iterations=14))
    keepl = blab[ys[len(ys) // 2], xs[len(xs) // 2]]
    beak = beak & (blab == keepl)
    bys, bxs = np.nonzero(beak)
    # stroke width: ink ridge thickness just outside the beak
    ring = nd.binary_dilation(beak, iterations=30) & ~nd.binary_dilation(beak, iterations=2) & ink
    dt = nd.distance_transform_edt(ink)
    sw = float(np.median(dt[ring & (dt >= nd.maximum_filter(dt, 5) - 0.01)]) * 2) if ring.any() else 13.0
    # rows of the upper (fill) part: width + centre per row -> half width, tilt
    rows = {}
    for y in range(y0, min(y1, y0 + int((y1 - y0) * 0.9)) + 1):
        xx = np.nonzero(main[y])[0]
        if len(xx) > 3: rows[y] = (xx.min(), xx.max())
    wid = {y: v[1] - v[0] for y, v in rows.items()}
    ymax = max(wid, key=wid.get)
    hw = wid[ymax] / 2
    cxs = np.array([(v[0] + v[1]) / 2 for v in rows.values()]); cys = np.array(list(rows.keys()))
    lower = cys >= ymax
    slope = np.polyfit(cys[lower], cxs[lower], 1)[0] if lower.sum() > 5 else 0.0
    tilt = float(np.degrees(np.arctan(slope)))  # +: tip leans right
    top_cx = float(np.mean([(v[0] + v[1]) / 2 for y, v in rows.items() if y <= ymax]))
    fillc = np.median(a[..., :3][main & (nd.distance_transform_edt(main) > 3)], axis=0)
    inkc = np.median(a[..., :3][ink & (dt > 2)], axis=0)
    cream = op & (r > 225) & (g > 195) & (b > 170) & (r - b < 80) & ~lens
    creamc = np.median(a[..., :3][cream & box], axis=0)
    # erase: beak + its outline, keep lens rings and everything above the beak top (bridge)
    E = nd.binary_fill_holes(nd.binary_dilation(beak, iterations=int(sw * 1.5) + 3))
    E |= nd.binary_dilation(E & (np.arange(E.shape[0])[:, None] > (y0 + y1) / 2), iterations=10)   # faint tip/AA ghosts
    protect = nd.binary_dilation(lens, iterations=int(sw) + 4) | (np.arange(E.shape[0])[:, None] < y0 - 3)
    E = E & ~protect & op
    src = cream & ~E
    _, (iy, ix) = nd.distance_transform_edt(~src, return_indices=True)
    near = a[..., :3][iy, ix]
    out = a.copy()
    for c in range(3):
        sm = nd.gaussian_filter(near[..., c], 6)
        out[..., c] = np.where(E, sm, a[..., c])
    # feather 2 px so the erase edge is invisible
    w = np.clip(nd.distance_transform_edt(E) / 2.0, 0, 1)
    for c in range(3):
        out[..., c] = a[..., c] * (1 - w) + out[..., c] * w
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(f"{Q}/{p}__nobeak.png")
    L = (y1 - y0) if p != "speaking_facing_right" else None
    geo[p] = dict(cx=top_cx / K, ty=float(y0) / K, hw=hw / K, L=(L / K if L else None), tilt=tilt, sw=sw / K,
                  fill=hexc(fillc), ink=hexc(inkc), cream=hexc(creamc), ywide=(ymax - y0) / K)
    print(p, {k: (round(v, 2) if isinstance(v, float) else v) for k, v in geo[p].items()})
Ls = [g["L"] / g["hw"] for g in geo.values() if g["L"]]
for p, g in geo.items():
    if g["L"] is None: g["L"] = g["hw"] * float(np.mean(Ls))
json.dump(geo, open("src/Thanksgiving3/quill_beak.json", "w"), indent=1)
meta = json.load(open("src/Thanksgiving3/sprites.json"))
for k in list(meta):
    if k.startswith("Poses/quill/") and ("__closed" in k or "__open" in k): del meta[k]
for p in TALK: meta[f"Poses/quill/{p}__nobeak"] = meta[f"Poses/quill/{p}"]
json.dump(meta, open("src/Thanksgiving3/sprites.json", "w"), separators=(",", ":"))
print("ok")
