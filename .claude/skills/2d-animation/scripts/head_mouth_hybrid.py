"""Mouth-transplant expression heads for sheets whose expression heads are turned three-quarter while the front
body faces the camera (face_swap then loses the far eye / puts the mouth on the cheek).
Hybrid head "<X>m" = the NEUTRAL head (front-ish, swaps cleanly) with its mouth erased (inpaint + blur) and the
mouth of expression head X pasted at the neutral mouth's place (x centre and top aligned, same scale).
Brows/eyes stay neutral (talk keeps the brows locked, as the style wants).
Writes public/tg2/vp/<key>/<X>m.png + vp_sprites.json key, and a check image.
Usage: python3 -I head_mouth_hybrid.py <key> <neutral> <X,X,...> <check.png>   (repo root)"""
import sys, json, numpy as np, cv2
from PIL import Image, ImageDraw
from scipy import ndimage as nd
key, n0, xs, chk = sys.argv[1], sys.argv[2], sys.argv[3].split(","), sys.argv[4]
META = "src/Thanksgiving3/vp_sprites.json"; meta = json.load(open(META))
D = f"public/tg2/vp/{key}"


def skin_of(img, m):
    px = img[m & (img[..., :3].astype(int).sum(2) > 450)]
    return np.median(px[:, :3], axis=0)


def mouth(E, loose=False):
    sil = nd.binary_fill_holes(E[..., 3] > 100); rgb = E[..., :3].astype(int)
    H = E.shape[0]; k = max(6, int(H * 0.035))
    sk = skin_of(E, sil)
    nonskin = sil & (np.abs(rgb - sk.astype(int)).sum(2) >= 75)
    ring = sil & ~nd.binary_erosion(sil, iterations=max(3, k // 2))
    fl, fn = nd.label(nonskin, structure=np.ones((3, 3)))
    touch = set(np.unique(fl[ring])) - {0}
    a = nd.binary_fill_holes(np.isin(fl, [i for i in range(1, fn + 1) if i not in touch]))
    if loose:   # smile line running into the cheek outline: keep features touching the ring, minus the ring band
        a = nd.binary_fill_holes(nonskin) & ~nd.binary_dilation(ring, iterations=k)
    lab, n = nd.label(nd.binary_dilation(a, iterations=3))
    objs = nd.find_objects(lab)
    comps = []
    for i, sl in enumerate(objs, 1):
        m = (lab[sl] == i) & a[sl]; ar = int(m.sum())
        if ar < 150: continue
        comps.append(dict(i=i, x0=sl[1].start, x1=sl[1].stop, y0=sl[0].start, y1=sl[0].stop, area=ar))
    up = [c for c in comps if (c["y0"] + c["y1"]) / 2 < H * 0.55]
    eye = max(up, key=lambda c: c["area"]) if up else None
    eyel = (eye["y0"] + eye["y1"]) / 2 if eye else H * 0.4
    sx = np.nonzero(sil.any(0))[0]; L, R = sx.min(), sx.max()
    mid = lambda c: L + 0.25 * (R - L) <= (c["x0"] + c["x1"]) / 2 <= L + 0.85 * (R - L)
    cand = [c for c in comps if c["y0"] > 0.5 * H and c["area"] >= 400 and mid(c) and (c["x1"] - c["x0"]) >= 0.6 * (c["y1"] - c["y0"])]
    if not cand:   # small "o" mouths (Lawrence shocked)
        cand = [c for c in comps if c["y0"] > 0.5 * H and c["area"] >= 150 and mid(c) and (c["x1"] - c["x0"]) >= 0.6 * (c["y1"] - c["y0"])]
    if not cand: return None, sk, a
    mo = max(cand, key=lambda c: c["area"])
    grp = [mo] + [c for c in comps if c is not mo and c["x0"] >= mo["x0"] - 25 and c["x1"] <= mo["x1"] + 25
                  and c["y0"] >= mo["y0"] - 10 and c["y0"] <= mo["y1"] + 40 and (c["x1"] - c["x0"]) >= (c["y1"] - c["y0"])]
    m = np.isin(lab, [c["i"] for c in grp]) & a
    return m, sk, a


N = np.array(Image.open(f"{D}/{n0}.png").convert("RGBA"))
mN, skN, _ = mouth(N)
assert mN is not None, "no neutral mouth"
ys, xsN = np.nonzero(mN); ncx, ntop = (xsN.min() + xsN.max()) / 2, ys.min()
tiles = []
for X in xs:
    E = np.array(Image.open(f"{D}/{X}.png").convert("RGBA"))
    mE, skE, _ = mouth(E)
    if mE is None: mE, skE, _ = mouth(E, loose=True)
    if mE is None: print(key, X, "no mouth found"); continue
    out = N.copy()
    # erase the neutral mouth: inpaint the dilated mouth with the surrounding skin, slight blur, feathered
    er = nd.binary_dilation(mN, iterations=6)
    rgb = np.ascontiguousarray(out[..., :3][..., ::-1])
    inp = cv2.inpaint(rgb, er.astype(np.uint8) * 255, 9, cv2.INPAINT_TELEA)
    inp = cv2.GaussianBlur(inp, (0, 0), 2.5)[..., ::-1]
    w = cv2.GaussianBlur(nd.binary_dilation(er, iterations=3).astype(np.float32), (0, 0), 2.5)[..., None]
    w = np.maximum(w, er[..., None].astype(np.float32))
    out[..., :3] = (out[..., :3] * (1 - w) + inp * w).astype(np.uint8)
    # paste the expression mouth (its pixels inside the dilated mouth mask), recoloured skin -> neutral skin
    ey, ex = np.nonzero(mE); ecx, etop = (ex.min() + ex.max()) / 2, ey.min()
    dx, dy = int(round(ncx - ecx)), int(round(ntop - etop))
    pm = nd.binary_dilation(mE, iterations=4)
    src = E[..., :3].astype(np.float32)
    dist = np.abs(E[..., :3].astype(int) - skE.astype(int)).sum(2)
    # alpha by "inkness": skin-coloured pixels carry no paste (keeps the inpainted neutral skin), ink fully pasted
    al = np.clip((dist - 25) / 60.0, 0, 1) * pm
    al = np.maximum(al, mE.astype(np.float32))
    al = cv2.GaussianBlur(al.astype(np.float32), (0, 0), 0.8)
    H, W = N.shape[:2]
    for yy, xx in zip(*np.nonzero(al > 0.01)):
        ty, tx = yy + dy, xx + dx
        if 0 <= ty < H and 0 <= tx < W and out[ty, tx, 3] > 200:
            a_ = al[yy, xx]
            out[ty, tx, :3] = (out[ty, tx, :3] * (1 - a_) + src[yy, xx] * a_).astype(np.uint8)
    name = f"{X}m"
    Image.fromarray(out).save(f"{D}/{name}.png", optimize=True)
    meta[f"vp/{key}/{name}"] = [0, 0, out.shape[1], out.shape[0], out.shape[1], out.shape[0]]
    print(key, name, "mouth shift", dx, dy)
    t = Image.new("RGBA", (W * 2, H), (240, 238, 230, 255))
    t.alpha_composite(Image.fromarray(E), (0, 0)); t.alpha_composite(Image.fromarray(out), (W, 0))
    tiles.append(t.convert("RGB"))
json.dump(meta, open(META, "w"), separators=(",", ":"))
if tiles:
    th = 360; tl = [t.resize((int(t.width * th / t.height), th)) for t in tiles]
    M = Image.new("RGB", (max(t.width for t in tl), th * len(tl)), "white")
    for i, t in enumerate(tl): M.paste(t, (0, i * th))
    M.save(chk)
