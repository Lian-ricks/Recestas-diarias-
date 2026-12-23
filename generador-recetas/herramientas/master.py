# Deja el audio del video a −14 LUFS con un limitador suave (pico < −1 dBFS).
# Uso: python herramientas/master.py entrada.wav salida.wav
import sys
import numpy as np
import soundfile as sf

x, sr = sf.read(sys.argv[1], dtype="float64")
lim = lambda v: np.tanh(v / 0.89) * 0.89
try:
    import pyloudnorm as pyln
    m = pyln.Meter(sr)
    lufs = lambda v: m.integrated_loudness(v)
except Exception:
    lufs = lambda v: 20 * np.log10(np.sqrt(np.mean(v ** 2)) + 1e-9) + 0.7
base = x * 10 ** ((-14 - lufs(x)) / 20)
for _ in range(4):
    y = lim(base)
    base *= 10 ** ((-14 - lufs(y)) / 20)
y = lim(base)
sf.write(sys.argv[2], y, sr, subtype="PCM_16")
print(f"LUFS {lufs(y):.1f} · pico {20 * np.log10(np.max(np.abs(y)) + 1e-9):.1f} dBFS")
