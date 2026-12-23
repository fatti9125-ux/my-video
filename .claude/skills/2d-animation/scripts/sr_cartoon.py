#!/usr/bin/env python3
"""Cartoon super-resolution (Real-ESRGAN x4plus anime 6B, ONNX on CPU) for soft / enlarged character sheets.

Why: the Jackson "8K" packs are enlarged exports (README: "not native 8K generations") palettised to 128 colours, so
at 1:1 every outline is a soft, blocky band. Any bitmap scale or vector trace of that keeps (or worsens) the mush.
The anime SR model redraws it: clean solid outlines, flat fills, the drawing itself unchanged.

  upscale(rgb_uint8, D) -> rgb_uint8 at D x the input size:
    pass 1: shrink 4x (area filter: back to about the generation's true resolution, palette noise averaged out),
            model x4  -> 1x, cleaned;
    pass 2: resize to D/4, model x4 -> D x.
The model file is fetched once from Hugging Face into scripts/../models/ (gitignored).

CLI: python3 -I sr_cartoon.py <in.png> <out.png> [D=3]
"""
import os, sys, urllib.request
import numpy as np
from PIL import Image

MODEL_URL = "https://huggingface.co/RekluzLabs/realesrgan_anime6b.onnx/resolve/main/realesrgan_anime6b.onnx"
MODEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "models", "realesrgan_anime6b.onnx")
_sess = None


def session():
    global _sess
    if _sess is None:
        import onnxruntime as ort
        if not os.path.exists(MODEL):
            os.makedirs(os.path.dirname(MODEL), exist_ok=True)
            urllib.request.urlretrieve(MODEL_URL, MODEL + ".part"); os.replace(MODEL + ".part", MODEL)
        so = ort.SessionOptions(); so.intra_op_num_threads = int(os.environ.get("SR_THREADS", os.cpu_count() or 4))
        _sess = ort.InferenceSession(MODEL, so, providers=["CPUExecutionProvider"])
    return _sess


def x4(rgb, tile=192, pad=12):
    """model 4x on an RGB uint8 array, tiled with overlap"""
    s = session(); inp = s.get_inputs()[0].name
    H, W = rgb.shape[:2]
    out = np.zeros((H * 4, W * 4, 3), np.float32)
    for y0 in range(0, H, tile):
        for x0 in range(0, W, tile):
            y1, x1 = min(H, y0 + tile), min(W, x0 + tile)
            ya, xa, yb, xb = max(0, y0 - pad), max(0, x0 - pad), min(H, y1 + pad), min(W, x1 + pad)
            if not rgb[ya:yb, xa:xb].any(): continue            # blank tile
            t = rgb[ya:yb, xa:xb].transpose(2, 0, 1)[None].astype(np.float32) / 255.0
            r = s.run(None, {inp: t})[0][0].transpose(1, 2, 0)
            out[y0 * 4:y1 * 4, x0 * 4:x1 * 4] = r[(y0 - ya) * 4:(y1 - ya) * 4, (x0 - xa) * 4:(x1 - xa) * 4]
    return np.clip(out * 255 + 0.5, 0, 255).astype(np.uint8)


def upscale(rgb, D=3.0):
    H, W = rgb.shape[:2]
    im = Image.fromarray(rgb)
    small = np.asarray(im.resize((max(8, round(W / 4)), max(8, round(H / 4))), Image.BOX))
    one = x4(small)                                            # ~ (W, H), cleaned
    mid = np.asarray(Image.fromarray(one).resize((max(8, round(W * D / 4)), max(8, round(H * D / 4))), Image.LANCZOS))
    out = x4(mid)
    return np.asarray(Image.fromarray(out).resize((round(W * D), round(H * D)), Image.LANCZOS))


if __name__ == "__main__":
    D = float(sys.argv[3]) if len(sys.argv) > 3 else 3.0
    a = np.asarray(Image.open(sys.argv[1]).convert("RGB"))
    Image.fromarray(upscale(a, D)).save(sys.argv[2])
