# Embah Informasi Studio

Contoh animasi 3D gaya Paper Pop-up Book (YouTube Short 9:16) untuk channel Embah Informasi.
Dirender dengan Lemo-Opuscar (three.js, tanpa GPU) memakai skill `embul-popup-book-series`.

## Contoh: `examples/pagar-yang-pindah-sendiri`
Episode "Pagar yang Pindah Sendiri" (128,6 detik, 1080x1920, 30 fps). Dipakai sebagai acuan episode berikutnya.

- `story.js` : durasi, page turn (TURNS), spread, palet/mood
- `story2.js` : subtitle (SUBS) dan kata aksi (ACTS)
- `main.js` : orang, pagar, lampu, kamera (SHOTS), event, `window.render(t)`
- `sets.js`, `art.js`, `village*.js`, `engine/` : set, tokoh, props, mesin pop-up
- `build_voice.py` : menyusun suara dari mp3 pada titik jeda
- `mix.py` : musik, foley, ducking, menghasilkan `mix.wav`

## Cara render
1. Letakkan mp3 di `voice/`, jalankan `python build_voice.py`.
2. `LEMO_ANGLE=swiftshader node core/render/video.mjs <folder> --fps 30 --workers 2 --size 1080x1920 --q rs=.67` (butuh ffmpeg 7+).
3. `python mix.py`, lalu `core/render/mux.sh video.mp4 mix.wav out.mp4 30 0`.
4. Untuk upload batas 30 MB, kompres ke sekitar 1300 kbps.

Aset (`assets/`, `fonts/`) berasal dari Poly Haven (CC0) dan Lemo-Opuscar; tidak disertakan di repo ini.

## Tokoh
`skills/embul-popup-book-series/` berisi kode dan acuan tokoh seri Embul, termasuk Kakek Madas (penjaga kebun dan gunung). Folder `examples/` tidak diubah.
