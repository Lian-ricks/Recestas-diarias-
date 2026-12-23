"""Transcribe un audio (o vídeo) en español con Whisper y escribe el texto en stdout.
Uso: python herramientas/transcribir.py <archivo>"""
import sys
from faster_whisper import WhisperModel

seg, _ = WhisperModel("small", device="cpu", compute_type="int8").transcribe(sys.argv[1], language="es")
print(" ".join(s.text.strip() for s in seg).strip())
