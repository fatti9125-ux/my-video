#!/usr/bin/env python3
"""SVG puppet from one cut pose (4x master from sheet_svg.py up, split into parts): the drawing's OWN brows, eyes, mouth,
arms and legs become separate layers, so any pose can blink, lip-sync and change expression without swapping heads.

  python3 -I sheet_puppet.py <part.png> <public_root> <rel_dir> <spec.json string> <meta_out.json>
spec: {"bl":[..],"br":[..],"el":[..],"er":[..],"m":[..],"wipe":[..]}: each item is a component number printed by the picker
(ink components, lum < 95) or a box [x0,y0,x1,y1] (ink inside it only; for a brow that touches the face outline).
"nolimb":1 keeps arms and legs in the body.
Writes <rel_dir>/{body,bl,br,el,er,m,armL,armR,legL,legR}.svg and the meta (all coordinates in part px).
"""
import sys, os, json
import numpy as np
from PIL import Image
import scipy.ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))


def raster(a, dst):
    """layer -> WebP; colour under the soft edge is the nearest solid colour, so no rim can show"""
    a = np.asarray(a).clip(0, 255).astype(np.uint8).copy(); s = a[..., 3] > 170
    if s.any(): _, (iy, ix) = nd.distance_transform_edt(~s, return_indices=True); a[..., :3] = np.where(s[..., None], a[..., :3], a[iy, ix, :3])
    Image.fromarray(a).save(dst, "WEBP", quality=94, method=5, exact=True, alpha_quality=100)


def comps(a):
    ink = ((a[..., :3].astype(float) @ [.299, .587, .114]) < 95) & (a[..., 3] > 120)
    return nd.label(ink, np.ones((3, 3)))


def main(src, root, rel, spec, out):
    spec = json.loads(spec); a = np.asarray(Image.open(src).convert("RGBA")).copy(); H, W = a.shape[:2]
    os.makedirs(f"{root}/{rel}", exist_ok=True); tmp = f"{os.path.dirname(out)}/_t{os.getpid()}.png"
    lab, _ = comps(a); lum = a[..., :3].astype(float) @ [.299, .587, .114]
    rgb = a[..., :3].astype(np.int16); chroma = rgb.max(2) - rgb.min(2)
    meta = {"W": W, "H": H, "face": {}}

    def write(name, img, m, pad=6):
        ys, xs = np.nonzero(m); x0, x1, y0, y1 = max(0, xs.min() - pad), min(W, xs.max() + 1 + pad), max(0, ys.min() - pad), min(H, ys.max() + 1 + pad)
        p = img[y0:y1, x0:x1].copy(); p[..., 3] = np.where(m[y0:y1, x0:x1], p[..., 3], 0)
        raster(p, f"{root}/{rel}/{name}.webp")
        return {"f": f"{rel}/{name}.webp", "x": int(x0), "y": int(y0), "w": int(x1 - x0), "h": int(y1 - y0)}

    def pick(items):
        m = np.zeros((H, W), bool)
        for it in items:
            if isinstance(it, int): m |= lab == it
            else:
                x0, y0, x1, y1 = it; m[y0:y1, x0:x1] |= (lum[y0:y1, x0:x1] < 120) & (a[y0:y1, x0:x1, 3] > 120)
        return m
    wipe = np.zeros((H, W), bool); feats = {}
    for k in ("bl", "br", "el", "er", "m", "wipe"):
        if not spec.get(k): continue
        core = pick(spec[k]); box = nd.binary_dilation(core, iterations=30 if k in ("el", "er") else 4)
        m = core.copy()
        if k in ("el", "er", "m"): m = nd.binary_fill_holes(m)
        if k in ("el", "er"):                      # the drawn white of the eye belongs to the eye
            wht = box & (lum > 222) & (chroma < 34); l2, n2 = nd.label(wht | m)
            keep = np.unique(l2[m]); m |= np.isin(l2, keep[keep > 0]) & wht
        if k in ("bl", "br"):                      # grey brows: the fill between the brow's own lines
            gr = nd.binary_dilation(core, iterations=14) & (lum < 178) & (chroma < 38) & (a[..., 3] > 200)
            if spec.get("grey"): l2, n2 = nd.label(gr | m); keep = np.unique(l2[m]); m |= np.isin(l2, keep[keep > 0]) & gr
        soft = nd.binary_dilation(m, iterations=3)
        feats[k] = (m, soft); wipe |= nd.binary_dilation(m, iterations=7)
    # keep the face outline and other ink out of the wipe
    if feats:
        allf = np.zeros((H, W), bool)
        for m, s in feats.values(): allf |= s
        other = (lum < 110) & ~allf & (a[..., 3] > 120)
        wipe &= ~nd.binary_dilation(other, iterations=2)
        skin = (lum > 150) & (chroma > 40) & (a[..., 3] > 240) & ~nd.binary_dilation(allf, iterations=9)
        w = nd.gaussian_filter(skin.astype(np.float32), 12) + 1e-6
        base = np.dstack([nd.gaussian_filter(np.where(skin, rgb[..., c], 0).astype(np.float32), 12) / w for c in range(3)])
        w2 = nd.gaussian_filter(skin.astype(np.float32), 45) + 1e-9
        far = np.dstack([nd.gaussian_filter(np.where(skin, rgb[..., c], 0).astype(np.float32), 45) / w2 for c in range(3)])
        base = np.where((w > .004)[..., None], base, far)
    body = a.copy()
    for k, (m, soft) in feats.items():
        if k == "wipe": continue
        f = a.copy(); meta["face"][k] = write(k, f, nd.binary_dilation(m, iterations=2))
        ys, xs = np.nonzero(m); c = [float(xs.mean()), float(ys.mean())]; q = np.cov(np.vstack([xs, ys])); ev, vec = np.linalg.eigh(q); d = vec[:, 1]
        ang = float(np.degrees(np.arctan2(d[1], d[0]))); ang = (ang + 90) % 180 - 90
        core = pick(spec[k]); yc, xc = np.nonzero(core)
        meta["face"][k].update(c=[round(c[0], 1), round(c[1], 1)], ang=round(ang, 1), bw=int(np.ptp(xc) + 1), bh=int(np.ptp(yc) + 1),
                               bc=[float((xc.min() + xc.max()) / 2), float((yc.min() + yc.max()) / 2)])
    if feats:
        body[..., :3][wipe] = base[wipe].clip(0, 255); e = feats.get("el") or next(iter(feats.values()))
        yy, xx = [int(v) for v in np.argwhere(e[0]).mean(0)]; meta["skin"] = "#%02x%02x%02x" % tuple(int(v) for v in base[yy, xx])
    A = a[..., 3] > 100; meta["ground"] = int(np.nonzero(A.any(1))[0].max()); meta["limbs"] = []
    # stick limbs
    r = lambda n: np.hypot(*np.mgrid[-n:n + 1, -n:n + 1]) <= n
    core = nd.binary_opening(A, r(17)); lk, _ = nd.label(core); core = np.isin(lk, [i for i, z in enumerate(np.bincount(lk.ravel())) if i and z > 9000]); lay = np.zeros((H, W), bool)
    rows = np.nonzero(core.sum(1) > 130)[0]; hem = int(rows.max()); meta["hem"] = hem
    hx = np.nonzero(core[hem - 60:hem].any(0))[0]; meta["cx"] = float((hx.min() + hx.max()) / 2)
    if not spec.get("nolimb"):
        near = nd.binary_dilation(core, r(5)); thin = A & ~near; l3, n3 = nd.label(thin, np.ones((3, 3))); touch = nd.binary_dilation(near, r(2))
        for i in range(1, n3 + 1):
            m = l3 == i
            if m.sum() < 900: continue
            ys, xs = np.nonzero(m)
            if max(np.ptp(ys), np.ptp(xs)) < 90: continue
            la, na = nd.label(m & touch, np.ones((3, 3))); cl = [np.argwhere(la == j) for j in range(1, na + 1)]; cl = [c for c in cl if len(c) > 12]
            if len(cl) != 1: continue
            py, px = cl[0].mean(0); leg = py > hem - 40 and ys.max() > meta["ground"] - 25; name = "leg" if leg else "arm"
            if not leg and py < H * .3 and "top" not in spec: continue
            side = "L" if px < meta["cx"] else "R"; far = np.argmax((ys - py) ** 2 + (xs - px) ** 2)
            nm = name + side
            if any(q["n"] == nm for q in meta["limbs"]): continue
            q = write(nm, a, nd.binary_dilation(m, iterations=1) & A)
            q.update(n=nm, kind=name, side=side, pivot=[round(float(px), 1), round(float(py), 1)], len=round(float(np.hypot(ys[far] - py, xs[far] - px)), 1), foot=[int(xs[far]), int(ys.max())])
            meta["limbs"].append(q); lay |= m
    body[..., 3] = np.where(lay, 0, body[..., 3]); ys, xs = np.nonzero(body[..., 3] > 100)
    meta["body"] = write("body", body, body[..., 3] > 0); top = int(np.nonzero(A.any(1))[0].min()); meta["top"] = top
    os.path.exists(tmp) and os.remove(tmp)
    json.dump(meta, open(out, "w")); print(rel, "limbs", [q["n"] for q in meta["limbs"]], "face", {k: v["ang"] for k, v in meta["face"].items()}, "cx", meta["cx"], "hem", hem)


if __name__ == "__main__": main(*sys.argv[1:6])
