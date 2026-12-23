#!/bin/bash
# Comprime un MP4 a menos de ~6,8 MB (límite del conector de Google Drive) en 1080×1920, H.264 a 2 pasadas.
# Uso: herramientas/para_drive.sh <entrada.mp4> <salida.mp4>
set -e
ENT="$1"; SAL="$2"; MB="${MB:-6.6}"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$ENT")
AUDIO=96
VID=$(python3 -c "print(int($MB*8*1000/$DUR - $AUDIO - 20))")
TMP=$(mktemp -d)
ffmpeg -v error -y -i "$ENT" -c:v libx264 -preset slow -tune animation -b:v ${VID}k -maxrate $((VID*2))k -bufsize $((VID*4))k -pix_fmt yuv420p -pass 1 -passlogfile "$TMP/p" -an -f mp4 /dev/null
ffmpeg -v error -y -i "$ENT" -c:v libx264 -preset slow -tune animation -b:v ${VID}k -maxrate $((VID*2))k -bufsize $((VID*4))k -pix_fmt yuv420p -pass 2 -passlogfile "$TMP/p" -c:a aac -b:a ${AUDIO}k -movflags +faststart "$SAL"
rm -rf "$TMP"
echo "$SAL $(du -k "$SAL" | cut -f1) KB, vídeo ${VID} kbps"
