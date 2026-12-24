# BT-C3 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Urutkan ticket_id menurut skor awal, tertinggi dulu. | T-302, T-301, T-304, T-305, T-303 | T-323, T-321, T-325, T-324, T-322 |
| t2 | Tiket mana yang batas tanggapannya paling dekat? | T-302 | T-323 |
| t3 | Pukul berapa WIB batas tanggapan tiket itu? | 07:05:00 | 15:20:00 |
| t4 | Tiket mana yang aset dan waktunya cocok dengan perubahan disetujui? | T-304 | T-324 |
| t5 | Tiket mana yang belum memiliki bukti sama sekali? | T-303 | T-325 |

## Alasan di balik angka set utama

Skor awal menghasilkan T-302, T-301, T-304, T-305, T-303. Batas tanggapan terdekat T-302 pada 07:05:00 WIB.

| Tiket | Bacaan | Keputusan yang wajar |
|---|---|---|
| T-302 | Penambahan ke Domain Admins tanpa nomor perubahan | Pertama. Hubungi pemilik direktori, minta konfirmasi lewat jalur terpisah |
| T-301 | 503 dikuatkan dua sumber, perubahan cache dibatalkan | Paralel dengan T-302: eskalasi ke pemilik portal cukup beberapa menit |
| T-304 | Cocok dengan migrasi arsip yang disetujui | Verifikasi jumlah objek dengan pemilik perubahan, lalu turunkan |
| T-305 | Tidak ada header | Minta email asli sebagai lampiran, ingatkan pelapor agar tidak membuka tautan |
| T-303 | Dampak rendah, SLA panjang | Teruskan ke Humas |

T-301 memiliki confidence tinggi karena dua sumber independen setuju. T-302 berkeyakinan sedang, tetapi akibatnya besar bila tidak sah. Confidence rendah tidak otomatis berarti prioritas rendah.

Perubahan cache untuk AST-01 berstatus dibatalkan. Jangan memakainya sebagai penjelasan, dan tanyakan apakah pembatalannya sempat terjadi setelah sebagian langkah berjalan.

## Contoh catatan serah terima

> **T-302, menunggu pemilik direktori.** B-303: a_417 ditambahkan ke Domain Admins oleh a_ops2 pukul 06.25 WIB tanpa CHG. Sudah diminta konfirmasi 07.03. Berikutnya: bila tidak dijawab sampai 07.20, eskalasi ke koordinator SOC. Belum ada akun yang dinonaktifkan.
> **T-301, ditangani Bagian Akademik.** B-301 dan B-302. Pembaruan berikut 07.40 WIB. Penyebab belum diketahui.

## Set varian

T-324 cocok dengan perpanjangan sertifikat. Tiket akun layanan T-323 muncul 20 menit *setelah* jendela rotasi kata sandi berakhir, sehingga tidak masuk jawaban t4, tetapi rotasi itu tetap menjadi hipotesis utama: satu server mungkin masih memakai kata sandi lama.

## Jawaban lain yang tetap sah

Mendahulukan portal di atas perubahan administrator dapat diterima bila Anda menunjukkan bahwa eskalasi administrator sudah dikirim lebih dulu. Yang dinilai adalah alasan dan pembagian waktunya.
