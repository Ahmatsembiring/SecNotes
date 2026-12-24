# BT-D3 — Berburu dengan indikator yang bisa kedaluwarsa

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Komunitas berbagi informasi keamanan antar kampus (fiktif) mengirim daftar domain. Atasan meminta semua host yang cocok segera "dibersihkan". Anda memegang riwayat DNS tujuh hari dan konteks host.

## Pertanyaan yang harus dijawab

Host mana yang benar-benar perlu ditinjau, dan indikator mana yang sudah tidak layak dipakai?

## Batas kewenangan

- Analisis hanya pada log historis. Jangan menghubungi, memindai, atau membuka domain dalam daftar.
- Isolasi host memerlukan persetujuan pemilik; hasil hunting adalah rekomendasi.

## Waktu dan alat

- Membaca bahan: sekitar 15 menit. Mengerjakan: sekitar 80 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, SQLite (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026.

## Berkas

| Berkas | Isi |
|---|---|
| `riwayat.csv` | Pertanyaan DNS dari host kampus selama beberapa hari. Domain fiktif. |
| `indikator.csv` | Indikator dari komunitas berbagi informasi fiktif. |
| `host.csv` | Pemilik dan fungsi host. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
