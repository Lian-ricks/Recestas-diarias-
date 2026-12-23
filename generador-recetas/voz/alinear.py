"""Prepara la narración completa y mide cuándo suena cada línea del guion (faster-whisper + alineado con el texto).

Uso:  python voz/alinear.py <guion.json> <audio.wav | carpeta_kokoro> <carpeta_salida> <tiempos.json> <ruta_publica>
- audio.wav: la narración completa (ElevenLabs) ya en WAV.
- carpeta_kokoro: carpeta con s01.wav, s02.wav… (de narrar.py); se unen con una pausa corta.
Escribe <carpeta_salida>/completo.wav (pico 0,89, sin silencio al principio ni al final) y tiempos.json:
  {"fps":30,"total":frames,"completo":"<ruta_publica>/completo.wav","escenas":[{"id","s","e"}],"voz":{"s01a":{"s","e"}}}
"""
import difflib
import json
import re
import sys
import unicodedata
from pathlib import Path

import numpy as np
import soundfile as sf

FPS = 30


def norm(w):
    w = unicodedata.normalize("NFD", w.lower())
    w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9ñ]", "", w)


def main():
    guion = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    fuente, salida, tiempos_out, publica = Path(sys.argv[2]), Path(sys.argv[3]), Path(sys.argv[4]), sys.argv[5]
    salida.mkdir(parents=True, exist_ok=True)

    if fuente.is_dir():  # Kokoro: une las escenas
        partes, sr = [], 24000
        for e in guion["escenas"]:
            a, sr = sf.read(fuente / f"{e['id']}.wav", dtype="float32")
            partes += [a, np.zeros(int(0.22 * sr), np.float32)]
        audio = np.concatenate(partes)
    else:
        audio, sr = sf.read(fuente, dtype="float32")
    if audio.ndim > 1:
        audio = audio.mean(axis=1)
    # recorta silencio inicial y final (deja 60 ms delante y 150 ms detrás)
    idx = np.nonzero(np.abs(audio) > 0.012)[0]
    if len(idx):
        audio = audio[max(0, idx[0] - int(0.06 * sr)): idx[-1] + int(0.15 * sr)]
    audio = audio * (0.89 / max(1e-6, float(np.abs(audio).max())))
    wav = salida / "completo.wav"
    sf.write(wav, audio, sr, subtype="PCM_16")
    dur = len(audio) / sr
    print(f"Narración: {dur:.1f} s", flush=True)

    from faster_whisper import WhisperModel
    print("Midiendo cada palabra con Whisper…", flush=True)
    modelo = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = modelo.transcribe(str(wav), language=guion.get("lenguaVoz", "es"), word_timestamps=True, vad_filter=False)
    oidas = []
    for s in segs:
        for w in s.words:
            n = norm(w.word)
            if n:
                oidas.append((n, w.start, w.end))
    print(f"Whisper oyó {len(oidas)} palabras", flush=True)

    # palabras del guion (lo que se pronuncia)
    guion_w = []  # (norm, linea_id)
    for e in guion["escenas"]:
        for ln in e["lineas"]:
            texto = ln.get("tts") or ln["txt"]
            texto = re.sub(r"[*^«»\[\]]", " ", texto)
            for p in re.split(r"[\s\-—/]+", texto):
                n = norm(p)
                if n:
                    guion_w.append((n, ln["id"]))
    a = [x[0] for x in guion_w]
    b = [x[0] for x in oidas]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    t_s = [None] * len(a)
    t_e = [None] * len(a)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            t_s[blk.a + k] = oidas[blk.b + k][1]
            t_e[blk.a + k] = oidas[blk.b + k][2]
    # parecidos (no exactos) dentro de los huecos
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "replace":
            for i in range(i1, i2):
                mejor, mj = 0.0, None
                for j in range(j1, j2):
                    r = difflib.SequenceMatcher(None, a[i], b[j]).ratio()
                    if r > mejor:
                        mejor, mj = r, j
                if mj is not None and mejor >= 0.6:
                    t_s[i], t_e[i] = oidas[mj][1], oidas[mj][2]
    # interpola lo que no se encontró
    n = len(a)
    conocidos = [i for i in range(n) if t_s[i] is not None]
    if not conocidos:
        for i in range(n):
            t_s[i] = dur * i / n
            t_e[i] = dur * (i + 1) / n
    else:
        for i in range(n):
            if t_s[i] is not None:
                continue
            prev = max([c for c in conocidos if c < i], default=None)
            nxt = min([c for c in conocidos if c > i], default=None)
            ta = t_e[prev] if prev is not None else 0.0
            tb = t_s[nxt] if nxt is not None else dur
            ia = prev if prev is not None else -1
            ib = nxt if nxt is not None else n
            hueco = max(0.0, tb - ta) / max(1, ib - ia - 1)
            t_s[i] = ta + hueco * (i - ia - 1)
            t_e[i] = t_s[i] + hueco
    print(f"Alineadas {len(conocidos)} de {n} palabras del guion", flush=True)

    voz = {}
    pal = {}
    for i, (_, lid) in enumerate(guion_w):
        pal.setdefault(lid, []).append([round(t_s[i], 3), round(t_e[i], 3)])
        v = voz.setdefault(lid, [t_s[i], t_e[i]])
        v[0] = min(v[0], t_s[i])
        v[1] = max(v[1], t_e[i])
    # líneas sin palabras: entre la anterior y la siguiente
    ids = [ln["id"] for e in guion["escenas"] for ln in e["lineas"]]
    for k, lid in enumerate(ids):
        if lid not in voz:
            antes = voz.get(ids[k - 1], [0, 0])[1] if k else 0
            voz[lid] = [antes, antes + 0.5]
    total = int(round(dur * FPS))
    escenas = []
    for k, e in enumerate(guion["escenas"]):
        s = 0.0 if k == 0 else max(voz[guion["escenas"][k - 1]["lineas"][-1]["id"]][1], voz[e["lineas"][0]["id"]][0] - 0.15)
        escenas.append({"id": e["id"], "s": round(s, 3)})
    for k, x in enumerate(escenas):
        x["e"] = escenas[k + 1]["s"] if k + 1 < len(escenas) else round(total / FPS, 3)
    out = {
        "fps": FPS, "total": total, "completo": f"{publica}/completo.wav", "escenas": escenas,
        "voz": {lid: {"s": round(s, 3), "e": round(min(e, total / FPS), 3)} for lid, (s, e) in voz.items()},
        "pal": pal,
    }
    tiempos_out.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    for e in guion["escenas"]:
        for ln in e["lineas"]:
            v = out["voz"][ln["id"]]
            print(f"{ln['id']}: {v['s']:.2f}–{v['e']:.2f}  {ln['txt'][:50]}", flush=True)


if __name__ == "__main__":
    main()
