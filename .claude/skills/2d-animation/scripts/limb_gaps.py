#!/usr/bin/env python3
"""Paper-white trapped between limbs (rule 59): list or clear enclosed near-white regions of a pose PNG.
  list : limb_gaps.py list <png>                 -> id, area, bbox, centre of every region > 300 px
  clear: limb_gaps.py clear <png> <x,y> [x,y..]  -> regions containing those points become transparent, in place;
         the light ring left on the ink edge fades by darkness. Shirts, paper and teeth are kept: name the gaps by hand.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
mode, path, pts = sys.argv[1], sys.argv[2], sys.argv[3:]
im = np.array(Image.open(path).convert("RGBA")).astype(float)
rgb, a = im[..., :3], im[..., 3]
white = (rgb.min(-1) > 215) & (a > 200)
lab, n = nd.label(white)
if mode == "list":
    for i, sl in enumerate(nd.find_objects(lab), 1):
        ar = int((lab[sl] == i).sum())
        if ar > 300:
            cy, cx = nd.center_of_mass(lab == i)
            print(i, ar, "x", sl[1].start, sl[1].stop, "y", sl[0].start, sl[0].stop, "c", int(cx), int(cy))
else:
    gap = np.zeros_like(white)
    for p in pts:
        x, y = map(int, p.split(","))
        i = lab[y, x]
        if not i: sys.exit(f"{p}: not on a white region")
        gap |= lab == i
    ring = nd.binary_dilation(gap, iterations=6) & ~gap
    lum = rgb.mean(-1)
    cov = np.clip((225 - lum) / 190, 0, 1)            # ink coverage of an anti-aliased edge pixel
    near = nd.binary_dilation(gap, iterations=6)
    # only grey pixels joined to the gap are edge pixels; pure ink and coloured fills stay
    grey = (rgb.max(-1) - rgb.min(-1) < 26) & (lum > 35)
    el, _ = nd.label((ring & grey) | gap)
    ids = np.unique(el[gap])
    edge = np.isin(el, ids) & ~gap & near
    im[..., 3][gap] = 0
    im[..., 3][edge] = a[edge] * cov[edge]
    im[..., :3][edge] = 12
    Image.fromarray(im.clip(0, 255).astype("uint8")).save(path)
    print(path, "cleared", int(gap.sum()), "px, edge", int(edge.sum()))
