#!/bin/sh
# Check that everything needed to render this episode is in place, and say what is missing.
# usage: sh tools/cek.sh [--render]        (--render also renders one small test frame, a few seconds to a minute)
# LEMO_OPUSCAR_HOME = where the Lemo-Opuscar library lives (default ~/lemo-opuscar)
HERE=$(cd "$(dirname "$0")/.." && pwd); LIB=${LEMO_OPUSCAR_HOME:-$HOME/lemo-opuscar}
NG=0; WARN=0
ok()   { printf '  ✓ %s\n' "$1"; }
ng()   { printf '  ✗ %s\n' "$1"; [ -n "$2" ] && printf '      cara memperbaiki: %s\n' "$2"; NG=$((NG+1)); }
warn() { printf '  ! %s\n' "$1"; WARN=$((WARN+1)); }
ver()  { "$@" 2>&1 | head -1 | sed -n 's/^[A-Za-z. ]*version [^0-9]*\([0-9][0-9]*\).*/\1/p; s/^[A-Za-z]* \([0-9][0-9]*\)\..*/\1/p' | head -1; }

echo "Alat di komputer ini"
command -v git >/dev/null && ok "git" || ng "git belum terpasang" "pasang git"
if command -v node >/dev/null; then v=$(node -v | sed 's/^v\([0-9]*\).*/\1/'); [ "$v" -ge 20 ] && ok "node $(node -v)" || ng "node $(node -v) terlalu lama (butuh 20 atau lebih baru)" "pasang Node.js 20+"; else ng "node belum terpasang" "pasang Node.js 20+"; fi
PY=python3; [ -x "$LIB/.venv/bin/python" ] && PY="$LIB/.venv/bin/python"
command -v "$PY" >/dev/null && ok "python ($PY)" || ng "python3 belum terpasang" "pasang Python 3.11+"
if command -v ffmpeg >/dev/null; then f=$(ver ffmpeg -version); if [ -z "$f" ]; then warn "versi ffmpeg tidak terbaca; pastikan 7 atau lebih baru"; elif [ "$f" -ge 7 ]; then ok "ffmpeg $f"; else ng "ffmpeg $f terlalu lama (mesin render meminta 7 atau lebih baru)" "pasang ffmpeg 7+ (https://ffmpeg.org/download.html)"; fi; else ng "ffmpeg belum terpasang" "pasang ffmpeg 7+"; fi

echo "Mesin render (Lemo-Opuscar) di $LIB"
if [ -f "$LIB/core/render/video.mjs" ] && [ -f "$LIB/core/render/still.mjs" ]; then ok "core/render/video.mjs dan still.mjs ada"
else ng "Lemo-Opuscar tidak ditemukan" "git clone https://github.com/lemomo-ai/lemo-opuscar $LIB && cd $LIB && sh plugin/skills/lemo-opuscar/scripts/setup.sh deps music"; fi
if [ -f "$LIB/core/render/video.mjs" ]; then
  [ -d "$LIB/node_modules/three" ] && ok "paket Node (three.js) terpasang" || ng "paket Node belum terpasang" "cd $LIB && sh plugin/skills/lemo-opuscar/scripts/setup.sh deps"
  [ -f "$LIB/core/render/mux.sh" ] && ok "core/render/mux.sh ada" || ng "core/render/mux.sh hilang" "perbarui perpustakaan: cd $LIB && git pull"
  if [ -x "$LIB/.venv/bin/python" ] && "$LIB/.venv/bin/python" -c 'import numpy, scipy, numba' 2>/dev/null; then ok "paket Python untuk musik dan efek (numpy, scipy, numba)"
  else ng "paket Python untuk musik belum lengkap (butuh numpy, scipy, numba)" "cd $LIB && sh plugin/skills/lemo-opuscar/scripts/setup.sh deps music"; fi
fi

echo "Berkas episode di $HERE"
if command -v node >/dev/null; then
  node "$HERE/tools/cek_berkas.mjs" "$HERE" | while IFS="$(printf '\t')" read -r st msg; do
    if [ "$st" = ok ]; then printf '  ✓ %s\n' "$msg"; else printf '  ✗ %s\n' "$msg"; printf '      cara memperbaiki: ambil ulang dari repo (git pull / git checkout -- .)\n'; echo x >> "${TMPDIR:-/tmp}/cek_ng.$$"; fi
  done
  if [ -f "${TMPDIR:-/tmp}/cek_ng.$$" ]; then NG=$((NG + $(wc -l < "${TMPDIR:-/tmp}/cek_ng.$$"))); rm -f "${TMPDIR:-/tmp}/cek_ng.$$"; fi
fi

echo "Suara (file Anda sendiri, tidak ada di repo)"
if [ -f "$HERE/voice/narasi_full.wav" ]; then ok "voice/narasi_full.wav ada"
elif ls "$HERE"/voice/*.wav >/dev/null 2>&1; then warn "voice/ berisi wav per tokoh tapi belum ada narasi_full.wav: jalankan  python build_voice.py"
elif ls "$HERE"/voice/*.mp3 >/dev/null 2>&1; then warn "voice/ berisi mp3 tapi belum diubah ke wav: ubah ke wav 24 kHz mono per tokoh, lalu  python build_voice.py"
else ng "folder voice/ kosong atau tidak ada: mp3 narasi dan dialog belum disiapkan (diperlukan untuk video dengan suara)" "letakkan mp3 di $HERE/voice/ lalu jalankan  python build_voice.py"; fi

if [ "$1" = "--render" ] && [ -f "$LIB/core/render/still.mjs" ]; then
  echo "Uji render satu frame (270x480)"
  if (cd "$LIB" && node core/render/still.mjs "$HERE" 1.5 --size 270x480 --out "${TMPDIR:-/tmp}/cek_still" >/dev/null 2>"${TMPDIR:-/tmp}/cek_still.err") && [ -s "${TMPDIR:-/tmp}/cek_still/t_1.5.jpg" ]; then ok "render satu frame berhasil"
  else ng "render satu frame gagal: $(grep -v 'GL Driver\|SwiftShader\|waiting for\|debug:' "${TMPDIR:-/tmp}/cek_still.err" | head -2 | cut -c1-200)" "lihat pesan di atas; pastikan  sh setup.sh deps  sudah dijalankan"; fi
fi

echo
if [ "$NG" -eq 0 ]; then echo "Semua siap${WARN:+ ($WARN catatan di atas)}."; else echo "Belum siap: $NG hal perlu diperbaiki (tanda ✗ di atas)."; exit 1; fi
