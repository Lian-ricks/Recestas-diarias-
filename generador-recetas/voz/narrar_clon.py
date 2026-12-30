"""Narra un guion con la voz clonada (Qwen3-TTS, el motor de Voicebox, en la CPU), igual que en Historias Militares.

Uso:  /opt/qwentts/bin/python voz/narrar_clon.py <guion.json> <carpeta_salida> [voz/clonadas/mi_voz] [--solo s01a,s03a]
Cada línea se comprueba con Whisper: si no dice el texto del guion (o va demasiado rápida), se repite con otra semilla.
Con --reanudar sigue donde se quedó (usa las líneas ya guardadas). Con --solo rehace solo esas líneas (guarda cada línea en <carpeta_salida>/lineas/).
Escribe <carpeta_salida>/s01.wav, s02.wav… (una por escena, cada línea leída tal cual) para voz/alinear.py.
Instala el motor con:  bash herramientas/voz_clon_setup.sh
"""
import difflib, json, os, re, subprocess, sys, unicodedata
import numpy as np, soundfile as sf, torch
from num2words import num2words
from qwen_tts import Qwen3TTSModel

reanudar = "--reanudar" in sys.argv  # reutiliza las líneas ya grabadas en <salida>/lineas (tras un reinicio)
args = [a for a in sys.argv[1:] if not a.startswith("--solo") and a != "--reanudar"]
solo = None
for i, a in enumerate(sys.argv):
    if a == "--solo": solo = set(sys.argv[i + 1].split(","))
if solo: args = [a for a in args if a != ",".join(sorted(solo)) and set(a.split(",")) != solo]
guion = json.load(open(args[0], encoding="utf-8"))
out = args[1]; os.makedirs(os.path.join(out, "lineas"), exist_ok=True)
ref = args[2] if len(args) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "clonadas", "mi_voz")

def numeros(t):
    def rep(m):
        s = m.group(0)
        if re.fullmatch(r"\d+,\d+", s):
            a, b = s.split(","); return f"{num2words(int(a), lang='es')} coma {num2words(int(b), lang='es')}"
        return num2words(int(s.replace(".", "")), lang="es")
    return re.sub(r"\d{1,3}(?:\.\d{3})+|\d+,\d+|\d+", rep, t)

limpio = lambda t: numeros(re.sub(r"[*+]", "", t)).strip()
torch.set_num_threads(max(1, os.cpu_count() or 4))
audio_ref = next(os.path.join(ref, f) for f in ("ref1.wav", "ref1.mp3") if os.path.exists(os.path.join(ref, f)))
tmp = os.path.join(out, "_ref.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", audio_ref, "-ac", "1", "-ar", "24000", tmp], check=True)
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
prompt = m.create_voice_clone_prompt(ref_audio=tmp, ref_text=open(os.path.join(ref, "ref.txt"), encoding="utf-8").read().strip())
from faster_whisper import WhisperModel
oido = WhisperModel("small", device="cpu", compute_type="int8")
norm = lambda t: " ".join(re.sub(r"[^a-z0-9ñ ]", "", "".join(c for c in unicodedata.normalize("NFD", t.lower()) if unicodedata.category(c) != "Mn")).split())

def una(texto, semilla):
    torch.manual_seed(semilla)
    w, sr = m.generate_voice_clone(text=texto, language="Spanish", voice_clone_prompt=prompt)
    a = np.asarray(w[0], dtype=np.float32)
    idx = np.nonzero(np.abs(a) > 0.01 * max(1e-6, np.abs(a).max()))[0]
    if len(idx): a = a[max(0, idx[0] - 600): idx[-1] + 2400]
    a = np.concatenate([np.zeros(int(0.08 * sr), np.float32), a])  # respiro: que no se coma la primera sílaba
    a16 = np.interp(np.arange(0, len(a), sr / 16000), np.arange(len(a)), a).astype(np.float32)
    segs, _ = oido.transcribe(a16, language="es", beam_size=5)
    dijo = " ".join(x.text for x in segs)
    parecido = difflib.SequenceMatcher(None, norm(dijo), norm(texto)).ratio()
    rapidez = len(norm(texto)) / max(.1, len(a) / sr)      # letras por segundo
    return a, sr, parecido, rapidez, dijo

n = 0
for e in guion["escenas"]:
    partes, sr = [], 24000
    for l in e["lineas"]:
        n += 1
        f = os.path.join(out, "lineas", l["id"] + ".wav")
        if os.path.exists(f) and ((solo is not None and l["id"] not in solo) or (solo is None and reanudar)):
            a, sr = sf.read(f, dtype="float32")
        else:
            texto, mejor = limpio(l["txt"]), None
            for intento in range(4):
                a, sr, parecido, rapidez, dijo = una(texto, 7 + n + 100 * intento + (1000 if solo else 0))
                nota = parecido - max(0, rapidez - 17) * .03
                if mejor is None or nota > mejor[0]: mejor = (nota, a, parecido, rapidez, dijo)
                if parecido >= .93 and rapidez <= 17: break
                print(f"    repite {l['id']} (parecido {parecido:.2f}, {rapidez:.0f} letras/s): {dijo.strip()[:70]}", flush=True)
            _, a, parecido, rapidez, dijo = mejor
            sf.write(f, a, sr, subtype="PCM_16")
        partes += [a, np.zeros(int(0.18 * sr), np.float32)]
        print(f"  {l['id']}: {len(a) / sr:.1f} s  {limpio(l['txt'])[:60]}", flush=True)
    a = np.concatenate(partes[:-1])
    sf.write(os.path.join(out, f"{e['id']}.wav"), a / max(1e-6, np.abs(a).max()) * 0.9, sr, subtype="PCM_16")
os.remove(tmp)
print("VOZ CLONADA LISTA", out)
