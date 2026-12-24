# BT-D1 — Aturan baru yang melupakan kasus lama

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Aturan versi 1 berbunyi setiap kali anggota ditambahkan ke grup istimewa, termasuk saat perubahan sah. Seorang analis mengusulkan versi 2: jangan bunyi bila nomor perubahan terisi. Jumlah alert turun. Anda diminta menguji sebelum aturan itu dipakai.

## Pertanyaan yang harus dijawab

Apakah versi 2 lebih baik daripada versi 1, atau hanya lebih sunyi?

## Batas kewenangan

- Uji hanya pada fixture. Jangan memasang aturan pada SIEM kampus.
- Label ditetapkan pemilik direktori. Bila Anda tidak setuju dengan label, catat; jangan mengubahnya agar angka membaik.

## Waktu dan alat

- Membaca bahan: sekitar 15 menit. Mengerjakan: sekitar 90 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, SQLite, sigma-cli (opsional) (opsional).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. Kedua aturan dikonversi dengan sigma-cli 4.2.0 (backend sqlite 2.3.0), lalu kuerinya dijalankan pada fixture.csv dengan SQLite 3.53.4.

## Berkas

| Berkas | Isi |
|---|---|
| `fixture.csv` | Kejadian uji dengan label harapan. Kolom kasus menjelaskan alasan tiap baris dibuat. |
| `aturan-v1.yml` | Aturan Sigma yang sekarang berjalan. |
| `aturan-v2.yml` | Usulan untuk mengurangi alert. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
