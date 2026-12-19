#!/bin/sh
# Build: sh build.sh   (needs ffmpeg>=7 on PATH, LEMO_ANGLE=swiftshader without GPU)
set -e
LIB=${LIB:-/root/lemo-opuscar}; D=$(cd "$(dirname "$0")" && pwd)
export LEMO_ANGLE=${LEMO_ANGLE:-swiftshader}
mkdir -p "$D/out"
(cd $LIB && node core/render/events.mjs $D --size 1080x1920 --out $D/events.json)
python3 "$D/mix.py"
(cd $LIB && node core/render/video.mjs $D --fps 30 --size 1080x1920 --q rs=.67 --out $D/out/video.mp4)
sh $LIB/core/render/mux.sh $D/out/video.mp4 $D/mix.wav $D/anik_popup_book_9x16.mp4 30 2
