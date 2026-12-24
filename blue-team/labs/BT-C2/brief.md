# BT-C2 — Dashboard sepi pukul 09.00

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Pukul 09.00, layar utama SOC lebih sepi dari kemarin. Seorang rekan berkata, "Bagus, tidak ada masalah." Anda memegang ekspor kejadian dua jam terakhir dan kesepakatan jeda wajar tiap sumber.

## Pertanyaan yang harus dijawab

Apakah layanan sehat dan memang sepi, atau ada sumber log yang berhenti mengirim?

## Batas kewenangan

- Bekerja pada ekspor lokal. Jangan mengubah kolektor atau aturan SIEM.
- Pemeriksaan pada server pengirim dilakukan pemilik sumber.

## Waktu dan alat

- Membaca bahan: sekitar 15 menit. Mengerjakan: sekitar 80 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, Python 3, SQLite (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. dasbor.py dan kueri SQL dijalankan dengan Python 3.14.7 dan SQLite 3.53.4.

## Berkas

| Berkas | Isi |
|---|---|
| `ingest.csv` | Kejadian dua jam terakhir yang sudah dinormalkan. |
| `sumber.csv` | Kesepakatan dengan pemilik sumber. |
| `dasbor.py` | Membaca ingest.csv dan sumber.csv lalu menulis dasbor.html tanpa koneksi internet. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
