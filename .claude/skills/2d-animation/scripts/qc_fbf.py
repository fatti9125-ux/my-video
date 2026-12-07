# qc_fbf.py <video> <ep.json> <out.json>: frame-by-frame audit of a rendered video: per-frame mean abs diff (96x54 gray), flag jumps inside shots
import subprocess, sys, json, numpy as np
v, ep, out = sys.argv[1], sys.argv[2], sys.argv[3]
W, H = 96, 54
p = subprocess.run(["ffmpeg", "-v", "error", "-i", v, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"], capture_output=True)
fr = np.frombuffer(p.stdout, np.uint8).reshape(-1, H, W).astype(np.float32)
d = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
print("frames", len(fr), "decode stderr:", p.stderr[:200])
L = json.load(open(ep))["lines"]
starts = sorted(set(round(l[0] * 30) for l in L))
med = np.median(d)
flags = []
for i, x in enumerate(d):
    f = i + 1
    if x > max(12, 6 * med):
        near = min(abs(f - s) for s in starts)
        flags.append((f, round(float(x), 1), near))
json.dump({"median": float(med), "flags": flags}, open(out, "w"))
print("median", round(float(med), 2), "big changes", len(flags))
for f, x, near in flags:
    print(f, x, "line-start" if near <= 2 else f"INSIDE (nearest line start {near} f away)")
