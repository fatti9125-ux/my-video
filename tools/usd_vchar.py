"""Convert the US States vector character pack (one folder per character: 01..06 pose SVGs + Head_*.svg) into
src/USD/vchars.json for the React vector puppet (USD/VChar.tsx).
usage: python3 -I tools/usd_vchar.py <out.json> <char_dir> [<char_dir> ...]   (merges into out.json)
Per character: static head (ears, face, cheeks, hair: identical in every head), per-expression FEATURES (eyes,
brows, nose, moustache, mouth), the mouth split, and per pose: legs / arms / hands / body / head mode
(swap = features replaceable, dx = three-quarter feature shift; own = profile, drawn as is)."""
import json, os, re, sys, glob
EL = re.compile(r'<g\b[^>]*>.*?</g>|<(?:path|ellipse|circle|rect|polygon|polyline|line)\b[^>]*/>', re.S)
def load(p):
    s = open(p).read()
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', s).group(1).split()]
    tr = re.search(r'<g transform="translate\(([-\d.]+) ([-\d.]+)\)', s)
    inner = s[s.index('>', s.index('<g ')) + 1: s.rindex('</g>')]
    return vb[2:], [float(tr.group(1)), float(tr.group(2))], EL.findall(inner)
def attr(e, a):
    m = re.search(r'\b%s="([^"]*)"' % a, e); return m.group(1) if m else None
def key(d):
    return re.sub(r'^\d+_', '', os.path.basename(d.rstrip('/'))).lower()
out_p = sys.argv[1]
db = json.load(open(out_p)) if os.path.exists(out_p) else {}
for cdir in sys.argv[2:]:
    heads = {os.path.basename(h)[5:-4]: load(h)[2] for h in glob.glob(os.path.join(cdir, 'Head_*.svg'))}
    names = list(heads)
    # static prefix common to every head
    n = 0
    while all(len(h) > n and h[n] == heads[names[0]][n] for h in heads.values()): n += 1
    static = heads[names[0]][:n]
    feats = {k: v[n:] for k, v in heads.items()}
    # mouth = features after the last element present in every head's features
    common = set.intersection(*[set(v) for v in feats.values()])
    H = {}
    for k, v in feats.items():
        last = max([i for i, e in enumerate(v) if e in common], default=-1)
        H[k] = {'face': v[:last + 1], 'mouth': v[last + 1:]}
    poses = {}
    for p in sorted(glob.glob(os.path.join(cdir, '0[1-6]_*.svg'))):
        size, tr, els = load(p)
        pid = os.path.basename(p)[:2].lstrip('0')
        hs = next((i for i in range(len(els) - n + 1) if els[i:i + n] == static), None)
        P = {'size': size, 'tr': tr, 'name': os.path.basename(p)[3:-4]}
        if hs is None:
            P['mode'] = 'own'; P['els'] = els
        else:
            pf = els[hs + n:]
            # three-quarter shift: compare first pupil cx with the neutral head's
            def cx(fl):
                for e in fl:
                    if e.startswith('<ellipse') or e.startswith('<circle'):
                        return float(attr(e, 'cx'))
                for e in fl:  # arc eyes (pleased)
                    m = re.search(r'd="M([-\d.]+) ', e)
                    if m: return float(m.group(1)) + 4
                return 0.0
            base = next((k for k, v in feats.items() if v == pf), None)
            dx = 0.0 if base else round(cx(pf) - cx(feats['neutral']), 2)
            P.update(mode='swap', dx=dx, base=base or 'neutral', body=els[:hs], static=els[hs:hs + n])
        # limbs: legs (stroke 4.5) and arms (stroke 4.2) are two-subpath strokes; hands are the small strokes that
        # start at an arm's end. Split so the puppet can swing each limb about its hip / shoulder.
        src = P['body'] if P['mode'] == 'swap' else P['els']
        rest, legs, arms, hands = [], [], [], []
        def pts(d): return [(float(a), float(b)) for a, b in re.findall(r'M\s*([-\d.]+)[ ,]([-\d.]+)', d)]
        def ends(sub):
            nums = [float(v) for v in re.findall(r'[-\d.]+', sub)]
            return (nums[0], nums[1]), (nums[-2], nums[-1])
        for i, e in enumerate(src):
            sw, d = attr(e, 'stroke-width'), attr(e, 'd')
            if d and attr(e, 'fill') == 'none' and sw in ('4.5', '4.2') and d.count('M') == 2 and i < 3 and not (legs if sw == '4.5' else arms):
                for sub in re.split(r'(?=M)', d.strip()):
                    if not sub.strip(): continue
                    (a, b) = ends(sub)
                    (legs if sw == '4.5' else arms).append({'el': e.replace(d, sub.strip()), 'piv': list(a), 'end': list(b)})
            else:
                rest.append(e)
        # hands: strokes starting within 6 units of an arm end
        keep = []
        for e in rest:
            d = attr(e, 'd'); hit = None
            if d and arms and len(e) < 400:
                p0 = pts(d)[0] if pts(d) else None
                if p0:
                    for a in arms:
                        if 'hand' not in a and abs(p0[0] - a['end'][0]) < 6 and abs(p0[1] - a['end'][1]) < 6: hit = a; break
            if hit: hit['hand'] = e; continue
            # a held prop (nested <g translate(x y)>) near an arm end travels with that arm
            m = re.match(r'<g transform="translate\(([-\d.]+) ([-\d.]+)\)', e)
            if m and arms:
                px, py = float(m.group(1)), float(m.group(2))
                a = min(arms, key=lambda a: (a['end'][0] - px) ** 2 + (a['end'][1] - py) ** 2)
                if (a['end'][0] - px) ** 2 + (a['end'][1] - py) ** 2 < 40 ** 2:
                    a['prop'] = e; continue
            keep.append(e)
        P['legs'], P['arms'] = legs, arms
        if P['mode'] == 'swap': P['body'] = keep
        else: P['els'] = keep
        poses[pid] = P
    db[key(cdir)] = {'heads': H, 'poses': poses}
    print(key(cdir), 'limbs', [(len(v['legs']), len(v['arms']), sum('hand' in a for a in v['arms'])) for v in poses.values()], 'static', n, 'heads', sorted(H), ' '.join(f"{k}:{v['mode']}{'' if v['mode']=='own' else ' dx=%g/%s' % (v['dx'], v['base'])}" for k, v in poses.items()))
tmp = out_p + '.tmp'; json.dump(db, open(tmp, 'w')); os.replace(tmp, out_p)
