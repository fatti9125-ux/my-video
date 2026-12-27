#!/usr/bin/env python3
"""Faces with drawn eyes (coloured iris under a lid line, V4 pack): the head stays exactly as on the sheet; every state is a patch made from the
drawing itself. v4_heads.py <pz_dir> <faces.json> <public/hate/hc> <meta_dir> <check_dir> <Char..>
faces.json: {Char: {"heads": {exp: id}, "face": {id: {"e": [[cx, cy, halfw, up, down], ..2], "m": [x0, y0, x1, y1] | {"line": [x0, y, x1]} , "open": 0|1,
 "donor": id, "win": {...}, "b": brow lift px, "sag": closed-lid sag}}, "smile": {"from": id}, "mirror": [ids]}}
Patches per head n: k closed lids, h half closed, r / l gaze right / left, u brows up, c / m / o mouth shut / half / open."""
import sys, os, json
import numpy as np, cv2
import scipy.ndimage as nd
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from sheet_heads import load, biggest, headmask, patch, stroke, window, svg, sheet, LUM
from sheet_puppet import raster


def ellipse(shape, cx, cy, hw, up, dn, p=2.6):
    """soft region of one eye: superellipse with its own upper and lower half height"""
    yy, xx = np.mgrid[:shape[0], :shape[1]]; hh = np.where(yy < cy, up, dn); return (np.abs((xx - cx) / hw) ** p + np.abs((yy - cy) / hh) ** p)


def skin(a, cx, cy, r=130):
    """skin colour right around a point (median of the light half)"""
    q = a[max(0, int(cy - r)):int(cy + r), max(0, int(cx - r)):int(cx + r)]; c = q[q[..., 3] > 240][:, :3].astype(np.float32); l = c @ LUM; return np.median(c[l > np.percentile(l, 45)], 0)


def fill(a, m, grow=5, tol=46):
    """paint a feature out with the skin around it; only true skin pixels near the feature are sampled"""
    ys, xs = np.nonzero(m); p = 90; H, W = m.shape; y0, y1, x0, x1 = max(0, ys.min() - p), min(H, ys.max() + p), max(0, xs.min() - p), min(W, xs.max() + p)
    c = a[y0:y1, x0:x1, :3].astype(np.float32); q = m[y0:y1, x0:x1]; sk = skin(a, xs.mean(), ys.mean()); d = np.abs(c - sk).max(2)
    w = nd.binary_dilation(q, iterations=grow + 5); ok = (d < tol) & ~w & (a[y0:y1, x0:x1, 3] > 240); ok = nd.binary_erosion(ok, iterations=3); out = np.zeros_like(c) + sk
    for s in (45, 20, 9):
        g = nd.gaussian_filter(ok.astype(np.float32), s); v = np.dstack([nd.gaussian_filter(np.where(ok, c[..., i], 0), s) for i in range(3)]) / (g[..., None] + 1e-6); k = np.clip(g / .1, 0, 1)[..., None]; out = out * (1 - k) + v * k
    rng = np.random.default_rng(7); n = nd.gaussian_filter(rng.standard_normal(q.shape), 1.6); out += (n / n.std() * 2.2)[..., None]                       # the paint's own grain
    other = nd.binary_dilation((c @ LUM < 95) & ~nd.binary_dilation(q, iterations=3), iterations=2)                       # the pale halo of the old line goes too, other lines stay
    al = (nd.gaussian_filter((nd.binary_dilation(q, iterations=grow + 5) & ~other).astype(np.float32), 2.2) * ~nd.binary_erosion(other, iterations=1))[..., None]; b = a.copy(); b[y0:y1, x0:x1, :3] = (c * (1 - al) + out * al).clip(0, 255); return b


def eyemask(a, e):
    """what is not skin inside the eye's own region"""
    cx, cy, hw, up, dn = e; r = ellipse(a.shape[:2], cx, cy, hw, up, dn); sk = skin(a, cx, cy); d = np.abs(a[..., :3].astype(np.float32) - sk).max(2)
    m = nd.binary_closing((r < 1) & (d > 26), iterations=4) & (r < 1.0); z = a.shape[0] / 1330                      # + short ends of the lash line that stick out of the region
    ink = (d > 26) & ~m & (a[..., 3] > 200) & (ellipse(a.shape[:2], cx, cy, hw * 1.25, up * 1.7, dn * 1.3) < 1.6); l, n = nd.label(ink, np.ones((3, 3))); near = nd.binary_dilation(m, iterations=6); sz = np.bincount(l.ravel()); full, _ = nd.label((d > 40) & ~m & (a[..., 3] > 200), np.ones((3, 3))); fz = np.bincount(full.ravel()); fz[0] = 0
    for i in np.unique(l[near & ink]):
        q = l == i
        if sz[i] < 1700 * z * z and fz[full[q]].max() < 2100 * z * z: m |= q
    return m, r


def warp(a, dx, dy):
    yy, xx = np.mgrid[:a.shape[0], :a.shape[1]].astype(np.float32); o = cv2.remap(a, xx - dx.astype(np.float32), yy - dy.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); o[..., 3] = a[..., 3]; return o


def gaze(a, E, s, ir):
    d = np.zeros(a.shape[:2], np.float32)
    for (cx, cy, hw, up, dn) in E:
        yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]; r0 = min(ir, hw * .55); u = np.clip((np.abs(xx - cx) - r0) / max(8, hw * 1.02 - r0), 0, 1); v = np.clip((np.abs(yy - cy) - dn * .75) / (dn * .7), 0, 1); d += s * (.5 + .5 * np.cos(np.pi * u)) * (.5 + .5 * np.cos(np.pi * v))
    return warp(a, d, d * 0)


def brow(a, E, lift):
    d = np.zeros(a.shape[:2], np.float32); yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
    x0, x1 = min(e[0] - e[2] * 1.45 for e in E), max(e[0] + e[2] * 1.35 for e in E); fx = np.clip((xx - x0) / 60, 0, 1) * np.clip((x1 - xx) / 60, 0, 1)
    top = np.interp(xx[0], [e[0] for e in E], [e[1] - e[3] for e in E])[None]              # upper edge of the eyes
    v = np.where(yy > top - 14, np.clip(1 - (yy - (top - 14)) / 26, 0, 1), np.clip(1 - ((top - 78) - yy) / 90, 0, 1)); d = -lift * fx * (.5 - .5 * np.cos(np.pi * v)); return warp(a, d * 0, d)


def lids(a, E, sag, half=False, lw=17):
    b = a.copy()
    for i, e in enumerate(E):
        cx, cy, hw, up, dn = e; m, r = eyemask(a, e); ys, xs = np.nonzero(m)
        if not len(ys): raise SystemExit(f"no eye at {e}")
        x0, x1 = xs.min(), xs.max(); bot = np.percentile(ys, 99); top = np.percentile(ys, 2); y = bot - 3 if not half else top + (bot - top) * .5
        if half: m = m & (np.mgrid[:a.shape[0], :a.shape[1]][0] < y)
        b = fill(b, m, 5); s = sag * (1 if not half else .35); b = stroke(b, ((x0 - 2, y - s), ((x0 + x1) / 2, y + s * .8), (x1 + 2, y - s)), lw)
    return b


def mouthmask(a, m):
    """all of the drawn mouth inside the box: lips' line, teeth, tongue and the small lines that touch it"""
    x0, y0, x1, y1 = m; sk = skin(a, (x0 + x1) / 2, (y0 + y1) / 2, 150); d = np.abs(a[..., :3].astype(np.float32) - sk).max(2); q = np.zeros(a.shape[:2], bool); q[y0:y1, x0:x1] = d[y0:y1, x0:x1] > 30
    q = nd.binary_fill_holes(nd.binary_closing(np.pad(q, 6), iterations=3))[6:-6, 6:-6]; l, n = nd.label(q); z = np.bincount(l.ravel()); z[0] = 0; return np.isin(l, np.nonzero(z > 60)[0]) & q


def cutmouth(a, m):
    k = mouthmask(a, m); l, _ = nd.label(k); z = np.bincount(l.ravel()); z[0] = 0; k = l == z.argmax(); ys, xs = np.nonzero(k); y0, y1, x0, x1 = ys.min() - 4, ys.max() + 5, xs.min() - 4, xs.max() + 5
    c = a[y0:y1, x0:x1, :3].astype(np.float32); mm = k[y0:y1, x0:x1]; c = np.where(mm[..., None], c, np.minimum(c, 40)); return c, nd.gaussian_filter(nd.binary_dilation(mm, iterations=1).astype(np.float32), .9)[...], (x0 + 4, y0 + 4, x1 - 5, y1 - 5)


def put(a, cut, cx, cy, sx, sy):
    c, al = cut[:2]; h, w = al.shape; nw, nh = max(8, round(w * sx)), max(6, round(h * sy)); it = cv2.INTER_AREA if sx < 1 else cv2.INTER_CUBIC; c = cv2.resize(c, (nw, nh), interpolation=it).clip(0, 255); al = cv2.resize(al, (nw, nh), interpolation=it).clip(0, 1)[..., None]
    x0, y0 = round(cx - nw / 2), round(cy - nh / 2); b = a.copy(); s = b[y0:y0 + nh, x0:x0 + nw, :3].astype(np.float32); b[y0:y0 + nh, x0:x0 + nw, :3] = (s * (1 - al) + c * al).clip(0, 255); return b


def run(P, F, out, mdir, dbg, c):
    sp = F[c]; D = f"{P}/{c}/"; hd = f"{out}/{c}/h"; os.makedirs(hd, exist_ok=True); T = []; meta = {"heads": {}, "poses": {}, "exp": {k: str(v) for k, v in sp["heads"].items()}}
    for f in os.listdir(hd): os.remove(f"{hd}/{f}")
    if "smile" in sp:                      # the same head with a small smile and the brows a little up
        q = sp["smile"]; n = str(q["from"]); fs = sp["face"][n]; a = load(D + n + ".png"); a = brow(a, fs["e"], q.get("lift", 9)); x0, y0, x1, y1 = fs["m"]; mm = mouthmask(a, fs["m"]); ys, xs = np.nonzero(mm); a = fill(a, mm, 5)
        w = (q.get("w") or min(max(np.ptp(xs), .068 * a.shape[0]), .113 * a.shape[0])) / 2; cx = (xs.min() + xs.max()) / 2 + q.get("dx", 0); cy = ys.min() + np.ptp(ys) * (.42 if fs["open"] else .5) + q.get("dy", 0); t = q.get("tilt", 0); s = q.get("s", .2) * w * 2
        a = stroke(a, ((cx - w, cy - s * .5 - t), (cx, cy + s), (cx + w, cy - s * .5 + t)), 15 * a.shape[0] / 1330); Image.fromarray(a).save(D + "5.png"); sp["heads"]["happy"] = 5; meta["exp"]["happy"] = "5"
        sp["face"]["5"] = dict(fs, open=0, m=[int(cx - w - 16), int(cy - s - 16), int(cx + w + 16), int(cy + s + 16)], sm=1)
        if fs["open"]: sp["face"]["5"]["donor"] = int(n)
        if q.get("e"): sp["face"]["5"]["e"] = q["e"]
    for n in sorted(set(meta["exp"].values())):
        a = biggest(load(D + n + ".png")); fs = sp["face"][n]; m, chin, _ = headmask(a, (), (), 1, True, 27); E = fs["e"]; h = {"W": a.shape[1], "H": a.shape[0], "chin": chin, "v4": 1, "open": fs["open"], "eyes": [[e[0], e[1]] for e in E] * (2 if len(E) < 2 else 1)}; z = a.shape[0] / 1330            # z: pen size of this head
        svg(a, f"{hd}/{n}.webp"); V = {}; ir = fs.get("ir", 26) * z
        V["k"] = lids(a, E, fs.get("sag", 14 * z), lw=17 * z); V["h"] = lids(a, E, fs.get("sag", 14 * z), True, 17 * z)
        if fs.get("g", 12): V["r"] = gaze(a, E, fs.get("g", 12) * z, ir); V["l"] = gaze(a, E, -fs.get("g", 12) * z, ir)
        if fs.get("b", 10): V["u"] = brow(a, E, fs.get("b", 10) * z)
        if fs.get("win"):
            o = fs["win"]; other = sp["face"][str(o["from"])]["win"]; B = load(D + f"{o['from']}.png"); big = o if fs["open"] else other; V["c" if fs["open"] else "o"] = window(a, o["c"], B, other["c"], big["w"], big["h"])
            if o.get("m"): V["m"] = window(a, o["c"], load(D + f"{o['m']}.png"), sp["face"][str(o["m"])]["win"]["c"], o["w"], o["h"])                      # half open = the man's least open mouth
        elif "m" in fs:
            mm = mouthmask(a, fs["m"]); ys, xs = np.nonzero(mm); clean = fill(a, mm, 5); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); cx, w, hh = (x0 + x1) / 2, x1 - x0, y1 - y0
            if fs["open"]:
                cut = cutmouth(a, fs["m"]); bx = cut[2]; cx = (bx[0] + bx[2]) / 2; w = bx[2] - bx[0]; hh = bx[3] - bx[1]; y = bx[1] + hh * .45; lw = w * fs.get("lw", .44); d = fs.get("d", -8) * z; t = fs.get("t", 0)
                V["c"] = clean if fs.get("noline") else stroke(clean, ((cx - lw, y - d * .5 - t), (cx, y + d), (cx + lw, y - d * .5 + t)), fs.get("mw", 15 * z)); V["m"] = put(clean, cut, cx, bx[1] + hh * .47, .88, .56)
            else:
                dn = fs["donor"]; cut = cutmouth(load(D + f"{dn}.png"), sp["face"][str(dn)]["m"]); cw, ch = cut[1].shape[1], cut[1].shape[0]; s = fs.get("ds", 1.0); cy = (y0 + y1) / 2 + fs.get("dy", 0); cx += fs.get("dx", 0); V["o"] = put(clean, cut, cx, cy + ch * s * .14, s, s); V["m"] = put(clean, cut, cx, cy + ch * s * .03, s * .88, s * .55)
        for k, v in V.items():
            v = v.copy(); v[..., 3] = a[..., 3]; h[{"c": "mc", "m": "mm", "o": "mo"}.get(k, k)] = patch(a, v, f"{hd}/{n}{k}.webp")
        meta["heads"][n] = h; T += [a] + [V.get(k, a * 0) for k in "khrlumco"][:]
    json.dump(meta, open(f"{mdir}/{c}.json", "w")); json.dump(sp, open(f"{mdir}/{c}.v4.json", "w"))
    ims = []
    for i, t in enumerate(T):
        n = sorted(set(meta["exp"].values()))[i // 9]; e = meta["heads"][n]["eyes"]; H = t.shape[0]; ymid = (e[0][1] + e[1][1]) / 2; xmid = (e[0][0] + e[1][0]) / 2; g = Image.new("RGB", (t.shape[1], H), (200, 60, 90)); I = Image.fromarray(t); g.paste(I, (0, 0), I); q = H * .30
        ims.append(g.crop((int(xmid - q), int(ymid - H * .17), int(xmid + q), int(ymid + H * .43))).resize((400, 400), Image.LANCZOS))
    sheet(ims, f"{dbg}/{c}.v4.png", 9)


if __name__ == "__main__":
    P, fj, out, mdir, dbg = sys.argv[1:6]; F = json.load(open(fj))
    for c in sys.argv[6:]: run(P, F, out, mdir, dbg, c); print("ok", c, flush=True)
