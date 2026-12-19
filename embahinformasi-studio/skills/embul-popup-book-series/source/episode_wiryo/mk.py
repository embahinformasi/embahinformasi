import json,re
S=["Suatu pagi, seluruh warga desa menemukan surat misterius|di depan rumah masing-masing.",
"Anehnya, semua surat memiliki tulisan tangan yang sama.|Nama pengirimnya adalah Mbah Wiryo,|seorang kakek yang sudah meninggal|tujuh tahun lalu!",
"Isi surat itu membuat warga ketakutan.|Hanya ada satu kalimat:|\"Malam Jumat, datanglah ke jembatan tua.|Ada janji yang belum kalian tepati.\"",
"Pak RT langsung melarang warga|mendatangi jembatan tersebut.|Namun, Embul dan Dudut|justru semakin penasaran.",
"Malam Jumat tiba.|Dari kejauhan, terlihat sebuah lentera menyala|di ujung jembatan.|Padahal, tempat itu sudah lama tidak dihuni.",
"Embul dan Dudut memberanikan diri mendekat.|Di sana, mereka menemukan seorang pemuda|sedang membawa sebuah kotak kayu tua.",
"Ternyata pemuda itu adalah cucu Mbah Wiryo.|Ia baru pulang dari kota|setelah menemukan puluhan surat peninggalan kakeknya.",
"Di dalam kotak itu terdapat catatan|bahwa tujuh tahun lalu Mbah Wiryo|pernah meminta bantuan warga membangun jembatan desa.|Namun, ketika jembatan selesai,|ia justru jatuh sakit dan meninggal|sebelum sempat mengadakan syukuran bersama.",
"Sang cucu akhirnya mengundang seluruh warga|untuk menepati janji lama mereka,|yaitu berkumpul dan merawat jembatan|yang dahulu dibangun bersama.",
"Namun, ketika semua warga berkumpul,|Pak RT menemukan satu surat terakhir di dalam kotak.|Isinya berbeda dari surat lainnya.",
"\"Terima kasih sudah menjaga jembatan ini.|Kalau suatu hari aku sudah tidak ada,|jangan biarkan jalan yang menyatukan kita|menjadi terlupakan.\"",
"Warga terdiam.|Mereka akhirnya bergotong royong memperbaiki jembatan|dan mengadakan doa bersama untuk mengenang Mbah Wiryo.",
"Tetapi, ketika semua orang pulang,|Embul melihat sesuatu yang membuatnya merinding.|Lentera tua di ujung jembatan tiba-tiba menyala sendiri,|lalu terdengar suara langkah kaki menjauh.",
"Dudut langsung berlari paling depan,|bahkan lupa membawa sandal!",
"Jangan lupa follow channel EMBAH INFORMASI|untuk mengikuti cerita Embul berikutnya.|Karena terkadang, janji yang paling sederhana|justru paling mudah dilupakan!"]
C=[]
for i,p in enumerate(S):
    for j,t in enumerate(p.split('|')): C.append({'id':f'{i}.{j}','text':t})
json.dump(C,open('c.json','w'),ensure_ascii=False)
