# PRO-1 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Urutkan ticket_id dari batas tanggapan paling dekat. | TK-43, TK-41, TK-45, TK-44, TK-42 | TK-62, TK-61, TK-63, TK-64, TK-65 |
| t2 | Tiket mana yang aset dan waktunya cocok dengan perubahan disetujui? | TK-42 | TK-61 |
| t3 | Berapa bukti unik yang tersedia? | 9 | 5 |
| t4 | Tiket mana yang belum memiliki bukti terkait? | TK-44 | TK-64, TK-65 |
| t5 | Berapa bukti yang belum dikaitkan dengan tiket mana pun? | 1 | 1 |

## Set utama

Batas tanggapan: TK-43, TK-41, TK-45, TK-44, TK-42. Cocok dengan perubahan disetujui: TK-42. Bukti unik 9; 1 belum dikaitkan. Tanpa bukti: TK-44.

| Urutan | Tiket | Bukti kunci | Keputusan |
|---|---|---|---|
| 1 | TK-43, kunci API dari alamat baru | BK-405, BK-406; perubahan alamat gateway **ditolak** | Eskalasi ke Unit TI Aplikasi. Tanyakan apakah perubahan tetap dijalankan; siapkan pencabutan kunci |
| 2 | TK-45, gelombang email | BK-407, BK-408; 4 pesan terkirim | Minta pemilik email menarik 4 pesan dan memberi tahu penerimanya |
| 3 | TK-41, akun terkunci | BK-401, BK-402 | Penjelasan paling sederhana: ponsel menyimpan kata sandi lama |
| 4 | TK-44, penyimpanan log | Belum ada bukti | Minta laju pertumbuhan. Bila penuh, semua bukti berikutnya hilang |
| 5 | TK-42, portal melambat | BK-403, BK-404; cocok jadwal | Pantau sampai jendela selesai 08.30 WIB |

Batas tanggapan TK-44 dan TK-42 jatuh pada saat yang sama. Tanggapan pertama dapat singkat, sehingga keduanya dijawab sebelum pendalaman kasus lain.

## Laporan u_884

Dua masalah terpisah kebetulan bertemu. Akun terkunci karena kata sandi baru dibuat pukul 07.00 WIB dan satu ponsel terus memakai kata sandi lama (BK-401, BK-402). Email ancaman adalah bagian gelombang TK-45, dan BK-409 menunjukkan u_884 salah satu dari empat penerima. Bukti pembeda: kegagalan berasal dari **satu perangkat ponsel**, bukan banyak alamat. Verifikasi bahwa ponsel itu memang milik pelapor.

BK-409 belum dikaitkan dengan tiket mana pun. Mengaitkannya dengan TK-45 adalah hasil kerja Anda.

## Kunci API

340 permintaan hanya membaca jadwal dan berhasil. Dampak data mungkin kecil, tetapi asalnya tidak dijelaskan. Dua hipotesis: tim tetap memindahkan gateway walaupun ditolak, atau kunci dipakai pihak lain. Pembeda: apakah 198.51.100.61 milik kampus, dan apakah lalu lintas dari alamat lama berhenti pada saat yang sama.

## Contoh balasan

> Terima kasih, Anda sudah tepat tidak membuka email itu; pesan tersebut palsu dan sedang kami tangani. Akun Anda kemungkinan terkunci karena ponsel masih menyimpan kata sandi lama. Mohon perbarui kata sandi di aplikasi pada ponsel Anda, lalu hubungi pusat bantuan agar kunci dibuka setelah verifikasi identitas.

## Set varian

TK-61 cocok dengan pembaruan svc-sinkron, dan akun layanan yang sama muncul pada tiket lain. Nama berubah, isi tidak. Kemungkinan galat versi baru; tetap minta pemilik mengonfirmasi dan menyiapkan pengembalian nama.

## Jawaban lain yang tetap sah

TK-45 boleh didahulukan daripada TK-43 karena ada penerima yang sedang berisiko mengisi data, asalkan eskalasi TK-43 dikirim sebelum batasnya, 08.35 WIB.
