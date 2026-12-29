#!/bin/bash
# Installs the cloned-voice engine (Qwen3-TTS, the engine Voicebox uses) for CPU in /opt/qwentts and downloads
# the model (~4 GB from huggingface.co). Safe to run again: it skips what is already there.
set -e
V=${QWEN_VENV:-/opt/qwentts}
if [ ! -x "$V/bin/python" ]; then
  python3 -m venv "$V"
  "$V/bin/pip" install -q --upgrade pip
fi
"$V/bin/python" -c "import qwen_tts, num2words" 2>/dev/null || "$V/bin/pip" install -q torch torchaudio qwen-tts num2words imageio-ffmpeg
"$V/bin/python" -c "from huggingface_hub import snapshot_download as d; d('Qwen/Qwen3-TTS-12Hz-1.7B-Base')" >/dev/null
echo "voz lista: $V/bin/python"
