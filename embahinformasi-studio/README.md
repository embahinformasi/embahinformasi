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

1. **Pasang mesinnya.** `git clone https://github.com/lemomo-ai/lemo-opuscar ~/lemo-opuscar`, lalu dari dalam folder itu: `sh plugin/skills/lemo-opuscar/scripts/setup.sh deps music` (paket Node, browser headless, dan Python untuk musik; butuh ffmpeg 7+). Di Claude dengan skill `lemo-opuscar`, jalankan `setup.sh` dari skill itu.
2. **Cek semuanya dengan satu perintah:** `cd examples/pagar-yang-pindah-sendiri && sh tools/cek.sh` (tambahkan `--render` untuk sekalian menguji render satu frame kecil). Hasilnya daftar ✓ dan ✗ beserta cara memperbaiki tiap kekurangan. Pakai `LEMO_OPUSCAR_HOME=<folder>` kalau mesin tidak di `~/lemo-opuscar`.
3. **Gambar diam untuk mengecek tampilan** (tanpa suara): `sh tools/stills.sh cek 1.5 21.8 31 36.2`, hasilnya `stills/cek.jpg`.
4. **Suara.** Letakkan mp3 di `voice/` (tidak disertakan), ubah ke wav per tokoh, lalu `python build_voice.py`.
5. **Video.** `cd ~/lemo-opuscar && node core/render/video.mjs <folder contoh> --fps 30 --workers 2 --size 1080x1920 --q rs=.67`. Tanpa GPU ini lambat (beberapa detik per frame, jadi berjam-jam untuk 128 detik). Kalau hasilnya hitam atau gagal di mesin tanpa GPU, coba tambahkan `LEMO_ANGLE=swiftshader` di depan perintah.
6. **Musik, efek, dan penyatuan.** `python mix.py`, lalu `core/render/mux.sh video.mp4 mix.wav out.mp4 30 0`.
7. Untuk upload batas 30 MB, kompres ke sekitar 1300 kbps.

Sudah dicoba (19 Desember 2026) di mesin tanpa GPU: `tools/cek.sh --render` dan render gambar diam 9:16 memakai aset di repo ini berhasil, dan `mix.py` berjalan dengan suara pengganti. Render video penuh belum dicoba, karena mp3 asli tidak ada di repo dan ffmpeg di mesin uji hanya versi 6.

## Skill (`skills/embul-popup-book-series/`)
Salinan lengkap skill dari repo studio: `SKILL.md`, `references/` (ekspresi, pose, props, desa, daftar periksa mutu), `assets/` (lembar tokoh, desa, props, dan contoh), dan `source/` (mesin tokoh, set desa, `sheet.js`, serta episode acuan `episode_*`). Semua berkas yang memakai kanvas tokoh sudah disesuaikan dengan kanvas baru yang lebih lebar. Yang sengaja tidak disalin: folder `proyek/` (audio dan video episode), `voice/` (profil dan sampel suara), dan skill `embah-voice-tts`.

## Tokoh
`skills/embul-popup-book-series/` berisi kode dan acuan tokoh seri Embul, termasuk Kakek Madas (penjaga kebun dan gunung). Contoh episode ikut diperbarui (kanvas tokoh lebih lebar, mulut tokoh bergerak saat dialognya, pose baru); alurnya tetap sama.
