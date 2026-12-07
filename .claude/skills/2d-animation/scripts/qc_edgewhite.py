"""light (sheet-white) opaque pixels within R px of the transparent outside. usage: edgewhite.py [--fix] [R=6] files"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
fix = "--fix" in sys.argv; R = 6
for p in [a for a in sys.argv[1:] if not a.startswith("--")]:
    im = np.array(Image.open(p).convert("RGBA")); a = im[..., 3] > 127
    rgb = im[..., :3].astype(np.float32); lum = rgb @ np.array([0.299, 0.587, 0.114]); ch = rgb.max(2) - rgb.min(2)
    near = a & (nd.distance_transform_edt(a) <= R)
    lt = near & (lum > 185) & (ch < 30)
    n = int(lt.sum())
    if n > 20:
        print(f"{p}: {n}")
        if fix:
            m = nd.binary_dilation(lt, iterations=1) & a
            im[m, :3] = (22, 19, 19); Image.fromarray(im).save(p)
