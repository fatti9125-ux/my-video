"""Montage of public/tg2/vp/<key>/<n>.png (plain numbered parts) on a checker of light/dark so stray text shows.
Usage: python3 -I part_montage.py <key> <out.png> [cell]"""
import os, re, sys
from PIL import Image, ImageDraw
key, out = sys.argv[1], sys.argv[2]; cell = int(sys.argv[3]) if len(sys.argv) > 3 else 300
d = f"public/tg2/vp/{key}"
fs = sorted([f for f in os.listdir(d) if re.fullmatch(r"\d+\.png", f)], key=lambda f: int(f[:-4]))
cols = 6; rows = (len(fs) + cols - 1) // cols
M = Image.new("RGB", (cols * cell, rows * (cell + 20)), (250, 250, 245)); dr = ImageDraw.Draw(M)
for i, f in enumerate(fs):
    im = Image.open(f"{d}/{f}").convert("RGBA"); w, h = im.size
    s = min((cell - 10) / w, (cell - 10) / h); t = im.resize((max(1, int(w * s)), max(1, int(h * s))), Image.LANCZOS)
    x, y = (i % cols) * cell, (i // cols) * (cell + 20)
    bg = Image.new("RGBA", (cell, cell), (215, 220, 225, 255) if (i // cols + i) % 2 else (95, 95, 110, 255))
    bg.alpha_composite(t, ((cell - t.width) // 2, (cell - t.height) // 2))
    M.paste(bg.convert("RGB"), (x, y + 20)); dr.text((x + 4, y + 4), f"{f[:-4]}  {w}x{h}", fill=(0, 0, 0))
M.save(out); print(out)
