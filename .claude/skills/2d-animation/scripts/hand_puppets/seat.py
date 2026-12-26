#!/usr/bin/env python3
"""Bodies and heads as on the user's sheets (skill rule 72). Run from the repo root BEFORE joints.py: seat.py [--write]
1. torso -> torsoc.webp: leftover arm stubs and the two sharp collar corners are removed (silhouette opening near the arm roots / neck).
2. arm length: limb.T = shoulder to finger tip as DRAWN on the standing pose (hands end at the coat hem), limb.hang = its direction.
3. seat of every head: fit.dx / fit.dy (drawing px) so that no background shows between jaw and collar at any tilt."""
import json, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
from concurrent.futures import ProcessPoolExecutor
P = 'src/HATE/chars.json'; C = json.load(open(P)); PAD = 120; TILT = (-8, 0, 8)
SEAT2 = {'Andrew_Jackson_1781': 34, 'Andrew_Jackson_Boy': 34, 'Floride_Calhoun': 56}   # the fan hides her chin on the sheet
def disk(r): y, x = np.mgrid[-r:r + 1, -r:r + 1]; return x * x + y * y <= r * r
def one(c):
    d, bodies, seats, log = C[c], {}, {}, []
    for p, m in d['poses'].items():
        if p == '1' and '0' in d['poses']: continue
        b = m['body']; src = b['f'].replace('torsoc', 'torso'); im = Image.open('public/' + src).convert('RGBA'); a = np.asarray(im).copy(); fx = im.width / b['w']
        al = a[..., 3] > 128; near = np.zeros(al.shape, bool); yy, xx = np.mgrid[:al.shape[0], :al.shape[1]]; arms = [l for l in m['limbs'] if l['kind'] == 'arm']
        for l in arms: near |= np.hypot(xx - (l['pivot'][0] - b['x']) * fx, yy - (l['pivot'][1] - b['y']) * fx) < 78 * fx
        rows = np.nonzero(al.any(1))[0]; near |= yy < rows[0] + 46 * fx
        r = int(17 * fx); filled = nd.binary_fill_holes(al); op = nd.binary_opening(np.pad(filled, r + 2), disk(r))[r + 2:-r - 2, r + 2:-r - 2]
        kill = filled & ~op & near
        if p != '2' or arms:
            soft = np.clip(nd.gaussian_filter((~kill).astype(float), 1.1 * fx) * 2 - 1, 0, 1); a[..., 3] = (a[..., 3] * np.where(nd.binary_dilation(kill, iterations=int(3 * fx)), soft, 1)).astype(np.uint8)
        out = src.replace('torso', 'torsoc'); bodies[p] = (out, a if '--write' in sys.argv else None)
        if '--write' in sys.argv: Image.fromarray(a).save('public/' + out, quality=95, method=4, exact=False)
        # ---- seat
        sm = 0.5; t = np.asarray(Image.fromarray(a[..., 3]).resize((round(b['w'] * sm), round(b['h'] * sm)))) > 128
        T = np.zeros((round((m['H'] + 200) * sm), round((m['W'] + 2 * PAD) * sm)), bool); X, Y = round((b['x'] + PAD) * sm), round(b['y'] * sm); T[Y:Y + t.shape[0], X:X + t.shape[1]] = t[:T.shape[0] - Y, :T.shape[1] - X]
        top = np.where(T.any(0), T.argmax(0), 9999); y0 = top.min(); cols = np.nonzero(top < y0 + 34 * sm)[0]; xl, xr = cols[0], cols[-1]  # the neck opening with its two collar corners
        for h, q in m['fit'].items():
            H = d['heads'][h]; s = q['s'] * sm; hh = np.asarray(Image.open(f'public/hate/hc/{c}/h/{h}.webp').convert('RGBA'))[..., 3]
            hh = Image.fromarray(hh).resize((round(H['W'] * s), round(H['H'] * s))).rotate(-q['r'], center=(0, 0)); cx, cy = H['W'] * s / 2, H['chin'] * s; bots = []
            for tl in TILT:
                r_ = np.asarray(hh.rotate(-tl, center=(cx, cy), resample=2)) > 128; r_ = r_[: int(cy) + 40]
                bo = np.where(r_.any(0), r_.shape[0] - 1 - r_[::-1].argmax(0), -9999); bots.append(bo)
            best = None
            for dy in range(0, 78, 4):
                for dx in range(-44, 45, 4):
                    cost = 0
                    for tl, bo in zip(TILT, bots):
                        ox = round((q['x'] + PAD + dx) * sm); oy = (q['y'] + dy) * sm; k = np.arange(xl, xr + 1) - ox; ok = (k >= 0) & (k < len(bo)); hb = np.full(len(k), -9999.0); hb[ok] = bo[k[ok]] + oy
                        cost += np.minimum(np.maximum(0, top[xl:xr + 1] + 5 - hb), 50).sum()
                    cost += dy * 13 + abs(dx) * 3.0
                    if best is None or cost < best[0]: best = (cost, dx, dy, cost - dy * 13 - abs(dx) * 3)
            seats[(p, h)] = best[1:3] if p != '2' else (0, SEAT2.get(c, 16))  # pose 2 (own prop drawn in) keeps the sheet's own head place
            log.append(f'{c}/{p}/{h} dx {best[1]} dy {best[2]} gap {best[3]:.0f}')
    # ---- arm length from the standing drawing
    arm = {}
    base = next((d['poses'][p] for p in ('0', '1') if p in d['poses']), None)
    L = {l['side']: l for l in base['limbs'] if l['kind'] == 'arm'}; dn = {k: l for k, l in L.items() if l['foot'][1] > l['pivot'][1] + 100}
    for s_ in 'LR':
        l = dn.get(s_)
        if l: arm[s_] = (float(np.hypot(l['foot'][0] - l['sh'][0], l['foot'][1] - l['sh'][1])), [round((l['foot'][0] - l['sh'][0]) * (1 if s_ == 'R' else -1)), round(l['foot'][1] - l['sh'][1])])
    if arm: mean = float(np.mean([v[0] for v in arm.values()])); any_ = next(iter(arm.values())); arm = {s_: (mean, arm.get(s_, any_)[1]) for s_ in 'LR'}
    th = []
    for l in L.values():
        g = np.asarray(Image.open('public/' + l['f']).convert('RGBA'))[..., 3] > 128; e = nd.distance_transform_edt(g); mid = e[int(g.shape[0] * .35):int(g.shape[0] * .6)]; th.append(float(np.median(mid.max(1)) * 2 * l['w'] / g.shape[1]))
    return c, bodies, seats, arm, log, th
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as ex: R = list(ex.map(one, [a for a in sys.argv[1:] if a[0] != '-'] or C))
    for c, bodies, seats, arm, log, th in R:
        print(c, 'arm', {k: round(v[0]) for k, v in arm.items()}, arm.get('R', arm.get('L', (0, 0)))[1], 'stroke', [round(x, 1) for x in th], '|', ' ; '.join(x.split('/', 1)[1] for x in log))
        for p, (f, _) in bodies.items(): C[c]['poses'][p]['body']['f'] = f
        for (p, h), (dx, dy) in seats.items(): C[c]['poses'][p]['fit'][h].update(dx=dx, dy=dy)
        for p in C[c]['poses']:
            for l in C[c]['poses'][p]['limbs']:
                if l['kind'] == 'arm': l['sw'] = round(float(np.mean(th)), 1) if th else 18
                if l['kind'] == 'arm': l['T'], l['hang'] = (round(arm[l['side']][0]), arm[l['side']][1]) if arm else (265, [92, 248])
    if '--write' in sys.argv: json.dump(C, open(P, 'w'), separators=(',', ':'))
