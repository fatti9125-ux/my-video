#!/usr/bin/env python3
"""4x master of a HAND-DRAWN sheet that keeps the pen: half plain enlargement (paint grain, soft wobbly line), half anime SR
(stops the line going blurry). No tracing. Loose lettering (printed names, rules) is dropped: ink-only pieces that hold no colour.

  python3 hand_up.py <in.png|jpg> <out.png> [mix 0..1 = SR share, default .5]
"""
import sys, os
import numpy as np
from PIL import Image
import scipy.ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sr_cartoon as sr


def big(x, w, h): return np.dstack([np.asarray(Image.fromarray(x[..., i].astype(np.float32), "F").resize((w, h), Image.BICUBIC)) for i in range(x.shape[2])])


def main(src, dst, mix=.5):
    import onnxruntime  # noqa: F401 (fail early)
    im = Image.open(src); cut = im.mode in ("RGBA", "LA", "P"); a = np.asarray(im.convert("RGBA")).astype(np.float32).copy(); H, W = a.shape[:2]
    if cut:
        lum = a[..., :3] @ np.array([.299, .587, .114]); chroma = a[..., :3].max(2) - a[..., :3].min(2); lab, n = nd.label(a[..., 3] > 40, np.ones((3, 3)))
        for i, sl in enumerate(nd.find_objects(lab), 1):
            m = lab[sl] == i; fill = m & (a[sl][..., 3] > 200) & ((lum[sl] > 70) | (chroma[sl] > 45))
            if fill.sum() < 60: a[sl][m] = 0
        a[(lab == 0)] = 0
        A = a[..., 3] > 215; _, (iy, ix) = nd.distance_transform_edt(~A, return_indices=True); a[..., :3] = np.where(A[..., None], a[..., :3], a[iy, ix, :3])   # the line's own ink runs under the soft edge: no pale rim
    rgb = a[..., :3].clip(0, 255); s = sr.x4((rgb * (nd.binary_dilation(a[..., 3] > 0, iterations=9)[..., None] if cut else 1)).astype(np.uint8)).astype(np.float32); b = big(rgb, W * 4, H * 4)
    # colour stays the drawing's own right up to the line: the model's pale glow beside each stroke is replaced, only its cleaner line is used
    L = np.array([.299, .587, .114]); lb = nd.gaussian_filter(b @ L, 1.5); w = ((nd.minimum_filter(lb, 11) > 70) | (nd.maximum_filter(lb, 11) < 70)).astype(np.float32); d = np.zeros_like(b)
    for q in (18, 5):
        g = nd.gaussian_filter(w, q); v = np.dstack([nd.gaussian_filter((b - s)[..., i] * w, q) for i in range(3)]) / (g[..., None] + 1e-3); k = 1 if q == 18 else np.clip(g / .1, 0, 1)[..., None]; d = d * (1 - k) + v * k
    s = s + d * np.clip((s @ L - 25) / 60, 0, 1)[..., None]
    out = b * (1 - mix) + s * mix
    if not cut: Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(dst); return
    al = np.clip((nd.gaussian_filter(big(a[..., 3:], W * 4, H * 4)[..., 0], 3)[..., None] - 60) / 120, 0, 1) * 255
    Image.fromarray(np.dstack([out, al]).clip(0, 255).astype(np.uint8)).save(dst)


if __name__ == "__main__": main(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else .5)
