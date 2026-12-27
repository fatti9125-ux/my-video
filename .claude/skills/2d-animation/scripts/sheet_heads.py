#!/usr/bin/env python3
"""Puppets that act with the sheet's OWN drawn expression heads (never invented brows / eyes / mouths).

  python3 sheet_heads.py <parts_dir> <spec.json> <public_root> <rel_dir> <meta_dir> <debug_dir> <Char> [...]

parts_dir/<Char>/<n>.png = 4x masters (sheet_svg.py up + parts.py). spec per character:
  {"heads": {"n":3,"happy":4,"angry":5,"worried":6}, "poses": {"0":{}, "1":{"add":[[x,y]],"drop":[[x,y]],"rot":1}},
   "face": {"3": {"el":[ids|box], "er":[..], "m":[..], "open":0|1}}, "donor": {"3": ["Char", 4]}}
Per head: full drawing `h<n>.svg` + small patches cut from the same drawing: blink, mouth closed / half / open. Per pose: the
torso without its head + the fit (scale, x, y, rotation) of every head on the pose's own head (silhouette overlap, chin pinned).
Every layer is the drawing itself as WebP (masters from hand_up.py: pen wobble and paint kept, nothing traced).
"""
import sys, os, json, base64, io
import numpy as np
from PIL import Image, ImageDraw
import scipy.ndimage as nd
import cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet_puppet import raster
LUM = np.array([.299, .587, .114])
load = lambda p: np.asarray(Image.open(p).convert("RGBA")).copy()


def svg(a, dst, clip=None):
    """write a layer as the drawing itself (WebP, soft alpha): no tracing. clip = [x0,y0,x1,y1] inside a: only that window, fading out over its own border"""
    a = a.astype(np.float32); H, W = a.shape[:2]
    if clip:
        x0, y0, x1, y1 = clip; a = a[y0:y1, x0:x1].copy(); h, w = a.shape[:2]
        d = np.minimum(np.minimum(np.arange(w)[None], w - 1 - np.arange(w)[None]), np.minimum(np.arange(h)[:, None], h - 1 - np.arange(h)[:, None])); a[..., 3] *= np.clip(d / 9, 0, 1)
    raster(a, dst)


def biggest(a):
    lab, n = nd.label(a[..., 3] > 60, np.ones((3, 3))); sz = np.bincount(lab.ravel()); sz[0] = 0
    a = a.copy(); a[..., 3] = np.where(nd.binary_dilation(lab == sz.argmax(), iterations=3), a[..., 3], 0)
    m = a[..., 3] > 60; xs = np.nonzero(m.any(0))[0]
    for x, d in ((xs.min(), 1), (xs.max(), -1)):          # drawing cut flat by the sheet's own edge: close it with an outline
        e = nd.binary_opening(m[:, x], np.ones(30))
        if e.sum() > 60:
            for j in range(20): a[..., :3][m[:, x + d * j] & nd.binary_dilation(e, iterations=12), x + d * j] = 10
    return a


def headmask(a, add=(), drop=(), top=.62, full=False, grow=17, at=None):
    """silhouette of the head: every colour region that belongs to it plus its outline"""
    H, W = a.shape[:2]; A = a[..., 3] > 120; rgb = a[..., :3].astype(np.float32); lum = rgb @ LUM
    reg = A & (lum >= 29); lab, n = nd.label(reg); sl = nd.find_objects(lab); cnt = np.bincount(lab.ravel())
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]; skin = (r > 200) & (r - b > 45) & (r - g > 18) & (g > 120) & (g < 215)
    sk = np.bincount(lab.ravel(), (skin & (np.arange(H)[:, None] < H * top)).ravel()); sk[0] = 0; f = int(sk.argmax())
    if top == 1:                                  # glasses / brows can cut a face in two: take the half with the mouth
        y_ = np.arange(H)[:, None]; s2 = np.bincount(lab.ravel(), (skin & (y_ > H * .55) & (y_ < H * .8)).ravel()); s2[0] = 0; f = int(s2.argmax())
    if at: f = int(lab[at[1], at[0]])              # glasses cut the face of a pose in two: a point on the half with the chin
    fy = np.nonzero(((lab == f) & skin).sum(1) > 25)[0]; chin = int(fy.max()); fh = np.ptp(fy) if top != 1 and not at else chin - np.nonzero(A.any(1))[0].min(); fx = np.nonzero((lab == f).any(0))[0]; w = np.ptp(fx)
    if full: return A, chin, lab == f
    com = nd.center_of_mass(reg, lab, range(1, n + 1)); keep = np.zeros(n + 1, bool); keep[f] = 1
    for i in range(1, n + 1):
        if cnt[i] < 12: continue
        cy, cx = com[i - 1]
        if cy < chin - .16 * fh and sl[i - 1][0].stop < chin + .12 * fh and fx.min() - 1.1 * w < cx < fx.max() + .9 * w: keep[i] = 1
    for q in add: keep[q if isinstance(q, int) else lab[q[1], q[0]]] = 1
    for x, y in drop: keep[lab[y, x]] = 0
    keep[0] = 0; m = nd.binary_dilation(keep[lab], iterations=grow) & A
    m = nd.binary_fill_holes(m); l2, _ = nd.label(m); m = l2 == np.bincount(l2[(lab == f)]).argmax()
    # ink above the collar that hangs on the head (hair tips) belongs to it too
    up = A & (np.arange(H)[:, None] < chin - .35 * fh); l3, _ = nd.label(up | m); m2 = m | (up & (l3 == np.bincount(l3[m]).argmax()) & (nd.distance_transform_edt(~m) < 60))
    return m2, chin, (lab == f)


def comps(a):
    lum = a[..., :3].astype(float) @ LUM; return nd.label((lum < 95) & (a[..., 3] > 120), np.ones((3, 3)))[0]


def pick(a, lab, items, thr=120):
    m = np.zeros(lab.shape, bool); lum = a[..., :3].astype(float) @ LUM
    for it in items:
        if isinstance(it, int): m |= lab == it
        elif isinstance(it, dict): q = np.zeros(lab.shape, np.uint8); cv2.fillPoly(q, [np.int32(it["poly"])], 1); m |= q > 0   # mouth that hangs from a moustache
        else: x0, y0, x1, y1 = it; m[y0:y1, x0:x1] |= lum[y0:y1, x0:x1] < thr
    return m


def wipe(a, m, grow=9):
    """paint the feature out with the skin around it"""
    rgb = a[..., :3]; H, W = m.shape; ys, xs = np.nonzero(m); p = 110; y0, y1, x0, x1 = max(0, ys.min() - p), min(H, ys.max() + p), max(0, xs.min() - p), min(W, xs.max() + p)
    c = rgb[y0:y1, x0:x1].astype(np.float32); q = m[y0:y1, x0:x1]; lum = c @ LUM; ch = c.max(2) - c.min(2)
    w = nd.binary_dilation(q, iterations=grow); other = (lum < 118) & ~nd.binary_dilation(q, iterations=4); w &= ~nd.binary_dilation(other, iterations=2)
    ok = (lum > 140) & (ch > 40) & ~w & ~nd.binary_dilation(other, iterations=5) & (a[y0:y1, x0:x1, 3] > 240)
    out = np.zeros_like(c); W8 = np.zeros(q.shape, np.float32)
    for s in (60, 26, 11):
        g = nd.gaussian_filter(ok.astype(np.float32), s); v = np.dstack([nd.gaussian_filter(np.where(ok, c[..., i], 0), s) for i in range(3)]) / (g[..., None] + 1e-6)
        k = np.clip(g / .12, 0, 1)[..., None] if s < 60 else 1; out = out * (1 - k) + v * k
    al = nd.gaussian_filter(w.astype(np.float32), 1.6); al = np.where(w, np.maximum(al, .0), al)[..., None]; al = np.where(nd.binary_dilation(q, iterations=max(3, grow - 5))[..., None] & w[..., None], 1, al)
    b = a.copy(); b[y0:y1, x0:x1, :3] = (c * (1 - al) + out * al).clip(0, 255); return b


def stroke(a, pts, w):
    """tapered ink line through a quadratic curve, antialiased"""
    H, W = a.shape[:2]; k = 3; (ax, ay), (bx, by), (cx, cy) = pts; pad = 40; x0, y0 = int(min(ax, cx, bx) - pad), int(min(ay, by, cy) - pad); w0, h0 = int(max(ax, cx, bx) + pad - x0), int(max(ay, by, cy) + pad - y0)
    im = Image.new("L", (w0 * k, h0 * k), 0); d = ImageDraw.Draw(im)
    for i in range(241):
        t = i / 240; x = (1 - t) ** 2 * ax + 2 * t * (1 - t) * bx + t * t * cx; y = (1 - t) ** 2 * ay + 2 * t * (1 - t) * by + t * t * cy; r = w / 2 * (.42 + .58 * np.sin(np.pi * t) ** .6) * k
        d.ellipse([(x - x0) * k - r, (y - y0) * k - r, (x - x0) * k + r, (y - y0) * k + r], fill=255)
    m = np.asarray(im.resize((w0, h0), Image.LANCZOS)).astype(np.float32)[..., None] / 255; b = a.copy(); s = b[y0:y0 + h0, x0:x0 + w0, :3].astype(np.float32); m = m[:s.shape[0], :s.shape[1]]
    b[y0:y0 + h0, x0:x0 + w0, :3] = (s * (1 - m) + np.array([10, 9, 10]) * m).clip(0, 255); return b


def eyeblob(a, pt):
    """a pupil that hangs off a brow or a lash: the roundest dark blob near pt, cut free of the stroke it touches"""
    x, y = pt; w = 62; x0, y0 = max(0, x - w), max(0, y - w); sub = (a[y0:y + w, x0:x + w, :3].astype(float) @ LUM < 105) & (a[y0:y + w, x0:x + w, 3] > 120); yy, xx = np.mgrid[:sub.shape[0], :sub.shape[1]]
    for r in range(26, 8, -1):
        d = np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r; o = nd.binary_opening(np.pad(sub, r), d)[r:-r, r:-r]; l, n = nd.label(o)
        near = [i for i in range(1, n + 1) if np.hypot(xx[l == i].mean() - (x - x0), yy[l == i].mean() - (y - y0)) < 24]
        if near:
            r = max(8, r - 2); d = np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r; o = nd.binary_opening(np.pad(sub, r), d)[r:-r, r:-r]; l, n = nd.label(o); i = min(range(1, n + 1), key=lambda i: np.hypot(xx[l == i].mean() - (x - x0), yy[l == i].mean() - (y - y0)))
            m = np.zeros(a.shape[:2], bool); m[y0:y + w, x0:x + w] = nd.binary_dilation(l == i, iterations=3) & sub; return m
    raise SystemExit(f"no pupil near {pt}")


def layer(a, m, dst, ink=None):
    """one drawn piece (pupil, brow) as its own transparent layer; returns its box"""
    al = nd.gaussian_filter(nd.binary_dilation(m, iterations=1).astype(np.float32), 1.3); ys, xs = np.nonzero(al > .02); y0, y1, x0, x1 = max(0, ys.min() - 2), ys.max() + 3, max(0, xs.min() - 2), xs.max() + 3
    o = a[y0:y1, x0:x1].astype(np.float32).copy(); mm = m[y0:y1, x0:x1]; core = nd.binary_erosion(mm, iterations=3); core = core if core.any() else mm; i = nd.distance_transform_edt(~core, return_distances=False, return_indices=True); o[..., :3] = np.where(core[..., None], o[..., :3], o[..., :3][tuple(i)]); o[..., 3] = al[y0:y1, x0:x1] * 255
    raster(o, dst); return [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]


def eyekit(a, ids, fs, hdir, n):
    """pupils, brows and closed lids as separate layers + the head with the skin painted clean under them"""
    H, W = ids.shape; ey = []; h = {}; ink = (a[..., :3].astype(float) @ LUM < 95) & (a[..., 3] > 120)
    for j, k in enumerate(("el", "er")): ey.append(eyeblob(a, fs["pt"][j]) if fs.get("pt") else pick(a, ids, fs[k]))
    both = ey[0] | ey[1]; l, _ = nd.label(ink & ~nd.binary_dilation(both, iterations=2), np.ones((3, 3))); z = np.bincount(l.ravel()); sl = nd.find_objects(l); cl = both.copy(); br = [None, None]
    for j, m in enumerate(ey):
        ys, xs = np.nonzero(m); cx = (xs.min() + xs.max()) / 2; best = 0
        for i, q in enumerate(sl, 1):
            if q is None or z[i] < 700: continue
            y0, y1, x0, x1 = q[0].start, q[0].stop, q[1].start, q[1].stop; w, hh = x1 - x0, y1 - y0; my = (y0 + y1) / 2
            if 60 < w < .34 * W and hh < .2 * H and w > 1.05 * hh and x0 - 45 < cx < x1 + 45 and ys.min() - .26 * H < my < ys.min() + 14 and z[i] > best: best = z[i]; br[j] = l == i
    if br[0] is not None and br[1] is not None and (br[0] & br[1]).any(): br = [None, None]
    if fs.get("pt"):                       # pupil cut out of the brow it hangs from: give the stroke back its full width under it
        for j, m in enumerate(ey):
            if br[j] is None: continue
            ys, xs = np.nonzero(m); near = nd.binary_dilation(m, iterations=6); b = br[j].copy()
            for i, q in enumerate(sl, 1):       # hook of the brow on the pupil's other side
                if q is not None and 60 < z[i] < 2500 and q[0].start < ys.min() + 12 and q[1].stop - q[1].start < 90 and ((l == i) & near).any(): b |= l == i
            if not (nd.binary_dilation(b, iterations=5) & m).any(): continue
            by, bx_ = np.nonzero(b); hull = np.zeros((H, W), np.uint8); cv2.fillConvexPoly(hull, cv2.convexHull(np.stack([bx_, by], 1).astype(np.int32)), 1)
            b |= (hull > 0) & ink & nd.binary_dilation(m, iterations=3); d4 = np.hypot(*np.mgrid[-4:5, -4:5]) <= 4; b = nd.binary_opening(nd.binary_closing(b, iterations=4) & ink, d4); g_, _ = nd.label(b); zz = np.bincount(g_.ravel()); zz[0] = 0; br[j] = g_ == zz.argmax()
    for j, m in enumerate(ey):
        h["lr"[j]] = layer(a, m, f"{hdir}/{n}{'lr'[j]}.webp")
        if br[j] is not None: h["pq"[j]] = layer(a, br[j], f"{hdir}/{n}{'pq'[j]}.webp"); cl |= br[j]
    clean = wipe(a, cl, 9)
    # how far the pupils can travel before they touch other ink (pair moves together)
    oth = nd.binary_dilation(ink & ~nd.binary_dilation(cl, iterations=3), iterations=5); room = []
    for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        g = 0
        while g < 26 and not any((np.roll(m, (dy * (g + 2), dx * (g + 2)), (0, 1)) & oth).any() for m in ey): g += 2
        room.append(g)
    h["room"] = room
    if not fs.get("shape"):
        t = np.zeros_like(a); lw = fs.get("lw", 14)
        for m in ey:
            ys, xs = np.nonzero(m); w = np.ptp(xs); hh = np.ptp(ys); cx = (xs.min() + xs.max()) / 2; cy = ys.min() + hh * .62; ww = max(33, w * .5 + 12); s_ = stroke(np.full_like(a, 255), ((cx - ww, cy - 5), (cx, cy + max(15, hh * .42)), (cx + ww, cy - 5)), lw)
            t[..., 3] = np.maximum(t[..., 3], 255 - s_[..., 0])
        ys, xs = np.nonzero(t[..., 3] > 4); t[..., :3] = 10; y0, y1, x0, x1 = ys.min() - 3, ys.max() + 4, xs.min() - 3, xs.max() + 4; raster(t[y0:y1, x0:x1], f"{hdir}/{n}k.webp"); h["k"] = [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]
    return clean, h, t if not fs.get("shape") else None


def mouthcut(a, items, ids=None):
    m = nd.binary_fill_holes(pick(a, comps(a) if ids is None else ids, items)); s = nd.gaussian_filter(nd.binary_dilation(m, iterations=1).astype(np.float32), .9); ys, xs = np.nonzero(m)
    y0, y1, x0, x1 = ys.min() - 5, ys.max() + 6, xs.min() - 5, xs.max() + 6
    c = a[y0:y1, x0:x1, :3].astype(np.float32); al = s[y0:y1, x0:x1]; mm = m[y0:y1, x0:x1]; c = np.where(mm[..., None], c, np.minimum(c, 40)); return c, al


def paste(a, cut, cx, cy, sx, sy):
    c, al = cut; h, w = al.shape; nw, nh = max(8, round(w * sx)), max(6, round(h * sy)); c = cv2.resize(c, (nw, nh), interpolation=cv2.INTER_AREA if sx < 1 else cv2.INTER_CUBIC).clip(0, 255); al = cv2.resize(al, (nw, nh), interpolation=cv2.INTER_AREA).clip(0, 1)[..., None]
    x0, y0 = round(cx - nw / 2), round(cy - nh / 2); b = a.copy(); s = b[y0:y0 + nh, x0:x0 + nw, :3].astype(np.float32); b[y0:y0 + nh, x0:x0 + nw, :3] = (s * (1 - al) + c * al).clip(0, 255); return b


def window(a, at, b, c, w, h):
    """mouth inside a beard: the mouth of another head of the same man (b, mouth centre c) with the beard around it, laid soft-edged over a's mouth (centre at)"""
    o = a.copy(); W, H_ = w // 2, h // 2; yy, xx = np.mgrid[-H_:H_, -W:W]; m = np.clip((1 - (np.abs(xx / W) ** 4 + np.abs(yy / H_) ** 4)) * 3.2, 0, 1).astype(np.float32)[..., None]
    p = b[c[1] - H_:c[1] + H_, c[0] - W:c[0] + W, :3].astype(np.float32); q = o[at[1] - H_:at[1] + H_, at[0] - W:at[0] + W, :3]; q[...] = (q * (1 - m) + p * m).clip(0, 255); return o


def patch(base, var, dst, M=30):
    d = np.abs(base[..., :3].astype(int) - var[..., :3]).max(2) > 3; ys, xs = np.nonzero(d); H, W = d.shape; q = 14
    x0, y0, x1, y1 = max(0, xs.min() - q), max(0, ys.min() - q), min(W, xs.max() + q), min(H, ys.max() + q)
    X0, Y0, X1, Y1 = max(0, x0 - M), max(0, y0 - M), min(W, x1 + M), min(H, y1 + M)
    svg(var[Y0:Y1, X0:X1], dst, [int(x0 - X0), int(y0 - Y0), int(x1 - X0), int(y1 - Y0)]); return [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]


def fit(src, dst, srcchin, dstchin, rot, r0=0.):
    """similarity that lays head silhouette src on dst: max overlap, chin pinned"""
    q = 8; a = src[::q, ::q].astype(np.uint8); b = dst[::q, ::q]; H, W = b.shape; pad = 60
    B = np.pad(b, pad); best = (-1,)
    ys, xs = np.nonzero(b); bcx, bw, bh = (xs.min() + xs.max()) / 2, np.ptp(xs), np.ptp(ys); ys, xs = np.nonzero(a); acx, aw, ah = (xs.min() + xs.max()) / 2, np.ptp(xs), np.ptp(ys); s0 = np.sqrt(bw * bh / (aw * ah)); acy = (ys.min() + ys.max()) / 2; yy, xx = np.nonzero(b); bcy = (yy.min() + yy.max()) / 2
    def iou(s, r, dx, dy):
        c, n = np.cos(np.radians(r)) * s, np.sin(np.radians(r)) * s
        M = np.float32([[c, -n, bcx + dx + pad - (c * acx - n * acy)], [n, c, bcy + dy + pad - (n * acx + c * acy)]])
        w = cv2.warpAffine(a, M, (B.shape[1], B.shape[0])) > 0; return (w & B).sum() / (w | B).sum(), M
    cur = [s0, r0, 0., 0.]; st = [.06, 6. if rot else 0, 5., 5.]; v = iou(*cur)[0]
    for _ in range(60):
        imp = False
        for i in range(4):
            if not st[i]: continue
            for sg in (1, -1):
                t = list(cur); t[i] += sg * st[i]; u = iou(*t)[0]
                if u > v + 1e-5: v, cur, imp = u, t, True
        if not imp: st = [x * .5 for x in st]
        if st[2] < .1: break
    s, r, dx, dy = cur; _, M = iou(*cur); M = M.copy(); M[:, 2] = (M[:, 2] - pad) * q
    return float(v), float(s), float(r), [float(M[0, 2]), float(M[1, 2])]


def run(P, spec, root, rel, mdir, dbg, c):
    sp = spec[c]; out = f"{root}/{rel}/{c}"; meta = json.load(open(f"{mdir}/{c}.json")) if os.path.exists(f"{mdir}/{c}.json") and os.environ.get("ONLY") else {"heads": {}, "poses": {}}
    only = os.environ.get("ONLY"); src = sp.get("src", c); hs = {}; tiles = []
    hdir = f"{out}/h"; os.makedirs(hdir, exist_ok=True); inv = {}
    for k, n in sp["heads"].items(): inv.setdefault(str(n), k)
    for n in inv:
        a = biggest(load(f"{P}/{src}/{n}.png")); fs = sp["face"][n]
        hsp = sp.get("hm", {}).get(n, {}); m, chin, face = headmask(a, hsp.get("add", ()), hsp.get("drop", ()), 1, not sp.get("bust"), 27)
        ids = comps(load(f"{P}/{src}/{n}.png")); a0 = a.copy(); a[..., 3] = np.where(m, a[..., 3], 0); hs[n] = (m, chin)
        if only == "poses": continue
        bx = lambda it: (lambda z: [int(z[1].min()), int(z[0].min()), int(z[1].max()) + 1, int(z[0].max()) + 1])(np.nonzero(pick(a0, ids, it)))
        h = {"W": a.shape[1], "H": a.shape[0], "chin": chin}; views = [a]
        if fs.get("pt") or fs.get("el"):
            clean_, kit, lids = eyekit(a, ids, fs, hdir, n); h.update(kit); h["eyes"] = [[h[c_][0] + h[c_][2] / 2, h[c_][1] + h[c_][3] / 2] for c_ in "lr"]; svg(clean_, f"{hdir}/{n}.webp"); views.append(clean_)
        else: h["eyes"] = [[fs["at"][q_][0], fs["at"][q_][1]] for q_ in (0, 1)]; svg(a, f"{hdir}/{n}.webp")
        if fs.get("win"):                       # bearded man: whole mouth areas are exchanged, nothing is painted out with skin
            o_ = fs["win"]; other = sp["face"][str(o_["from"])]["win"]; B = load(f"{P}/{src}/{o_['from']}.png"); big = o_ if fs["open"] else other
            v_ = window(a, o_["c"], B, other["c"], big["w"], big["h"]); h["mc" if fs["open"] else "mo"] = patch(a, v_, f"{hdir}/{n}{'c' if fs['open'] else 'o'}.webp"); h["open"] = fs["open"]; meta["heads"][n] = h; tiles += [*views, v_]; continue
        if fs.get("nom"): cx_, cy_, w_m, h_m = fs["nom"]; mb = [cx_ - w_m // 2, cy_ - h_m // 2, cx_ + w_m // 2, cy_ + h_m // 2]; clean = a      # no mouth drawn (under a moustache): only the open ones are added
        else: mb = bx(fs["m"]); mm = nd.binary_fill_holes(pick(a, ids, fs["m"])); clean = wipe(a, mm, 9)
        cx, cy, w, hh = (mb[0] + mb[2]) / 2, (mb[1] + mb[3]) / 2, mb[2] - mb[0], mb[3] - mb[1]; smile = inv[n] == "happy" or fs.get("smile")
        if fs["open"]:
            cut = mouthcut(a0, fs["m"], ids); y = mb[1] + hh * .42; d = w * (.2 if smile else -.13); lw = w * .43
            closed = clean if fs.get("noline") else stroke(clean, ((cx - lw, y - d * .5), (cx, y + d * 1.3), (cx + lw, y - d * .5)), 12.5); h["mc"] = patch(a, closed, f"{hdir}/{n}c.webp")
            mid = paste(clean, cut, cx, mb[1] + hh * .45, .86, .55); h["mm"] = patch(a, mid, f"{hdir}/{n}m.webp"); views += [closed, mid]
        else:
            dc, dn = sp.get("donor", {}).get(n, [src, None]); ds = spec[dc]; dsrc = ds.get("src", dc); dn = dn or sp["heads"]["worried"]; D = load(f"{P}/{dsrc}/{dn}.png"); cut = mouthcut(D, ds["face"][str(dn)]["m"]); cw = cut[1].shape[1]; tw = min(max(w * .82, 95), 175); s = tw / cw; y = cy + (cut[1].shape[0] * s * .22 if smile else cut[1].shape[0] * s * .12)
            opn = paste(clean, cut, cx, y, s, s); mid = paste(clean, cut, cx, cy, s * .88, s * .52); h["mo"] = patch(a, opn, f"{hdir}/{n}o.webp"); h["mm"] = patch(a, mid, f"{hdir}/{n}m.webp"); views += [mid, opn]
        h["open"] = fs["open"]; meta["heads"][n] = h
        for v in views: tiles.append(v)
    meta["exp"] = {k: str(n) for k, n in sp["heads"].items()}
    old = json.load(open(sp["old"])) if "old" in sp else {}
    pt = []
    for p, ps in sp["poses"].items():
        a = load(f"{P}/{ps.get('src', src)}/{ps.get('n', p)}.png"); m, chin, face = headmask(a, ps.get("add", ()), ps.get("drop", ()), ps.get("top", .62), at=ps.get("at")); A = a[..., 3] > 100
        t = a.copy(); H, W = A.shape; body = A & ~m; l, _ = nd.label(body, np.ones((3, 3))); sz = np.bincount(l.ravel()); sz[0] = 0
        for i in np.nonzero(sz)[0]:                    # crumbs of the old head's outline
            if sz[i] < 1500 and nd.distance_transform_edt(~m)[l == i].min() < 4 and "keep" not in ps: body[l == i] = 0
        edt = nd.distance_transform_edt(~m); D = np.hypot(*np.mgrid[-11:12, -11:12]) <= 11; fat = nd.binary_dilation(nd.binary_opening(body, D), iterations=5)
        arc = body & ~fat & (edt < 70) & ((np.arange(H)[:, None] < chin + 10) | (bool(ps.get('add')) & (np.arange(H)[:, None] < chin + 150) & (edt < 34) & (np.arange(W)[None] < np.nonzero(face.any(0))[0].min() + 40)))            # what is left of the old outline and hair tips
        body &= ~arc
        r5 = np.hypot(*np.mgrid[-5:6, -5:6]) <= 5; body &= ~(~nd.binary_dilation(nd.binary_opening(body, r5), iterations=2) & (edt < 130) & (np.arange(H)[:, None] < chin + 150))     # whiskers of the old outline
        held = np.zeros((H, W), bool)
        for poly in ps.get("hold", ()):                # thin arm / prop beside the head that the outline filters above would eat: kept as drawn
            q_ = np.zeros((H, W), np.uint8); cv2.fillPoly(q_, [np.int32(poly)], 1); held |= (q_ > 0) & A
        body |= held
        l, _ = nd.label(body, np.ones((3, 3))); sz = np.bincount(l.ravel()); sz[0] = 0; body &= l == sz.argmax() if ps.get("one", 1) else True
        # collar under the chin: hull of the torso near the neck, filled with the nearest torso colour
        tk = 21; D2 = np.hypot(*np.mgrid[-tk:tk + 1, -tk:tk + 1]) <= tk; trunk = nd.binary_opening(body, D2)
        ys, xs = np.nonzero(trunk & (np.arange(H)[:, None] < chin + 190) & (nd.distance_transform_edt(~m) < 130)); hull = np.zeros((H, W), np.uint8)
        if len(xs): cv2.fillConvexPoly(hull, cv2.convexHull(np.stack([xs, ys], 1).astype(np.int32)), 1)
        mx = np.nonzero(m.any(0))[0]; fx = np.nonzero(face[max(0, chin - 40):chin].any(0))[0].mean(); near = np.abs(np.arange(W)[None] - fx) < .2 * np.ptp(mx); allh = np.ones((H, W), bool)
        F = {}
        for n, (hm, hc) in hs.items():
            v, s, r, (tx, ty) = fit(hm, m, hc, chin, ps.get("rot") and not F, next(iter(F.values()))[2] if F else 0.); cr, sr = np.cos(np.radians(r)) * s, np.sin(np.radians(r)) * s
            ty += (chin + 14 + ps.get("dy", 4)) - (sr * hm.shape[1] / 2 + cr * (hc + 14) + ty); tx += ps.get("dx", 0); F[n] = (v, s, r, tx, ty)
            allh &= cv2.warpAffine(hm.astype(np.uint8), np.float32([[cr, -sr, tx], [sr, cr, ty]]), (W, H)) > 0
        hole = (hull > 0) & m & (np.arange(H)[:, None] > chin - ps.get("neck", 60)) & ps.get("hull", True); hole |= (hull > 0) & m & (np.arange(H)[:, None] > chin - ps.get("up", 110)) & (np.arange(H)[:, None] < chin + 60); hole = nd.binary_opening(hole, iterations=3); lm_ = a[..., :3].astype(np.float32) @ LUM; lo_ = nd.minimum_filter(lm_, 11); solid = nd.binary_erosion(body, iterations=5) & (lo_ > 38) & (nd.maximum_filter(lm_, 11) - lo_ < 34); _, (iy, ix) = nd.distance_transform_edt(~solid, return_indices=True)
        hole &= ~held
        t[..., 3] = np.where(body, a[..., 3], np.where(hole, 255, 0)); t[..., :3] = np.where((hole | (m & ~body))[..., None], a[iy, ix, :3], a[..., :3])
        solid_ = nd.binary_closing(np.pad(body | hole, 9), iterations=6)[9:-9, 9:-9]; edge = hole & (nd.distance_transform_edt(np.pad(solid_ , 1))[1:-1, 1:-1] < 14); t[..., :3] = np.where(edge[..., None], 10, t[..., :3])
        gap = solid_ & ~(body | hole) & nd.binary_dilation(hole, iterations=12); t[..., 3] = np.where(gap, 255, t[..., 3]); t[..., :3] = np.where(gap[..., None], 10, t[..., :3])
        for poly, col in ps.get("paint", ()):          # hand touch-up in pose pixels: colour, or null = cut away
            q_ = np.zeros((H, W), np.uint8); cv2.fillPoly(q_, [np.int32(poly)], 1); q_ = q_ > 0
            if col is None: t[..., 3] = np.where(q_, 0, t[..., 3])
            else:
                t[..., :3] = np.where(q_[..., None], col[:3], t[..., :3])
                if len(col) > 3: t[..., 3] = np.where(q_, 255, t[..., 3])      # 4 numbers = solid patch (neck behind the jaw)
        fits = {}; row = []
        for n, (v, s, r, tx, ty) in F.items(): fits[n] = {"s": round(s, 4), "r": round(r, 2), "x": round(tx, 1), "y": round(ty, 1)}; row.append((n, v))
        meta["poses"][p] = {"fit": fits, "chin": chin}
        print(c, "pose", p, "chin", chin, "fit", {n: round(v, 3) for n, v in row}, "s", [f["s"] for f in fits.values()], flush=True)
        # limbs already cut by sheet_puppet.py stay layers of their own: remove them from the torso
        om = json.load(open(f"{os.environ['LIMBS']}/{c}.{p}.json"));
        if om["limbs"]:
            import re
            for L in om["limbs"]:
                r_ = nd.binary_opening(A, np.hypot(*np.mgrid[-17:18, -17:18]) <= 17); lr_, _ = nd.label(r_); zr_ = np.bincount(lr_.ravel()); zr_[0] = 0; r_ = (zr_ > 9000)[lr_]
            nr_ = nd.binary_dilation(r_, np.hypot(*np.mgrid[-5:6, -5:6]) <= 5); thin = A & ~nr_ & ~m; l3, n3 = nd.label(thin, np.ones((3, 3)))
            for L in om["limbs"]:
                w_ = l3[L["y"]:L["y"] + L["h"], L["x"]:L["x"] + L["w"]]; bc = np.bincount(w_.ravel()); bc[0] = 0
                if bc.max(initial=0): t[..., 3] = np.where(l3 == bc.argmax(), 0, t[..., 3])
        svg(t, f"{out}/{p}/torso.webp"); meta["poses"][p]["torso"] = f"{rel}/{c}/{p}/torso.webp"
        for n in hs:
            f = fits[n]; h_ = biggest(load(f"{P}/{src}/{n}.png")); h_[..., 3] = np.where(hs[n][0], h_[..., 3], 0); cr, sr = np.cos(np.radians(f["r"])) * f["s"], np.sin(np.radians(f["r"])) * f["s"]
            pm = h_.astype(np.float32); pm[..., :3] *= pm[..., 3:] / 255; w_ = cv2.warpAffine(pm, np.float32([[cr, -sr, f["x"] + 60], [sr, cr, f["y"] + 60]]), (W + 120, H + 120), flags=cv2.INTER_AREA)
            bg = np.full((H + 120, W + 120, 3), (190, 60, 90), np.float32); ta = np.pad(t.astype(np.float32), ((60, 60), (60, 60), (0, 0))); al = ta[..., 3:] / 255; bg = bg * (1 - al) + ta[..., :3] * al; al = w_[..., 3:] / 255; bg = bg * (1 - al) + w_[..., :3]
            pt.append(Image.fromarray(bg.clip(0, 255).astype(np.uint8)).resize(((W + 120) // 3, (H + 120) // 3), Image.LANCZOS))
    json.dump(meta, open(f"{mdir}/{c}.json", "w"))
    if tiles:
        T = [Image.alpha_composite(Image.new("RGBA", (t.shape[1], t.shape[0]), (190, 60, 90, 255)), Image.fromarray(t)).convert("RGB").resize((t.shape[1] // 3, t.shape[0] // 3), Image.LANCZOS) for t in tiles]; sheet(T, f"{dbg}/{c}.h.png", 8)
    if pt: sheet(pt, f"{dbg}/{c}.p.png", 8)


def sheet(T, dst, cols):
    w, h = max(t.width for t in T), max(t.height for t in T); o = Image.new("RGB", (w * min(cols, len(T)), h * ((len(T) + cols - 1) // cols)))
    for i, t in enumerate(T): o.paste(t, (i % cols * w, i // cols * h))
    o.save(dst)


if __name__ == "__main__":
    P, sj, root, rel, mdir, dbg = sys.argv[1:7]; spec = json.load(open(sj)); [os.makedirs(d, exist_ok=True) for d in (mdir, dbg)]
    for c in sys.argv[7:]: run(P, spec, root, rel, mdir, dbg, c)
