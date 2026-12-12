"""Remove the pale rim (sheet paper / sticker halo) outside the black ink outline of cut sprites, in place.
The 8K sheets anti-alias the outline into white paper, and the cut keeps those 2-4 px opaque and light: on dark or
red backgrounds every character showed a thin white edge, also inside arm/body gaps. Here every pixel reachable from
the transparent outside WITHOUT crossing dark ink (and within RIM px of it) is turned back into ink-over-paper
coverage: alpha *= darkness, colour = ink. Light specks with no ink (paper texture left in gaps) are dropped.
Art is always ink-outlined, so the inside (white shirts, hair, paper props) is never touched.
Usage: python3 -I defringe.py <png> [<png> ...]      env RIM (default 6), DARK (default 90)"""
import os, sys
import numpy as np
import scipy.ndimage as nd
from PIL import Image

RIM = int(os.environ.get("RIM", "6")); DARK = int(os.environ.get("DARK", "90"))
INK = np.array([22, 20, 22], np.float32)


def defringe(path):
    a = np.array(Image.open(path).convert("RGBA")).astype(np.float32)
    al = a[..., 3]; L = a[..., :3].min(2)
    outside = al < 8
    dark = (L < DARK) & ~outside
    dist = nd.distance_transform_edt(~outside)
    # light pixels connected to the outside without crossing ink, near the edge
    cand = ~dark & (dist <= RIM)
    lab, n = nd.label(cand | outside)
    keep = np.unique(lab[outside]); keep = keep[keep > 0]
    rim = np.isin(lab, keep) & ~outside & ~dark
    cov = np.clip((255.0 - L) / (255.0 - INK[0]), 0, 1)  # ink coverage over white paper
    a[..., 3] = np.where(rim, al * cov, al)
    a[..., :3] = np.where(rim[..., None], INK, a[..., :3])
    # specks: opaque pieces with no ink at all (paper texture in gaps), or fully faint pieces
    sol = a[..., 3] > 20
    lab, n = nd.label(sol)
    if n > 1:
        idx = np.arange(1, n + 1)
        hasdark = nd.maximum(dark.astype(np.uint8), lab, idx) > 0
        size = nd.sum(np.ones_like(lab), lab, idx)
        drop = idx[(~hasdark) & (size < 0.002 * sol.sum())]
        a[..., 3][np.isin(lab, drop)] = 0
    a[..., 3][a[..., 3] < 6] = 0
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA").save(path)
    return int(rim.sum())


if __name__ == "__main__":
    for p in sys.argv[1:]:
        print(p, defringe(p))
