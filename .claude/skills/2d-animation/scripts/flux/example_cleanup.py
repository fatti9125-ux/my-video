import sys, numpy as np, cv2
O, D = sys.argv[1:3]; r = lambda n: cv2.imread(f"{O}/{n}.png")
def down(im, dy, soft=True):
    h = im.shape[0]; top = (cv2.GaussianBlur(im[:6].mean(0, keepdims=True).astype(np.float32), (9, 1), 0) if soft else im[1:2]).astype(np.float32)
    return np.vstack([np.repeat(top, dy, 0).astype(np.uint8), im])[:h]
cv2.imwrite(f"{D}/burr.png", down(r("burr41"), 165))
# Nixon: no curtain fold running into the bulb, no drop-shaped blobs at the ends of the mouth line
n = r("nixon22"); a, b = 154, 169; Y = 643; t = np.linspace(0, 1, b - a)[None, :, None]
L = cv2.blur(n[:Y, a - 6:a].mean(1, keepdims=True), (1, 25)).reshape(Y, 1, 3); R = cv2.blur(n[:Y, b:b + 6].mean(1, keepdims=True), (1, 25)).reshape(Y, 1, 3)
n[:Y, a:b] = (L * (1 - t) + R * t).round()
m = np.zeros(n.shape[:2], np.uint8); cv2.circle(m, (426, 584), 8, 255, -1); cv2.circle(m, (280, 610), 7, 255, -1); n = cv2.inpaint(n, m, 5, cv2.INPAINT_TELEA)
cv2.imwrite(f"{D}/nixon.png", down(n, 24, False))
# Jackson: drop the scribbled fake signature, make him smaller, run wall and sleeves on to the panel edges
j = r("jack22"); m = np.zeros(j.shape[:2], np.uint8); cv2.fillPoly(m, [np.array([[597, 986], [640, 986], [640, 1057], [612, 1057], [602, 1024]])], 255)
wall = np.repeat(cv2.blur(j[980:985, :].mean(0, keepdims=True), (15, 1)).reshape(1, -1, 3), j.shape[0], 0); f = cv2.GaussianBlur(m, (3, 3), 0)[..., None] / 255; j = (j * (1 - f) + wall * f).astype(np.uint8)
h, w = j.shape[:2]; k = 0.8; s = cv2.resize(j, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); H, W = s.shape[:2]; a = (w - W) // 2; out = np.zeros((H, w, 3), np.uint8); out[:, a:a + W] = s; ys = np.arange(H)
for x in range(w):  # each new column repeats the edge column, slid down so the sleeve line keeps falling
    d = a - x if x < a else x - (a + W - 1) if x >= a + W else 0
    if d > 0: out[:, x] = s[np.clip(ys - int(d * 1.1), 0, H - 1), 0 if x < a else W - 1]
top = out[1:2].astype(np.float32)
cv2.imwrite(f"{D}/jackson.png", np.vstack([np.repeat(top, h - H, 0).astype(np.uint8), out]))
