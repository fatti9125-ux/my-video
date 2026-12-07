#!/usr/bin/env python3
"""QC contact sheet: every listed PNG on saturated magenta (white rims / holes / missing outline show at once),
each scaled to a common height, labelled. usage: python3 -I qc_sheet.py <out.png> <height> <png> [<png> ...]
Also prints, per file, the share of light pixels touching the transparent edge (a white rim shows as > ~2 %)."""
import sys, os
import numpy as np, scipy.ndimage as nd
from PIL import Image, ImageDraw

out, H = sys.argv[1], int(sys.argv[2])
tiles = []
for p in sys.argv[3:]:
    im = Image.open(p).convert("RGBA")
    a = np.asarray(im).astype(np.float32)
    al = a[..., 3] > 127
    edge = al & ~nd.binary_erosion(al, iterations=2)
    lum = a[..., :3] @ np.array([0.299, 0.587, 0.114])
    rim = (edge & (lum > 170)).sum() / max(1, edge.sum())
    print(f"{p}: {im.width}x{im.height} light-edge {rim * 100:.1f}%")
    bg = Image.new("RGBA", im.size, (255, 0, 255, 255)); bg.alpha_composite(im)
    t = bg.convert("RGB").resize((max(1, round(im.width * H / im.height)), H), Image.LANCZOS)
    d = ImageDraw.Draw(t); d.rectangle([0, 0, 200, 22], fill=(0, 0, 0)); d.text((4, 4), os.path.basename(p)[:30], fill=(255, 255, 0))
    tiles.append(t)
W = sum(t.width for t in tiles) + 6 * len(tiles)
sheet = Image.new("RGB", (W, H), (40, 40, 40)); x = 0
for t in tiles: sheet.paste(t, (x, 0)); x += t.width + 6
sheet.save(out)
