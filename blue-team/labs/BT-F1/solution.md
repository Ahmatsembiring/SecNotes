# BT-F1 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Izin role cadangan mana yang tidak pernah dipakai dalam ekspor ini? | ec2:DescribeInstances, iam:PassRole, s3:DeleteObject | logs:DeleteLogGroup, s3:PutBucketAcl |
| t2 | Berapa panggilan yang ditolak (AccessDenied)? | 2 | 3 |
| t3 | eventID mana yang mengubah sesuatu, dilakukan pengguna, dan tanpa MFA? | E1003 | E2003, E2004 |
| t4 | Berapa peristiwa yang memakai identitas Root? | 1 | 0 |
| t5 | Izin mana yang cakupan sumber dayanya semua sumber daya (*)? | ec2:DescribeInstances, iam:PassRole, s3:DeleteObject | kms:Decrypt, logs:DeleteLogGroup, s3:PutBucketAcl, s3:PutObject |
| t6 | Berapa persen peristiwa yang hanya membaca? | 72,73 | 64,91 |

## Alasan di balik angka set utama

Tidak dipakai role cadangan dalam satu hari: ec2:DescribeInstances, iam:PassRole, s3:DeleteObject. `ec2:DescribeInstances` memang muncul di log, tetapi dipanggil op_1, bukan role ini. Menghitung tanpa menyaring identitas akan menyembunyikannya.

| Izin | Usulan | Alasan |
|---|---|---|
| s3:GetObject, s3:ListBucket | Pertahankan | Dipakai, cakupan sudah satu bucket |
| s3:PutObject | Pertahankan | Dipakai, hanya ke bucket cadangan |
| kms:Decrypt | Pertahankan | Dipakai, hanya satu kunci |
| s3:DeleteObject pada * | Persempit atau pindahkan ke aturan siklus hidup | Tidak dipakai hari itu; mungkin pembersihan bulanan |
| iam:PassRole pada * | Cabut setelah konfirmasi | Alasannya sudah lewat dan dapat memperluas hak |
| ec2:DescribeInstances | Cabut | Tanpa alasan tercatat dan tidak dipakai |

[AWS](https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-record-contents.html) mendokumentasikan `eventTime` sebagai waktu permintaan selesai dalam UTC. Backup mulai pukul 01.00 WIB hari berikutnya; pastikan jendela pengamatan mencakup malam.

## Peristiwa yang perlu dijelaskan

E1003: op_3 mengubah kebijakan bucket pukul 14.00 WIB tanpa MFA, dari alamat di luar kampus. Minta pemilik menjelaskan, dan periksa isi kebijakan yang berubah. Satu login root juga perlu alasan tertulis.

## Rencana aman

Cabut bertahap: satu izin, satu siklus backup, lalu uji pemulihan. Simpan versi kebijakan lama untuk rollback. Panggilan `AccessDenied` (2) diperiksa **sebelum** perubahan agar tidak dikira akibat pencabutan.

## Biaya

Mencatat setiap pembacaan objek menambah volume dan biaya log. Catat minimal perubahan dan akses ke data sensitif. Keputusan cakupan dibuat bersama pemilik anggaran.

## Set varian

Izin tidak terpakai: logs:DeleteLogGroup, s3:PutBucketAcl. `logs:DeleteLogGroup` pada role backup sangat tidak lazim karena memungkinkan jejak audit dihapus. op_3 membuat kunci akses lalu memasang kebijakan, tanpa MFA. Dua peristiwa itu lebih mendesak daripada tinjauan izin.

## Jawaban lain yang tetap sah

Menunda semua pencabutan sampai tersedia log 90 hari dapat diterima bila risikonya dituliskan dan izin yang paling luas dipersempit lebih dulu.
