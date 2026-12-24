# PRO-2 — Deteksi yang terlalu sering berbunyi

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Aturan login gagal menghasilkan begitu banyak alert sehingga analis mulai menutupnya tanpa membaca. Seorang rekan mengusulkan syarat tiga alamat berbeda. Anda diminta membuktikan apakah usulan itu aman, lalu menulis versi Anda sendiri.

## Pertanyaan yang harus dijawab

Dapatkah aturan diperbaiki tanpa melewatkan kasus, dan apakah perbaikannya bertahan pada data yang belum pernah dilihat?

## Batas kewenangan

- Aturan diuji hanya pada berkas lokal.
- Bekukan v3 sebelum membuka `uji.csv`. Bila Anda mengubahnya sesudah melihat hasil uji, tuliskan; angka itu tidak lagi menjadi hasil uji yang bersih.
- Perubahan pada SIEM disetujui pemilik deteksi.

## Waktu dan alat

- Membaca bahan: sekitar 20 menit. Mengerjakan: sekitar 210 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Python 3, SQLite, Editor Markdown (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. Belum pernah dinilai oleh peninjau manusia.

## Berkas

| Berkas | Isi |
|---|---|
| `latih.csv` | Jendela 10 menit per akun. Dipakai untuk memahami dan memperbaiki aturan. |
| `uji.csv` | Minggu berikutnya. Buka hanya setelah aturan Anda beku. |
| `aturan-sekarang.txt` | Dua aturan dalam kalimat dan SQL. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
