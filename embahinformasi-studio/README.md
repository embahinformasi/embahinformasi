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
Mesin render adalah Lemo-Opuscar (publik: github.com/lemomo-ai/lemo-opuscar). Aset yang dibutuhkan contoh ini (model Poly Haven CC0, tekstur kayu, font Fredoka dan Lilita One) sudah disertakan di `examples/pagar-yang-pindah-sendiri/assets/` dan `fonts/` (sekitar 12 MB).

1. **Pasang mesinnya.** `git clone https://github.com/lemomo-ai/lemo-opuscar ~/lemo-opuscar`, lalu dari dalam folder itu: `sh plugin/skills/lemo-opuscar/scripts/setup.sh deps` (memasang paket Node, browser headless, dan Python; butuh ffmpeg 7+). Di Claude dengan skill `lemo-opuscar`, cukup jalankan `setup.sh` dari skill itu.
2. **Cek dulu dengan gambar diam** (tanpa suara, tanpa GPU, beberapa detik per frame): `cd examples/pagar-yang-pindah-sendiri && sh tools/stills.sh cek 1.5 21.8 31 36.2`, hasilnya `stills/cek.jpg`. Pakai `LEMO_OPUSCAR_HOME=<folder>` kalau mesin tidak di `~/lemo-opuscar`.
3. **Suara.** Letakkan mp3 di `voice/` (tidak disertakan), lalu `python build_voice.py`.
4. **Video.** `cd ~/lemo-opuscar && LEMO_ANGLE=swiftshader node core/render/video.mjs <folder contoh> --fps 30 --workers 2 --size 1080x1920 --q rs=.67`. Tanpa GPU ini lambat (beberapa detik per frame, jadi berjam-jam untuk 128 detik); dengan GPU jauh lebih cepat (hapus `LEMO_ANGLE`).
5. **Musik, efek, dan penyatuan.** `python mix.py`, lalu `core/render/mux.sh video.mp4 mix.wav out.mp4 30 0`.
6. Untuk upload batas 30 MB, kompres ke sekitar 1300 kbps.

Sudah dicoba (19 Desember 2026) di mesin tanpa GPU: render gambar diam 9:16 memakai aset di repo ini berhasil. Render video penuh dan penyatuan suara belum dicoba, karena mp3 asli tidak ada di repo.

## Tokoh
`skills/embul-popup-book-series/` berisi kode dan acuan tokoh seri Embul, termasuk Kakek Madas (penjaga kebun dan gunung). Contoh episode ikut diperbarui (kanvas tokoh lebih lebar, mulut tokoh bergerak saat dialognya, pose baru); alurnya tetap sama.
