#!/usr/bin/env bash
# Rehace la voz de un vídeo del formato antiguo (DR. Salud) con la voz clonada mi_voz y lo vuelve a renderizar sin tocar las escenas.
#   herramientas/revocear.sh <id>      (el panel servidor.mjs tiene que estar en marcha en http://localhost:4555)
set -euo pipefail
cd "$(dirname "$0")/.."
ID="$1"; [ -n "$ID" ] && [ -d "proyectos/$ID" ] || { echo "no existe proyectos/$ID"; exit 1; }
P="proyectos/$ID"; V="motor/public/ep/$ID/voz"
/opt/qwentts/bin/python voz/narrar_clon.py "$P/guion.json" "$P/voz_clon" --reanudar
mkdir -p "$V.nueva"
python3 voz/alinear.py "$P/guion.json" "$P/voz_clon" "$V.nueva" "$P/tiempos.json" "ep/$ID/voz"
rm -rf "$V"; mv "$V.nueva" "$V"
curl -sf -X POST -H 'content-type: application/json' -d '{"soloRender":true}' "http://localhost:4555/api/proyecto/$ID/video" >/dev/null
while :; do
  sleep 10
  J=$(curl -sf "http://localhost:4555/api/proyecto/$ID/trabajo" || echo '{}')
  echo "$J" | grep -q '"error":"' && { echo "ERROR $J"; exit 1; }
  echo "$J" | grep -q '"listo":true' && break
done
herramientas/para_drive.sh "$P/video.mp4" "$P/video_drive.mp4"
echo "LISTO $ID $(sha256sum "$P/video_drive.mp4" | cut -c1-64)"
