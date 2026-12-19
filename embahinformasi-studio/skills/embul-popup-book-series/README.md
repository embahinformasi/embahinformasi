# Tokoh seri Embul (kode dan acuan)

Salinan bagian tokoh dari skill `embul-popup-book-series`.

- `source/art.js` dan `source/engine/`: penggambar tokoh (`drawPerson`, `CAST`, 33 pose, 24 ekspresi).
- `references/cast_all.js` dan `references/characters.md`: daftar dan aturan tokoh (terkunci).
- `assets/`: lembar contoh Kakek Madas (pose dan ekspresi).

## Kakek Madas (tokoh baru, 19 Desember 2026)
Penjaga kebun dan penjaga gunung. Rambut putih gondrong, kumis putih, berkacamata, surjan lurik biru tua, jarik batik sogan, ikat pinggang gelap dengan gesper emas kecil. Kunci `madas` (`kakekMadas`), tinggi 96%.

## Perbaikan tangan, benda genggam, dan gerakan (19 Desember 2026)
**Tangan tidak lagi hilang**
- Kanvas tokoh sekarang punya ruang kosong di sekeliling kotak gambar 620x960 (`PADX = 240` kiri dan kanan, `PADT = 110` di atas). Tangan, benda, dan lompatan besar tidak terpotong di tepi lagi. `PW` dan `PH` sekarang ukuran kanvas penuh; `PW0` dan `PH0` ukuran kotak lama.
- Titik pijak kaki ada di `x = PADX + 310`, `y = PADT + 900`. Kalau membuat bidang 3D untuk tokoh (lihat `makePerson` di `examples/pagar-yang-pindah-sendiri/main.js`): `w = h * PW / PH0`, `H2 = h * PH / PH0`, `ay = (PADT + 900) / PH`, lalu `PlaneGeometry(w, H2)` dan `translate(0, ay * H2 - H2 / 2, 0)`. Skala tokoh tidak berubah.
- Tangan yang diangkat ke wajah atau rambut (tutup mulut, garuk kepala, berpikir) digambar sekali lagi di atas kepala, jadi tidak tertutup kepala.
- Tangan sekarang punya jempol, dan jari melingkar saat menggenggam.

**Benda genggam pas di tangan**
- Benda digambar lebih dulu, lalu kepalan tangan menutup di atasnya. Benda selalu sejajar dunia (menggantung, bersandar, atau menunjuk seperti aslinya).
- `A.handPos(spec, pose, 'R' atau 'L')` memberi posisi tangan (piksel kanvas penuh) untuk menempelkan benda 3D atau stiker.
- Pose baru dengan benda: `bawaTongkat`, `jalanTongkat`, `mencangkul`, `bawaEmber`, `bawaPayung`, `senterNyorot`, `bacaSurat`, `menyapu`. Pola dasarnya `withItem(S, x, y, 'tongkat', { rot })`; benda yang tersedia ada di tabel `ITEM` di `art.js`.

**Gerakan lebih hidup dan lucu**
- `jalan` (siku menekuk, badan naik turun), `lari`, `lompatGirang` (jongkok dulu, melayang, mendarat), `lompatKaget` (terkejut, melayang, mendarat bergoyang), `terpeleset` (kaki melayang, tangan berputar).
- Pose baru: `mengendap` (jinjit sambil celingukan), `joget`, `bersin` (menarik napas lalu ACHOO), `tersandung`.
- Total sekarang 52 pose; lihat `assets/sheet_madas_pose.jpg` (pose jatuh digambar di keadaan akhirnya).

**Jatuh dan rebah (parameter `lie`)**
- `lie` (0 sampai 1) membuat seluruh figur kertas miring dan rebah di tanah; `lieDir` +1 kepala ke kanan, -1 kepala ke kiri. Dipakai di tahap akhir gambar, jadi kanvas tidak perlu lebih lebar.
- `ambruk`: goyah, tumbang, rebah telentang, memantul sekali, melihat bintang. Berjalan sekitar 1 detik; tambahkan `dir` -1 untuk rebah ke kiri.
- `terpelesetJatuh`: terpeleset kulit pisang; kaki melayang, badan terbalik datar, jatuh keras.
- `pingsan`: pelan-pelan oleng lalu merosot ke tanah (dengan `zzz`).
- `jatuhTerduduk`: jatuh duduk di lantai dan memantul sedikit.
- `larikPanik` (lari dengan dua tangan di udara), `menguap` (merenggang lalu menguap), `mundurKaget` (tersentak ke belakang).
