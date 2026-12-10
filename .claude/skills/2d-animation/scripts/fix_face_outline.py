"""Restore the head's own outline strokes on face-transplanted expression bodies (aj_hq.py step 3).

The transplant blanks the body's face region to skin and pastes head K's face interior. Near the face edge that
blanking also catches the drawing's own strokes that border the hair (Adams' hairline stroke, the far ear line),
leaving a pale smudge or a broken line: read as a seam. Feature strokes (eyes, brows, nose, mouth) are surrounded by
skin; outline strokes touch hair or background. So: every base ink component that touches non-skin, non-ink pixels
is an outline stroke, and it is copied back (with a 3 px collar) from the base drawing into every expression body,
its blink and __fill copies, for the sprite (vp/<key>/0_h*.png vs 0.png) and the rig (rig/vp_<key>/0/body_h*.png
vs body.png). Only pixels down to the face's chin (the topmost big skin area) are touched.
Usage: python3 -I fix_face_outline.py <key> [<key> ...]   (repo root)"""
import glob, json, sys
import numpy as np
import scipy.ndimage as nd
from PIL import Image


def skin_mask(im, skc=None):
    rgb = im[..., :3].astype(np.float32)
    if skc is None:   # rough skin first (pink/peach), then everything close to its median colour
        mx, mn = rgb.max(2), rgb.min(2)
        rough = (im[..., 3] > 128) & (rgb[..., 0] > 200) & (rgb[..., 1] > 150) & (rgb[..., 0] - rgb[..., 2] > 25) & (mx - mn > 25)
        skc = np.median(rgb[rough], 0)
    return (im[..., 3] > 128) & (np.abs(rgb - skc).max(2) < 30)


def outline_mask(base, band):
    rgb, a = base[..., :3].astype(np.float32), base[..., 3]
    ink = (a > 128) & (rgb.max(2) < 90)
    mx, mn = rgb.max(2), rgb.min(2)
    skin = skin_mask(base)
    # hair (any colour) / background, but NOT the anti-alias rim of a stroke (eyes and brows are ringed by a rim that
    # is neither ink nor skin; counting it made the first version copy the neutral eyes onto every expression)
    other = (a < 60) | ((a > 128) & ~ink & ~nd.binary_dilation(skin, iterations=2) & (rgb.mean(2) > 100)
                        & ~nd.binary_dilation(ink, iterations=2))
    lab, n = nd.label(ink)
    touch = np.unique(lab[nd.binary_dilation(other, iterations=5) & ink])
    touch = touch[touch > 0]
    # guard: features (brows, eyes, nose, mouth) can sit next to a pale skin highlight and pass the touch test. Outline
    # strokes are either the big outline itself or tall thin strokes (hairline, ear line): keep only those
    objs = nd.find_objects(lab)
    big = max(touch, key=lambda t: (lab[objs[t - 1]] == t).sum()) if len(touch) else 0
    def tall(t):
        h = objs[t - 1][0].stop - objs[t - 1][0].start; w = objs[t - 1][1].stop - objs[t - 1][1].start
        return h > 2.5 * w
    thin = np.isin(lab, [t for t in touch if t != big and tall(t)])   # hairline / ear strokes: restored whole
    out = lab == big                                                    # the main outline: see fix()
    # only the part of the outline along the hair/background (a brow joined to the outline must not be
    # copied inward)
    dt = nd.distance_transform_edt(ink)
    sk = out & band & (dt >= nd.maximum_filter(dt, 3))     # ridge pixels of the head outline
    sw = 2 * np.median(dt[sk]) + 1                         # the outline's own stroke width
    d = np.maximum(nd.distance_transform_edt(~other) - 2, 0)      # (other starts 2 px off the stroke)
    core = out & (d <= 0.6 * sw)          # the outer half of the outline, hugging the hair: safe to copy over skin
    out &= d <= 1.1 * sw
    return nd.binary_dilation(out, iterations=3), nd.binary_dilation(thin, iterations=3), skin, \
        nd.binary_dilation(core, iterations=2), sw


def fix(base_p, files):
    base = np.array(Image.open(base_p).convert("RGBA"))
    skin = skin_mask(base)
    lab, n_ = nd.label(skin)
    if not n_: return 0
    sizes = nd.sum(skin, lab, range(1, n_ + 1))
    big = [i + 1 for i in range(n_) if sizes[i] > 0.2 * sizes.max()]
    objs = nd.find_objects(lab)
    face = min(big, key=lambda i: objs[i - 1][0].start)        # the topmost big skin area = the face
    sl = objs[face - 1]
    band = np.zeros(skin.shape, bool)
    band[: min(base.shape[0], sl[0].stop + int(0.02 * base.shape[0])), :] = True
    om, thin, skin, core, sw = outline_mask(base, band)
    m = om & band; thin &= band; core &= band
    skc = np.median(base[skin][:, :3], 0)                 # the face's skin colour
    n = 0
    for p in files:
        im = np.array(Image.open(p).convert("RGBA"))
        if im.shape != base.shape: continue
        # main outline: copy only where the expression no longer shows skin there (hair or a pale streak replaced the stroke); never
        # over the expression's own skin, so a brow joined to the outline is not copied into the face
        eskin = (im[..., 3] > 128) & (np.abs(im[..., :3].astype(np.float32) - skc).max(2) < 30)
        eskin = nd.binary_fill_holes(eskin)               # the expression's own eyes/brows/mouth count as face
        # never deeper than ~1 outline width inside the expression's own face (keeps a brow joined to the outline out)
        inner = nd.distance_transform_edt(eskin) > 1.0 * sw
        mm = ((m & ~eskin) | thin | core) & ~inner
        im[mm] = base[mm]
        Image.fromarray(im, "RGBA").save(p); n += 1
    return n


for key in sys.argv[1:]:
    sp = sorted(glob.glob(f"public/tg2/vp/{key}/0_h*.png"))
    rp = sorted(glob.glob(f"public/tg2/rig/vp_{key}/0/body_h*.png"))
    a = fix(f"public/tg2/vp/{key}/0.png", sp)
    b = fix(f"public/tg2/rig/vp_{key}/0/body.png", rp)
    print(key, "sprites", a, "rig", b)
