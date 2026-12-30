#!/usr/bin/env bash
# Formato B de principio a fin para un episodio ya escrito (proyectos/<id>/guion.json y motor/src/episodios/<id>/escenas.tsx).
#   herramientas/formato_b.sh <id> voz      -> graba con la voz clonada y alinea (tiempos.json con 1,35 s de cola)
#   herramientas/formato_b.sh <id> fotos t1 t2 ...  -> fotos de revisión en proyectos/<id>/revision/
#   herramientas/formato_b.sh <id> video    -> render, master a -14 LUFS, hoja 1 fps y tira de subtítulos en proyectos/<id>/revision/
# Siempre deja motor/src/ep.ts y actual.ts como estaban.
set -euo pipefail
cd "$(dirname "$0")/.."
ID="$1"; MODO="$2"; shift 2
P="proyectos/$ID"; E="motor/src/episodios/$ID"; R="$P/revision"
mkdir -p "$R" "motor/public/ep/$ID"
if [ "$MODO" = voz ]; then
  /opt/qwentts/bin/python voz/narrar_clon.py "$P/guion.json" "$P/voz" "$@"
  python3 voz/alinear.py "$P/guion.json" "$P/voz" "motor/public/ep/$ID/voz" "$P/tiempos.json" "ep/$ID/voz"
  python3 - "$P" <<'PY'
import json, sys
p = sys.argv[1]; T = json.load(open(p + "/tiempos.json")); g = json.load(open(p + "/guion.json"))
ult = g["escenas"][-1]["lineas"][-1]["id"]; fin = T["voz"][ult]["e"] + 1.35
T["total"] = round(fin * 30); T["escenas"][-1]["e"] = round(fin, 3)
json.dump(T, open(p + "/tiempos.json", "w"), ensure_ascii=False)
for l in [x for e in g["escenas"] for x in e["lineas"]]:
    if len(l["txt"].split()) != len(T["pal"].get(l["id"], [])): print("AVISO palabras distintas en", l["id"])
print("duración", round(fin, 2), "s")
PY
  mkdir -p "$E"; cp "$P/guion.json" "$P/tiempos.json" "$E/"
  exit 0
fi
BK=$(mktemp -d); cp motor/src/ep.ts motor/src/actual.ts "$BK/"
trap 'cp "$BK/ep.ts" "$BK/actual.ts" motor/src/' EXIT
sed -i "s#episodios/[^/]*/#episodios/$ID/#g" motor/src/ep.ts motor/src/actual.ts
( cd motor && npx tsc --noEmit -p . )
if [ "$MODO" = fotos ]; then
  D="$R/fotos-$(date +%s)"; mkdir -p "$D"
  ( cd motor && node _formato.mjs fotos "../$D" "$@" )
  ffmpeg -v error -y -pattern_type glob -i "$D/f*.jpg" -vf "scale=300:-1,tile=6x$(( ($# + 5) / 6 ))" -frames:v 1 "$D/hoja.jpg"
  echo "$D/hoja.jpg"
elif [ "$MODO" = video ]; then
  ( cd motor && node _formato.mjs video "../$R/bruto.mp4" )
  ffmpeg -y -v error -i "$R/bruto.mp4" -vn -ac 2 -ar 48000 -c:a pcm_s16le "$R/b.wav"
  python3 herramientas/master.py "$R/b.wav" "$R/m.wav"
  ffmpeg -y -v error -i "$R/bruto.mp4" -i "$R/m.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$P/video.mp4"
  rm -f "$R/bruto.mp4" "$R/b.wav" "$R/m.wav"
  ffmpeg -v error -y -i "$P/video.mp4" -vf "fps=2,crop=1080:240:0:1420,scale=270:-1,tile=6x20" -frames:v 1 "$R/tira.jpg"
  ffmpeg -v error -y -i "$P/video.mp4" -vf "fps=1,scale=180:-1,tile=12x5" -frames:v 1 "$R/hoja.jpg"
  echo "VIDEO $P/video.mp4 · revisa $R/hoja.jpg y $R/tira.jpg"
fi
