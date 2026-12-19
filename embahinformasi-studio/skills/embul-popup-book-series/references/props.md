# Episode props: kucing oren, cicak, kardus (episode final Opsi A)
Gambar: `assets/sheet_props_kucing.jpg`. Semua ada di `source/art.js` (bagian "EPISODE PROPS"). Semua `cutHR` item, jangan di-mirror dengan scale.x = -1; pakai canvas mirror (lihat `mirror()` dan `reg()` di `source/episode_final/main.js`).
- `A.catSit()` kucing duduk menghadap kita (ekor melingkar). `A.catRun()` lari menyamping (ke kanan). `A.catLeap()` melompat diagonal. `A.catPlay()` jongkok siap menepuk. `A.catInBox()` duduk di kardus berlabel KARDUS ("Si Pencuri Kardus").
- `A.cicak()` cicak. `A.bottleCap()` tutup botol (mirip koin). `A.coin()` koin. `A.clawMarks()` bekas cakaran. `A.plankCoin()` papan kayu dengan koin terselip. `A.cardboardStack()` tumpukan kardus dengan lubang kecil di kiri bawah (label BARANG). `A.sleepZ()` huruf Z tidur. `A.heartPaper()` hati kertas.
- Kucing oren itu satu karakter tetap: warna bulu `#f29a3a`, perut krem, mata hijau. Jangan diganti warna. Skala di adegan: kalikan 0.7 (lebih kecil dari anak). Nama di cerita: "Si Pencuri Kardus".
- `sets.js` punya `KIND` per spread: `warung`, `belakang` (dinding polos + tumpukan kardus `ex.stack`), `akhir` (tenda/rumah untuk penutup).
## Contoh episode lengkap
`source/episode_final/` = episode "Ternyata bukan pencuri, tapi seekor kucing" (178 detik, hanya narator, 8 spread). Isi: `main.js` (sistem aktor `ENT` dengan segmen waktu `IDLE/WALK`, jalur kucing `catAt(t)`, kotak uang dinamis, kamera `SHOTS`, event suara `EV`), `story.js` (TURNS, PM, KIND), `story2.js` (subtitle dan kata aksi), `sets.js`, `mix.py` (musik per bagian untuk 178 detik). Salin lalu ganti timing dan adegan. Render penuh di sandbox sekitar 107 menit untuk 5340 frame (bukan di server pengguna).
## Pelajaran episode ini
- Naskah narator tanpa judul: mulai penyelarasan dari kalimat pertama yang benar-benar dibaca (cek laju suku kata 4 sampai 8 per detik).
- Kamera portrait sempit: barisan penutup harus rapat (x antara -0.13 dan 0.13) dan kamera mundur (z 0.66, fov 38).
- Properti besar di dekat kamera (tanda gantung, tutup botol) diperkecil agar tidak menutup tokoh.
- Kunci CAST di art.js: `anik` = Embul, `nenek` = Ibu Anti (alias `embul`, `ibuAnti`, `pakRT` tersedia).
## Warung 3D (diorama) - TERKUNCI
`source/episode_final/sets.js` (blok "3D diorama" di dalam `kind === 'warung'`): warung punya dinding samping anyaman bambu, lantai papan, 2 tiang, balok atas, atap rumbia tebal, papan meja tebal, dan tenda belang yang dinaikkan (rotation.x -1.32) supaya kepala Ibu Anti terlihat. Ibu Anti berdiri di belakang meja dengan `y: .027` (badan dan tangan terlihat di atas meja). Gambar: `assets/example_warung_3d.jpg`. Pratinjau dari samping: `--q "camx=.16"` pada `still.mjs` (parameter `camx` ada di `camAt()` main.js). Pakai ulang di setiap episode; jangan kembali ke dinding datar.
Perbaikan lanjutan warung: tulisan nama di badan meja dihapus (nama hanya di papan atas, supaya tidak terpotong tokoh); badan meja diberi 3 panel polos. Laci uang statis dibuat 3D (`box3` di main.js: badan, tutup, kunci emas, pegangan) dan tampil di meja saat `f<.5`; sprite datar dipakai hanya saat halaman berputar. Pratinjau tanpa tokoh: `--q "nopeople=1&camx=.05"`. Gambar: `assets/example_warung_laci3d.jpg`.
Perbaikan wajah/properti: tanda tanya melayang tanpa tali dan lebih kecil (skala .6); kaca pembesar skala .62; wajah dasar Embul saat bertekad = `fokus` (bukan `serius`, yang terlihat kosong).

## Props episode "Ayam Warga Hilang" (kandang, ayam, anjing Dudut, ponsel kamera, perangkap, sandal)
Gambar: `assets/sheet_props_ayam.jpg`. Kode: `source/art_ayam.js` (semua `cutHR`, mengimpor `cutHR, LW, LW2` dari `art.js`). Jangan di-mirror dengan scale.x = -1; pakai canvas mirror seperti `mirror()` di `episode_ayam/main.js`.
- `kandang(P)` kandang kayu beratap miring, kawat jala, pintu kecil terbuka di kanan (lebar .105, tinggi .072; berdiri di z .09 di tengah panggung).
- `ayam(body, shade, wing)` satu ayam menghadap kanan (lebar .017). Skala di adegan 1.25. Lima warna: krem, oranye, kuning pucat, cokelat, putih (`CHK_COL` di main.js).
- `anjing()` anjing kecil milik Dudut, TERKUNCI: bulu cokelat `#d29a5e`, perut/moncong krem, telinga lipat `#8a5a2a`, lidah merah muda. Menghadap kanan (lebar .032). Pelaku "hilang ayam" yang ternyata cuma mau main.
- `ponselKamera()` ponsel bekas di tongkat dengan titik REC merah (kamera pengawas buatan Embul). `keranjang()` keranjang anyaman (perangkap pengamatan). `umpan()` mangkuk umpan. `sandal()` sandal jepit biru milik Pak RT. `jejakKaki()` empat jejak kaki anjing di tanah (putar `rotation.x = -PI/2`).
- Bayangan hewan di rekaman: `A.shadowBeast()` (siluet bermata kuning) dipakai di halaman ingatan abu-abu.
## Contoh episode lengkap kedua
`source/episode_ayam/` = "Ayam Warga Hilang Satu Per Satu! Embul Punya Siasat!" (127 detik, hanya narator, 6 spread, cerita: warga panik, Embul dan Igit menyelidiki, kamera ponsel, perangkap keranjang, anjing Dudut, sandal Pak RT). Lihat `episode_ayam/README.md` untuk cara merakit dan merender, serta jadwal aktor `SEG` (segmen pose per tokoh) yang ringkas.


## Cameo, ojol and cart props (2D cut-outs, `source/props_cameo.js`)
`import { prop, drawProp, riderSprite, PROP_NAMES } from './props_cameo.js'`. Picture: `assets/sheet_props_cameo_ojol.jpg`.
- `drawProp(ctx, name, x, y, {s, rot, anchor:'b'|'c', flip})` places a prop (default anchor = bottom center). Scale 1 fits a character about 560 px tall on screen (Embah at s 1).
- **Embah gags:** `kacaPembesar` (giant magnifier), `laptop` (use `rot: Math.PI` for upside down), `payung`, `tangga`, `panci` (cooking pot, `rot: Math.PI` = hat), `bangku`, `kardusBesar`, `penyiram`, `balon`, `pancingBoot`, `pot` (plant pot).
- **Ojol (Dower):** `motorDepan` (green scooter, front view), `boxOjol` (delivery box, label "ANTAR CEPAT", fictional, no real brand), `hp` (phone with map), `orderanMasuk` (green notification banner), `bungkusMakan` (hot food bag), `paket` (parcel), `helmCadangan` (orange passenger helmet).
- `riderSprite(A, A.CAST.dowerHijau, T, {rs, ms, handY, cut})` returns a sprite of Dower riding the scooter (front view, bottom of canvas = bottom of the front wheel). Place it with `ctx.drawImage(c, x - c.width/2, groundY - c.height)`, scale about .7 to 1.0, bob it 4 px for motion. To show motion, slide it across and add a few paper speed lines.
- **Mang Ujang:** `gerobakBakso` (red cart with BAKSO sign, wheels).
- Safe label rule: use fictional names only ("ANTAR CEPAT"); never real app logos.
