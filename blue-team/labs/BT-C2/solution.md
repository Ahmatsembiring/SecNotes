# BT-C2 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Berapa kejadian dalam ingest.csv? | 830 | 872 |
| t2 | Sumber mana yang berhenti mengirim lebih dulu? | direktori | email |
| t3 | Pukul berapa WIB kejadian terakhir dari sumber itu? | 08:10:45 | 13:54:11 |
| t4 | Berapa persen kejadian portal yang berstatus 503? | 6,85 | 6,55 |
| t5 | Berapa persentil ke-95 keterlambatan ingest sumber email? | 88 | 87 |
| t6 | Berapa kejadian berseverity error? | 35 | 44 |

## Alasan di balik angka set utama

Dari 830 kejadian, sumber direktori mengirim terakhir pada 08:10:45 WIB, sedangkan ekspor berlangsung sampai menjelang 09.00. Diamnya sekitar 49 menit; kesepakatannya 10 menit. Dashboard sepi sebagian karena data hilang.

Pernyataan yang dapat dipertanggungjawabkan: "Kami tidak dapat menilai login sejak 08:10:45 WIB." Pernyataan "tidak ada login gagal" salah, karena tidak ada data untuk mendukungnya.

Rasio 503 portal 6,85%. P95 keterlambatan email 88 detik, jauh di atas sumber lain. Itu bukan otomatis gangguan; email memang dikirim berkelompok pada data ini. Ambang perlu ditetapkan per sumber.

## Empat panel dan pertanyaannya

| Panel | Pertanyaan | Tindakan bila menyimpang |
|---|---|---|
| Kesehatan sumber | Siapa yang diam melewati jeda wajar? | Hubungi pemilik sumber |
| Volume per sumber | Apakah jumlahnya sesuai jam dan hari yang sama? | Periksa perubahan dan kalender akademik |
| Keterlambatan | Apakah aturan deteksi masih menerima data tepat waktu? | Perlebar jendela atau perbaiki jalur |
| Distribusi status | Apakah kegagalan meningkat? | Korelasikan dengan log layanan |

## Batas baseline

Rentang pada `sumber.csv` berasal dari empat minggu. Libur, masa KRS, dan ujian mengubah pola. Baseline juga dapat "belajar" dari masa ketika sumber sudah rusak.

## Set varian

Sumber yang berhenti adalah email pada 13:54:11 WIB. Jeda wajarnya 15 menit, lebih longgar daripada sumber lain.

## Jawaban lain yang tetap sah

Alert kesehatan boleh memakai volume minimum per jam alih-alih jeda terpanjang. Untuk sumber yang jarang mengirim, pesan denyut (heartbeat) lebih tepat.
