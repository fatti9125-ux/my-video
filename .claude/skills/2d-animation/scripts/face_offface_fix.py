"""Undo face_swap repaints that landed OUTSIDE the face (skin blots on the hair beside the forehead: AJ sheets).
For every face of <key> in src/VP/faces.json (sprite + rig body, + blinks): changed pixels vs the original
(vp/<key>/0.png, rig/vp_<key>/0/body.png) are grouped (dilated 3 px); the biggest group is the face; any other
group whose ORIGINAL pixels are mostly not skin (hair/ink: median |rgb - skin| >= 60) is restored pixel-exact.
Usage: python3 -I face_offface_fix.py <key> [--dry]   (repo root)"""
import sys, json, numpy as np
from PIL import Image
import scipy.ndimage as nd
c = sys.argv[1]; dry = "--dry" in sys.argv
F = json.load(open("src/VP/faces.json"))[c]
src = {"sprite": f"public/tg2/vp/{c}/0.png", "rig": f"public/tg2/rig/vp_{c}/0/body.png"}
tot = 0
for h, e in F.items():
    if h.startswith("_"): continue
    for kind in ("sprite", "rig"):
        for bl in ("", "__blink"):
            p = e.get(kind + bl)
            if not p: continue
            O = np.array(Image.open(src[kind]).convert("RGBA")); X = np.array(Image.open("public/" + p).convert("RGBA"))
            d = np.abs(O.astype(int) - X.astype(int)).sum(2) > 0
            if not d.any(): continue
            lab, n = nd.label(nd.binary_dilation(d, iterations=3))
            sz = nd.sum(d, lab, range(1, n + 1)); big = int(np.argmax(sz)) + 1
            core = (lab == big) & d
            skin = np.median(O[core & (O[..., :3].astype(int).sum(2) > 450)][:, :3], axis=0)
            fixed = 0
            for i in range(1, n + 1):
                if i == big: continue
                m = (lab == i) & d
                dist = np.abs(O[m][:, :3].astype(int) - skin.astype(int)).sum(1)
                if np.median(dist) >= 60:
                    X[m] = O[m]; fixed += int(m.sum())
            if fixed:
                tot += fixed
                print(f"{c} {h}{bl} {kind}: restored {fixed} px outside the face")
                if not dry: Image.fromarray(X).save("public/" + p, optimize=True)
print(c, "restored px total", tot)
