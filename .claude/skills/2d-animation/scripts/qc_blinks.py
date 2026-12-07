"""eye strips of every 0_h*__blink (+ its open 0_hK above) for the given keys -> out png. usage: blinksheet.py out.png keys..."""
import sys, glob, numpy as np
from PIL import Image
out, keys = sys.argv[1], sys.argv[2:]
tiles = []
def strip(p):
    im = Image.open(p).convert("RGBA"); a = np.asarray(im)[..., 3] > 127
    ys = np.nonzero(a.any(1))[0]; xs = np.nonzero(a.any(0))[0]; y0 = ys.min(); hh = ys.max() - y0
    c = im.crop((xs.min(), int(y0 + 0.15 * hh), xs.max(), int(y0 + 0.32 * hh)))
    bg = Image.new("RGBA", c.size, (255, 0, 255, 255)); bg.alpha_composite(c); t = bg.convert("RGB")
    return t.resize((600, round(600 * t.height / t.width)))
for k in keys:
    for p in sorted(glob.glob(f"public/tg2/vp/{k}/0_h*__blink.png")):
        o, b = strip(p.replace("__blink", "")), strip(p)
        t = Image.new("RGB", (600, o.height + b.height + 4), (40, 40, 40)); t.paste(o, (0, 0)); t.paste(b, (0, o.height + 4)); tiles.append(t)
cols = 4; rows = [tiles[i:i + cols] for i in range(0, len(tiles), cols)]
H = max(t.height for t in tiles)
S = Image.new("RGB", (cols * 606, len(rows) * (H + 8)), (0, 0, 0))
for j, r in enumerate(rows):
    for i, t in enumerate(r): S.paste(t, (i * 606, j * (H + 8)))
S.save(out); print(len(tiles), S.size)
