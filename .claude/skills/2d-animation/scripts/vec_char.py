#!/usr/bin/env python3
"""Resolution-independent character art: black INK traced to vector paths + colour FILL kept as a smooth bitmap.

Why: pack drawings are ~1000 px per figure (heads ~450 px). A 4K close-up magnifies them 2-4x, and any bitmap
upscale (Lanczos, crisp_up) turns the outlines into soft, wobbly bands with a grey rim. Ink is what the eye reads
as "sharp", so the ink becomes vector paths (crisp at any zoom); the flat colour fills scale fine as a bitmap.

  ink  = dark pixels (luminance ramp) -> 4x bicubic upsample -> light blur (removes generator wobble) -> threshold
         -> vtracer binary spline paths (coordinates in 4x space).
  fill = original colours with every ink / anti-alias pixel replaced by the nearest clean fill colour (so no dark
         band survives under the vector line), 2x upsampled, embedded as a data-URI PNG (SVG used as an <image>
         cannot load external files). Its alpha is the original alpha shrunk slightly, so the vector ink owns the
         silhouette edge.

Output keeps the PNG's drawing box: viewBox 0 0 4W 4H, width=W height=H, so it is a drop-in replacement
(Kit.SImg swaps `x.png` -> `tg2/vec/x.svg` when listed in vec_manifest.json).

usage: python3 -I vec_char.py <in.png> <out.svg> [--png out.png --scale 4]   (the --png preview rasterises nothing,
       it only writes the fill bitmap for inspection)
"""
import sys, io, base64, os, re, tempfile
import numpy as np
from PIL import Image, ImageFilter
import scipy.ndimage as nd
import vtracer

UP = 4          # ink tracing resolution
FUP = 2         # fill bitmap resolution
INK_RGB = "#161414"


def trace(mask, W, H, thr, min_px):
    """soft mask (0..1, source res) -> list of (d, translate) binary spline paths in UP x coordinates"""
    big = Image.fromarray((np.clip(mask, 0, 1) * 255).astype(np.uint8)).resize((W * UP, H * UP), Image.BICUBIC)
    big = big.filter(ImageFilter.GaussianBlur(UP * 0.45))
    bw = np.asarray(big) > thr
    bw = nd.binary_opening(bw, iterations=1)
    lab, n = nd.label(bw)
    if n:
        sz = nd.sum(bw, lab, range(1, n + 1))
        bw = np.isin(lab, 1 + np.nonzero(sz >= min_px * UP * UP)[0])
    if not bw.any():
        return []
    tmp = tempfile.mkdtemp()
    pin, pout = os.path.join(tmp, "i.png"), os.path.join(tmp, "o.svg")
    Image.fromarray(np.where(bw, 0, 255).astype(np.uint8)).convert("RGB").save(pin)
    vtracer.convert_image_to_svg_py(pin, pout, colormode="binary", mode="spline", filter_speckle=8,
                                    corner_threshold=70, length_threshold=4.0, max_iterations=10,
                                    splice_threshold=45, path_precision=1)
    out = []
    for p in re.findall(r"<path[^>]*/>", open(pout).read()):
        d = re.search(r'd="([^"]*)"', p).group(1)
        tr = re.search(r'translate\(([-\d.]+),([-\d.]+)\)', p)
        out.append((d, tr.groups() if tr else None))
    os.remove(pin); os.remove(pout); os.rmdir(tmp)
    return out


def paths_xml(ds, extra=""):
    return "".join(f'<path d="{d}"' + (f' transform="translate({t[0]},{t[1]})"' if t else "") + f'{extra}/>' for d, t in ds)


def main(src, dst):
    im = Image.open(src).convert("RGBA")
    W, H = im.size
    a = np.asarray(im).astype(np.float32)
    rgb, A = a[..., :3], a[..., 3] / 255.0
    lum = rgb @ np.array([0.299, 0.587, 0.114], np.float32)
    # chroma: dark-but-coloured pixels (navy coat, brown hair shadow) are fill, not ink
    chroma = rgb.max(2) - rgb.min(2)
    # ink = near-black line pixels (core) plus their anti-aliased edge. The edge's ink amount is measured against the
    # local surrounding fill (brightest nearby pixel), and only within 3 px of a core pixel, so dark-but-coloured
    # fills (brown hair, shadows) never count as ink.
    core0 = (lum < 55) & (chroma < 45) & (A > 0.5)
    loc = nd.maximum_filter(lum, size=9)
    ink = np.clip((loc - lum) / np.maximum(loc - 22.0, 30.0), 0, 1)
    ink = np.where(core0, 1.0, ink * nd.binary_dilation(core0, iterations=3)) * A
    # dark garments (black coat ~lum 35): a region far wider than a line is FILL; inside it only true black
    # (lum < ~21: lapel lines, folds) stays ink, so the coat keeps its grey shading under crisp lines.
    core = ink > 0.5
    e = nd.distance_transform_edt(core)
    ridge = core & (e >= nd.maximum_filter(e, size=3)) & (e > 0)
    if ridge.any():
        hw = float(np.percentile(e[ridge], 50)); T = max(2.2 * hw, 5.0)
        thick = nd.binary_dilation(e > T, iterations=int(np.ceil(T)) + 1) & core
        if thick.any():
            dark = np.clip((24.0 - lum) / 12.0, 0, 1) * A
            ink = np.where(thick, dark, ink)

    # ---- vector ink + vector silhouette ------------------------------------------------------------------------
    ds = trace(ink, W, H, 128, 6)
    clip = trace(A, W, H, 128, 4)

    # ---- fill bitmap ------------------------------------------------------------------------------------------
    dirty = nd.binary_dilation(ink > 0.04, iterations=3)
    clean = (~dirty) & (A > 0.85)
    if clean.any():
        _, (iy, ix) = nd.distance_transform_edt(~clean, return_indices=True)
        frgb = rgb[iy, ix]
    else:
        frgb = rgb.copy()
    # the source art has a pale ringing halo just outside its lines: median it away near the ink
    near = nd.binary_dilation(ink > 0.04, iterations=7) & ~dirty
    if near.any():
        med = np.dstack([nd.median_filter(frgb[..., c], size=7) for c in range(3)])
        frgb = np.where(near[..., None], med, frgb)
    # the fill bitmap reaches a little past the silhouette; the traced alpha clip path cuts the crisp edge
    fa = nd.binary_dilation(A > 0.3, iterations=2).astype(np.float32)
    fill = np.dstack([frgb, fa * 255]).astype(np.uint8)
    fim = Image.fromarray(fill, "RGBA")
    # premultiplied-safe upscale: colours already extend past the edge (nearest fill), so plain resize is fine
    fim = fim.resize((W * FUP, H * FUP), Image.LANCZOS)
    fim = fim.filter(ImageFilter.SMOOTH)
    buf = io.BytesIO(); fim.save(buf, "PNG", optimize=True)
    b64 = base64.b64encode(buf.getvalue()).decode()

    VW, VH = W * UP, H * UP
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
           f'viewBox="0 0 {VW} {VH}" width="{W}" height="{H}" preserveAspectRatio="none">',
           '<defs><clipPath id="s" clip-rule="evenodd">' + paths_xml(clip, ' clip-rule="evenodd"') + '</clipPath></defs>',
           f'<image width="{VW}" height="{VH}" preserveAspectRatio="none" clip-path="url(#s)" href="data:image/png;base64,{b64}"/>',
           f'<g fill="{INK_RGB}" fill-rule="evenodd">' + paths_xml(ds) + '</g></svg>']
    os.makedirs(os.path.dirname(os.path.abspath(dst)), exist_ok=True)
    open(dst, "w").write("".join(out))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
