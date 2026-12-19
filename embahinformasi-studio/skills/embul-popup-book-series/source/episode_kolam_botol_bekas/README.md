# Episode "EMBUL MENYELAMATKAN KOLAM IKAN DENGAN BOTOL BEKAS" (Embul, Igit, Mas Icin)
Renderer 3D ringan yang berjalan di mesin 1 core tanpa GPU (115 detik, 1725 frame @15 fps, sekitar 35 menit).
- `main3d.js`: buku pop-up 3D (pakai `../engine/*` dan `../art.js`), 13 halaman adegan, kolam sebagai gambar di halaman tanah, ikan potongan kertas, botol dan pompa 3D, pakan/percikan sebagai partikel, subtitle di meja.
- `subs.js`: klausa subtitle dengan waktu dari jeda audio (`CL`), format `[mulai, selesai, "baris|baris"]`.
- `render3d.js`: `node render3d.js frames 15` (dapat dilanjutkan, melewati frame yang sudah ada di `fr/`), `still t1 t2`, `bench`. Butuh playwright, `three@0.170.0`, `@fontsource/fredoka`.
- `index3d.html`: import map three + font Fredoka. `mix_simple.py`: musik kotak musik sintetis + foley percikan.
Gabung: `ffmpeg -framerate 15 -i fr/%05d.jpg -i mix.wav -r 30 -c:v libx264 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1 -c:a aac out.mp4`
