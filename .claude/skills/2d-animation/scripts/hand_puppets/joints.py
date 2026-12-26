#!/usr/bin/env python3
"""Attachment check for the hand-drawn cast (skill rules 33 + 71). Run from the repo root: joints.py [--write]
Shoulders: the nearest point to each drawn arm root that lies >= 14 px inside the coat is stored as limb.sh, so the arm drawn by
Body.tsx starts INSIDE the body at every angle; el / eh = elbow points just outside the coat for gestures in front of the body. Hips: the leg root reaches >= 14 px into the coat. Neck: every head, tilted
-8..8 degrees, rests on the collar over >= 70 px of its width. Exit 1 on any FAIL."""
import json, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor
P = 'src/HATE/chars.json'; C = json.load(open(P)); MIN = 14
def alpha(f): return np.asarray(Image.open('public/' + f).convert('RGBA'))[..., 3]
def one(c):
    out, bad, d = {}, [], C[c]
    for p, m in d['poses'].items():
        if p == '1' and '0' in d['poses']: continue  # HC draws pose 0 instead
        a = np.asarray(Image.fromarray(alpha(m['body']['f'])).resize((m['body']['w'], m['body']['h'])))
        t = np.zeros((m['H'] + 120, m['W'] + 240), bool); X, Y = m['body']['x'] + 120, m['body']['y']; t[Y:Y + a.shape[0], X:X + a.shape[1]] = a > 128
        t = nd.binary_fill_holes(t); dt = nd.distance_transform_edt(t); yy, xx = np.nonzero(dt >= MIN)
        for l in m['limbs']:
            x, y = l['pivot'][0] + 120, l['pivot'][1]
            if l['kind'] == 'arm':
                k = np.argmin((xx - x) ** 2 + (yy - y) ** 2); r = float(np.hypot(xx[k] - x, yy[k] - y)); sx, sy = float(xx[k]), float(yy[k]); left = l['side'] == 'L'
                bot = int(np.nonzero(t.any(1))[0][-1]) - 25
                def edge(dy):  # elbow point: just outside the coat, dy below the shoulder
                    ey = int(min(sy + dy, bot)); cols = np.nonzero(t[ey])[0]; return [round(float(cols[0] - 9 if left else cols[-1] + 9) - 120, 1), ey]
                out[(p, l['n'])] = dict(sh=[round(sx - 120, 1), round(sy, 1)], el=edge(int(0.4 * (l.get('T', 265) - 46))), eh=edge(int(0.24 * (l.get('T', 265) - 46))))
                for e in ('el', 'eh'):
                    d1 = np.hypot(out[(p, l['n'])][e][0] - sx + 120, out[(p, l['n'])][e][1] - sy)
                    if d1 > 190: bad.append(f'{c}/{p}/{l["n"]} elbow {e} {d1:.0f}px from the shoulder')
                if r > 45: bad.append(f'{c}/{p}/{l["n"]} shoulder {r:.0f}px from the coat')
            elif max(dt[int(y - q), int(x)] for q in (10, 20, 30, 40)) < MIN: bad.append(f'{c}/{p}/{l["n"]} hip not inside the coat')
        for h, q in m['fit'].items():
            H = d['heads'][h]; im = alpha(f'hate/hc/{c}/h/{h}.webp'); s = q['s']; hh = np.asarray(Image.fromarray(im).resize((round(H['W'] * s), round(H['H'] * s))).rotate(-q['r'], center=(0, 0)))
            cx, cy = H['W'] * s / 2, H['chin'] * s
            for tilt in (-8, 0, 8):
                r = np.asarray(Image.fromarray(hh).rotate(-tilt, center=(cx, cy), resample=2)) > 128
                b = np.zeros_like(t); ox, oy = round(q['x'] + q.get('dx', 0)) + 120, round(q['y'] + q.get('dy', 0)); y0, x0 = max(0, oy), max(0, ox); sub = r[y0 - oy:, x0 - ox:]; hg, wd = min(sub.shape[0], b.shape[0] - y0), min(sub.shape[1], b.shape[1] - x0); b[y0:y0 + hg, x0:x0 + wd] = sub[:hg, :wd]
                ch = int(q['x'] + cx) + 120; ov = int((b & t).sum()); u = b | t; touch = 0
                for col in range(ch - 90, ch + 91):
                    hb = np.nonzero(b[:, col])[0]; tb = np.nonzero(t[:, col])[0]
                    touch += bool(len(hb) and len(tb) and hb[-1] >= tb[0] - 1)
                if ov < 1500 or touch < 70: bad.append(f'{c}/{p}/head {h} tilt {tilt}: overlap {ov}, only {touch} px of the chin on the collar')
    return c, out, bad
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex: R = list(ex.map(one, [a for a in sys.argv[1:] if a[0] != '-'] or C))
    n = 0
    for c, out, bad in R:
        for (p, l), s in out.items():
            for q in C[c]['poses'][p]['limbs']:
                if q['n'] == l: q.update(s)
        for b in bad: print('FAIL', b)
        n += len(bad)
    if '--write' in sys.argv: json.dump(C, open(P, 'w'), separators=(',', ':'))
    print(len(C), 'characters,', n, 'FAIL'); sys.exit(n > 0)
