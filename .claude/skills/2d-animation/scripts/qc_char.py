#!/usr/bin/env python3
"""Character QC sheets on magenta (white rims, holes, missing outline, gaps between rig layers show at once).
usage: python3 -I qc_char.py <key e.g. aj2_youth> <outdir> [public=public] [rig=src/VP/vprig.json]
writes <outdir>/<key>_poses.png (every vp/<key>/N.png), <key>_faces.png (every 0_hK*, heads only, larger),
<key>_rigs.png (each rig re-assembled from its body + limb layers at rest, next to the pose it was cut from).
Prints the light-edge % (a white rim shows as > ~2 %) and any border clip (long opaque run on an image edge)."""
import sys, os, re, json, glob
import numpy as np
from PIL import Image, ImageDraw

key, out = sys.argv[1], sys.argv[2]
PUB = sys.argv[3] if len(sys.argv) > 3 else "public"
RIG = json.load(open(sys.argv[4] if len(sys.argv) > 4 else "src/VP/vprig.json"))
os.makedirs(out, exist_ok=True)
MAG = (255, 0, 255, 255)


def onmag(im):
    bg = Image.new("RGBA", im.size, MAG); bg.alpha_composite(im); return bg.convert("RGB")


def stats(p, im):
    a = np.asarray(im).astype(np.float32)
    al = a[..., 3] > 127
    from scipy import ndimage as nd
    edge = al & ~nd.binary_erosion(al, iterations=2)
    lum = a[..., :3] @ np.array([0.299, 0.587, 0.114])
    rim = (edge & (lum > 170)).sum() / max(1, edge.sum())
    def run(v):
        b = c = 0
        for x in v:
            c = c + 1 if x else 0; b = max(b, c)
        return b
    clip = {k: v for k, v in {"top": run(al[0]), "bottom": run(al[-1]), "left": run(al[:, 0]), "right": run(al[:, -1])}.items() if v > 20}
    flag = ("  <-- RIM" if rim > 0.02 else "") + (f"  <-- CLIPPED {clip}" if clip else "")
    print(f"{p}: light-edge {rim * 100:.1f}%{flag}")


def sheet(items, H, cols, path):
    tiles = []
    for name, im in items:
        t = onmag(im)
        t = t.resize((max(1, round(t.width * H / t.height)), H), Image.LANCZOS)
        d = ImageDraw.Draw(t); d.rectangle([0, 0, 170, 20], fill=(0, 0, 0)); d.text((4, 4), name[:28], fill=(255, 255, 0))
        tiles.append(t)
    if not tiles: return
    rows = [tiles[i:i + cols] for i in range(0, len(tiles), cols)]
    W = max(sum(t.width + 6 for t in r) for r in rows)
    S = Image.new("RGB", (W, len(rows) * (H + 6)), (40, 40, 40))
    for j, r in enumerate(rows):
        x = 0
        for t in r: S.paste(t, (x, j * (H + 6))); x += t.width + 6
    S.save(path); print("wrote", path)


d = f"{PUB}/tg2/vp/{key}"
poses = sorted((p for p in glob.glob(f"{d}/*.png") if re.fullmatch(r"\d+(__\w+)?\.png", os.path.basename(p))),
               key=lambda p: (int(os.path.basename(p).split(".")[0].split("__")[0]), p))
items = []
for p in poses:
    im = Image.open(p).convert("RGBA"); stats(p, im); items.append((os.path.basename(p)[:-4], im))
sheet(items, 700, 8, f"{out}/{key}_poses.png")

faces = sorted(p for p in glob.glob(f"{d}/0_h*.png") if "__fill" not in p)
items = []
for p in faces:
    im = Image.open(p).convert("RGBA"); stats(p, im)
    a = np.asarray(im)[..., 3] > 127
    ys = np.nonzero(a.any(1))[0]
    items.append((os.path.basename(p)[:-4], im.crop((0, 0, im.width, int(ys.min() + 0.55 * (ys.max() - ys.min()))))))
sheet(items, 520, 6, f"{out}/{key}_faces.png")

items = []
for rk in sorted(k for k in RIG if k.startswith(f"vp_{key}/")):
    r = RIG[rk]; b = r["body"]
    bi = Image.open(f"{PUB}/{b['file']}").convert("RGBA")
    s = bi.width / b["w"]
    x0 = min([b["x"]] + [l["x"] for l in r["limbs"]]); y0 = min([b["y"]] + [l["y"] for l in r["limbs"]])
    x1 = max([b["x"] + b["w"]] + [l["x"] + l["w"] for l in r["limbs"]]); y1 = max([b["y"] + b["h"]] + [l["y"] + l["h"] for l in r["limbs"]])
    can = Image.new("RGBA", (round((x1 - x0) * s), round((y1 - y0) * s)), (0, 0, 0, 0))
    can.alpha_composite(bi.resize((round(b["w"] * s), round(b["h"] * s))), (round((b["x"] - x0) * s), round((b["y"] - y0) * s)))
    for l in r["limbs"]:
        li = Image.open(f"{PUB}/{l['file']}").convert("RGBA").resize((max(1, round(l["w"] * s)), max(1, round(l["h"] * s))))
        can.alpha_composite(li, (round((l["x"] - x0) * s), round((l["y"] - y0) * s)))
    stats(rk + " (assembled)", can)
    items.append((rk.split("/", 1)[1] + " rig", can))
sheet(items, 700, 8, f"{out}/{key}_rigs.png")
