# Crisp upscaler for flat ink-and-fill cartoon sprites (Quill's 512 px poses, sheet cut-outs).
# Lanczos alone leaves soft, smeared outlines at 4K; vectorizers wobble. This keeps the drawing exact and
# re-sharpens only the transitions:
#   1. premultiplied Lanczos upscale by K
#   2. "core ink" = dark pixels; every pixel takes the colour of the nearest pure-fill pixel (>= R px from ink),
#      so fills keep their exact colours up to the line
#   3. ink coverage = how far a pixel's luminance has fallen from its fill toward ink, pushed through a steep
#      smoothstep -> crisp anti-aliased lines about as wide as the original
#   4. alpha edge sharpened the same way
# usage: python3 -I crisp_up.py <in.png> <out.png> [K=4]
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

src, dst = sys.argv[1], sys.argv[2]
K = int(sys.argv[3]) if len(sys.argv) > 3 else 4
im = Image.open(src).convert("RGBA")
a0 = np.asarray(im).astype(np.float32) / 255.0
pm = a0.copy()
pm[..., :3] *= pm[..., 3:4]
W, H = im.size
up = np.stack([np.asarray(Image.fromarray((pm[..., c] * 255).astype(np.uint8)).resize((W * K, H * K), Image.LANCZOS)).astype(np.float32) / 255 for c in range(4)], -1)
A = np.clip(up[..., 3], 0, 1)
rgb = np.where(A[..., None] > 1e-3, up[..., :3] / np.maximum(A[..., None], 1e-3), 0)
rgb = np.clip(rgb, 0, 1)
lum = rgb @ np.array([0.299, 0.587, 0.114], np.float32)

INK = 0.22                      # core ink luminance
core = (lum < INK) & (A > 0.5)
# dark FILLS (navy coats, black boots/hats) are not ink: drop core regions much thicker than the outline, so their
# colour is kept instead of being repainted with the ink colour (a navy coat went black)
_e = nd.distance_transform_edt(core)
_ridge = core & (_e >= nd.maximum_filter(_e, size=3)) & (_e > 0)
if _ridge.any():
    _hw = float(np.percentile(_e[_ridge], 60))
    _T = max(2.0 * _hw, 3.0 * K)
    _thick = nd.binary_dilation(_e > _T, iterations=int(np.ceil(_T)) + K) & core
    core &= ~_thick
R = float(__import__("os").environ.get("CRISP_R", "2.6")) * K   # pure fill = at least this far from core ink (skips the source's light AA ring)
dist = nd.distance_transform_edt(~core)
pure = (dist >= R) & (A > 0.9)
_, (iy, ix) = nd.distance_transform_edt(~pure, return_indices=True)
fill = rgb[iy, ix]
lf = lum[iy, ix]
ink_rgb = np.median(rgb[core], axis=0) if core.any() else np.array([0.08, 0.07, 0.07], np.float32)
li = float(ink_rgb @ np.array([0.299, 0.587, 0.114], np.float32))
cov = np.clip((lf - lum) / np.maximum(lf - li, 0.05), 0, 1)
def sstep(x, lo, hi):
    t = np.clip((x - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)
cov = sstep(cov, 0.30, 0.70)
cov[core] = np.maximum(cov[core], sstep(INK - lum[core], -0.02, 0.06))
out_rgb = fill * (1 - cov[..., None]) + ink_rgb * cov[..., None]
# keep soft alpha (smoke, glows, shadows): only sharpen the alpha edge when the source is essentially hard-edged
a_src = a0[..., 3]
semi = ((a_src > 0.15) & (a_src < 0.85)).sum() - (nd.binary_dilation(a_src > 0.5, iterations=2) & ~nd.binary_erosion(a_src > 0.5, iterations=2)).sum()
out_a = sstep(A, 0.25, 0.75) if semi < 0.03 * max(1, (a_src > 0.5).sum()) else A
out = np.concatenate([out_rgb, out_a[..., None]], -1)
Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).save(dst)
print(dst, out.shape[1], out.shape[0])
