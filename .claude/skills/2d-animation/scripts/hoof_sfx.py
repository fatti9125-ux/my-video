"""hoof_gallop / hoof_trot / hoof_walk.wav: one horse on earth, 8 s seamless loops (48 kHz mono). Played by PKit Rider / Gal whenever the legs move."""
import numpy as np, sys; from scipy.io import wavfile; from scipy.signal import butter, sosfilt
SR, N = 48000, 8 * 48000; O = sys.argv[1] if len(sys.argv) > 1 else "public/tg2/sfx/"; r = np.random.default_rng(11)
bp = lambda x, a, b: sosfilt(butter(2, [a, b], "band", fs=SR, output="sos"), x)
def hoof(v, soft):
    n = int(.22 * SR); t = np.arange(n) / SR; f = r.uniform(.92, 1.08); x = np.sin(2 * np.pi * (78 * f * t + 34 * f * .02 * (1 - np.exp(-t / .02)))) * np.exp(-t / .045) * 1.0
    for q, a, d in ((235, .5, .022), (410, .36, .015), (690, .2, .010)): x += a * np.sin(2 * np.pi * q * f * t + r.uniform(0, 6)) * np.exp(-t / d) * (1 - .5 * soft)
    d = bp(r.standard_normal(n), 500, 2600) * np.exp(-t / .028) * .55 + bp(r.standard_normal(n), 1500, 5200) * np.exp(-((t - .05) / .035) ** 2) * .16   # clod of earth, grit thrown back
    x = x + d; x[:48] *= np.linspace(0, 1, 48); return x * v
def loop(name, T, hits, soft=.3, tack=.05, blow=0):
    y = np.zeros(N); m = round(8 / T)
    for k in range(m):
        for (p, v) in hits:
            i = int((k * T + p * T + r.uniform(-.006, .006)) * SR) % N; h = hoof(v * r.uniform(.82, 1.08), soft); idx = (i + np.arange(len(h))) % N; y[idx] += h
        i = int((k * T + hits[-1][0] * T + .03) * SR); n = int(.09 * SR); t = np.arange(n) / SR; j = sum(np.sin(2 * np.pi * q * t) for q in (3150, 4480, 5320)) * np.exp(-t / .02) * tack * r.uniform(.3, 1); y[(i + np.arange(n)) % N] += j   # bit and buckles
        if blow and k % 2 == 0: n = int(.2 * SR); t = np.arange(n) / SR; y[(int(k * T * SR) + np.arange(n)) % N] += bp(r.standard_normal(n), 300, 1500) * np.sin(np.pi * t / .2) ** 2 * blow   # breath
    y = np.tanh(y * 1.1); y *= .8 / np.abs(y).max(); wavfile.write(f"{O}{name}.wav", SR, (y * 32767).astype(np.int16)); print(name, len(y) / SR)
loop("hoof_gallop", .5, [(0, .8), (.24, .7), (.44, .95), (.62, .75)], .3, .05, .12); loop("hoof_trot", 2 / 3, [(0, .85), (.5, .8)], .4, .06); loop("hoof_walk", 1.0, [(0, .6), (.25, .5), (.5, .62), (.75, .5)], .5, .04)
