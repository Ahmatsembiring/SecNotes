---
description: "Kasus publik: gangguan basis data GitLab.com 31 Januari 2017, backup yang gagal diam-diam, dan pelajaran tentang uji pemulihan."
verified: 2026-12-24
related: []
---

# GitLab 2017: backup yang ternyata tidak ada

> **Kasus publik bersumber:** Fakta berasal dari [postmortem GitLab, 10 Februari 2017](https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/). Bagian analisis adalah pendapat penyusun. Ini insiden operasional, bukan serangan.

## Situasi

GitLab.com memakai satu basis data utama dan satu cadangan (*secondary*) untuk peralihan. Malam itu beban basis data naik, dan salinan ke secondary tertinggal lalu berhenti. Tim perlu membangun ulang secondary, yang mensyaratkan direktori datanya kosong.

## Keputusan Anda

Anda memegang dua terminal yang tampilannya hampir sama: satu di basis data utama, satu di secondary. Pukul 23.30 UTC, setelah berjam-jam bekerja, Anda akan menghapus sebuah direktori data.

**Tulis tiga pemeriksaan sebelum menekan Enter.** Pilih yang dapat dilakukan orang lelah.

<details><summary>Bandingkan jawaban Anda

Contoh: (1) tampilkan nama host dan peran basis data, lalu bacakan kepada rekan; (2) pindahkan direktori ke nama lain alih-alih menghapusnya; (3) pastikan ada salinan yang **sudah pernah dipulihkan** dan berapa umurnya. Kedisiplinan pribadi membantu, tetapi rancangan yang membuat kesalahan dapat dibatalkan lebih dapat diandalkan.

</details>

## Kronologi yang dilaporkan (UTC)

| Waktu | Kejadian |
|---|---|
| 31 Jan ±17.20 | Seorang teknisi membuat snapshot LVM basis data produksi untuk mengisi staging. Ini di luar jadwal rutin 24 jam |
| ±19.00 | Beban basis data naik; diduga karena spam. Belakangan diketahui sebagian berasal dari proses penghapusan akun seorang karyawan yang keliru dilaporkan |
| ±23.00 | Replikasi secondary tertinggal lalu gagal; data yang dibutuhkannya sudah dihapus dari utama |
| ±23.30 | Direktori data dihapus pada server **utama**, bukan secondary. Dihentikan setelah satu atau dua detik; sekitar **300 GB** sudah terhapus |
| 1 Feb 17.00 | Basis data dipulihkan tanpa webhook |
| ±18.00 | Pemulihan akhir selesai |

## Mengapa lapisan cadangan tidak menolong

| Lapisan | Keadaan yang dilaporkan |
|---|---|
| Replikasi | Rusak; data secondary sudah dihapus untuk dibangun ulang |
| `pg_dump` harian ke S3 | Bucket kosong. Alat versi 9.2 dipakai terhadap basis data 9.6 dan berhenti dengan kesalahan |
| Email pemberitahuan gagal | Ditolak penerima karena masalah DMARC, sehingga tidak ada yang tahu |
| Snapshot disk Azure | Tidak diaktifkan untuk server basis data |
| Snapshot LVM | Ada, dibuat untuk staging. Yang dipakai kebetulan berumur sekitar enam jam karena dibuat manual sore itu |

Penyalinan dari staging memerlukan sekitar 18 jam karena disk yang lambat.

## Dampak yang dilaporkan

- Layanan tidak tersedia sekitar 18 jam.
- Perubahan basis data sejak 17.20 UTC hilang. Laporan menyebut batas akhir 00.00 UTC pada ringkasan dan 23.30 UTC pada bagian dampak; perbedaan itu ada di dokumen aslinya.
- Perkiraan: sekitar 5.000 proyek, 5.000 komentar, dan 700 akun baru.
- Repositori Git dan wiki tidak hilang karena disimpan terpisah.

## Penyebab dan perbaikan menurut organisasi

GitLab memakai teknik *5 Whys*. Pada ujungnya, prosedur backup tidak diuji karena **tidak ada pemiliknya**. Perbaikan yang disebut antara lain: penanda terminal yang membedakan host, pemantauan backup, snapshot per jam, pengujian pemulihan otomatis, dokumentasi replikasi, dan penunjukan pemilik ketahanan data.

Mereka menyatakan tujuan utamanya bukan melarang teknisi menjalankan perintah tertentu, melainkan membangun lingkungan tempat kesalahan dapat dipulihkan dengan cepat.

## Tidak diungkap atau tidak pasti

- Jumlah pasti data yang hilang; angkanya perkiraan.
- Berapa lama `pg_dump` sudah gagal sebelum ditemukan.

## Analisis penyusun

Bagian ini bukan pernyataan GitLab.

1. **RPO nyata ditentukan kebetulan.** Tanpa snapshot manual pukul 17.20, kehilangan mendekati 24 jam. RPO yang bergantung pada keberuntungan bukan RPO.
2. **Kegagalan yang diam adalah masalah deteksi.** Pantau **keberadaan hasil** (berkas terbaru, ukuran, umur), bukan hanya pesan gagal. Ketiadaan email bisa berarti berhasil atau emailnya hilang.
3. **Kontrol keamanan dapat memutus pemantauan.** Penerapan DMARC tepat, tetapi pengirim internal tidak diikutsertakan dalam inventaris pengirim. Lihat modul [C4](../03-operasi-soc/c4-email-identitas-dan-akses.md).
4. **Laporan tanpa menyalahkan memberi pelajaran.** Laporan ini menjelaskan kondisi: tampilan terminal serupa, dokumentasi kurang, dan kelelahan yang masuk akal.

## Latihan terapan

Untuk Basis Data Akademik (AST-07), rancang alert yang berbunyi bila backup malam **tidak ada**, sekalipun semua email pemberitahuan hilang.

<details><summary>Contoh jawaban

Setiap pukul 05.00 WIB, tugas pada server lain memeriksa tempat backup: ada berkas berumur kurang dari 10 jam, ukurannya minimal 80% dari median tujuh hari, dan hash-nya tercatat. Hasil "berhasil" ditulis ke dashboard. **Tidak adanya tulisan** juga memicu tiket. Setiap bulan satu berkas dipulihkan dan dibandingkan, dengan pemilik yang disebut namanya.

</details>

Berikutnya: [BT-E3](/blue-team/lab/bt-e3) melatih uji pemulihan.
