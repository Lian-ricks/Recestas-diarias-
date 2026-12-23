# Genera la música suave (bucle sin costura) y los efectos de cocina en motor/public/sfx. 100 % sintetizado.
# Uso: python herramientas/sfx_cocina.py
import os
import numpy as np
import scipy.io.wavfile as wf
from scipy.signal import butter, sosfilt

SR = 48000
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "motor", "public", "sfx")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)


def filt(x, kind, f, o=2): return sosfilt(butter(o, f, btype=kind, fs=SR, output="sos"), x)
def tt(d): return np.arange(int(d * SR)) / SR
def env(d, a=0.005, dec=0.2): t = tt(d); return np.minimum(1, t / a) * np.exp(-t / dec)
def ruido(d): return rng.standard_normal(int(d * SR))
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def add(buf, sig, at, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(sig))
    if 0 <= i < len(buf) and j > i: buf[i:j] += sig[: j - i] * g
def save(name, x, peak=0.89):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    wf.write(os.path.join(OUT, name + ".wav"), SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))


# ---------- música: lo-fi cálido 84 BPM, acordes de piano eléctrico + bajo + escobillas; 8 compases que empalman ----------
BPM = 84; beat = 60 / BPM; bar = 4 * beat; N = 8
mus = np.zeros(int(N * bar * SR) + 1)
acordes = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]]  # Am7 Fmaj7 G7 Em7
def ep(f, d):
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 3) + 0.12 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 6)
    return s * np.minimum(1, t / 0.01) * np.exp(-t / 1.4) * (1 + 0.15 * np.sin(2 * np.pi * 5 * t))
for b in range(N):
    ch = acordes[b % 4]
    for i, m in enumerate(ch):
        add(mus, ep(mtof(m), bar * 0.95), b * bar + i * 0.012, 0.16)
    add(mus, ep(mtof(ch[-1] + 12), beat * 1.5), b * bar + 2.5 * beat, 0.07)
    bajo = mtof(ch[0] - 12)
    for at, d in [(0, 1.5), (2, 1), (3.5, 0.5)]:
        t = tt(d * beat)
        add(mus, np.sin(2 * np.pi * bajo * t) * np.minimum(1, t / 0.01) * np.exp(-t / 0.6), b * bar + at * beat, 0.32)
    for q in range(8):
        hh = filt(ruido(0.06), "high", 7000) * env(0.06, 0.001, 0.025)
        add(mus, hh, b * bar + q * beat / 2 + (0.03 if q % 2 else 0), 0.05 if q % 2 else 0.08)
    for at in (0, 2.5):
        t = tt(0.25); add(mus, np.sin(2 * np.pi * (60 + 50 * np.exp(-t * 30)) * t) * np.exp(-t / 0.12), b * bar + at * beat, 0.35)
    for at in (1, 3):
        add(mus, filt(ruido(0.2), "band", [900, 5000]) * env(0.2, 0.002, 0.07), b * bar + at * beat, 0.12)
vinilo = filt(ruido(len(mus) / SR), "band", [1500, 6000]) * 0.006
crack = np.zeros(len(mus)); idx = rng.integers(0, len(mus), 60); crack[idx] = rng.uniform(0.05, 0.15, 60)
mus = filt(mus, "low", 6500) + vinilo + filt(crack, "high", 2000)
cola = int(1.2 * SR); mus[:cola] += mus[-cola:] * np.linspace(1, 0, cola); mus = mus[:-cola]
save("musica", mus, 0.7)

# ---------- efectos ----------
d = 2.0; x = filt(ruido(d), "band", [2500, 9000]) * 0.15
for i in rng.integers(0, int(d * SR) - 400, 380): x[i:i + 300] += filt(ruido(300 / SR), "high", 3000) * np.exp(-np.arange(300) / 50) * rng.uniform(0.2, 1)
save("chisporroteo", x * np.minimum(1, tt(d) / 0.1) * np.minimum(1, (d - tt(d)) / 0.3), 0.7)

d = 2.0; x = filt(ruido(d), "low", 400) * 0.3
for at in rng.uniform(0, d - 0.1, 50):
    t = tt(0.06); f = rng.uniform(300, 900); add(x, np.sin(2 * np.pi * f * (1 + 2 * t) * t) * np.exp(-t / 0.02), at, rng.uniform(0.2, 0.6))
save("hervor", x * np.minimum(1, (d - tt(d)) / 0.3), 0.6)

x = np.zeros(int(0.9 * SR))
for i in range(4): add(x, filt(ruido(0.05), "band", [1500, 6000]) * env(0.05, 0.001, 0.012) + np.sin(2 * np.pi * 180 * tt(0.05)) * env(0.05, 0.001, 0.015) * 0.6, i * 0.2)
save("corte", x)

d = 1.2; x = filt(ruido(d), "band", [3000, 9000]) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 4 * tt(d))))
save("rallar", x * np.minimum(1, (d - tt(d)) / 0.2), 0.6)

d = 1.2; t = tt(d); x = filt(ruido(d), "band", [400, 2500]) * (0.7 + 0.3 * np.sin(2 * np.pi * 13 * t))
for at in rng.uniform(0, d - 0.1, 30): add(x, np.sin(2 * np.pi * rng.uniform(600, 1400) * tt(0.03)) * env(0.03, 0.001, 0.01), at, 0.4)
save("chorrito", x * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.2), 0.6)

d = 1.5; t = tt(d); x = filt(ruido(d), "band", [200, 1500]) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 1.3 * t)))
save("remover", x * np.minimum(1, (d - t) / 0.3), 0.5)

d = 1.0; x = np.zeros(int(d * SR))
for i in range(14): add(x, filt(ruido(0.04), "band", [1500, 5000]) * env(0.04, 0.001, 0.012), i * 0.07, rng.uniform(0.5, 1))
save("molinillo", x)

t = tt(0.6); x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / dd) for f, dd in [(2100, 0.25), (3350, 0.15), (5200, 0.08)]) + filt(ruido(0.6), "high", 2000) * env(0.6, 0.001, 0.01)
save("plato", x, 0.6)

d = 0.35; x = filt(ruido(d), "band", [800, 6000]) * env(d, 0.01, 0.1)
save("papel", x, 0.7)

t = tt(0.15); x = np.sin(2 * np.pi * 220 * t) * env(0.15, 0.001, 0.04) + filt(ruido(0.15), "band", [800, 3000]) * env(0.15, 0.001, 0.01) * 0.5
save("toque", x)
print("efectos de cocina listos en", os.path.abspath(OUT))
