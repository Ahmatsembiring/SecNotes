# SP-4 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | eventID mana yang mengubah sesuatu tanpa nomor perubahan? | Z1026, Z1027, Z1045 | Z2022, Z2023 |
| t2 | Berapa peristiwa yang berasal dari luar jaringan kampus (di luar 10.20.x.x)? | 4 | 0 |
| t3 | Sumber daya publik mana yang klasifikasinya bukan publik? | krs-ekspor, uji-lama | db-perpus |
| t4 | Sumber daya mana yang tidak memiliki pemilik? | arsip-tugas, uji-lama | cadangan-db |
| t5 | Berapa jumlah peristiwa yang ditolak (AccessDenied)? | 2 | 1 |

## Set utama

Perubahan tanpa nomor: Z1026, Z1027, Z1045. Sumber daya publik yang tidak semestinya: krs-ekspor, uji-lama. Tanpa pemilik: arsip-tugas, uji-lama.

| WIB | Peristiwa | Arti |
|---|---|---|
| 13.00 | op_9 StopLogging pada akun 1111… dari 198.51.100.88 | Jejak audit berhenti |
| 13.02 | op_9 PutBucketPolicy | Kebijakan bucket berubah |
| 13.05 | Akses anonim GetObject dari 203.0.113.140 | Satu objek terbaca tanpa identitas |
| 14.00 | op_2 StartLogging, CHG-0790 | Pencatatan pulih |
| 15.20 | op_9 CreateAccessKey pada akun 2222… | Identitas sama muncul di akun lain |

Bagaimana peristiwa pukul 13.02 masih tercatat setelah pencatatan dihentikan? Pada data latihan, peristiwa berasal dari jejak gabungan yang memiliki sumber lain. Pada kasus nyata, tanyakan jejak mana yang berhenti dan mana yang masih berjalan. Antara 13.00 dan 14.00 anggap catatan **tidak lengkap**.

## Urutan perbaikan

1. Tutup akses publik krs-ekspor (rahasia). Pemilik: Bagian Akademik. Periksa dulu siapa yang memakainya secara sah.
2. Minta tim cloud menonaktifkan kunci baru op_9 dan mencabut sesinya di **kedua** akun, setelah dikonfirmasi lewat jalur lain.
3. Lindungi pencatatan: jejak tingkat organisasi yang tidak dapat dihentikan dari akun anggota, tujuan log di akun terpisah.
4. uji-lama publik dan tanpa pemilik. Cari pemiliknya, ambil salinan bila perlu, lalu tutup.

aset-web publik karena memang halaman web. Enkripsinya tetap dapat ditinjau, tetapi bukan prioritas.

## Alert yang layak selalu ada

Penghentian atau perubahan jejak audit, kebijakan bucket menjadi publik, pembuatan kunci akses, pemakaian root, dan penjadwalan penghapusan kunci enkripsi. Pembacaan objek dicatat penuh hanya untuk data rahasia, karena volumenya menentukan biaya.

## Tanggung jawab bersama

Penyedia mengamankan infrastruktur layanan. Kebijakan bucket, kunci akses, klasifikasi, dan pencatatan adalah tanggung jawab kampus ([AWS Shared Responsibility Model](https://aws.amazon.com/compliance/shared-responsibility-model/)).

## Set varian

svc-rilis menjadwalkan penghapusan kunci KMS lalu memasang kebijakan pada role. Penghapusan kunci memiliki masa tunggu; hubungi pemilik **sekarang** karena data yang dienkripsi dengan kunci itu tidak dapat dibuka lagi setelah kunci terhapus.

## Jawaban lain yang tetap sah

Mendahulukan pencabutan kunci op_9 sebelum menutup bucket sah bila keduanya tidak dapat dikerjakan bersamaan dan akses anonim hanya satu objek. Tulis pertimbangannya.
