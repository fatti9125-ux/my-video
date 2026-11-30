# Turn the recorded raws (public/tg2/sfx/raw, from sfx_fetch.py) into the kit's files:
#   beds   -> amb_<name>.wav: seamless loop (1 s crossfade), RMS levelled to -20 dBFS
#   one-shots -> <name>.wav: leading silence trimmed, cut to max length, 10 ms fade-out, peak -3 dBFS
# usage: python3 -I prep_sfx.py public/tg2/sfx
import os, sys
import numpy as np
from scipy.io import wavfile
D = sys.argv[1]; R = f"{D}/raw"; SR = 48000
BEDS = {"storm_bed": ("amb_storm", 40), "wind_bed": ("amb_wind", 40), "rain_bed": ("amb_rain", 40), "mall": ("amb_crowd", 40), "heli": ("amb_heli", 20)}
SHOTS = {"thunder": 6, "neigh": 2.5, "gallop": 4, "goats": 5, "heli": 6, "plane": 6, "firebell": 4, "glass": 2}
def load(n):
    sr, x = wavfile.read(f"{R}/{n}.wav"); x = x.astype(np.float32); x /= 32768 if x.dtype != np.float32 else 1
    return x if x.ndim == 1 else x.mean(1)
def save(name, x, peak=None, rms=None):
    if rms is not None: x = x * (10 ** (rms / 20) / (np.sqrt(np.mean(x ** 2)) + 1e-9))
    if peak is not None: x = x * (10 ** (peak / 20) / (np.abs(x).max() + 1e-9))
    x = np.clip(x, -0.98, 0.98); wavfile.write(f"{D}/{name}.wav", SR, (x * 32767).astype(np.int16)); print(name, round(len(x) / SR, 2))
for raw, (name, L) in BEDS.items():
    if not os.path.exists(f"{R}/{raw}.wav"): continue
    x = load(raw); s = int(min(2.0, len(x) / SR * 0.05) * SR); x = x[s:s + int(L * SR)]
    n = SR; w = np.linspace(0, 1, n); x = np.concatenate([x[-n:] * (1 - w) + x[:n] * w, x[n:-n]])
    save(name, x, rms=-20)
for raw, L in SHOTS.items():
    if not os.path.exists(f"{R}/{raw}.wav"): continue
    x = load(raw); a = np.abs(x); th = a.max() * 0.06; i = max(0, int(np.argmax(a > th)) - int(0.01 * SR))
    x = x[i:i + int(L * SR)]; f = int(0.25 * SR); x[-f:] *= np.linspace(1, 0, f)
    save(raw, x, peak=-3)
