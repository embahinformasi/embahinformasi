# Daftar periksa tampilan (WAJIB sebelum render penuh)
Render 30 sampai 40 frame kecil (`still.mjs <project> <t> --size 540x960`, 1 perintah per detik penting) dan lihat satu per satu. Jangan render video penuh sebelum semuanya lolos. Masalah yang pernah muncul dan sudah diperbaiki di source:
1. **Dinding belakang warung berisi toples** (terlihat seperti dalam toko). Pakai `A.warungWall(P, { plain: true })` untuk adegan di belakang warung.
2. **Kata aksi terpotong layar** ("KOTAK UANG!"). `hud.js drawAction` sekarang otomatis mengecilkan teks agar muat (84% lebar layar).
3. **Kamera terlalu dekat** saat mencari bukti: pakai fov 34, jarak z 0.40 sampai 0.42, bukan fov 26 sampai 30.
4. **Mulut 'worried' tampak seperti jenggot** saat kabur (depth of field). Sekarang busur cemberut bersih. Pastikan fokus kamera pada tokoh utama.
5. **Tali menembus tanda tanya**: tanda tanya melayang tanpa tali, skala 0.6.
6. **Kotak uang dibawa Embul menutupi wajah**: skala 0.7, posisi rendah (y .006), sedikit di depan Embul.
7. **Properti dan tanda gantung terlalu besar di depan kamera**: tanda gantung skala 0.6 dan jauhkan (z 0.1), tutup botol 0.6, kucing 0.7.
8. **Barisan penutup terpotong**: rapat (x antara -0.13 dan 0.13), kamera z 0.64 fov 38.
9. **Wajah kosong saat bertekad**: pakai `fokus`, bukan `serius`.
10. **Ibu Anti tertutup meja**: `y: .027` dan tenda dinaikkan (lihat props.md).
11. Cek juga: tidak ada frame kosong saat halaman berputar, subtitle tidak menutupi wajah, tokoh tidak keluar tepi tanpa alasan, mulut dan tangan sesuai kata (tag ekspresi naskah).
12. **Pelukan**: pakai `A.drawPair(..., 'peluk', ...)` sebagai sprite 2 orang (`PAIR` di `source/episode_final/main.js`), bukan dua tokoh bertumpuk. Tokoh tunggal disembunyikan dengan `{ hide: true }` selama pelukan.
13. **Cicak** harus terlihat: skala 2.0, y .046, z .1 (di dinding antara rak), bergerak pelan.
14. **Kucing mengintip** muncul di x .09 lalu .05 (bukan lebih ke kanan, supaya tidak terpotong). Kucing bermain mulai dari x .05.
15. **Semua nama pose** di `main.js` sudah dicek ada di `A.POSE` (berdiri, melambai, bingung, berpikirDagu, menunduk, garukKepala, jongkok, lompatKaget, menunjuk, intip, tutupMulut, tertawaTerbahak, tepuk, lompatGirang, gugupAwan, lompatGirang). Nama yang tidak ada akan jatuh ke pose biasa tanpa pesan galat: cek dengan skrip pencocokan sebelum render.

## Tambahan dari episode "Ayam Warga Hilang" (kamera 9:16, tubuh, render)
16. **Rumus bingkai 9:16** (jangan dihitung kira-kira): lebar terlihat di target = `(camZ - tgtZ) * DM * tan(fov/2) * 9/16`, dengan `DM = 1.35` (pengali jarak di `camAt`). Pernah salah karena DM dihitung dua kali, akibatnya warga di tepi (x = +-0.1) terpotong di shot lebar. Pakai helper `fr(cx, halfWidth, fov, tz)` di `source/episode_ayam/main.js`: kamera dipasang agar +-halfWidth di sekitar `cx` terlihat dan garis tanah jatuh sekitar 66% tinggi layar (di atas subtitle).
17. **Pita hitam di tepi atas** muncul di shot lebar karena kamera melihat melewati ujung atas halaman langit (batas aman tanpa tambalan: setengah lebar <= 0.11). Perbaikan di `episode_ayam/main.js`: lembar langit tambahan `skyExt` (material sama, warna = warna atas halaman) di atas halaman latar. Cek otomatis: `python3 tools/check_top_band.py frames` (rata-rata kecerahan 40 piksel teratas < 60 = bermasalah; frame pertama gelap karena fade-in itu normal).
18. **`duduk` dan `jongkok` memotong kaki** (kanvas tokoh 620x960, garis tanah y = 900; kaki turun di bawah garis dan terpotong). Di lantai pakai `dudukLantai` (kaki dan sepatu utuh). `duduk` hanya boleh di atas bangku atau meja. Kaki Ibu tertutup sarung (desain), bukan bug.
19. **Uji tubuh sebelum render**: gambar semua pose yang dipakai tiap tokoh dengan bingkai kanvas dan garis tanah (`tools/pose_sheet.html`, lihat README episode_ayam). Periksa tangan, kaki, sepatu, dan lengan di pose lompat/menunjuk. Nama pose yang tidak ada jatuh diam-diam ke pose biasa (lihat nomor 15).
20. **Tokoh atau properti menutupi tokoh lain**: tokoh warga di z .25 berdiri tepat di depan Embul; kaca pembesar menutupi Igit; papan "FOLLOW EMBAH INFORMASI" menutupi Embul saat ajakan follow. Pisahkan posisi x (papan x .025, Embul x -.055 di akhir) dan lihat contact sheet tiap shot.
21. **Fokus kamera manual** (parameter ke-9 shot) yang terlalu pendek mengaburkan tokoh utama. Biarkan 0 (otomatis ke target).
22. **Render bukan 1080 lebar**: overlay (subtitle, kata aksi) harus diskalakan: `OX.scale(W/1080, H/1920)` lalu panggil HUD dengan 1080x1920. Tanpa ini teks terlalu besar dan membungkus 3 sampai 4 baris di 540 atau 720 lebar.
23. **WAV dengan header tidak valid** (scipy: `nAvgBytesPerSec must equal ...`): tulis ulang kontainer saja, sampel tidak berubah: `ffmpeg -i in.wav -c:a pcm_s16le -ar 24000 -ac 1 out.wav`.
24. **Probe lalu periksa video akhir**: render minimal 14 frame di titik waktu yang mewakili semua adegan sebelum render penuh; setelah mp4 jadi, ambil 16 frame dari mp4 itu (`ffmpeg -ss T -i out.mp4 -frames:v 1`), dan cocokkan durasi (`ffprobe`) dengan audio.
25. **`ffmpeg -frames:v` menghitung frame KELUARAN.** Saat interpolasi 12 ke 30 fps per segmen, N = frame masukan x 30/12 (382 masukan = 955 keluaran). Salah hitung membuat video 50 detik, bukan 127.
26. **Pose dengan banyak orang adalah biaya utama render**: tiap tokoh digambar ulang tiap frame (tepi kertas `finishCut` sekitar 1,5 detik per tokoh di CPU tanpa GPU). Gunakan `?pk=.6` (tekstur tokoh 60%) dan `globalThis.FASTCUT = true`: sekitar 4x lebih cepat, hampir tak terlihat bedanya.
