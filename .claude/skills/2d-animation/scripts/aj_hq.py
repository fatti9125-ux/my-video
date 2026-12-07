#!/usr/bin/env python3
"""Rebuild one grid-pack character (aj2_*) at high quality, IN PLACE, keeping every file name and drawing box.

Why (user review, Part 1): white rims around every character, clipped hair on expression bodies, missing chin
outlines, smeared open mouths, jaggy hands. Causes: the pack is enlarged + 128-colour palettised (soft, blocky
outlines); the old cut kept the sheet's pale anti-alias rim; expression bodies were built in the pose-0 box (hair
clipped) with colour-guess erasing (lost outlines); vector tracing then posterised the fills.

This tool:
  1. POSES  vp/<key>/N.png (N 0..15): the sheet region of the old crop is redrawn by sr_cartoon.upscale (Real-ESRGAN
     anime) at D px per sheet px, then CUT ON THE OUTLINE: the background is flood-filled from the border through
     everything that is not dark ink, so it stops at the black outline; the outside anti-alias band becomes pure ink
     colour with alpha from its darkness (no white can survive outside the line). Enclosed white holes are cleared
     where the old cut had them transparent (arm loops). The old drawing box is kept: same meta, same offsets.
  2. VARIANTS  N__noscar / N__noboot ...: the old base->variant difference (removed or repainted pixels) is mapped
     onto the new art (removed -> transparent, repainted -> inpainted).
  3. EXPRESSION BODIES  0_hK (+__fill, __blink, __noscar): FACE TRANSPLANT. The sheet's expression heads are separate
     drawings (other jaw, hair, size), so the body keeps its own head and only the face interior of head K (eyes,
     brows, nose, mouth, scar) is registered onto the body's face region (mask IoU) and pasted. Same canvas and meta
     as pose 0, so expression cuts never change the head's shape. Blinks: K's pupils painted out (a brow they hang
     from is kept above its fitted lower edge) and a lid arc drawn in K's stroke width.
  4. RIGS  rig/vp_<key>/P/*: every layer is re-cut from the new pose with the old layer's mask (limbs) or as
     pose minus limb-only pixels (bodies; body_hK from the new 0_hK). Pose 0's body box grows with the heads.
Usage: OLD=<backup of public/tg2 holding vp/<key>, rig/vp_<key>> [ROWS=..] [D=3] python3 -I aj_hq.py <sheet.png> <key>
"""
import os, sys, json, glob, re
import numpy as np, scipy.ndimage as nd, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sr_cartoon import upscale

sheet_path, key = sys.argv[1], sys.argv[2]
OLD = os.environ["OLD"]
PUB = "public/tg2"
D = float(os.environ.get("D", 3))
META_F, RIG_F, FACE_F, HEAD_F = "src/Thanksgiving3/vp_sprites.json", "src/VP/vprig.json", "src/VP/faces.json", "src/Thanksgiving3/vp_heads.json"
meta, rigs, faces, heads = (json.load(open(f)) for f in (META_F, RIG_F, FACE_F, HEAD_F))
ROWS = [(130, 1232), (1318, 2462), (2548, 3692), (3778, 4922)]
if os.environ.get("ROWS"):
    ROWS = [tuple(int(v) for v in r.split(",")) for r in os.environ["ROWS"].split(";")]
CELL_OF = {1: 0, 0: 1}                       # output number -> sheet cell (0 and 1 swapped by the cutter)
INK = np.array([22, 19, 19], np.float32)
sheet = np.asarray(Image.open(sheet_path).convert("RGB"))
SH, SW = sheet.shape[:2]; fy = SH / 5120
offs = {int(k): v for k, v in json.load(open(f"{OLD}/vp/{key}/_offsets.json")).items()}
LOG = []


def rgba(p):
    return np.asarray(Image.open(p).convert("RGBA")).astype(np.float32)


def save(arr, p):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    Image.fromarray(np.clip(arr + 0.5, 0, 255).astype(np.uint8), "RGBA").save(p, optimize=True)


def rs(a, w, h, filt=Image.BILINEAR):
    """resize a float array (H,W) or (H,W,C) to w x h"""
    if a.ndim == 2:
        return np.asarray(Image.fromarray(a.astype(np.float32), "F").resize((w, h), filt))
    return np.dstack([rs(a[..., c], w, h, filt) for c in range(a.shape[2])])


# ------------------------------------------------------------------------------------------------ 1. poses
def cell_origin(n):
    cell = CELL_OF.get(n, n)
    r, c = divmod(cell, 4)
    return int(c * SW / 4), int(ROWS[r][0] * fy)


def detect_s():
    """old PNG px per sheet px (1, or 2 for a sheet cut at 2x)"""
    best = None
    for s in (1.0, 2.0):
        sc = 0; n = 0
        for k in (0, 1, 2):
            p = f"{OLD}/vp/{key}/{k}.png"
            if not os.path.exists(p) or k not in offs: continue
            a = rgba(p)[..., 3] / 255
            h, w = a.shape; cx, cy = cell_origin(k)
            x0, y0 = int(round(cx + offs[k][0] / s)), int(round(cy + offs[k][1] / s))
            ww, hh = max(1, round(w / s)), max(1, round(h / s))
            reg = sheet[y0:y0 + hh, x0:x0 + ww].min(2) < 236
            if reg.shape != (hh, ww): sc -= 1; continue
            m = rs(a, ww, hh) > 0.5
            sc += (m & reg).sum() / max(1, (m | reg).sum()); n += 1
        sc /= max(n, 1)
        if best is None or sc > best[0]: best = (sc, s)
    return best[1], best[0]


S_OLD, iou = detect_s()
R = D / S_OLD                                 # new px per old px
print(f"{key}: old density {S_OLD}x sheet, fit IoU {iou:.3f}, new/old = {R}")


def cut(rgb, olda):
    """outline cut of an SR crop on white: rgb float (H,W,3), olda old alpha on the same grid -> RGBA"""
    lum = rgb @ np.array([0.299, 0.587, 0.114], np.float32)
    mn, mx = rgb.min(2), rgb.max(2)
    ink = lum < 105
    bgl = (mn > 228) & ((mx - mn) < 14)                      # sheet white
    big = (6 * D) ** 2
    def leaks(ext):
        """filled regions the old cut had opaque that the flood reached (a gap in the outline, e.g. an open chin)"""
        lm = ext & (olda > 0.9) & ~bgl & ~ink
        ll, n = nd.label(lm)
        if not n: return lm & False, 0
        sz = nd.sum(lm, ll, range(1, n + 1))
        keep = 1 + np.nonzero(sz > big)[0]
        return np.isin(ll, keep), (sz[sz > big].sum() if len(keep) else 0)
    for close in range(0, 7):
        bar = nd.binary_closing(ink, iterations=close) | ink if close else ink
        lab, _ = nd.label(~bar)
        edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
        ext = np.isin(lab, edge[edge > 0])
        lk, la = leaks(ext)
        leak = la / max(1, (olda > 0.95).sum())
        if la == 0: break
    inside = ~ext
    if la:
        # still open: refill the leaked fill from the old cut and give its open side an outline
        inside |= lk
        # the leaked region's edge comes from the old (3x coarser) alpha: smooth it there, then ink a round band
        zone = nd.binary_dilation(lk, iterations=max(2, int(round(4 * D))))
        sm = nd.gaussian_filter(inside.astype(np.float32), 1.5 * D) > 0.5
        inside = np.where(zone, sm | (inside & ink & ~nd.binary_dilation(lk, iterations=1)), inside)
        w = max(2, int(round(2.5 * D)))
        rim = zone & inside & (nd.distance_transform_edt(inside) <= w)
        rgb = rgb.copy(); rgb[rim] = INK
    il, n = nd.label(inside)
    if n:
        ov = nd.mean(olda > 0.5, il, range(1, n + 1))
        inside = np.isin(il, 1 + np.nonzero(ov > 0.25)[0])
    # pale pixels the old cut had transparent: enclosed sheet-white holes and closing bridges
    pale = inside & (mn > 228) & ((mx - mn) < 14)
    pl, m = nd.label(pale)
    if m:
        oa = nd.mean(olda, pl, range(1, m + 1))
        inside &= ~np.isin(pl, 1 + np.nonzero(oa < 0.35)[0])
    inside = nd.binary_opening(inside, iterations=1) | (inside & ink)
    # stray specks (a pen dash under a foot): drop detached pieces under 0.3 % of the drawing
    il, n = nd.label(inside)
    if n > 1:
        sz = nd.sum(inside, il, range(1, n + 1))
        inside = np.isin(il, 1 + np.nonzero(sz >= 0.003 * sz.sum())[0])
    # small light specks on the silhouette edge (sheet white caught in a corner between strokes) -> ink
    lt = inside & (lum > 185) & ((mx - mn) < 24)
    ll, ln = nd.label(lt)
    if ln:
        edgeb = inside & ~nd.binary_erosion(inside, iterations=2)
        lsz = nd.sum(lt, ll, range(1, ln + 1)); ltouch = nd.maximum(edgeb, ll, range(1, ln + 1))
        spk = np.isin(ll, 1 + np.nonzero((lsz < (4 * D) ** 2) & (np.asarray(ltouch) > 0))[0])
        if spk.any():
            rgb = rgb.copy(); rgb[nd.binary_dilation(spk, iterations=1) & inside] = INK
    # pinholes: tiny enclosed transparent spots (left by the pale / opening passes) take the nearest inside colour
    holes = nd.binary_fill_holes(inside) & ~inside
    hl, hn = nd.label(holes)
    if hn:
        hs = nd.sum(holes, hl, range(1, hn + 1))
        pin = np.isin(hl, 1 + np.nonzero(hs <= (2 * D) ** 2)[0])
        if pin.any():
            _, (iy, ix) = nd.distance_transform_edt(~inside, return_indices=True)
            rgb = rgb.copy(); rgb[pin] = rgb[iy, ix][pin]; inside = inside | pin
    a = inside.astype(np.float32)
    ring = nd.binary_dilation(inside, iterations=max(2, int(round(D)))) & ~inside
    t = np.clip((246 - lum) / (246 - 40), 0, 1)
    a[ring] = t[ring]
    out = rgb.copy()
    out[ring] = INK
    out = dehalo(out, inside, ink)
    return np.dstack([out, a * 255]), leak


def dehalo(out, inside, ink):
    """the SR model leaves a faint light halo in the fill beside every inner line (eyes, brows, folds): a near-line
    pixel that is a lightened copy of its own region's fill (same region, <= 85 % toward white) takes that fill"""
    reg = inside & ~ink
    lab, _ = nd.label(reg)
    d = nd.distance_transform_edt(~ink)
    near = reg & (d <= 6 * D)
    far = reg & (d > 6 * D) & (d <= 10 * D)
    if not near.any() or not far.any(): return out
    _, (iy, ix) = nd.distance_transform_edt(~far, return_indices=True)
    fc = out[iy, ix]; same = lab[iy, ix] == lab
    lumw = np.array([0.299, 0.587, 0.114], np.float32)
    lp, lf = out @ lumw, fc @ lumw
    al = np.clip((lp - lf) / np.maximum(255 - lf, 1), 0, 1)
    recon = fc + al[..., None] * (255 - fc)
    err = np.abs(recon - out).max(2)
    fix = near & same & (lp > lf + 3) & (al <= 0.85) & (err < 20)
    out = out.copy(); out[fix] = fc[fix]
    return out


POSE = {}            # n -> HQ RGBA (old canvas at R)
def pose_density(n, old):
    """old PNG px per sheet px for ONE pose (a pack can mix 1x and 2x cuts, e.g. the general's map pose 6)"""
    a = old[..., 3] / 255; h, w = a.shape; cx, cy = cell_origin(n); best = (-1, S_OLD)
    for s in (1.0, 2.0):
        x0, y0 = int(round(cx + offs[n][0] / s)), int(round(cy + offs[n][1] / s))
        ww, hh = max(1, round(w / s)), max(1, round(h / s))
        reg = sheet[max(0, y0):y0 + hh, max(0, x0):x0 + ww].min(2) < 236
        if reg.shape != (hh, ww): continue
        m = rs(a, ww, hh) > 0.5
        io = (m & reg).sum() / max(1, (m | reg).sum())
        if io > best[0] + 0.05: best = (io, s)
    return best[1]


def build_pose(n):
    p = f"{OLD}/vp/{key}/{n}.png"
    old = rgba(p); h, w = old.shape[:2]
    sn = pose_density(n, old)
    Dn = R * sn                                   # SR scale for this pose: PNG stays at R px per old px
    cx, cy = cell_origin(n)
    M = 24
    x0 = cx + offs[n][0] / sn - M; y0 = cy + offs[n][1] / sn - M
    X0, Y0 = int(np.floor(x0)), int(np.floor(y0))
    ww, hh = int(np.ceil(w / sn + 2 * M)) + 2, int(np.ceil(h / sn + 2 * M)) + 2
    crop = np.full((hh, ww, 3), 255, np.uint8)
    sx0, sy0 = max(0, X0), max(0, Y0)
    sx1, sy1 = min(SW, X0 + ww), min(SH, Y0 + hh)
    crop[sy0 - Y0:sy1 - Y0, sx0 - X0:sx1 - X0] = sheet[sy0:sy1, sx0:sx1]
    cache = os.environ.get("CACHE")
    cp = f"{cache}/{key}_{n}_{Dn}_{X0}_{Y0}_{ww}_{hh}.png" if cache else None
    if cp and os.path.exists(cp):
        big = np.asarray(Image.open(cp).convert("RGB")).astype(np.float32)
    else:
        big = upscale(crop, Dn).astype(np.float32)
        if cp: os.makedirs(cache, exist_ok=True); Image.fromarray(big.astype(np.uint8)).save(cp)
    # old canvas origin inside the SR crop, in new px
    ox, oy = (cx + offs[n][0] / sn - X0) * Dn, (cy + offs[n][1] / sn - Y0) * Dn
    Wn, Hn = round(w * R), round(h * R)
    olda = np.zeros(big.shape[:2], np.float32)
    ia, ib = int(round(oy)), int(round(ox))
    oa = rs(old[..., 3] / 255, Wn, Hn)
    olda[ia:ia + Hn, ib:ib + Wn] = oa[:olda.shape[0] - ia, :olda.shape[1] - ib]
    res, leak = cut(big, olda)
    newc = res[ia:ia + Hn, ib:ib + Wn]
    if newc.shape[:2] != (Hn, Wn):
        pad = np.zeros((Hn, Wn, 4), np.float32); pad[:newc.shape[0], :newc.shape[1]] = newc; newc = pad
    na = rs(newc[..., 3] / 255, w, h) > 0.5; ob = old[..., 3] > 127
    io = (na & ob).sum() / max(1, (na | ob).sum())
    LOG.append(f"{key}/{n}: {Wn}x{Hn} IoU vs old {io:.3f} leak {leak:.4f}")
    POSE[n] = newc
    save(newc, f"{PUB}/vp/{key}/{n}.png")


QUICK = os.environ.get("QUICK") == "1"        # reuse the already-cut poses: rebuild only expressions + rigs
for n in sorted(k for k in offs if os.path.exists(f"{OLD}/vp/{key}/{k}.png")):
    if QUICK and os.path.exists(f"{PUB}/vp/{key}/{n}.png"):
        POSE[n] = rgba(f"{PUB}/vp/{key}/{n}.png")
    else:
        build_pose(n)


# ------------------------------------------------------------------------------------------------ 2. variants
def apply_variant(new_base, old_base, old_var, off=(0, 0)):
    """map the old base->variant edit onto new_base (RGBA float, new px). off = old-canvas origin in the new canvas
    (new px). Removed pixels -> transparent; repainted pixels -> inpainted from their surroundings."""
    rem = (old_base[..., 3] > 100) & (old_var[..., 3] < 60)
    rep = (old_base[..., 3] > 100) & (old_var[..., 3] > 100) & (np.abs(old_base[..., :3] - old_var[..., :3]).max(2) > 30)
    H, W = new_base.shape[:2]; h, w = old_base.shape[:2]
    def up(m):
        z = np.zeros((H, W), bool)
        mm = rs(m.astype(np.float32), round(w * R), round(h * R)) > 0.3
        y, x = int(round(off[1])), int(round(off[0]))
        z[y:y + mm.shape[0], x:x + mm.shape[1]] = mm[:H - y, :W - x]
        return nd.binary_dilation(z, iterations=max(1, int(round(R))))
    out = new_base.copy()
    if rem.any():
        out[up(rem), 3] = 0
    if rep.any():
        m = up(rep) & (out[..., 3] > 0)
        rgb8 = np.clip(out[..., :3], 0, 255).astype(np.uint8)
        out[..., :3] = cv2.inpaint(rgb8, m.astype(np.uint8) * 255, max(3, int(3 * R)), cv2.INPAINT_TELEA).astype(np.float32)
    return out


def variants_of(base_name, folder, newimg, off=(0, 0), skip=lambda s: False):
    """every <base>__x.png in the OLD folder (one suffix level at a time, recursively)"""
    for p in sorted(glob.glob(f"{OLD}/{folder}/{base_name}__*.png")):
        suf = os.path.basename(p)[len(base_name) + 2:-4]
        if "__" in suf or skip(suf): continue
        v = apply_variant(newimg, rgba(f"{OLD}/{folder}/{base_name}.png"), rgba(p), off)
        save(v, f"{PUB}/{folder}/{base_name}__{suf}.png")
        variants_of(f"{base_name}__{suf}", folder, v, off, skip)


for n in ([] if QUICK else list(POSE)):
    variants_of(str(n), f"vp/{key}", POSE[n])


# ------------------------------------------------------------------------------------------------ 3. expression bodies
def over(dst, src, x, y):
    """alpha-composite src (RGBA float) onto dst at integer x,y"""
    h, w = src.shape[:2]
    d = dst[y:y + h, x:x + w]; s = src[:d.shape[0], :d.shape[1]]
    sa = s[..., 3:4] / 255; da = d[..., 3:4] / 255
    oa = sa + da * (1 - sa)
    d[..., :3] = np.where(oa > 0, (s[..., :3] * sa + d[..., :3] * da * (1 - sa)) / np.maximum(oa, 1e-6), 0)
    d[..., 3:4] = oa * 255


FC = faces.get(key)
PAD = (0, 0, 0, 0)
COMP = {}
NOSC = {}
LW = np.array([0.299, 0.587, 0.114], np.float32)


def skin_of(img):
    """the face fill colour: the most common light colour in the middle of a head drawing"""
    h, w = img.shape[:2]
    c = img[int(h * .3):int(h * .75), int(w * .25):int(w * .75)]
    ok = (c[..., 3] > 200) & ((c[..., :3] @ LW) > 120)
    px = c[ok][:, :3]
    q = (px // 12).astype(np.int32)
    keys, inv, cnt = np.unique(q[:, 0] * 10000 + q[:, 1] * 100 + q[:, 2], return_inverse=True, return_counts=True)
    return px[inv == cnt.argmax()].mean(0)


def face_region(img, skin, rad, near=None):
    """the face: the skin-coloured region (features enclosed or touching its edge included), not the outline,
    ears or hands. near: (x0, y0, x1, y1) box the face must overlap"""
    op = img[..., 3] > 128
    sk = op & (np.abs(img[..., :3] - skin).max(2) < 30)
    lab, n = nd.label(sk)
    if not n: return sk
    sz = nd.sum(sk, lab, range(1, n + 1))
    if near is not None:
        x0, y0, x1, y1 = (int(v) for v in near)
        inb = np.zeros(sk.shape, bool); inb[max(0, y0):y1, max(0, x0):x1] = True
        sz = sz * (nd.sum(inb, lab, range(1, n + 1)) / np.maximum(sz, 1) > 0.5)
    comp = lab == (1 + int(sz.argmax()))
    # skin split off by a line thinner than the outline (a nose line running into the face edge) is face too
    near_sk = sk & nd.binary_dilation(comp, iterations=rad)
    r2 = max(1, int(0.4 * rad))
    merged = cv2.morphologyEx((comp | near_sk).astype(np.uint8), cv2.MORPH_CLOSE,
                              cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r2 + 1, 2 * r2 + 1))).astype(bool)
    ml, _ = nd.label(merged)
    ids = np.unique(ml[comp]); ids = ids[ids > 0]
    comp = comp | (np.isin(ml, ids) & sk)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * rad + 1, 2 * rad + 1))
    reg = cv2.morphologyEx(comp.astype(np.uint8), cv2.MORPH_CLOSE, k).astype(bool)
    # a lighter / shaded skin pocket fenced by a feature stroke that runs into the face outline (a squinted "<" eye
    # at the face edge) is no hole, so fill_holes misses it and the transplant left a blank skin disc there
    ink = (img[..., :3] @ LW) < 105
    pk = op & ~ink & ~reg & (np.abs(img[..., :3] - skin).max(2) < 75)
    pl, pn = nd.label(pk)
    if pn:
        near_ = nd.binary_dilation(reg, iterations=2 * rad)
        psz = nd.sum(pk, pl, range(1, pn + 1)); pin = nd.sum(near_, pl, range(1, pn + 1))
        ok = 1 + np.nonzero((pin >= psz) & (psz < 0.04 * reg.sum()))[0]
        reg = reg | np.isin(pl, ok)
    return nd.binary_fill_holes(reg) & op


def register(src, dst, scales, q=4):
    """similarity (scale, X, Y) placing binary mask src (scaled by s, origin at X, Y) on dst by max IoU
    (correlation via cv2.matchTemplate at 1/q res); returns s, X, Y, iou"""
    d = (rs(dst.astype(np.float32), dst.shape[1] // q, dst.shape[0] // q) > 0.5).astype(np.float32)
    B = d.sum(); best = (-1, None)
    for s in scales:
        w, h = max(4, round(src.shape[1] * s / q)), max(4, round(src.shape[0] * s / q))
        m = (rs(src.astype(np.float32), w, h) > 0.5).astype(np.float32)
        A = m.sum()
        if A == 0: continue
        P = np.pad(d, ((h, h), (w, w)))
        inter = cv2.matchTemplate(P, m, cv2.TM_CCORR)
        iou = inter / np.maximum(A + B - inter, 1)
        _, mv, _, ml = cv2.minMaxLoc(iou)
        if mv > best[0]: best = (mv, (s, (ml[0] - w) * q, (ml[1] - h) * q))
    s, X, Y = best[1]
    return s, X, Y, best[0]


def warp(img, s, X, Y, shape):
    """img scaled by s, placed with its origin at (X, Y) on an empty canvas of shape"""
    out = np.zeros(shape[:2] + img.shape[2:], np.float32)
    im = rs(img, max(1, round(img.shape[1] * s)), max(1, round(img.shape[0] * s)))
    ya, xa = max(0, Y), max(0, X)
    sub = im[ya - Y:, xa - X:][: shape[0] - ya, : shape[1] - xa]
    out[ya:ya + sub.shape[0], xa:xa + sub.shape[1]] = sub
    return out


if FC and 0 in POSE and 8 in POSE:
    # FACE TRANSPLANT. The sheet's expression heads are separate drawings whose outline, hair and jaw never match
    # the body's own head, so pasting whole heads left old jaw strokes, gaps at the collar and a head that changed
    # shape at every expression cut. Instead the body keeps ITS OWN head (outline, hair, ears, jaw, collar) and
    # only the face interior (eyes, brows, nose, mouth, scar) is taken from expression head K, registered on the
    # face region (scale + shift by mask IoU). Blinks: the eye shapes of the sheet's blink head (15) replace K's eyes.
    hk = sorted(int(k) for k in FC if not k.startswith("_"))
    body = POSE[0]; H0, W0 = body.shape[:2]
    i8 = (POSE[8][..., 3] > 128) & ((POSE[8][..., :3] @ LW) < 105)
    dd = nd.distance_transform_edt(i8)
    rid = (dd == nd.maximum_filter(dd, 5)) & i8 & (dd > 0)
    INKH = 2 * float(np.median(dd[rid])) if rid.any() else 3 * R          # outline width in head-8 px
    sk8 = skin_of(POSE[8])
    hr = heads.get(f"vp/{key}/0|8") or FC.get("_rect")
    near = [hr[0] * R, hr[1] * R, (hr[0] + hr[2]) * R, (hr[1] + hr[3]) * R]
    skb = skin_of(body[int(max(0, near[1])):int(near[3]), int(max(0, near[0])):int(near[2])])
    Fb = face_region(body, skb, max(3, int(INKH)), near)
    F8 = face_region(POSE[8], sk8, max(3, int(INKH)))
    s8, X8, Y8, iou8 = register(F8, Fb, np.linspace(0.75, 1.3, 23))
    LOG.append(f"{key}: face region head 8 -> body: scale {s8:.3f} IoU {iou8:.3f}")
    INKW = max(3, int(round(INKH * s8)))
    er = 3
    Fbe = nd.binary_erosion(Fb, iterations=er)
    # body face interior erased to its fill colour
    blank = body.copy()
    blank[Fbe, :3] = skb
    # the body's own brow / mouth tips touching the face outline: strokes thinner than the outline in the rim band
    inkb = (body[..., 3] > 128) & ((body[..., :3] @ LW) < 105)
    ko = max(2, int(round(0.4 * INKW)))
    thick = cv2.morphologyEx(inkb.astype(np.uint8), cv2.MORPH_OPEN,
                             cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * ko + 1, 2 * ko + 1))).astype(bool)
    rim = nd.binary_dilation(Fb, iterations=max(2, INKW // 2)) & ~Fbe
    thin = inkb & ~thick & rim
    tl, tn = nd.label(thin)
    if tn:
        tsz = nd.sum(thin, tl, range(1, tn + 1))
        thin = np.isin(tl, 1 + np.nonzero(tsz > (0.3 * INKW) ** 2)[0])     # real stroke tips, not outline jaggies
    prot = rim & ~nd.binary_dilation(thick, iterations=1) & nd.binary_dilation(thin, iterations=2)
    blank[prot, :3] = skb
    placed = {}
    for k in sorted(set(hk) | ({15} if 15 in POSE else set())):
        if k not in POSE: continue
        skk = skin_of(POSE[k])
        Fk = face_region(POSE[k], skk, max(3, int(INKH)))
        sk_, Xk, Yk, iouk = register(Fk, Fb, np.linspace(s8 * 0.93, s8 * 1.07, 8))
        LOG.append(f"{key}: face {k} IoU {iouk:.3f}")
        wk = warp(POSE[k], sk_, Xk, Yk, body.shape)
        Fkw = warp(nd.binary_erosion(Fk, iterations=max(1, int(er / sk_))).astype(np.float32), sk_, Xk, Yk, body.shape) > 0.5
        use = Fbe & Fkw & (wk[..., 3] > 128)
        rgbk = wk[..., :3] + (skb - skk)[None, None, :] * np.clip(1 - np.abs(wk[..., :3] - skk).max(2) / 80, 0, 1)[..., None]
        feat = use & (np.abs(wk[..., :3] - skk).max(2) > 40)
        placed[k] = (rgbk, use, feat)

    fr = np.nonzero(Fb.any(1))[0]; ftop, fbot = fr.min(), fr.max()
    def eye_blobs(feat):
        """the pupils: parts of the face strokes thicker than a brow / mouth line (an opening with a disk 1.3 line
        widths across keeps them, even where the eye hangs from the brow), in the upper 60 % of the face"""
        dd_ = nd.distance_transform_edt(feat)
        rd = (dd_ == nd.maximum_filter(dd_, 5)) & feat & (dd_ > 0)
        t = 2 * float(np.median(dd_[rd])) if rd.any() else INKW * 0.7
        r_ = max(2, int(round(0.65 * t)))
        kk = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r_ + 1, 2 * r_ + 1))
        op_ = cv2.morphologyEx(feat.astype(np.uint8), cv2.MORPH_OPEN, kk).astype(bool)
        fl, fn = nd.label(op_); out = []
        keep = np.zeros(feat.shape, np.int32)
        for i, sl in enumerate(nd.find_objects(fl), 1):
            if sl is None: continue
            cm = fl[sl] == i; a_ = cm.sum()
            hh, ww = cm.shape
            cy = (sl[0].start + sl[0].stop) / 2
            if a_ < (0.6 * t) ** 2 or cy > ftop + 0.6 * (fbot - ftop) or max(hh, ww) / max(1, min(hh, ww)) > 3: continue
            out.append((i, np.array(nd.center_of_mass(cm)) + np.array([sl[0].start, sl[1].start]), max(hh, ww)))
            keep[sl][cm] = i
        # pupil pixels = the opened blob grown back a little, within the strokes
        grown = nd.grey_dilation(keep, size=(2 * max(2, int(0.2 * t)) + 1,) * 2)
        return np.where(feat, grown, 0), out, keep
    E8 = eye_blobs(placed[8][2])[1] if 8 in placed else []
    if len(E8) > 2:
        # a nose hook / brow end can pass as a blob: keep the pair most alike in height and size (the two eyes)
        import itertools
        E8 = list(min(itertools.combinations(E8, 2),
                      key=lambda p: abs(p[0][1][0] - p[1][1][0]) / max(p[0][2], p[1][2]) + abs(p[0][2] - p[1][2]) / max(p[0][2], p[1][2])))
    LOG.append(f"{key}: {len(E8)} eye blobs found on head 8")
    # body scar (pose 0 vs 0__noscar) for heads the sheet drew without it
    SCAR = None
    if os.path.exists(f"{PUB}/vp/{key}/0__noscar.png"):
        ns = rgba(f"{PUB}/vp/{key}/0__noscar.png")
        SCAR = nd.binary_dilation((np.abs(ns[..., :3] - body[..., :3]).max(2) > 40) & (body[..., 3] > 128), iterations=2) & Fbe
        SINK = SCAR & ((body[..., :3] @ LW) < 140)
        if SINK.sum() < 20: SCAR = None
    def find_scar(feat):
        """the scar in a transplanted face: a stroke blob of the scar's size near the body's scar spot (brows are
        bigger / elsewhere)"""
        ys, xs = np.nonzero(SINK)
        cy, cx = ys.mean(), xs.mean(); ssz = max(np.ptp(ys), np.ptp(xs)) + 1; sar = SINK.sum()
        fl, fn = nd.label(feat)
        best = None
        for i, sl in enumerate(nd.find_objects(fl), 1):
            if sl is None: continue
            cm = fl[sl] == i
            sz = max(cm.shape); ar = cm.sum()
            yy, xx = np.nonzero(cm); dist = np.hypot(yy.mean() + sl[0].start - cy, xx.mean() + sl[1].start - cx)
            if 0.5 * ssz < sz < 1.8 * ssz and ar < 3 * sar and dist < 1.2 * ssz and (best is None or dist < best[0]):
                best = (dist, i)
        if best is None: return None
        return nd.binary_dilation(fl == best[1], iterations=3)

    def transplant(k, eyes_from=None):
        rgbk, use, feat = placed[k]
        c = blank.copy()
        c[use, :3] = rgbk[use]
        scar_k = None
        if SCAR is not None:
            scar_k = find_scar(feat)
            if scar_k is None and not (SCAR & nd.binary_dilation(feat, iterations=4)).any():
                c[SCAR, :3] = body[SCAR, :3]; scar_k = SCAR       # head drawn without it: keep the body's scar
        if eyes_from is not None and E8:
            # BLINK: K's pupils are painted out and a closed lid is DRAWN at each eye (a sagging arc, the house blink
            # shape, in K's own stroke width). Pasting the sheet blink head's lid strokes dragged its brows / nose
            # bits along (stray ticks and double lines beside the eyes), so no sheet strokes are pasted any more.
            fl, EK, core = eye_blobs(feat)
            YY = np.arange(feat.shape[0])[:, None]
            kl, kn = nd.label(feat)
            dfe = nd.distance_transform_edt(feat)
            rdg = (dfe == nd.maximum_filter(dfe, 5)) & feat & (dfe > 0)
            sw0 = max(2.5, 2 * float(np.median(dfe[rdg])) if rdg.any() else INKW * 0.6)
            used_ = set()
            for j, c8, sz8 in E8:
                cand = [e for e in EK if np.hypot(*(e[1] - c8)) <= 1.2 * sz8 and e[2] <= 1.4 * sz8 and e[0] not in used_]   # pupil-sized only (an angry brow can merge in)
                if cand:
                    i, cK, szK = min(cand, key=lambda e: np.hypot(*(e[1] - c8))); used_.add(i)
                    pup = fl == i
                    # a brow the eye hangs from: its lower edge is fitted (a line) from the columns BESIDE the pupil and
                    # continued across it; only pupil pixels below that edge are erased, so the brow keeps its shape
                    py_, px_ = np.nonzero(pup)
                    t0, x0_, x1_ = py_.min(), px_.min(), px_.max()
                    hw = int(1.6 * szK); pts_ = []
                    for xx in list(range(max(0, x0_ - hw), max(0, x0_ - 2))) + list(range(x1_ + 3, min(feat.shape[1], x1_ + hw))):
                        col = np.nonzero(feat[max(0, t0 - int(szK)):t0 + int(0.6 * szK), xx])[0]
                        # a brow edge lies above the pupil's centre (a nose line beside the far eye runs below it)
                        if len(col) and max(0, t0 - int(szK)) + col.max() < cK[0] - 0.1 * szK:
                            pts_.append((xx, max(0, t0 - int(szK)) + col.max()))
                    FYc = np.full(feat.shape[1], -1.0)
                    if len(pts_) >= 4:
                        P_ = np.array(pts_, float)
                        if np.ptp(P_[:, 0]) > 2:
                            A_ = np.polyfit(P_[:, 0], P_[:, 1], 1)
                            FYc = np.polyval(A_, np.arange(feat.shape[1])) + 1.0
                    above = YY <= FYc[None, :]
                    keepk = feat & (~pup | above)                # other strokes + the brow (above its fitted edge) stay
                    c[nd.binary_dilation(pup, iterations=3) & Fbe & ~nd.binary_dilation(keepk & above, iterations=2) & ~keepk, :3] = skb
                else:
                    # the pupil the global opening missed (it touches the nose / a lash line, or is a small dot): the
                    # THICKEST stroke part right at head 8's eye spot, by a local opening sized to that thickness
                    cK, szK = c8, sz8
                    rr = int(1.3 * sz8) + 2
                    y0w, x0w = max(0, int(c8[0]) - rr), max(0, int(c8[1]) - rr)
                    win = feat[y0w:int(c8[0]) + rr, x0w:int(c8[1]) + rr]
                    if win.any():
                        dw = nd.distance_transform_edt(win)
                        pc = None
                        for fr_ in (0.75, 0.6, 0.45, 0.35):       # a thick brow can out-thick the pupil: shrink till compact
                            ro = max(1, int(fr_ * dw.max()))
                            kk_ = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * ro + 1, 2 * ro + 1))
                            ow = cv2.morphologyEx(win.astype(np.uint8), cv2.MORPH_OPEN, kk_).astype(bool)
                            wl, wn = nd.label(ow)
                            best_ = None
                            for jb, sl in enumerate(nd.find_objects(wl), 1):
                                if sl is None: continue
                                hh_, ww_ = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
                                cy_, cx_ = (sl[0].start + sl[0].stop) / 2 + y0w, (sl[1].start + sl[1].stop) / 2 + x0w
                                dd_ = np.hypot(cy_ - c8[0], cx_ - c8[1])
                                if max(hh_, ww_) < 1.4 * sz8 and max(hh_, ww_) / max(1, min(hh_, ww_)) < 2.2 and dd_ < 1.0 * sz8:
                                    if best_ is None or dd_ < best_[0]: best_ = (dd_, jb)
                            if best_ is not None:
                                pc = np.zeros(feat.shape, bool)
                                pc[y0w:y0w + win.shape[0], x0w:x0w + win.shape[1]] = (wl == best_[1])
                                pc = nd.binary_dilation(pc, iterations=max(1, ro // 3)) & feat
                                break
                        if pc is not None and pc.any():
                            ys_p, xs_p = np.nonzero(pc)
                            cK = np.array([ys_p.mean(), xs_p.mean()]); szK = min(max(np.ptp(ys_p), np.ptp(xs_p)) + 1, 1.4 * sz8)
                            c[nd.binary_dilation(pc, iterations=3) & Fbe & ~(feat & ~pc), :3] = skb
                # the lid: 1.7 eye-widths wide, sagging 0.28 of its width, drawn 4x supersampled with round caps
                sw = 0.8 * sw0
                w_ = max(1.5 * szK, 3 * sw); sag = 0.26 * w_; q = 4
                xs_ = np.linspace(-w_ / 2, w_ / 2, 40)
                ys_ = cK[0] - 0.05 * szK + sag * (1 - (2 * xs_ / w_) ** 2)     # ends at the eye centre: clear of the brow
                y0, x0 = int(cK[0] - w_), int(cK[1] - w_); hh = ww = int(2 * w_) + 1
                m = np.zeros((hh * q, ww * q), np.uint8)
                pts = np.stack([(cK[1] + xs_ - x0) * q, (ys_ - y0) * q], 1).round().astype(np.int32)
                cv2.polylines(m, [pts], False, 255, thickness=max(1, int(round(sw * q))), lineType=cv2.LINE_AA)
                mm = rs(m.astype(np.float32) / 255, ww, hh)
                ya, xa = max(0, y0), max(0, x0)
                sub = mm[ya - y0:, xa - x0:][: c.shape[0] - ya, : c.shape[1] - xa]
                reg_ = (slice(ya, ya + sub.shape[0]), slice(xa, xa + sub.shape[1]))
                al = (sub * Fbe[reg_])[..., None]
                c[reg_][..., :3] = c[reg_][..., :3] * (1 - al) + INK * al
        if SCAR is None: return c, None
        v = c.copy()
        if scar_k is not None: v[scar_k & Fbe, :3] = skb
        return c, v

    for k in hk:
        if k not in placed: continue
        COMP[f"h{k}"], NOSC[f"h{k}"] = transplant(k)
        if "sprite__blink" in FC.get(str(k), {}) and 15 in placed:
            COMP[f"h{k}__blink"], NOSC[f"h{k}__blink"] = transplant(k, 15)
    oldW, oldH = W0 / R, H0 / R
    def put_meta(name):
        meta[f"vp/{key}/{name}"] = [0, 0, round(oldW, 2), round(oldH, 2), round(oldW, 2), round(oldH, 2)]
    for name, img in COMP.items():
        for suf in ("", "__fill"):
            fn = f"0_{name}{suf}"
            save(img, f"{PUB}/vp/{key}/{fn}.png"); put_meta(fn)
            if NOSC.get(name) is not None:
                save(NOSC[name], f"{PUB}/vp/{key}/{fn}__noscar.png"); put_meta(fn + "__noscar")
    for k in hk:
        if str(k) in FC and "sprite__blink" in FC[str(k)]:
            FC[str(k)]["sprite__blink"] = f"tg2/vp/{key}/0_h{k}__blink.png"


# ------------------------------------------------------------------------------------------------ 4. rigs
for P in sorted(os.listdir(f"{OLD}/rig/vp_{key}")) if os.path.isdir(f"{OLD}/rig/vp_{key}") else []:
    rk = f"vp_{key}/{P}"
    if rk not in rigs or int(P) not in POSE: continue
    r = rigs[rk]; pose = POSE[int(P)]
    d = f"rig/vp_{key}/{P}"
    oldpose = rgba(f"{OLD}/vp/{key}/{P}.png")
    def layer_mask(L):
        """old layer alpha on the pose canvas (old px)"""
        a = np.zeros(oldpose.shape[:2], np.float32)
        la = rgba(f"{OLD}/{L['file'][4:]}")[..., 3] / 255
        lh, lw = la.shape; x, y = int(round(L["x"])), int(round(L["y"]))
        a[y:y + lh, x:x + lw] = la[:a.shape[0] - y, :a.shape[1] - x]
        return a
    limb_only = np.zeros(oldpose.shape[:2], bool)
    bodym = layer_mask(r["body"]) > 0.5
    for L in r["limbs"]:
        lm = layer_mask(L)
        limb_only |= (lm > 0.5)
        m = rs(lm, pose.shape[1], pose.shape[0])
        x, y, w, h = (round(L[k] * R) for k in ("x", "y", "w", "h"))
        img = pose[y:y + h, x:x + w].copy()
        mm = np.clip((m[y:y + h, x:x + w] - 0.25) / 0.5, 0, 1)
        img[..., 3] *= mm
        save(img, f"{PUB}/{L['file'][4:]}")
    limb_only &= ~nd.binary_dilation(bodym, iterations=1)
    lo = rs(limb_only.astype(np.float32), pose.shape[1], pose.shape[0]) > 0.5
    lo = nd.binary_dilation(lo, iterations=max(1, int(round(R / 2))))
    # body box: pose 0 grows to hold the expression heads
    bx, by, bw, bh = r["body"]["x"], r["body"]["y"], r["body"]["w"], r["body"]["h"]
    if P == "0" and COMP and any(PAD):
        pl, pt, pr, pb = PAD
        nx0 = min(bx, -pl / R + 2); ny0 = min(by, -pt / R + 2)
        nx1 = max(bx + bw, (W0 + pr) / R - 2); ny1 = max(by + bh, (H0 + pb) / R - 2)
        # only grow where heads actually reach (above the hem)
        r["body"].update(x=round(nx0, 2), y=round(ny0, 2), w=round(nx1 - nx0, 2), h=round(ny1 - ny0, 2))
    BX, BY, BW, BH = r["body"]["x"], r["body"]["y"], r["body"]["w"], r["body"]["h"]
    def body_from(src, src_off):
        """src: RGBA on a canvas whose pose origin is at src_off (new px); returns the body layer at the body box"""
        Hs, Ws = src.shape[:2]
        mask_lo = np.zeros((Hs, Ws), bool)
        ox, oy = src_off
        mask_lo[oy:oy + lo.shape[0], ox:ox + lo.shape[1]] = lo[:Hs - oy, :Ws - ox]
        s = src.copy(); s[mask_lo, 3] = 0
        out = np.zeros((round(BH * R), round(BW * R), 4), np.float32)
        x0, y0 = round(BX * R) + ox, round(BY * R) + oy
        sx0, sy0, sx1, sy1 = max(0, x0), max(0, y0), min(Ws, x0 + out.shape[1]), min(Hs, y0 + out.shape[0])
        out[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = s[sy0:sy1, sx0:sx1]
        return out
    body = body_from(pose, (0, 0))
    # repaint what the old body layer had painted out (an arm across the torso)
    ob = rgba(f"{OLD}/{r['body']['file'][4:]}") if os.path.exists(f"{OLD}/{r['body']['file'][4:]}") else None
    save(body, f"{PUB}/{r['body']['file'][4:]}")
    for p in sorted(glob.glob(f"{OLD}/{d}/body__*.png")):
        suf = os.path.basename(p)[6:-4]
        if suf.startswith("h"): continue
        # body variants (noscar): map the old body->variant edit; old body origin = old box in the new box
        off = (round((bx - BX) * R), round((by - BY) * R))
        v = apply_variant(body, ob, rgba(p), off)
        save(v, f"{PUB}/{d}/body__{suf}.png")
    if P == "0" and COMP:
        pl, pt = PAD[0], PAD[1]
        for name, img in COMP.items():
            k = name.split("__")[0]; bl = "__blink" if "__blink" in name else ""
            bimg = body_from(img, (pl, pt))
            ns = NOSC.get(name)
            for suf in ("", "__fill"):
                fn = f"body_{k}{bl}{suf}"
                save(bimg, f"{PUB}/{d}/{fn}.png")
                if ns is not None and os.path.exists(f"{OLD}/{d}/{fn}__noscar.png"):
                    save(body_from(ns, (pl, pt)), f"{PUB}/{d}/{fn}__noscar.png")
            FC[k[1:]]["rig" + ("__blink" if bl else "")] = f"tg2/{d}/body_{k}{bl}.png"

json.dump(meta, open(META_F, "w"), separators=(",", ":"))
json.dump(rigs, open(RIG_F, "w"), indent=1)
json.dump(faces, open(FACE_F, "w"), indent=1)
json.dump(heads, open(HEAD_F, "w"), separators=(",", ":"))
print("\n".join(LOG))
