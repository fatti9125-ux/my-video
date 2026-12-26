#!/usr/bin/env python3
"""Characters whose sheet draws CLOTH SLEEVES instead of thin line arms (skill rule 78). Run after merge.py, before joints/seat:
sleeves.py <Char..>. The sleeve is cut off the coat along the coat's own side line, that line is redrawn in the same pen, and the
arm limbs get `sl` (width, colours, cuff), which Body.tsx draws as a sleeve with the same two joints as every other arm."""
import json, sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
P = 'src/HATE/chars.json'; Z = '/tmp/claude-0/s/292015019286/scratchpad/hand/pz/'
# e = side line of the coat from the shoulder down; o = the rest of the area to cut; piv = shoulder; tip = finger tip on the sheet; c / u = where to sample sleeve and cuff
S = {
 'George_Washington_1755': {'w': 36, 'cut': [], 'L': dict(e=[[262, 642], [251, 668], [250, 710], [238, 760], [227, 820], [217, 900], [207, 992]], o=[[190, 1012], [0, 1100], [0, 540], [255, 540]], piv=[258, 690], tip=[112, 1022], c=[190, 810], u='#c8522a', s=None),
   'R': dict(e=[[466, 648], [474, 690], [481, 750], [487, 820], [492, 900], [496, 988]], o=[[510, 1010], [656, 1100], [656, 540], [478, 600]], piv=[470, 690], tip=[588, 1020], c=[520, 800], u='#c8522a', s=None)},
 'Edward_Braddock': {'w': 40, 'cut': [], 'L': dict(e=[[122, 622], [160, 629], [196, 633], [190, 690], [174, 760], [159, 820], [146, 872]], o=[[128, 890], [0, 990], [0, 640], [108, 622]], piv=[190, 660], tip=[80, 896], c=[150, 690], u='#c44a30', s='#e3a233'),
   'R': dict(e=[[612, 619], [575, 628], [540, 632], [547, 690], [559, 750], [571, 820], [581, 876]], o=[[600, 892], [720, 990], [720, 632], [626, 619]], piv=[542, 660], tip=[655, 880], c=[570, 690], u='#c44a30', s='#e3a233')},
 'King_George_II': {'w': 42, 'cut': [[[0, 0], [716, 0], [716, 556], [540, 556], [470, 540], [250, 540], [225, 566], [0, 566]]], 'L': dict(e=[[236, 560], [206, 612], [198, 660], [186, 720], [172, 775], [160, 830], [150, 890], [143, 958]], o=[[125, 975], [0, 1050], [0, 480], [232, 480]], piv=[210, 650], tip=[75, 960], c=[160, 720], u='#c4503a', s='#f0a92c'),
   'R': dict(e=[[526, 562], [546, 612], [553, 670], [563, 740], [574, 810], [585, 880], [596, 950]], o=[[612, 968], [716, 1050], [716, 480], [530, 480]], piv=[548, 650], tip=[640, 955], c=[590, 740], u='#c4503a', s='#f0a92c')},
 'Robert_Jackson': {'w': 0, 'cut': [], 'R': dict(e=[[443, 592], [450, 660], [459, 740], [469, 820], [477, 900], [483, 955]], o=[[502, 975], [620, 1100], [620, 500], [440, 560]], piv=[448, 625], tip=[552, 938], c=None, u=None, s=None)},
 'George_HW_Bush_1944': {'w': 50, 'cut': [], 'L': dict(e=[[191, 742], [187, 790], [180, 850], [174, 910], [172, 968]], o=[[150, 985], [0, 1050], [0, 725], [138, 722], [165, 734]], piv=[190, 762], tip=[100, 1008], c=[150, 820], u=None, s=None),
   'R': dict(e=[[404, 742], [410, 790], [417, 850], [426, 910], [434, 958]], o=[[452, 975], [560, 1050], [560, 715], [452, 718], [430, 730]], piv=[404, 762], tip=[490, 1005], c=[425, 820], u=None, s=None)},
}
def main(C, c):
    q = S[c]; m = C[c]['poses']['0']; b = m['body']; src = 'public/' + b['f'].replace('torsoc', 'torso'); raw = src.replace('torso.', 'torso_raw.')
    try: im = Image.open(raw).convert('RGBA')
    except FileNotFoundError: im = Image.open(src).convert('RGBA'); im.save(raw, quality=95, method=4)
    a = np.asarray(im).copy(); fx = im.width / b['w']; K = 3; sz = (im.width * K, im.height * K); f = lambda P_: [((x - b['x']) * fx * K, (y - b['y']) * fx * K) for x, y in P_]
    cut, ink = Image.new('L', sz, 0), Image.new('L', sz, 0); dc, di = ImageDraw.Draw(cut), ImageDraw.Draw(ink)
    for poly in q['cut']: dc.polygon(f(poly), fill=255)
    pose = np.asarray(Image.open(f'{Z}{c}/0.png').convert('RGB')).astype(int); med = lambda p: p if isinstance(p, str) else '#%02x%02x%02x' % tuple(int(v) for v in np.median(pose[p[1] - 5:p[1] + 6, p[0] - 5:p[0] + 6].reshape(-1, 3), 0))
    m['limbs'] = [l for l in m['limbs'] if l['kind'] == 'leg' or l['side'] not in q]; leg = next(l for l in m['limbs'] if l['kind'] == 'leg')
    for s in 'LR':
        if s not in q: continue
        r = q[s]; e = np.array(r['e'], float); t = np.linspace(0, 1, len(e)); T = np.linspace(0, 1, 60)
        pts = [(float(np.interp(v, t, e[:, 0])), float(np.interp(v, t, e[:, 1]))) for v in T]
        pts = list(zip(nd.gaussian_filter1d([p[0] for p in pts], 2.5, mode='nearest'), nd.gaussian_filter1d([p[1] for p in pts], 2.5, mode='nearest')))
        dc.polygon(f(pts + [tuple(p) for p in r['o']]), fill=255); w = 15 * fx * K
        for x, y in f(pts + []): di.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=255)
        g = f(pts); di.line(g, fill=255, width=int(w))
        l = {**{k: leg[k] for k in ('f', 'x', 'y', 'w', 'h')}, 'n': 'arm' + s, 'kind': 'arm', 'side': s, 'pivot': r['piv'], 'foot': r['tip'], 'len': float(np.hypot(r['tip'][0] - r['piv'][0], r['tip'][1] - r['piv'][1])), **({} if not q['w'] else {'sl': {'w': q['w'], 'c': med(r['c']), **({'u': med(r['u'])} if r['u'] else {}), **({'s': med(r['s'])} if r['s'] else {})}})}
        m['limbs'].append(l); print(c, s, l.get('sl'))
    cu, ik = [np.asarray(v.resize(im.size, Image.LANCZOS)).astype(float) / 255 for v in (cut, ink)]
    al = a[..., 3] / 255 * (1 - cu); lab, _ = nd.label(al > .4); z = np.bincount(lab.ravel()); z[0] = 0; al = np.where((lab == z.argmax()) | (al < .4) & nd.binary_dilation(lab == z.argmax(), iterations=3), al, 0)
    a[..., :3] = (a[..., :3] * (1 - ik[..., None]) + 12 * ik[..., None]).clip(0, 255); a[..., 3] = (np.maximum(al, ik) * 255).astype(np.uint8)
    Image.fromarray(a).save(src, quality=95, method=4, exact=True)
if __name__ == '__main__':
    C = json.load(open(P)); [main(C, c) for c in (sys.argv[1:] or S)]; json.dump(C, open(P, 'w'), separators=(',', ':'))
