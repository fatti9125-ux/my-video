"""Make Quill's open-beak talking frames read clearly on screen: the pack's __open beak is ~35 px on a 512 px
pose, too small to see as talking. Scales the open beak (orange/red + its ink) by SCALE about its top centre and
pastes it over the __closed pose. Originals kept as <pose>__open_orig.png (re-runs start from them).
usage: python3 -I quill_big_beak.py public/tg2/Poses/quill [scale=1.5] [out_check.png]"""
import sys, os, shutil
import numpy as np
from PIL import Image
import scipy.ndimage as nd
D = sys.argv[1]; SC = float(sys.argv[2]) if len(sys.argv) > 2 else 1.5
poses = ["speaking_facing_right", "deadpan_wings_folded", "nervous_side_glance", "pardon_plea", "scoreboard_facing_left"]
checks = []
for p in poses:
    po = f"{D}/{p}__open.png"; pc = f"{D}/{p}__closed.png"; orig = f"{D}/{p}__open_orig.png"
    if not os.path.exists(po): continue
    if not os.path.exists(orig): shutil.copy(po, orig)
    op = np.array(Image.open(orig).convert("RGBA")).astype(int); cl = np.array(Image.open(pc).convert("RGBA")).astype(int)
    diff = np.abs(op - cl).sum(2) > 40
    ys, xs = np.nonzero(diff); x0, x1, y0, y1 = xs.min() - 4, xs.max() + 5, ys.min() - 2, ys.max() + 5
    r, g, b = op[..., 0], op[..., 1], op[..., 2]
    warm = (r > 150) & (r - b > 60)                       # orange beak, red/pink mouth
    ink = (r + g + b) < 200
    box = np.zeros(diff.shape, bool); box[y0:y1, x0:x1] = True
    warm &= box
    # keep only the warm blob(s) that overlap the changed area (not cheeks/bow)
    lab, n = nd.label(warm); keep = set(np.unique(lab[diff & warm])) - {0}
    warm = np.isin(lab, list(keep))
    # the beak = warm fill + only its own outline ring (<=4 px of ink around it), holes filled; nothing above the
    # beak's top (the glasses bridge) is taken
    wy = np.nonzero(warm)[0].min()
    # take a 6 px skin margin round the beak too (flat skin scales invisibly) so the whole anti-aliased outline
    # comes along, then feather the edge of the margin
    m = nd.binary_fill_holes(nd.binary_dilation(warm, iterations=6))
    m[:wy - 1] = False
    ys, xs = np.nonzero(m); ax = (xs.min() + xs.max()) / 2; ay = ys.min()
    bx0, bx1, by0, by1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    crop = op[by0:by1, bx0:bx1].copy()
    soft = nd.gaussian_filter(nd.binary_erosion(m, iterations=3).astype(float), 0.8)[by0:by1, bx0:bx1]
    crop[..., 3] = (crop[..., 3] * np.clip(soft, 0, 1)).astype(int)
    U = 4
    ci = Image.fromarray(crop.astype(np.uint8)).resize(((bx1 - bx0) * U, (by1 - by0) * U), Image.LANCZOS)
    w2, h2 = round((bx1 - bx0) * SC), round((by1 - by0) * SC)
    ci = ci.resize((w2, h2), Image.LANCZOS)
    out = Image.fromarray(cl.astype(np.uint8))
    out.alpha_composite(ci, (round(ax - w2 / 2), int(ay)))
    out.save(po)
    checks.append(out.crop((int(ax) - 70, int(ay) - 50, int(ax) + 70, int(ay) + 90)).resize((280, 280), Image.LANCZOS))
    checks.append(Image.open(pc).convert("RGBA").crop((int(ax) - 70, int(ay) - 50, int(ax) + 70, int(ay) + 90)).resize((280, 280), Image.LANCZOS))
    print(p, "beak", bx1 - bx0, "x", by1 - by0, "->", w2, "x", h2)
if len(sys.argv) > 3:
    c = Image.new("RGB", (290 * len(checks), 280), "white")
    for i, im in enumerate(checks): c.paste(im, (i * 290, 0), im)
    c.save(sys.argv[3])
