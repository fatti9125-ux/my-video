#!/usr/bin/env python3
"""A sheet drawn larger than the rest of the cast: rescale.py <ground px> <char..>. LAST step (after seat/joints/keep_old). Scales the numbers in
chars.json so the standing pose has the given ground line; the picture files stay as they are (more pixels per drawing unit). Runs once: 'rs' marks it."""
import json, sys
P = 'src/HATE/chars.json'; C = json.load(open(P)); KEEP = {'s', 'r', 'open'}
def sc(v, k):
    if isinstance(v, bool) or v is None or isinstance(v, str): return v
    if isinstance(v, (int, float)): return round(v * k, 2)
    if isinstance(v, list): return [sc(q, k) for q in v]
    return {a: (b if a in KEEP and isinstance(b, (int, float)) else sc(b, k)) for a, b in v.items()}
for c in sys.argv[2:]:
    d = C[c]
    if d.get('rs'): print(c, 'already'); continue
    k = float(sys.argv[1]) / d['poses']['0']['ground']; d['poses'] = sc(d['poses'], k); d['heads'] = sc(d['heads'], k); d['rs'] = round(k, 4)
    for p in d['poses'].values():
        for l in p['limbs']:
            if 'sw' in l: l['sw'] = max(18.5, l['sw'])
    print(c, k)
json.dump(C, open(P, 'w'), separators=(',', ':'))
