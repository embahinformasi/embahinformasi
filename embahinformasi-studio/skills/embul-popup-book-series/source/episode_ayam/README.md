# Episode 2: "Ayam Warga Hilang Satu Per Satu! Embul Punya Siasat!"
127,26 detik, 9:16, hanya narator (`NARATOR.wav`, dipakai tanpa diubah). 6 spread: 0 pagi panik (kandang kosong), 1 selidik (jejak, ide), 2 malam (kamera ponsel), 3 rekaman (grafit, bayangan hewan), 4 perangkap (senja lalu malam), 5 terungkap (anjing Dudut, sandal Pak RT, penutup follow).

## Isi
- `main.js` adegan lengkap (sistem aktor: `PW_` jendela kehadiran, `SEG` segmen pose per tokoh, `chickenState`, `dogState`, helper kamera `fr()`, lembar langit `skyExt`), `sets.js` (kandang di tiap spread), `pals.js` (urutan palet per spread), `story.js` (TURNS dan waktu klausa), `story2.js` (subtitle), `warp.js` (identitas, karena adegan ditulis langsung di waktu narasi), (properti baru ada di `../art_ayam.js`, sudah di root `source/`).
- `clauses_ayam.json`, `tn_ayam.json` (hasil `tools/align.py`), `ayam_embul.srt`.
- `render_frames.mjs` (render satu halaman persisten, tahan putus), `enc_seg.sh` (encode 4 segmen), `../tools/check_top_band.py`, `../tools/contact_sheet.py`, `../tools/pose_sheet.html`.

## Cara merakit
1. Salin `source/` ke folder proyek, lalu timpa dengan isi `episode_ayam/` (main.js, sets.js, story.js, story2.js, warp.js, pals.js, render_frames.mjs, enc_seg.sh). Buat tautan `assets` -> `$LIB/core/assets/polyhaven`, `fonts` -> `$LIB/core/fonts`, `node_modules` -> `$LIB/node_modules`.
2. Audio: perbaiki header WAV bila perlu (qa nomor 23), `python3 tools/align.py voice/n.wav clauses_ayam.json tn.json`, salin audio ke `voice/narasi_full.wav` dengan panjang `DUR`, jalankan `events.json` (halaman memuat `window.EV`) lalu `python3 mix.py` (atur `DUR` di mix.py).
3. Probe: `PT=5,64,124 node render_frames.mjs 12 .75 probe 720` lalu periksa. Render penuh: `node render_frames.mjs 12 .75 full 720` (variabel `LIB`, `PLAYWRIGHT_CHROME`). Ulang bagian tertentu: `REDO=redo.json node render_frames.mjs 12 .75 full 720`.
4. Encode: `./enc_seg.sh` (4 segmen, interpolasi 12 -> 30 fps, 1080x1920), lalu `ffmpeg -f concat -safe 0 -i list.txt -i mix.wav -c:v copy -c:a aac -b:a 192k -t <DUR> out.mp4`. FFmpeg 6 cukup untuk ini (mux.sh butuh 7).

## Angka render (sandbox 1 core, tanpa GPU)
- Halaman siap sekitar 85 sampai 130 detik; frame pertama +110 detik (kompilasi shader); setelah itu 3 sampai 7 detik per frame dengan `pk=.6` + `FASTCUT`; sebelum optimasi 11 detik. 1527 frame (12 fps) sekitar 95 menit; encode 4 segmen sekitar 22 menit.
- Biaya terbesar adalah menggambar ulang tokoh, bukan piksel (540x960 sama lambatnya dengan 1080x1920).
- Proses latar belakang hidup antar perintah tetapi MATI saat giliran asisten berakhir (terjadi tiga kali). Tetap memantau dalam giliran yang sama dengan `sleep` <= 295 detik, dan jalankan ulang: skrip melewati frame yang sudah ada. Jangan `pkill -f <pola>` di perintah yang memuat pola itu (mematikan dirinya sendiri).

## Pelajaran episode ini
- Tokoh di tepi (x +-0.1) terpotong bila rumus bingkai salah (qa 16). Posisi warga dirapatkan agar shot lebar muat: bapak -.09, ibu -.075/-.08, gemuk .095/.1, pria .07/.085, dudut .085.
- `duduk` dan `jongkok` memotong kaki: ganti `dudukLantai` (qa 18).
- Kaca pembesar x -.006 z .215 (bukan di depan Igit); papan follow x .025, Embul berjalan ke x -.055 sebelum ajakan follow (qa 20).
- Narasi tanpa dialog: kata aksi besar (HILANG!, JEJAK!, IDE!, KAGET!, ANJING?!, WADUH!) menggantikan balon bicara.
