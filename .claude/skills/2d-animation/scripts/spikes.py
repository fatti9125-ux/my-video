# 1-frame glitch finder: prints "spike frame N" where a frame differs from both neighbours but they match each other.
# Usage: python3 -I spikes.py <mp4>   (no spike lines = clean)
import sys, subprocess, numpy as np
f = sys.argv[1]; W, H = 96, 54
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
a = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
for i in range(1, len(a) - 1):
    dp = np.abs(a[i] - a[i-1]).mean(); dn = np.abs(a[i] - a[i+1]).mean(); dpn = np.abs(a[i-1] - a[i+1]).mean()
    if min(dp, dn) > 6 and dpn < min(dp, dn) / 3:
        print(f"spike frame {i} t={i/30:.2f}s dp={dp:.1f} dn={dn:.1f} dpn={dpn:.1f}")
print("frames", len(a))
