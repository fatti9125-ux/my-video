"""neckfix.py [--write]  LAST step after joints/seat: closes raw cut edges round the neck of torso.webp / torsoc.webp.
Per character/pose: "erase" polygons (left-over of the old head), "paint" [polygon, rgb], then every non-ink edge inside "box"
gets the sheet's own black line ("w" px) and the alpha is smoothed there. Coordinates = torso image px. Untouched copy: *.nf.png in $NF."""
import json, os, sys
import numpy as np, cv2
from PIL import Image
S = {
 'Doctor_John_Riker/2': dict(erase=[[[100, 300], [292, 300], [286, 372], [318, 428], [280, 470], [150, 530], [80, 520]]], box=[150, 300, 340, 470]),
 'Andrew_Jackson_1781/2': dict(paint=[[[[340, 578], [340, 470], [400, 418], [500, 470], [476, 588], [436, 620], [352, 562]], [244, 186, 146]]], box=[320, 400, 500, 600]),
 'Andrew_Jackson_Boy/2': dict(paint=[[[[340, 578], [340, 470], [400, 418], [500, 470], [476, 588], [436, 620], [352, 562]], [244, 186, 146]]], box=[320, 400, 500, 600]),
 'British_Officer_1781/0': dict(paint=[[[[418, 588], [466, 606], [462, 618], [436, 616], [418, 612]], [12, 12, 12]]]),
 'British_Officer_1781/2': dict(paint=[[[[182, 562], [228, 540], [300, 530], [300, 580], [258, 584], [234, 580], [222, 572], [205, 576]], [192, 74, 52]]], box=[140, 480, 420, 560]),
 'George_HW_Bush_1944/2': dict(paint=[[[[372, 522], [462, 524], [462, 600], [455, 612], [440, 606], [420, 590]], [98, 71, 52]]], box=[330, 495, 700, 590]),
 'James_Monroe_1776/0': {}, 'King_George_II/0': {}, 'George_HW_Bush_1944/0': {}, 'Andrew_Jackson_1815/0': {}, 'Andrew_Jackson_1781/0': {}, 'Andrew_Jackson_Boy/0': {}, 'George_Washington_1755/0': {},
}
NF = os.environ['NF']; os.makedirs(NF, exist_ok=True); W = 12
for k, q in S.items():
    for l in ('torso', 'torsoc'):
        p = f'public/hate/hc/{k}/{l}.webp'
        if not os.path.exists(p): continue
        bk = f"{NF}/{k.replace('/', '_')}_{l}.png"
        if not os.path.exists(bk): Image.open(p).convert('RGBA').save(bk)
        a = np.asarray(Image.open(bk)).copy(); h, w = a.shape[:2]; poly = lambda P: cv2.fillPoly(np.zeros((h, w), np.uint8), [np.array(P, np.int32)], 255, cv2.LINE_AA)
        for P in q.get('erase', []): a[..., 3] = np.minimum(a[..., 3], 255 - poly(P))
        for P, c in q.get('paint', []):
            m = poly(P)[..., None] / 255.; a[..., :3] = a[..., :3] * (1 - m) + np.array(c) * m; a[..., 3] = np.maximum(a[..., 3], m[..., 0] * 255)
        ys, xs = np.where(a[..., 3] > 128); x0, y0, x1, y1 = q.get('box', [xs.min(), ys.min(), xs.max(), ys.min() + 110])
        B = np.zeros((h, w), np.float32); B[max(0, y0 - 9):y1, max(0, x0 - 9):x1 + 9] = 1; B = cv2.GaussianBlur(B, (0, 0), 3)
        A = a[..., 3].astype(np.float32) / 255; sm = np.clip((cv2.GaussianBlur(A, (0, 0), 3) - .5) * 5 + .5, 0, 1); A2 = A * (1 - B) + sm * B
        ring = (cv2.distanceTransform(((A2 > .5) * 255).astype(np.uint8), cv2.DIST_L2, 5)); r = np.clip(W + .5 - ring, 0, 1) * B; r = cv2.GaussianBlur(r, (0, 0), .7)
        a[..., :3] = a[..., :3] * (1 - r[..., None]) + 11 * r[..., None]; a[..., 3] = A2 * 255
        if '--write' in sys.argv: Image.fromarray(a).save(p, quality=95, method=5, exact=True)
        print(k, l)
