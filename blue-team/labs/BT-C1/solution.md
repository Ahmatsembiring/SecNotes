# BT-C1 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Nomor baris mana yang ditolak parser? | 7, 15, 22, 23, 31, 38 | 3, 9, 10, 25, 30 |
| t2 | Apa alasan penolakan yang paling sering? | status bukan angka | waktu tidak sesuai ISO 8601 |
| t3 | Berapa persen baris mentah yang diterima? | 85 | 86,11 |
| t4 | Berapa median keterlambatan ingest pada baris yang diterima? | 4 | 4 |
| t5 | Baris diterima mana yang waktu kejadiannya lebih baru daripada waktu ingest? | 34 | 28, 29 |
| t6 | Berapa baris diterima yang user_ref-nya kosong? | 3 | 4 |

## Alasan di balik angka set utama

Ditolak: baris 7, 15, 22, 23, 31, 38, dengan alasan tersering status bukan angka. Kelengkapan parser 85%. Median keterlambatan 4 detik, tetapi baris 18–20 tertunda sekitar 15 menit. Aturan deteksi dengan jendela 5 menit akan melewatkan tiga baris itu.

Baris 34 memiliki waktu kejadian lebih baru daripada waktu ingest. Jangan mengganti waktunya diam-diam. Tandai `waktu_diragukan` dan simpan kedua nilai.

3 baris diterima tanpa `user_ref`. Parser menerimanya karena field itu tidak wajib. Tentukan apakah itu keputusan sadar: kejadian sebelum login wajar tanpa pengguna, sedangkan `lihat_nilai` tidak.

## Nasib baris ditolak

Simpan di penampungan terpisah (*dead-letter queue*) beserta alasan dan nomor baris, buat metrik jumlah penolakan, dan beri alert bila proporsinya naik. Membuang tanpa jejak membuat dashboard terlihat sehat justru ketika parser rusak.

## Contoh usulan

> Sebanyak 6 dari 40 baris log portal, API, dan direktori ditolak. Tiga di antaranya menulis `status=OK`. Mohon kirim status sebagai angka HTTP dan waktu dalam ISO 8601 beserta offset, contohnya `2026-05-19T08:02:23+07:00`. Kami menyimpan baris ditolak selama 14 hari agar dapat diproses ulang setelah format diperbaiki.

Angka 14 hari adalah asumsi latihan; pemilik data yang menetapkannya.

## Set varian

Alasan tersering berubah menjadi waktu tidak sesuai ISO 8601, dan dua baris berwaktu masa depan (28, 29) muncul berurutan. Pola berurutan memperkuat dugaan jam pengirim bermasalah pada satu periode.

## Jawaban lain yang tetap sah

Parser boleh memetakan `OK` menjadi 200 bila tim aplikasi memastikan artinya. Tanpa kepastian itu, pemetaan adalah tebakan yang tersimpan sebagai fakta.
