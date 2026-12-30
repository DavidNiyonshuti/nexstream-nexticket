#!/usr/bin/env bash
# Encodes frame sequences from render_video.mjs into delivery videos.
#   bash tools/encode_video.sh <frames-dir>
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
FR="${1:?frames dir}"
OUT="$ROOT/videos"
mkdir -p "$OUT/nexstream" "$OUT/nexticket"
FPS=60

# mp4 <frames> <bg hex> <W> <H> <logo width> <out>
mp4() {
  ffmpeg -loglevel error -y \
    -f lavfi -i "color=c=$2:s=$3x$4:r=$FPS" \
    -framerate $FPS -i "$FR/$1/f%04d.png" \
    -filter_complex "[1:v]scale=$5:-1:flags=lanczos[lg];[0:v][lg]overlay=(W-w)/2:(H-h)/2:shortest=1:format=rgb,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
    -c:v libx264 -preset slow -crf 14 -profile:v high -movflags +faststart "$6"
  echo "  $(basename "$6")"
}

# mov <frames> <out>  — ProRes 4444 with alpha, native 2400 px wide
mov() {
  ffmpeg -loglevel error -y -framerate $FPS -i "$FR/$1/f%04d.png" \
    -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le -vendor apl0 "$2"
  echo "  $(basename "$2")"
}

echo "NexStream"
S="$OUT/nexstream"
mp4 nexstream-dark  "#0E0F11" 1920 1080 1200 "$S/nexstream-intro-16x9-dark.mp4"
mp4 nexstream-light "#FFFFFF" 1920 1080 1200 "$S/nexstream-intro-16x9-light.mp4"
mp4 nexstream-dark  "#0E0F11" 1080 1080  880 "$S/nexstream-intro-1x1-dark.mp4"
mp4 nexstream-dark  "#0E0F11" 1080 1920  900 "$S/nexstream-intro-9x16-dark.mp4"
mp4 nexstream-dark  "#0E0F11" 3840 2160 2400 "$S/nexstream-intro-4k-dark.mp4"
mov nexstream-dark  "$S/nexstream-intro-alpha-for-dark-bg.mov"
mov nexstream-light "$S/nexstream-intro-alpha-for-light-bg.mov"

echo "NexTicket"
T="$OUT/nexticket"
mp4 nexticket-light "#F6FAF8" 1920 1080 1100 "$T/nexticket-intro-16x9-light.mp4"
mp4 nexticket-dark  "#062B22" 1920 1080 1100 "$T/nexticket-intro-16x9-dark.mp4"
mp4 nexticket-light "#F6FAF8" 1080 1080  820 "$T/nexticket-intro-1x1-light.mp4"
mp4 nexticket-light "#F6FAF8" 1080 1920  860 "$T/nexticket-intro-9x16-light.mp4"
mp4 nexticket-light "#F6FAF8" 3840 2160 2200 "$T/nexticket-intro-4k-light.mp4"
mov nexticket-light "$T/nexticket-intro-alpha-for-light-bg.mov"
mov nexticket-dark  "$T/nexticket-intro-alpha-for-dark-bg.mov"
