#!/bin/sh
# Render stills of this episode (9:16) with Lemo-Opuscar and join them into one contact sheet.
# usage: tools/stills.sh <name> <t1> <t2> ...      (times in seconds)  ->  stills/<name>.jpg
# LEMO_OPUSCAR_HOME = where the Lemo-Opuscar library lives (default ~/lemo-opuscar; see README: "Cara render").
N=$1; shift
HERE=$(cd "$(dirname "$0")/.." && pwd); LIB=${LEMO_OPUSCAR_HOME:-$HOME/lemo-opuscar}
[ -f "$LIB/core/render/still.mjs" ] || { echo "Lemo-Opuscar tidak ditemukan di $LIB (lihat README: Cara render)"; exit 1; }
cd "$LIB" && export LEMO_ANGLE=${LEMO_ANGLE:-swiftshader}
node core/render/still.mjs "$HERE" "$@" --size 1080x1920 2>&1 | grep -E "rror|Error|problems" | head
FILES=""; for t in "$@"; do FILES="$FILES $HERE/stills/t_$t.jpg"; done
PY=python3; [ -x .venv/bin/python ] && PY=.venv/bin/python
$PY core/render/sheet.py "$HERE/stills/$N.jpg" $FILES --cols 4 --w 405 >/dev/null
echo "$HERE/stills/$N.jpg"
