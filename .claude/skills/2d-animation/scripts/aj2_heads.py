"""Full-head expression bodies for GRID packs whose expression heads are the SAME head drawing on one shared grid
(the "video style 8K" Jackson pack). face_swap.py could not do these three-quarter faces (the far eye sits on the
outline and was lost, leaving a hair-coloured blot), and the pack's heads match EACH OTHER exactly, so here every
expression - neutral included - shows the pack's own head: the body's head is erased and head X is pasted.
Because all frames use pack heads, the outline never changes between expressions (no stuck-on look).
  1. place neutral head 8 on body pose 0: head_fit's rect, refined by ink correlation (+-14 px, +-5 % scale);
  2. every head X goes at the same place + its grid offset (_offsets.json from sheet_grid_cut.py);
  3. per expression, erase the body's own head: everything under head X, body pixels within 9 % of head height of
     it ABOVE head X's jaw line in that column (neck, collar and shoulders below the jaw are kept), and old hair
     (pack-head hair colours, plus its ink) hanging behind/below the head; then drop disconnected fragments;
  4. paste head X; write sprite + rig body (+ blink with head 15) and faces.json entries in face_swap's format.
Usage: python3 -I aj2_heads.py <key> [heads=8,9,11,12,13,10] [blink=15]  (repo root)"""
import json, sys, os
def jdump(o, path, **kw):
    tmp = path + f".tmp{os.getpid()}"
    with open(tmp, "w") as fh: json.dump(o, fh, **kw)
    os.replace(tmp, path)
import numpy as np
from PIL import Image
import scipy.ndimage as nd

key = sys.argv[1]
HEADS = [int(v) for v in (sys.argv[2] if len(sys.argv) > 2 else "8,9,11,12,13,10").split(",")]
BLINK = int(sys.argv[3]) if len(sys.argv) > 3 else 15
D = f"public/tg2/vp/{key}"
off = {int(k): v for k, v in json.load(open(f"{D}/_offsets.json")).items()}
HJ = json.load(open("src/Thanksgiving3/vp_heads.json"))
R = json.load(open("src/VP/vprig.json"))
F = json.load(open("src/VP/faces.json"))
body = np.array(Image.open(f"{D}/0.png").convert("RGBA")).astype(np.float32)
BH, BW = body.shape[:2]
def peel(im, k=10):
    """the separately drawn heads carry a pale sticker rim outside the ink outline: peel light border pixels."""
    a = np.array(im).astype(np.float32)
    for _ in range(k):
        al = a[..., 3] > 8
        border = al & nd.binary_dilation(~al)
        light = a[..., :3].min(2) > 150
        m = border & light
        if not m.any(): break
        a[..., 3][m] = 0
    return Image.fromarray(a.astype(np.uint8), "RGBA")
heads = {n: peel(Image.open(f"{D}/{n}.png").convert("RGBA")) for n in set(HEADS + [BLINK, 8])}
W8, H8 = heads[8].size

# per-head alignment to the neutral head by SILHOUETTE (the grid offsets alone put some heads 20-60 px off when the
# sheet artist drew an expression off-centre in its cell, leaving a sliver of the old outline beside the face)
SC = {n: 1.0 for n in heads}
def _sil(im, f):
    a = np.array(im.resize((max(1, round(im.width * f)), max(1, round(im.height * f))), Image.BILINEAR))[..., 3] > 100
    return a
def _align(n):
    f = 0.25; A = _sil(heads[8], f); best = None
    # start from the heads' own boxes (centre x, top y): the pack draws every expression at the same size, but the
    # cell offsets are not comparable between cells (Humphrey's heads were 50-160 px apart by grid offset)
    gx = (heads[8].width - heads[n].width) / 2 * f; gy = 0.0
    for sn in (0.97, 1.0, 1.03):
        B = _sil(heads[n].resize((max(1, round(heads[n].width * sn)), max(1, round(heads[n].height * sn)))), f)
        for dy in range(-12, 13):
            for dx in range(-12, 13):
                ox, oy = int(round(gx + dx)), int(round(gy + dy))
                H = max(A.shape[0], oy + B.shape[0]) - min(0, oy); Wd = max(A.shape[1], ox + B.shape[1]) - min(0, ox)
                ax, ay = -min(0, ox), -min(0, oy)
                ca = np.zeros((H, Wd), bool); ca[ay:ay + A.shape[0], ax:ax + A.shape[1]] = A
                cb = np.zeros((H, Wd), bool); cb[ay + oy:ay + oy + B.shape[0], ax + ox:ax + ox + B.shape[1]] = B
                iou = (ca & cb).sum() / max(1, (ca | cb).sum())
                if best is None or iou > best[0]: best = (iou, ox / f, oy / f, sn)
    iou, ox, oy, sn = best
    print(f"  head {n}: silhouette IoU {iou:.3f}, offset {ox:.0f},{oy:.0f} px, scale {sn}" + ("  LOW" if iou < 0.85 else ""))
    off[n] = [off[8][0] + ox, off[8][1] + oy]; SC[n] = sn
for n in set(HEADS + [BLINK]) - {8}:
    _align(n)

def ink(a): return ((a[..., :3].sum(2) < 240) & (a[..., 3] > 128)).astype(np.float32)
def placed(n, x, y, s):
    """head n as a full-body-size RGBA canvas, placed with neutral at (x,y) scale s."""
    im = heads[n]; w, h = round(im.width * s * SC[n]), round(im.height * s * SC[n])
    hx = int(round(x + (off[n][0] - off[8][0]) * s)); hy = int(round(y + (off[n][1] - off[8][1]) * s))
    src = np.array(im.resize((w, h), Image.LANCZOS)).astype(np.float32)
    can = np.zeros((BH, BW, 4), np.float32)
    sx0, sy0 = max(0, -hx), max(0, -hy); dx0, dy0 = max(0, hx), max(0, hy)
    cw, ch = min(w - sx0, BW - dx0), min(h - sy0, BH - dy0)
    if cw > 0 and ch > 0: can[dy0:dy0 + ch, dx0:dx0 + cw] = src[sy0:sy0 + ch, sx0:sx0 + cw]
    return can

# 1. refine the neutral placement by outline correlation
x0, y0, w0, h0 = HJ[f"vp/{key}/0|8"]
bi = nd.gaussian_filter(ink(body), 2)
best = None
# REUSE=1: take the neutral placement found by an earlier run (faces.json _rect) instead of searching again (~5 min)
_prev = F.get(key, {}) if isinstance(F.get(key), dict) else {}
if __import__("os").environ.get("REUSE") == "1" and _prev.get("_mode") == "head" and "_rect" in _prev:
    _r = _prev["_rect"]; best = (float(_prev.get("_fit", 0)), _r[0], _r[1], _r[2] / W8)
for ds in ([] if best else np.linspace(-0.05, 0.05, 11)):
    s = w0 / W8 * (1 + ds)
    for dy in range(-14, 15, 2):
        for dx in range(-14, 15, 2):
            P = placed(8, x0 + dx, y0 + dy, s)
            hi = nd.gaussian_filter(ink(P), 2)
            sc = (hi * bi).sum() / np.sqrt((hi * hi).sum() * (bi * bi).sum() + 1e-6)
            if best is None or sc > best[0]: best = (sc, x0 + dx, y0 + dy, s)
sc, X, Y, S = best
print(f"{key}: neutral head at {X},{Y} scale {S:.3f} outline corr {sc:.3f} (head_fit {x0},{y0})")

# 1b. PAD the canvas so no expression head is clipped (shocked hair / a wider jaw ran past the pose-0 canvas and the
# tight rig body box: 91 heads came out cut flat at an edge). Every output is padded by exactly what the heads need;
# the sprite meta keeps the original drawing box (feet and scale unchanged), the rig box grows by the same pad
# (faces.json "_rbox", used by Act/ActF as the body box).
X0, Y0 = X, Y
def _hbox(n):
    w, h = round(heads[n].width * S * SC[n]), round(heads[n].height * S * SC[n])
    hx = int(round(X + (off[n][0] - off[8][0]) * S)); hy = int(round(Y + (off[n][1] - off[8][1]) * S))
    return hx, hy, hx + w, hy + h
HB = np.array([_hbox(n) for n in set(HEADS + [BLINK])])
pl, pt = int(max(0, -HB[:, 0].min() + 4)), int(max(0, -HB[:, 1].min() + 4))
pr, pb = int(max(0, HB[:, 2].max() - BW + 4)), int(max(0, HB[:, 3].max() - BH + 4))
BW0, BH0 = BW, BH
body = np.pad(body, ((pt, pb), (pl, pr), (0, 0)))
BH, BW = body.shape[:2]
X, Y = X + pl, Y + pt
print(f"  canvas pad l{pl} t{pt} r{pr} b{pb}")

# 2. union of every head used + its jaw line
P = {n: placed(n, X, Y, S) for n in set(HEADS + [BLINK])}
hh = H8 * S
rows = np.arange(BH)[:, None]
# hair palette of the pack head (not ink, not skin): body pixels of these colours behind/below the head are old hair
h8 = np.array(heads[8]).astype(np.float32); hm = (h8[..., 3] > 200) & (h8[..., :3].sum(2) > 240)
cy, cx = int(h8.shape[0] * 0.62), int(h8.shape[1] * 0.62)
skin = np.median(h8[cy - 20:cy + 20, cx - 20:cx + 20, :3].reshape(-1, 3), axis=0)
px = h8[hm][:, :3]; px = px[np.linalg.norm(px - skin, axis=1) > 45]
pal = px[np.random.default_rng(1).choice(len(px), min(len(px), 400), replace=False)] if len(px) else np.zeros((0, 3))

# skin = close to the head's skin colour AND warm (red well above green: skin r-g ~55, shaded ~34; the youth's cream
# collar r-g <= 21): a cream shirt collar is close in RGB distance but not warm, and was erased as "old face skin" (the youth's collar)
SKIN = (np.linalg.norm(body[..., :3] - skin, axis=2) < 42) & ((body[..., 0] - body[..., 1]) > 0.5 * (skin[0] - skin[1]))

def erase_for(n):
    Hn = P[n][..., 3] > 40
    cols = np.nonzero(Hn.any(0))[0]
    jaw = np.zeros(BW, int)
    for c in range(BW):
        cc = c if Hn[:, c].any() else cols[np.argmin(np.abs(cols - c))]
        jaw[c] = np.nonzero(Hn[:, cc])[0].max()
    out = Hn.copy()
    out |= nd.binary_dilation(Hn, iterations=max(2, int(0.09 * hh))) & (rows < jaw[None, :] - int(0.02 * hh))
    # face side (three-quarter right): above the chin, just right of the new face edge = old face
    # (only old SKIN there, plus the old jaw outline touching it: coat shoulders / belts beside a long chin stay)
    ys = np.nonzero(Hn.any(1))[0]; side = np.zeros_like(Hn)
    for y in range(ys.min(), ys.max() + 1):
        xs = np.nonzero(Hn[y])[0]
        if len(xs): side[y, xs.max() + 1: min(BW, xs.max() + 1 + int(0.12 * hh))] = True
    sk2 = side & SKIN & (body[..., 3] > 40)
    out |= sk2 | (side & (body[..., :3].sum(2) < 240) & nd.binary_dilation(sk2, iterations=6))
    near = nd.binary_dilation(Hn, iterations=int(0.35 * hh)) & (rows < jaw[None, :] + int(0.30 * hh)) & ~Hn
    if len(pal):
        d = np.full((BH, BW), 1e9, np.float32)
        for c in pal[::4]: d = np.minimum(d, np.linalg.norm(body[..., :3] - c, axis=2))
        # only above the chin's lowest row: below it, hair-coloured pixels are the coat (the youth's brown coat = his hair colour)
        hair = near & (d < 26) & (body[..., 3] > 40) & (rows < jaw.max() + int(0.03 * hh))
        # keep only hair regions touching the head band (not coat pieces that happen to match)
        lab, k = nd.label(hair)
        touch = np.unique(lab[nd.binary_dilation(out, iterations=3) & hair])
        hair = np.isin(lab, touch[touch > 0])
        # old face skin poking out beside a narrower expression jaw (shock/worried): skin-coloured, touching the head
        sk = near & SKIN & (rows < jaw[None, :] + int(0.12 * hh)) & (body[..., 3] > 40)
        lab, k = nd.label(sk)
        touch = np.unique(lab[nd.binary_dilation(out, iterations=3) & sk])
        sk = np.isin(lab, touch[touch > 0])
        inkp = (body[..., :3].sum(2) < 240) & near & nd.binary_dilation(hair | sk, iterations=6)
        out |= hair | sk | inkp
    return out

def strip(img, er, ox=0, oy=0):
    """erase the head area from an RGBA image whose origin is (ox,oy) in body coords; drop fragments."""
    out = img.copy(); h, w = out.shape[:2]
    E = er[oy:oy + h, ox:ox + w]
    out[..., 3][E] = 0
    # thin leftovers of the old head outline (a line + its pale fringe) next to the erased area
    m = out[..., 3] > 20
    disk = np.hypot(*np.mgrid[-5:6, -5:6]) <= 5
    thin = m & ~nd.binary_opening(m, structure=disk) & nd.binary_dilation(E, iterations=30)
    # wider band above the jaw: an old outline arc can sit 30-80 px beside the new head when the sheet head is placed
    # off the body's own head (Dawes, Quayle); body parts there are never thin lines (arms start below the jaw)
    if E.any():
        jr = np.nonzero(E.any(1))[0].max() - int(0.10 * hh)
        band = nd.binary_dilation(E, iterations=int(0.30 * hh)) & (np.arange(h)[:, None] < jr)
        # alpha>20 includes the soft ink edge, so an old 5-6 px outline measures ~12 px here: open with a 17 px disk
        disk8 = np.hypot(*np.mgrid[-8:9, -8:9]) <= 8
        thin |= m & ~nd.binary_opening(m, structure=disk8) & band
    out[..., 3][thin] = 0
    lab, n = nd.label(out[..., 3] > 20)
    if n > 1:
        sz = nd.sum(np.ones_like(lab), lab, range(1, n + 1)); big = sz.max()
        keep = np.isin(lab, 1 + np.nonzero(sz >= 0.02 * big)[0])
        # a detached piece lying wholly above the chin is old head outline (Dawes' 12 px hair arc, 2.2 % of the body)
        if E.any():
            top = nd.maximum(np.arange(h)[:, None] * np.ones((1, w)), lab, range(1, n + 1))
            keep &= ~np.isin(lab, 1 + np.nonzero((top < jr) & (sz < 0.08 * big))[0])
        out[..., 3][~keep & (lab > 0)] = 0
    return out

def comp(base, head, orig=None):
    b = Image.fromarray(base.astype(np.uint8), "RGBA"); b.alpha_composite(Image.fromarray(head.astype(np.uint8), "RGBA"))
    return fill_holes(b, orig) if orig is not None else b

def fill_holes(img, orig):
    """the erase can open ENCLOSED holes at the collar/cravat under a narrower jaw (background showed through the
    neck): composite every enclosed not-opaque pixel over the original body (which still has the collar)."""
    a = np.array(img).astype(np.float32); al = a[..., 3]
    sil = nd.binary_fill_holes(al > 8)
    m = sil & (al < 255) & ~nd.binary_dilation(~sil, iterations=2)
    if not m.any(): return img
    A = al[..., None] / 255.0; Ab = orig[..., 3:4] / 255.0; ao = A + Ab * (1 - A)
    rgb = (a[..., :3] * A + orig[..., :3] * Ab * (1 - A)) / np.maximum(ao, 1e-6)
    a[..., :3] = np.where(m[..., None], rgb, a[..., :3]); a[..., 3] = np.where(m, ao[..., 0] * 255, al)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA")

rb = R[f"vp_{key}/0"]["body"]; rfile = "public/" + rb["file"]
rigbody = np.array(Image.open(rfile).convert("RGBA")).astype(np.float32)
# rig body box in (padded) body coords, grown to hold every head
bx, by = rb["x"] + pl, rb["y"] + pt
rh0, rw0 = rigbody.shape[:2]
ql = int(max(0, bx - HB[:, 0].min() - pl + 4)); qt = int(max(0, by - HB[:, 1].min() - pt + 4))
qr = int(max(0, HB[:, 2].max() + pl + 4 - (bx + rw0))); qb = int(max(0, HB[:, 3].max() + pt + 4 - (by + rh0)))
rigbody = np.pad(rigbody, ((qt, qb), (ql, qr), (0, 0)))
bx, by = bx - ql, by - qt
ERS = {n: erase_for(n) for n in set(HEADS + [BLINK])}
ent = F.get(key, {}) if isinstance(F.get(key), dict) else {}
# _rect / HM rect stay in the ORIGINAL pose-0 pixel space (fx placement inside Rig, sp()/fc() helpers)
ent = {"_rect": [int(X0), int(Y0), int(W8 * S), int(H8 * S)], "_fit": round(float(sc), 3), "_mode": "head",
       "_rbox": [rb["x"] - ql, rb["y"] - qt, rw0 + ql + qr, rh0 + qt + qb]}
for n in HEADS:
    for tag, hn in (("", n), ("__blink", BLINK)):
        if tag and n in (9,):  # talking frames never blink
            continue
        sp = comp(strip(body, ERS[hn]), P[hn], body); sp.save(f"{D}/0_h{n}{tag}.png")
        hr = P[hn][by:by + rigbody.shape[0], bx:bx + rigbody.shape[1]]
        rg = comp(strip(rigbody, ERS[hn], bx, by), hr, rigbody); rfn = f"tg2/rig/vp_{key}/0/body_h{n}{tag}.png"; rg.save("public/" + rfn)
        e = ent.setdefault(str(n), {})
        e["sprite" + ("__blink" if tag else "")] = f"tg2/vp/{key}/0_h{n}{tag}.png"
        e["rig" + ("__blink" if tag else "")] = rfn
# re-read each json right before writing it (another character's batch may have written it meanwhile)
F = json.load(open("src/VP/faces.json")); F[key] = ent
jdump(F, "src/VP/faces.json", indent=0)
meta = json.load(open("src/Thanksgiving3/vp_sprites.json"))
for n in HEADS:
    for tag in ("", "__blink"):
        k = f"vp/{key}/0_h{n}{tag}"
        m0 = meta[f"vp/{key}/0"]
        meta[k] = [m0[0] + pl, m0[1] + pt, m0[2] + pl, m0[3] + pt, BW, BH]
jdump(meta, "src/Thanksgiving3/vp_sprites.json", separators=(",", ":"))
# HM rect for Act fx placement (vein/sweat/tears use vp_heads 0|<neutral>)
HJ = json.load(open("src/Thanksgiving3/vp_heads.json"))
HJ[f"vp/{key}/0|{HEADS[0]}"] = [int(X0), int(Y0), int(W8 * S), int(H8 * S)]
jdump(HJ, "src/Thanksgiving3/vp_heads.json", indent=0)
print(f"{key}: wrote {len(HEADS)} expressions (+blink)")
