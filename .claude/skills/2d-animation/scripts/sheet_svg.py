#!/usr/bin/env python3
"""Clean SVG character art from a SMALL transparent sheet (Original.png, ~260 px per figure).

The packs' own "Scalable.svg" is an auto-trace of the small drawing: dashed outlines, black specks on faces, wrong
colours. This redraws the original at 4x with the anime SR model first (RGB on BLACK so no pale rim can exist, alpha as
its own picture) and then traces that: silhouette + ink as smooth paths, flat colour shapes underneath.

  python3 -I sheet_svg.py up  <Original.png> <up.png>              4x RGBA master (cached step, ~20 s per sheet)
  python3 -I sheet_svg.py vec <part.png> <out.svg>                 trace one cut part (parts come from sheet_parts.py)
"""
import sys, os, re
import numpy as np
from PIL import Image
import scipy.ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
K = 2            # tracing resolution on top of the 4x master


def drop_label(a):
    """erase the printed name beside a one-row sheet: small, purely dark pieces in the left 12 %"""
    H, W = a.shape[:2]
    if W < 4 * H: return
    lab, n = nd.label(a[..., 3] > 40)
    for i, sl in enumerate(nd.find_objects(lab), 1):
        m = lab[sl] == i; p = a[sl][m]
        if sl[1].stop < W * .125 and sl[0].stop - sl[0].start < 48 and (p[:, :3].max(1) - p[:, :3].min(1)).max() < 60: a[sl][m] = 0
    lab, n = nd.label(a[..., 3] > 40)      # dust left around the letters
    sz = np.bincount(lab.ravel()); a[(sz[lab] < 14) & (lab > 0)] = 0; a[..., 3][a[..., 3] <= 40] = 0


def up(src, dst):
    import sr_cartoon as sr
    a = np.asarray(Image.open(src).convert("RGBA")).astype(np.float32).copy()
    drop_label(a); A = a[..., 3:] / 255
    rgb = sr.x4((a[..., :3] * A + 0.5).astype(np.uint8)).astype(np.float32)
    al = sr.x4(np.repeat(a[..., 3:].astype(np.uint8), 3, 2)).mean(-1)
    al = np.clip((al - 70) / 110, 0, 1) * 255
    Image.fromarray(np.dstack([rgb, al]).clip(0, 255).astype(np.uint8)).save(dst)


def trace(rgba, **kw):
    import vtracer
    h, w = rgba.shape[:2]
    o = dict(mode="spline", hierarchical="stacked", corner_threshold=65, length_threshold=4.0, splice_threshold=45, path_precision=1)
    o.update(kw)
    s = vtracer.Config(**o).convert_pixels(np.ascontiguousarray(rgba.astype(np.uint8)).tobytes(), w, h)
    return "".join(re.findall(r"<path[^>]*?/>", s))


def mask_paths(m, speckle):
    """soft mask 0..1 -> black paths in K x coordinates"""
    H, W = m.shape
    b = np.asarray(Image.fromarray((m.clip(0, 1) * 255).astype(np.uint8)).resize((W * K, H * K), Image.BICUBIC)).astype(np.float32)
    b = nd.gaussian_filter(b, K * 1.5) > 127
    v = np.where(b, 0, 255).astype(np.uint8)
    s = trace(np.dstack([v, v, v, np.full_like(v, 255)]), clustering="bw", hierarchical="cutout", filter_speckle=speckle)
    return re.sub(r'\sfill="[^"]*"', "", s)


def vec(src, dst):
    import cv2
    a = np.asarray(Image.open(src).convert("RGBA")).astype(np.float32); H, W = a.shape[:2]
    rgb, A = a[..., :3], a[..., 3] / 255
    lum = rgb @ np.array([.299, .587, .114], np.float32); chroma = rgb.max(2) - rgb.min(2)
    core = (lum < 27) & (chroma < 24) & (A > .5)          # the packs' ink is ~(12,11,12); dark hair and navy / black coats are 33+
    e = nd.distance_transform_edt(core)
    thick = nd.binary_dilation(e > 13, iterations=15) & core                     # black coats are fill, not line
    loc = nd.maximum_filter(np.where(A > .9, lum, 0), 9)
    ink = np.clip((loc - lum) / np.maximum(loc - 14, 16), 0, 1) * nd.binary_dilation(core, iterations=3)
    ink = np.where(core, 1, ink)
    ink = np.where(thick, 1, ink)
    dirty = nd.binary_dilation(ink > .06, iterations=3) | (A < .9)
    clean = ~dirty
    f = rgb.copy()
    if clean.any():
        # refill each pixel from its own side: the nearest clean colour, but dark art (hair, coats) never takes skin
        d0, (iy, ix) = nd.distance_transform_edt(~clean, return_indices=True); f = rgb[iy, ix]
        dk = clean & (lum < 75); near = (lum < 75) & ~core & dirty
        if dk.any(): _, (jy, jx) = nd.distance_transform_edt(~dk, return_indices=True); f = np.where(near[..., None], rgb[jy, jx], f)
    f = cv2.bilateralFilter(cv2.pyrMeanShiftFiltering(np.ascontiguousarray(f[..., ::-1].astype(np.uint8)), 6, 9), 9, 22, 6)[..., ::-1]
    fa = np.where(nd.binary_dilation(A > .3, iterations=3), 255, 0)
    fill = trace(np.dstack([f, fa]), filter_speckle=9, color_precision=7, layer_difference=6)
    sil = mask_paths(A, 6); inner = mask_paths(nd.binary_erosion(A > .5, iterations=4).astype(np.float32), 6); lines = mask_paths(np.maximum(ink, 0) * (A > .4), 5)
    open(dst, "w").write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W*K} {H*K}" width="{W}" height="{H}">'
        f'<defs><clipPath id="s">{sil}</clipPath><clipPath id="i">{inner}</clipPath></defs><g fill="#0c0b0c">{sil}</g>'
        f'<g clip-path="url(#i)"><g transform="scale({K})">{fill}</g></g><g clip-path="url(#s)" fill="#0c0b0c">{lines}</g></svg>')


if __name__ == "__main__":
    {"up": up, "vec": vec}[sys.argv[1]](*sys.argv[2:4])
