# BT-E4 — Delapan perbaikan, satu jendela perubahan

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Jendela perubahan malam ini hanya cukup untuk dua perbaikan. Daftar advisori lebih panjang dari itu. Tim infrastruktur mengurutkan berdasarkan CVSS; Anda diminta memeriksa apakah urutannya tepat.

## Pertanyaan yang harus dijawab

Perbaikan mana yang didahulukan, dan apa yang terjadi pada perangkat yang belum bisa ditambal?

## Batas kewenangan

- Anda menyusun rekomendasi. Pemasangan dilakukan pemilik sistem lewat proses perubahan.
- Penerimaan risiko ditandatangani pemilik risiko, bukan analis.

## Waktu dan alat

- Membaca bahan: sekitar 15 menit. Mengerjakan: sekitar 75 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, SQLite (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026.

## Berkas

| Berkas | Isi |
|---|---|
| `inventaris.csv` | Perangkat lunak fiktif pada host kampus. |
| `advisori.csv` | Advisori fiktif. ID ADV bukan CVE nyata. |
| `pengecualian.csv` | Item yang diizinkan menunda perbaikan. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
