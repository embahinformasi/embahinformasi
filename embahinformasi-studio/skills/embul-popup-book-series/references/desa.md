# Desa Konoha (desa tempat Embul tinggal): TERKUNCI
Peta resmi dari pengguna: `assets/peta_desa_konoha.png` (pakai peta ini untuk letak antar tempat). Aset gambar: `source/village.js` (semua `cutHR`, anchor bawah-tengah kecuali tertulis). Lembar gambar: `assets/sheet_desa_bangunan.jpg`, `assets/sheet_desa_alam.jpg`, contoh susunan: `assets/contoh_panorama_desa.jpg`. Pratinjau: `still.mjs <project> 0 --q "sheet=desa"` (bangunan), `sheet=desa2` (alam dan cuaca), `sheet=panorama`.

## Lokasi dan penghuni (sesuai peta)
- **Rumah Ibu Anti, Embul dan Dudut + Warung Ibu Anti**: tengah-atas, atap merah, tenda belang merah putih, pintu biru, pagar putih. Gunakan `V.house('antiWarung')`; adegan dalam warung memakai set 3D di `sets.js`.
- **Rumah Mimi** (bibi): kiri-tengah, atap magenta, pagar kayu, cerobong, kotak bunga di jendela. `V.house('mimi')`.
- **Rumah Ibu Inah (rumah Igit)**: kanan-tengah, atap pink, pagar putih, bunga di depan. `V.house('inah')`.
- **Rumah Mas Icin**: kiri-bawah, atap oranye, joran pancing dan ikan. **Kolam Mas Icin** (`V.pond`, pagar bambu, ikan) dan **tempat mancing** (`V.dock`, jembatan kayu `V.bridge`, sungai `V.riverPatch`).
- **Rumah Pak RT**: kanan-bawah, atap biru, papan "RT 01", kotak surat. `V.house('pakRT')`.
- **Rumah Dower (tukang paket, 25 tahun)**: bawah, atap biru, papan "PAKET", tumpukan paket, motor paket `V.motorPaket()`. Dower sudah punya desain tokoh tetap (`CAST.dower`, jaket dan helm oranye, lencana paket polos tanpa logo merek).
- **Balai Desa**: tengah, atap merah, bendera merah putih (`V.house('balai')`, `V.flagPole`).
- **SD Desa Konoha**: kanan, dinding kuning, atap pink, bendera, pagar putih (`V.house('sd')`).
- **Pasar Desa**: kiri-atas, kios belang kuning/biru berisi buah (`V.pasarStall`, bisa dua warna).
- **Pos Ronda**: kanan-atas dekat jembatan (`V.posRonda`). **Kuburan Desa**: kanan (`V.kuburan`, pagar putih).
- **Alam**: Gunung Besar bersalju (`V.mountain`), Sawah Desa berundak (`V.riceTerrace`), Air Terjun Biru (`V.waterfall`), Hutan Bambu (`V.bambooGrove`), sungai (`V.riverPatch`) dan jembatan (`V.bridge`).
- **Jalan desa**: tanah krem berkelok (`V.pathTile`).

## Daftar aset
- Tumbuhan: `treeRound(hm, seed, fall)`, `treePine`, `bambooGrove`, `bushRound`, `flowerPatch`, `rock`; kelapa `A.palm` (art.js).
- Cuaca: `rainCloud`, `stormCloud` (petir), `rainSheet` (tirai hujan, tile atau geser), `rainDrop`, `puddle`, `rainbow`, `moon`; matahari `A.sunDisk`, awan putih `A.paperCloud`.
- Bangunan per tokoh: `house(type)` dengan type `antiWarung, mimi, inah, icin, pakRT, dower, balai, sd` (`houseTypes`).
- Properti: `signPost('DESA KONOHA')`, `lampPost`, `well`, `fenceRow(wm, warna)`, `parcel`, `motorPaket`, `flagPole`.
- Ukuran: orang dewasa 0.066, rumah 0.13, balai/SD 0.16 sampai 0.18, pohon 0.12 sampai 0.15, gunung 0.24 sampai 0.5.
## Cara pakai di adegan
Susun mundur ke depan: langit dan awan, gunung dan air terjun, sawah dan hutan, rumah-rumah, jalan dan sungai, pohon dan semak di depan. Pakai `popper` di `sets.js` (satu `kind: 'desa'` baru) untuk membuat tiap lapis muncul dari halaman. Hujan: `rainCloud` di atas, `rainSheet` bergeser ke bawah (y turun cepat), `puddle` di tanah, matahari diganti `rainbow` saat reda.

## Versi 3D (paper 3D, aset per halaman)
File: `source/village3d.js`. Setiap bangunan = aset 3D terpisah dengan desain BERBEDA (atap, jendela, pintu, teras, papan nama). Gambar: `assets/sheet_desa_rumah_3d.jpg`.
- `house:antiWarung`: atap genteng merah, kanopi belang, jendela berdaun kayu
- `house:mimi`: atap pink + dormer, jendela bundar, cerobong, pagar kayu
- `house:inah`: atap bertingkat (joglo), jendela lengkung, pintu ganda, bunga
- `house:icin`: atap rumbia, dinding papan, jendela bulat, joran pancing
- `house:pakRT`: atap biru + teras berpilar, jendela kotak 4, kotak surat
- `house:dower`: atap miring satu sisi, jendela lebar, pintu rolling, paket
- `house:balai`: atap merah + portico berpilar, jendela lengkung, bendera
- `house:sd`: atap pink + menara jam, jendela kotak 4, pagar
Pakai: `import * as V3 from './village3d.js'; page.add(V3.make(THREE,'house:mimi'))`; satu bangunan per halaman cerita (tambahkan ke wall popper agar ikut terlipat). Aset lain: posRonda, pasarStall, kuburan, treeRound, treePine, palm, bambooGrove, bush, flowerPatch, rock, cloud, rainCloud, stormCloud, rain, puddle, rainbow, mountain, waterfall, riceTerrace, river, bridge, dock, pond, signPost, lampPost, well, flagPole, fenceRow, motorPaket, parcel, pathTile.
Preview: `still.mjs <project> 130 --q "v3d=house:mimi&cam=.1,.12,.42,0,.05,.12,38&nopeople=1"`.
Dower (tukang paket) sekarang ada di CAST (`dower`).

## Rumah 3D versi HIDUP (16 Des 2026)
`source/village3d.js` sekarang membuat rumah yang lebih hidup seperti di peta (versi lama: `village3d_lama.js`, gambar lama: `assets/sheet_desa_rumah_3d_lama.jpg`; gambar baru: `assets/sheet_desa_rumah_3d.jpg`). Desain tiap rumah tetap SAMA; yang ditambah:
- Halaman rumput oval + jalan batu pijakan + bunga kecil, pagar dengan gerbang di depan pintu (pagar tidak menutup pintu lagi).
- Pita dinding bawah, tiang sudut, lis atap, jendela samping, kotak bunga di jendela, tangga pintu, lampu pintu menyala, pot bunga, semak, pohon di samping.
- Per rumah: warung (peti buah, lampu hias, papan BUKA, bendera), Mimi (jemuran, bangku, asap cerobong), Inah (kebun bunga, rumah burung, bangku), Mas Icin (rak ikan, jaring, ember, asap dapur), Pak RT (tiang bendera, papan ronda, bangku), Dower (paket bertumpuk, motor, rumbai oranye), Balai (tangga lebar, pot, bendera, bendera mini), SD (ayunan, perosotan, bendera, rumbai warna).
- `house(T, type, w, { lot: false })` mematikan halaman rumput kalau rumah ditaruh di atas halaman buku sendiri.
- ANIMASI KECIL (opsional): panggil `rumah.userData.tick(t)` tiap frame (asap naik, bendera berkibar, jemuran dan ikan bergoyang, ayunan, lampu berkedip). Tanpa tick rumah tetap tampil statis.
- Ukuran rumah (lebar bangunan) tidak berubah; halaman rumput sekitar 2x lebar rumah, jadi beri jarak antar rumah.

## Semua aset desa versi HIDUP (16 Des 2026, update 2)
`source/village3d.js` kini berisi versi hidup SEMUA bangunan dan alam. Panggil lewat `make(T, nama)`; nama lama (`posRonda`, `pond`, `river`, `treeRound`, `mountain`, `waterfall`, `riceTerrace`, `bambooGrove`, `cloud`, `pasarStall`, `kuburan`) otomatis dialihkan ke versi hidup. Versi lama utuh di `village3d_lama.js`.
Baru: `house:antiRumah` (rumah tinggal Ibu Anti, Embul, Dudut: bola memantul, sepeda roda tiga, anak ayam, lonceng angin), `posRondaHidup` (kentongan berayun, lampu berkedip), `pasarDesa` (3 lapak BUAH/SAYUR/IKAN, gantungan bergoyang, lampu), `kuburanHidup` (lilin berkedip, kamboja, kelopak jatuh), `kolamMasIcin` (ikan berenang, riak, teratai, dermaga, pancing), `tempatMancing` (sungai mengalir, bebek, dermaga, jembatan), `riverHidup`, `pohonHidup(T,h,'round'|'pine'|'palm')`, `cloudHidup`, `matahari`, `gunungHidup` (awan dan burung), `airTerjunHidup` (air mengalir, kabut, pelangi), `sawahHidup` (padi bergoyang, orang-orangan sawah, burung), `bambuHidup` (bergoyang, kunang-kunang), `desaKonoha` (maket seluruh desa seperti peta).
Semua punya `userData.tick(t)` opsional. Contoh: `assets/maket_desa_konoha_hidup.jpg`, `assets/sheet_desa_landmark_hidup.jpg`.

## Halaman desa 3D per halaman (`source/village3d_halaman.js`, versi paralel)
Berkas ini dibuat terpisah supaya tidak menimpa `village3d.js` versi "hidup". Isinya: `page(T, name, {rain, fall})` = satu halaman kertas tebal berisi aset 3D. `name` = `peta` (seluruh Desa Konoha mengikuti peta pengguna) atau per karakter `warung, mimi, inah, icin, rt, dower, balai, sd`. `tick(root, t)` menggerakkan hujan dan awan. Jembatan melengkung, air terjun berlapis, sawah bertingkat versi baru ada di berkas ini. Desain rumah: warung (genteng merah, kanopi belang), Mimi (dormer, jendela bundar), Inah (atap joglo, jendela lengkung), Icin (atap rumbia, dinding papan), Pak RT (teras berpilar), Dower (atap miring, pintu rolling), balai (portico), SD (menara jam).
Preview: `still.mjs <project> 130 --q "v3d=page:peta&rain=1&cam=0,2.1,1.7,0,0,.1,40&nopeople=1"`; mode terbang 14 detik: `...&fly=1` dengan `video.mjs` (lihat `episode_final/main.js`, import `./village3d_halaman.js`). Gambar: `assets/contoh_halaman_desa_3d.jpg`, `assets/contoh_halaman_per_karakter.jpg`, `assets/sheet_desa_alam_3d.jpg`, `assets/sheet_desa_rumah_3d_per_karakter.jpg`.
Catatan: dua versi (hidup dan per halaman) belum disatukan; langkah berikut yang disarankan adalah menggabungkan `page()` ke `village3d.js`.
- Latar halaman (`page()` untuk halaman karakter): langit pastel bergradasi, matahari, awan kertas, dua bukit berlapis, dan dua sayap samping, dengan warna per karakter. Semua rumah memakai latar yang sama supaya konsisten. Gambar: `assets/halaman_karakter_dengan_latar.jpg`. Perbaikan: balok pelana atap rumbia Mas Icin tidak lagi melayang. Warung dalam adegan cerita (`sets.js`) masih set sendiri; selaraskan gayanya bila perlu.
- Mode cerita 8 halaman: `v3d=story&nosky=1` merangkai 8 halaman karakter (warung, Mimi, Inah, Icin, RT, Dower, balai, SD) yang naik satu per satu (2,6 detik per halaman, `SP` di `main.js`), tiap halaman membawa tokohnya (`SCAST`), hujan dan petir menyala. Kamera depan 9:16, `nosky=1` menyembunyikan semua mesh buku di luar `stage` supaya latar halaman tampil bersih. Render: `video.mjs <project> --fps 30 --workers 2 --size 1080x1920 --q "v3d=story&nosky=1&rs=.67"` (624 frame, sekitar 8 menit di sandbox 2 core). Lapisan latar (langit, bukit, awan, sayap samping) dan apron rumput depan ada di `page()`.
- Mode `cast=1` pada `page:peta` menaruh tokoh di desa penuh (pratinjau); kamera terbang di peta masih menembus bangunan dan perlu jalur yang disetel ulang.
