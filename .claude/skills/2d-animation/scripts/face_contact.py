"""Actor expression contact sheet (light background): row 1 = the sheet's own head drawings (HEAD order),
row 2 = face_swap result (face crop of body 0) per expression, row 3 = its blink (if any), rows 4/5 = 5x-contrast
of rows 2/3 ((px - mean skin) * 5).  Plus a full-size column of the whole body 0 neutral.
Usage: python3 -I face_contact.py <key> <neutral,talk,angry,shock,sad,happy> <out.png>   (repo root)"""
import sys, json, numpy as np
from PIL import Image, ImageDraw
c, order, out = sys.argv[1], sys.argv[2].split(","), sys.argv[3]
BODY = sys.argv[4] if len(sys.argv) > 4 else "0"
F = json.load(open(sys.argv[5] if len(sys.argv) > 5 else "src/VP/faces.json"))[c]
x, y, w, h = F["_rect"]; x = max(0, x); y = max(0, y)
BG = (238, 236, 228, 255)
def flat(p):
    im = Image.open(p).convert("RGBA"); bg = Image.new("RGBA", im.size, BG); bg.alpha_composite(im); return bg.convert("RGB")
def crop(p): return flat(p).crop((x, y, x + w, y + h))
o = np.array(crop(f"public/tg2/vp/{c}/{BODY}.png")).astype(float)
A = np.array(Image.open(f"public/tg2/vp/{c}/{BODY}.png").convert("RGBA"))[y:y + h, x:x + w]
sk = (A[..., :3].astype(int).sum(2) > 450) & (A[..., 3] > 250)
skin = np.median(A[sk][:, :3], axis=0) if sk.any() else np.array([240, 200, 170])
def contrast(im):
    a = np.array(im).astype(float); return Image.fromarray(np.clip((a - skin) * 5 + 128, 0, 255).astype(np.uint8))
S = 300 / max(w, h); cw, ch = int(w * S), int(h * S)
names = ["neutral", "talk", "angry", "shock", "sad", "happy"]
cols = len(order) + 1
M = Image.new("RGB", (cols * cw, 5 * (ch + 18)), BG[:3]); d = ImageDraw.Draw(M)
def put(im, col, row, label, nearest=False):
    t = im.resize((cw, ch), Image.NEAREST if nearest else Image.LANCZOS) if im.size != (cw, ch) else im
    M.paste(t, (col * cw, row * (ch + 18) + 18)); d.text((col * cw + 4, row * (ch + 18) + 3), label, fill=(0, 0, 0))
orig = crop(f"public/tg2/vp/{c}/{BODY}.png")
put(orig, 0, 1, f"body {BODY} original"); put(contrast(orig), 0, 3, "orig 5x", True)
for i, (n, hh) in enumerate(zip(names, order), 1):
    hi = flat(f"public/tg2/vp/{c}/{hh}.png"); hi.thumbnail((cw, ch)); t = Image.new("RGB", (cw, ch), BG[:3]); t.paste(hi, ((cw - hi.width) // 2, (ch - hi.height) // 2))
    put(t, i, 0, f"sheet head {hh} ({n})")
    e = F.get(str(hh))
    if not e: continue
    a = crop("public/" + e["sprite"]); put(a, i, 1, f"{n} f{hh}"); put(contrast(a), i, 3, f"{n} 5x", True)
    if "sprite__blink" in e:
        b = crop("public/" + e["sprite__blink"]); put(b, i, 2, f"{n} blink"); put(contrast(b), i, 4, f"{n} blink 5x", True)
M.save(out); print(out, M.size, "fit", F.get("_fit"))
