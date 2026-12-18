#!/bin/sh
# usage: tools/stills.sh name t1 t2 ...  → stills/name.jpg contact sheet
N=$1; shift
cd ~/lemo-opuscar && export LEMO_ANGLE=swiftshader PATH=/home/claude/embul-popup-book/.bin:$PATH
rm -f /home/claude/embul-popup-book/stills/t_*.jpg
node core/render/still.mjs /home/claude/embul-popup-book "$@" --size 1080x1920 2>&1 | grep -E "rror|Error|problems" | head
FILES=""; for t in "$@"; do FILES="$FILES /home/claude/embul-popup-book/stills/t_$t.jpg"; done
.venv/bin/python core/render/sheet.py /home/claude/embul-popup-book/stills/$N.jpg $FILES --cols 4 --w 405 >/dev/null
echo /home/claude/embul-popup-book/stills/$N.jpg
