# BT-E3 — Backup berhasil, data belum tentu kembali

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Basis data KRS terganggu di tengah masa pengisian. Tim memulihkan dari backup dan mengumumkan "sudah kembali normal". Pemilik layanan meminta Anda memeriksa kelengkapan data dan hasil terhadap target.

## Pertanyaan yang harus dijawab

Apakah hasil pemulihan lengkap dan memenuhi target waktu yang disepakati?

## Batas kewenangan

- Pulihkan hanya ke folder baru pada komputer Anda. Jangan menimpa berkas apa pun.
- Membuka layanan kembali dan menghubungi mahasiswa diputuskan Bagian Akademik.

## Waktu dan alat

- Membaca bahan: sekitar 15 menit. Mengerjakan: sekitar 80 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Python 3, Tabel di browser (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. pulihkan.py dijalankan dengan Python 3.14.7 di Windows 11; hanya menulis ke folder baru.

## Berkas

| Berkas | Isi |
|---|---|
| `sumber.csv` | Direkonstruksi dari log transaksi untuk latihan. |
| `cadangan.csv` | Data yang benar-benar ada pada backup. |
| `linimasa.csv` | Satu baris berisi target dan kejadian. |
| `pulihkan.py` | Memulihkan cadangan.csv ke folder baru lalu membandingkannya dengan sumber.csv. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
