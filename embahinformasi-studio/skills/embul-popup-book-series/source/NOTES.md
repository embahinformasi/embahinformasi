# Catatan produksi: Embul Dituduh Mencuri Uang Warung!
- Dibuat dari proyek "Anik dan Kotak Uang yang Hilang" (struktur sama: 6 halaman pop-up, petunjuk bayangan hewan di halaman 0 dan diulang di halaman ingatan).
- Waktu adegan lama (Anik, 90 s) dipetakan ke waktu narasi baru (140 s) lewat `warp.js` (piecewise-linear, anchor per kejadian).
- Waktu subtitle dari alignment jeda napas (tanpa ASR), akurasi sekitar +-0.3 s. Bagian n14-n16 (naskah "Embul sedang berada di dekat pintu... beberapa warga langsung menuduh") dipetakan manual dari struktur jeda.
- Penampilan Embul (baju tosca, celemek oranye, kepang) dan Ibu Anti (kebaya oranye, sanggul) ditentukan sendiri; belum ada acuan desain dari pengguna.
- Render 30 fps, buffer 3D skala 0.67, overlay subtitle 1080x1920.

## Episode 'Surat Mbah Wiryo'
- Narasi 139,7 s, 17 sorotan, renderer 2D cepat (`source/episode_wiryo/`), audio narator asli diverifikasi dengan Whisper small (sherpa-onnx).
- Tokoh baru: Mbah Wiryo dan Cucu Mbah Wiryo (terkunci), varian Dudut tanpa sandal.
- Pelajaran: render dipotong 5 bagian; bagian akhir pernah terpotong 1,6 detik karena `-shortest`.

## Tokoh baru terkunci
- Embah Informasi (`embah`, rompi lab putih, kacamata bulat, rambut putih) dan Dower (`dower`, kaus oranye bergaris, tukang paket). Lembar contoh: `assets/sheet_embah_dower.jpg`.

## Embah Informasi = admin (cameo diam)
- Muncul 3 kali per episode (awal, tengah, akhir), tanpa suara dan narasi, aksi absurd di latar belakang. Aturan: `references/embah_cameo.md`.
- Dower didesain ulang (helm kurir hijau, rompi kuning, tanpa kumis, gaya ojol) karena versi pertama mirip Igit.
- Gag terpakai: (belum ada, episode Mbah Wiryo dibuat sebelum aturan ini).

## Cameo Embah episode Mbah Wiryo (gag terpakai)
- Awal: berdiri di atas kartu judul sambil mengintip lewat kaca pembesar raksasa.
- Tengah (85-90 s): duduk di bangku depan, memegang laptop terbalik.
- Akhir (131 s sampai habis): melambai dengan panci di kepala di antara Embul dan Dudut.
- Properti baru: `source/props_cameo.js` (gag Embah, ojol Dower, gerobak bakso). Tokoh baru: Bu Sri, Bu Guru Rani, Bidan Lia, Mang Ujang.
