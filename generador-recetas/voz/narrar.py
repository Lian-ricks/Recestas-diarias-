"""Voz gratis con Kokoro (sin internet): un WAV por escena + tiempos de cada línea.

Uso:  python voz/narrar.py <guion.json> <carpeta_salida> [modelo_dir]
Escribe <carpeta_salida>/<escena>.wav y <carpeta_salida>/voz.json:
  {"escenas": {"s01": {"archivo": "s01.wav", "dur": 4.2, "lineas": {"s01a": [0.0, 1.9]}}}}
Voces: narrador (DR. Salud) = 70 % em_alex + 30 % am_puck, más juvenil; personaje masculino = em_alex con el tono bajado; femenino = ef_dora.
"""

import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

SR = 24000
PAUSA = 0.28


def recortar(a):
    idx = np.nonzero(np.abs(a) > 0.01)[0]
    return a[max(0, idx[0] - 120): idx[-1] + 600] if len(idx) else a


def grave(a, f):
    if f == 1.0:
        return a
    n = int(len(a) * f)
    return np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a).astype(np.float32)


def main():
    guion = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    salida = Path(sys.argv[2])
    salida.mkdir(parents=True, exist_ok=True)
    modelo = Path(sys.argv[3]) if len(sys.argv) > 3 else Path(__file__).resolve().parent / "modelo"
    kokoro = Kokoro(str(modelo / "kokoro-v1.0.int8.onnx"), str(modelo / "voices-v1.0.bin"))
    sexo = {p["id"]: p.get("sexo", "m") for p in guion.get("personajes", [])}
    dr_salud = kokoro.get_voice_style("em_alex") * 0.7 + kokoro.get_voice_style("am_puck") * 0.3
    voces = {"nar": (dr_salud, 1.12, 1.0)}
    out = {"escenas": {}}
    for esc in guion["escenas"]:
        partes, lineas, t = [], {}, 0.0
        for k, ln in enumerate(esc["lineas"]):
            quien = ln.get("quien", "nar")
            voz, vel, baja = voces.get(quien) or (("ef_dora", 1.05, 1.0) if sexo.get(quien) == "f" else ("em_alex", 1.05, 1.1))
            texto = ln.get("tts") or re.sub(r"[*^«»]", "", ln["txt"])
            a = grave(recortar(kokoro.create(texto, voice=voz, speed=vel, lang="es-419")[0]), baja)
            if k:
                partes.append(np.zeros(int(PAUSA * SR), np.float32))
                t += PAUSA
            lineas[ln["id"]] = [round(t, 3), round(t + len(a) / SR, 3)]
            partes.append(a)
            t += len(a) / SR
            print(f"{ln['id']}: {len(a) / SR:.2f} s", flush=True)
        pista = np.concatenate(partes) if partes else np.zeros(SR, np.float32)
        pista *= 0.89 / max(1e-6, float(np.abs(pista).max()))
        archivo = f"{esc['id']}.wav"
        sf.write(salida / archivo, pista, SR)
        out["escenas"][esc["id"]] = {"archivo": archivo, "dur": round(len(pista) / SR, 3), "lineas": lineas}
    (salida / "voz.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
    print("LISTO", flush=True)


if __name__ == "__main__":
    main()
