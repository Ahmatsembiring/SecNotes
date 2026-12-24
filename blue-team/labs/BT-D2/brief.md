# BT-D2 — Harga sebuah ambang batas

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Kepala SOC ingin menurunkan ambang skor dari 70 ke 50 agar "tidak ada yang lolos". Tim memiliki kapasitas triase delapan jam per hari untuk jenis alert ini (asumsi latihan). Anda diminta menunjukkan akibatnya dengan angka.

## Pertanyaan yang harus dijawab

Bila ambang skor diturunkan, berapa kasus tambahan yang tertangkap dan berapa jam analis yang terpakai?

## Batas kewenangan

- Rekomendasi ambang diputuskan kepala SOC bersama pemilik risiko.
- Label adalah data latihan. Jangan memakai skor ini untuk menilai orang.

## Waktu dan alat

- Membaca bahan: sekitar 15 menit. Mengerjakan: sekitar 75 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, Python 3 (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026.

## Berkas

| Berkas | Isi |
|---|---|
| `skor.csv` | Kejadian latihan dengan skor aturan, label hasil tinjauan, dan waktu triase yang diperkirakan. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
