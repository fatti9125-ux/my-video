# Procedural SFX that sound natural because they ARE noise-based in reality (cracks, impacts, rumble, fire,
# rain, wind, applause, crickets, machinery). 48 kHz mono 16-bit, peak -3 dBFS.
# usage: python3 -I synth_sfx.py <outdir>
import os, sys
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000
rng = np.random.default_rng(7)
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
def t(d): return np.arange(int(SR * d)) / SR
def noise(d): return rng.standard_normal(int(SR * d))
def bp(x, lo, hi, o=4): return signal.sosfilt(signal.butter(o, [lo, hi], "bandpass", fs=SR, output="sos"), x)
def lp(x, f, o=4): return signal.sosfilt(signal.butter(o, f, "lowpass", fs=SR, output="sos"), x)
def hp(x, f, o=4): return signal.sosfilt(signal.butter(o, f, "highpass", fs=SR, output="sos"), x)
def env(d, a, r): x = t(d); return np.minimum(1, x / max(a, 1e-4)) * np.exp(-x / r)
def pink(d):
    w = noise(d); b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]; a = [1, -2.494956002, 2.017265875, -0.522189400]
    return signal.lfilter(b, a, w)
def brown(d): x = np.cumsum(noise(d)); return hp(x, 20, 2)
def place(buf, x, at):
    i = int(at * SR); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += x[:n]
def save(name, x, peak=-3.0):
    x = x / (np.abs(x).max() + 1e-9) * 10 ** (peak / 20)
    fade = min(len(x) // 10, int(0.02 * SR)); x[-fade:] *= np.linspace(1, 0, fade)
    wavfile.write(f"{out}/{name}.wav", SR, (x * 32767).astype(np.int16)); print(name, round(len(x) / SR, 2))
def loopify(x, xf=1.0):
    n = int(xf * SR); a, b = x[:n], x[-n:]; w = np.linspace(0, 1, n)
    return np.concatenate([b * (1 - w) + a * w, x[n:-n]])
def crack(d=0.25):
    x = np.zeros(int(SR * d))
    for k in range(rng.integers(3, 7)):
        c = bp(noise(0.03), 1200, 7000) * env(0.03, 0.0005, 0.006) * (1 - k * 0.12)
        place(x, c, rng.uniform(0, d * 0.6) if k else 0)
    th = np.sin(2 * np.pi * 85 * t(d)) * env(d, 0.002, 0.05) * 0.6
    return x + th
def impact(d=0.6, f=1800, low=70):
    return lp(noise(d), f) * env(d, 0.001, 0.09) + np.sin(2 * np.pi * low * t(d)) * env(d, 0.002, 0.12) * 1.2
# --- one-shots
save("wood_crack", crack(0.35) + 0.4 * np.concatenate([np.zeros(int(0.08 * SR)), bp(noise(0.27), 300, 1500) * env(0.27, 0.01, 0.06)]))
save("debris", impact(0.7))
cr = np.zeros(int(SR * 1.6))
for k in range(9): place(cr, impact(0.6, rng.uniform(1500, 4000), rng.uniform(50, 120)) * rng.uniform(0.4, 1), rng.uniform(0, 0.8) if k else 0)
place(cr, crack(0.3), 0.02)
save("crash", cr)
d = 3.2; tt = t(d)
boom = lp(noise(d), 260) * env(d, 0.004, 0.55) * 2 + np.sin(2 * np.pi * (55 - 20 * tt / d) * tt) * env(d, 0.003, 0.5) * 1.4
place(boom, crack(0.2) * 0.5, 0)
save("boom", boom)
d = 7.0; tt = t(d)
sw = np.minimum(1, tt / 1.5) * np.minimum(1, (d - tt) / 1.8)
tor = np.zeros_like(tt)
for lo, hi, ph in [(120, 360, 0), (300, 800, 1.3), (60, 160, 2.1)]:
    tor += bp(brown(d) if lo < 100 else pink(d), lo, hi, 2) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.37 * tt + ph))
tor += hp(pink(d), 1500, 2) * 0.15 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.9 * tt))
save("tornado", tor * sw)
gust = bp(pink(3.0), 250, 2500, 2) * np.sin(np.pi * t(3.0) / 3.0) ** 2
save("gust", gust)
save("sizzle", hp(noise(2.2), 2500) * env(2.2, 0.03, 0.6) * (0.8 + 0.2 * rng.standard_normal(int(2.2 * SR))))
sh = np.zeros(int(0.25 * SR)); place(sh, bp(noise(0.02), 2000, 8000) * env(0.02, 0.0003, 0.004), 0); place(sh, bp(noise(0.03), 1500, 6000) * env(0.03, 0.0003, 0.006), 0.07)
save("shutter", sh)
tg = np.zeros(int(2.4 * SR)); x0 = 0.05
for dur in [0.06, 0.06, 0.18, 0.06, 0.18, 0.18, 0.06, 0.06, 0.18, 0.06, 0.06]:
    c = bp(noise(0.012), 1500, 5000) * env(0.012, 0.0002, 0.003) + np.sin(2 * np.pi * 900 * t(0.012)) * env(0.012, 0.0002, 0.004)
    place(tg, c, x0); place(tg, c * 0.6, x0 + dur); x0 += dur + 0.09
save("telegraph", tg)
cm = np.zeros(int(3.0 * SR))
for k in range(70): place(cm, impact(0.25, rng.uniform(1200, 5000), rng.uniform(60, 200)) * rng.uniform(0.1, 0.6), rng.uniform(0, 2.4))
cm += lp(brown(3.0), 150) * env(3.0, 0.05, 1.2) * 0.2
save("crumble", cm)
d = 4.0; tt = t(d)
eng = sum(signal.sawtooth(2 * np.pi * f * tt) / (i + 1) for i, f in enumerate([31, 62.5, 94])) * 0.5
eng = lp(eng, 900) * (1 + 0.3 * np.sin(2 * np.pi * 7.5 * tt)) + bp(noise(d), 200, 2000) * 0.15 * (1 + np.sin(2 * np.pi * 15 * tt))
save("engine", eng * np.minimum(1, tt / 0.4) * np.minimum(1, (d - tt) / 0.4))
d = 3.4; tt = t(d); fq = 750 + 450 * np.sin(2 * np.pi * tt / 1.7 - np.pi / 2)
ph = 2 * np.pi * np.cumsum(fq) / SR
save("siren", (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.minimum(1, tt / 0.2) * np.minimum(1, (d - tt) / 0.3))
d = 2.6; tt = t(d)
clang = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt / dc) * a for f, dc, a in [(523, 0.9, 1), (1287, 0.5, 0.6), (2210, 0.3, 0.4), (3460, 0.2, 0.3)])
save("clang", clang + impact(d, 3000, 90) * 0.3)
pn = np.zeros(int(3.0 * SR)); tt = t(3.0)
for f in [55, 58.3, 82.4, 87.3, 110, 116.5]:
    pn += sum(np.sin(2 * np.pi * f * h * tt) / h ** 1.3 * np.exp(-tt * (0.8 + 0.4 * h)) for h in range(1, 9))
save("piano_crash", pn * np.minimum(1, tt / 0.003) + np.concatenate([impact(0.6, 2500, 60), np.zeros(len(tt) - int(0.6 * SR))]) * 0.8)
ap = np.zeros(int(4.0 * SR))
for k in range(900):
    c = bp(noise(0.02), rng.uniform(800, 1400), rng.uniform(2200, 4500)) * env(0.02, 0.0005, 0.005)
    tk = rng.uniform(0, 3.6); place(ap, c * rng.uniform(0.2, 1) * min(1, tk / 0.4) * min(1, (3.9 - tk) / 0.8), tk)
save("applause", ap)
ru = lp(brown(3.5), 120) * np.sin(np.pi * t(3.5) / 3.5) + lp(noise(3.5), 300) * 0.2 * env(3.5, 0.3, 1.5)
save("rumble", ru)
fs = np.zeros(int(3.0 * SR))
for k in range(60): place(fs, impact(0.12, rng.uniform(500, 1200), rng.uniform(70, 110)) * rng.uniform(0.3, 1), rng.uniform(0, 2.8))
save("stampede", fs)
sp = np.zeros(int(1.2 * SR)); place(sp, impact(0.4, 2500, 60), 0)
for k in range(40): place(sp, bp(noise(0.05), 1500, 6000) * env(0.05, 0.001, 0.02) * rng.uniform(0.1, 0.5), rng.uniform(0.02, 0.9))
save("splash", sp)
# --- ambience beds (seamless loops)
d = 21.0; tt = t(d)
fire = lp(pink(d), 900) * 0.35 * (0.8 + 0.2 * np.sin(2 * np.pi * 0.23 * tt))
for k in range(int(d * 14)):
    c = bp(noise(0.012), 1500, 6500) * env(0.012, 0.0002, 0.0025)
    place(fire, c * rng.uniform(0.3, 1.6), rng.uniform(0, d - 0.1))
save("amb_fire", loopify(fire))
cri = hp(pink(d), 300, 2) * 0.05
for c0, rate, f in [(0.0, 2.6, 4400), (0.3, 3.1, 4700), (0.7, 2.2, 4100)]:
    tk = c0
    while tk < d - 0.3:
        for p in range(3):
            n = t(0.018); place(cri, np.sin(2 * np.pi * f * n) * np.sin(np.pi * n / 0.018) * 0.35, tk + p * 0.03)
        tk += 1 / rate * rng.uniform(0.9, 1.1)
save("amb_night", loopify(cri))
# --- fallbacks for the recorded set (sfx_fetch.py + prep): only written when the real file is missing
def fb(name, fn):
    if not os.path.exists(f"{out}/{name}.wav"): save(name, fn())
def _thunder():
    d = 5.0; tt = t(d); x = lp(brown(d), 180) * env(d, 0.01, 1.4) * 2.5
    place(x, crack(0.4) * 0.8, 0.0); place(x, lp(noise(1.5), 600) * env(1.5, 0.05, 0.4) * 0.6, 0.15); return x
def _gallop():
    d = 3.0; x = np.zeros(int(d * SR)); tk = 0.0
    while tk < d - 0.2:
        for o in (0, 0.07, 0.14): place(x, impact(0.1, rng.uniform(900, 1600), rng.uniform(90, 140)) * rng.uniform(0.6, 1), tk + o)
        tk += 0.36
    return x
def _heli():
    d = 8.0; tt = t(d); return (bp(pink(d), 80, 900, 2) * (0.35 + 0.65 * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 11 * tt))) ** 2) + lp(brown(d), 90) * 0.4)
def _plane():
    d = 5.0; tt = t(d); f0 = 95 * (1 + 0.05 * np.sin(2 * np.pi * 0.3 * tt)); ph = 2 * np.pi * np.cumsum(f0) / SR
    return lp(signal.sawtooth(ph), 1200) * (0.7 + 0.3 * np.sin(2 * ph / 2)) + bp(noise(d), 300, 3000) * 0.1
def _bell():
    d = 3.0; x = np.zeros(int(d * SR)); tt = t(0.6)
    for k in range(6): place(x, sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt / dc) * a for f, dc, a in [(1150, 0.35, 1), (2650, 0.2, 0.5), (4100, 0.12, 0.3)]), k * 0.22)
    return x
def _glass():
    d = 1.2; x = hp(noise(d), 3000) * env(d, 0.001, 0.12); tt = t(d)
    for k in range(25): place(x, np.sin(2 * np.pi * rng.uniform(3000, 9000) * t(0.15)) * env(0.15, 0.001, 0.03) * rng.uniform(0.2, 0.7), rng.uniform(0, 0.6))
    return x
def _rain():
    d = 20.0; x = hp(pink(d), 1500, 2) * 0.25
    for k in range(int(d * 220)): place(x, bp(noise(0.006), 2000, 9000) * env(0.006, 0.0002, 0.0015) * rng.uniform(0.1, 0.8), rng.uniform(0, d - 0.01))
    return loopify(x)
def _crowd():
    d = 20.0; tt = t(d); x = np.zeros_like(tt)
    for k in range(14):
        ph = rng.uniform(0, 6); x += bp(pink(d), rng.uniform(250, 450), rng.uniform(900, 2400), 2) * (0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(2.5, 5) * tt + ph)) ** 2
    return loopify(x)
fb("thunder", _thunder); fb("gallop", _gallop); fb("heli", _heli); fb("plane", _plane); fb("firebell", _bell)
fb("glass", _glass); fb("amb_rain", _rain); fb("amb_crowd", _crowd)
# --- period weapons + countryside (Andrew Jackson film); fb() so re-runs never overwrite an existing/recorded file
def _pistol():   # flintlock: pan flash fizz (40 ms) then the main charge: sharp crack + low boom + short tail
    d = 2.2; x = np.zeros(int(d * SR))
    place(x, hp(noise(0.05), 2500) * env(0.05, 0.001, 0.02) * 0.35, 0)
    place(x, bp(noise(0.3), 800, 9000) * env(0.3, 0.0005, 0.025) * 1.6, 0.06)
    place(x, lp(noise(1.6), 400) * env(1.6, 0.002, 0.35) * 1.4, 0.06)
    place(x, np.sin(2 * np.pi * 60 * t(0.7)) * env(0.7, 0.002, 0.15) * 1.0, 0.06)
    place(x, lp(pink(1.8), 900) * env(1.8, 0.05, 0.6) * 0.25, 0.25)   # echo off the trees
    return x
def _click():    # hammer falls on a dud / re-cock: two short metal ticks
    d = 0.4; x = np.zeros(int(d * SR))
    for k, a in [(0, 1.0), (0.07, 0.6)]:
        place(x, bp(noise(0.02), 2500, 9000) * env(0.02, 0.0002, 0.003) * a + np.sin(2 * np.pi * 3200 * t(0.02)) * env(0.02, 0.0002, 0.004) * a * 0.5, k)
    return x
def _swish():    # blade / stick through air: band-passed noise sweeping up then down
    d = 0.45; tt = t(d); x = noise(d); y = np.zeros_like(x)
    for i0 in range(0, len(x), 480):
        fc = 900 + 3500 * np.sin(np.pi * min(1, i0 / len(x))); y[i0:i0 + 480] = bp(x[i0:i0 + 480], fc * 0.7, fc * 1.3, 2)
    return y * np.sin(np.pi * tt / d) ** 2
def mix(*xs):
    y = np.zeros(max(len(v) for v in xs))
    for v in xs: y[:len(v)] += v
    return y
def _slash():    # swish into a cutting hit
    d = 0.9; x = np.zeros(int(d * SR)); place(x, _swish() * 0.8, 0); place(x, mix(impact(0.5, 3500, 120) * 0.9, bp(noise(0.25), 3000, 9000) * env(0.25, 0.001, 0.04)), 0.36)
    return x
def _whack():    # wooden cane on a body: dry knock + thump
    d = 0.6; x = np.zeros(int(d * SR)); place(x, _swish() * 0.5, 0)
    place(x, mix(bp(noise(0.1), 600, 4000) * env(0.1, 0.0005, 0.012) * 1.5, np.sin(2 * np.pi * 180 * t(0.2)) * env(0.2, 0.001, 0.03), impact(0.4, 900, 80) * 0.7), 0.18)
    return x
def _birds():    # countryside day bed: soft wind + sparse chirps (FM sweeps)
    d = 20.0; x = lp(pink(d), 600) * 0.15
    for k in range(int(d * 2.2)):
        n = rng.integers(2, 6); f0 = rng.uniform(2500, 5200); at = rng.uniform(0, d - 1.5); amp = rng.uniform(0.05, 0.25)
        for j in range(n):
            dd = rng.uniform(0.05, 0.12); tt = t(dd); f = f0 * (1 + rng.uniform(-0.25, 0.35) * tt / dd)
            place(x, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / dd) ** 2 * amp, at + j * rng.uniform(0.09, 0.16))
    return loopify(x)
def _drums():    # distant military drums (Revolution arrives): snare rolls + bass hits, 4 s
    d = 4.0; x = np.zeros(int(d * SR))
    for k in range(16):
        tk = k * 0.25; place(x, impact(0.3, 700, 70) * (0.9 if k % 4 == 0 else 0.4), tk)
        for r in range(3 if k % 2 else 1): place(x, bp(noise(0.06), 1200, 6000) * env(0.06, 0.0005, 0.02) * 0.5, tk + r * 0.04)
    return lp(x, 3000) * 0.8
fb("pistol", _pistol); fb("click", _click); fb("swish", _swish); fb("slash", _slash); fb("whack", _whack)
fb("drums", _drums); fb("amb_birds", _birds)
