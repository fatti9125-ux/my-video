#!/usr/bin/env python3
"""hairfix.py <pz_dir> [Char:head ..]  When eyes.py took a hairline strand for the left eyebrow (layer "p" far above the eye, wider than ~230 px or
taller than ~115 px), the head shows a pale gap and the hair moves like a brow. Puts the untouched sheet pixels back and drops the
false layer from chars.json. SPOT = stray ticks to paint out with the skin around them (x, y, w, h)."""
import json, os, sys, numpy as np, cv2
from PIL import Image
P = 'src/HATE/chars.json'; M = json.load(open(P)); Z = sys.argv[1]
BAD = [tuple(q.split(':')) for q in sys.argv[2:]] or [('Andrew_Jackson_1781', '3'), ('Andrew_Jackson_1781', '4'), ('Andrew_Jackson_Boy', '3'), ('Andrew_Jackson_Boy', '4')]
SPOT = {('Andrew_Jackson_1781', '6'): (556, 390, 26, 44), ('Andrew_Jackson_Boy', '6'): (556, 390, 26, 44)}
for c, h in BAD:
    H = M[c]['heads'][h]
    if 'p' not in H: continue
    f = f'public/hate/hc/{c}/h/{h}.webp'; a = np.asarray(Image.open(f).convert('RGBA')).copy(); o = Image.open(f'{Z}/{c}/{h}.png').convert('RGBA')
    g = lambda q: cv2.cvtColor(q[..., :3], cv2.COLOR_RGB2GRAY) * (q[..., 3] > 128)
    best = None; oa = np.asarray(o); T = a[450:800, 420:760]                        # nose and near eye socket line: same in both
    for s in np.unique(np.r_[1, a.shape[1] / o.width, a.shape[0] / o.height, (a.shape[1] - 32) / o.width, (a.shape[1] - 52) / o.width]):
        r = cv2.resize(oa, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC if s > 1 else cv2.INTER_AREA)
        if r.shape[0] < 350 or r.shape[1] < 340: continue
        _, v, _, l = cv2.minMaxLoc(cv2.matchTemplate(g(r), g(T), cv2.TM_CCOEFF_NORMED))
        if best is None or v > best[0]: best = (v, s, 420 - l[0], 450 - l[1], r)
    v, s, dx, dy, r = best; print(c, h, 'match', round(v, 3), 'scale', round(s, 3), 'shift', dx, dy)
    assert v > .8
    W = cv2.warpAffine(r, np.float32([[1, 0, dx], [0, 1, dy]]), (a.shape[1], a.shape[0]))
    x, y, w, hh = H['p']; m = np.zeros(a.shape[:2], np.float32); m[y - 14:y + hh + 14, x - 14:x + w + 14] = 1; m = cv2.GaussianBlur(m, (0, 0), 3)[..., None] * (W[..., 3:] > 250)
    a[..., :3] = a[..., :3] * (1 - m) + W[..., :3] * m
    Image.fromarray(a).save(f, quality=95, method=5, exact=True); os.remove(f'public/hate/hc/{c}/h/{h}p.webp'); del H['p']
for (c, h), (x, y, w, hh) in ({} if sys.argv[2:] else SPOT).items():
    f = f'public/hate/hc/{c}/h/{h}.webp'; a = np.asarray(Image.open(f).convert('RGBA')).copy(); m = np.zeros(a.shape[:2], np.uint8); q = a[y:y + hh, x:x + w, :3].astype(int)
    m[y:y + hh, x:x + w] = (q.sum(2) < np.median(q.sum(2)) - 14) * 255; m = cv2.dilate(m, np.ones((7, 7))); print(c, h, 'spot', int((m > 0).sum()))
    a[..., :3] = cv2.inpaint(a[..., :3].copy(), m, 5, cv2.INPAINT_TELEA); Image.fromarray(a).save(f, quality=95, method=5, exact=True)
json.dump(M, open(P + '.tmp', 'w'), separators=(',', ':')); os.replace(P + '.tmp', P)
