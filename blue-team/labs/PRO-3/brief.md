# PRO-3 — Gangguan lintas web, API, dan Android

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Portal menampilkan kesalahan, aplikasi Android macet, dan setiap tim menunjuk tim lain. Empat sumber log tersedia dengan zona waktu berbeda, sebagian terkirim dua kali, dan log backend baru masuk belakangan.

## Pertanyaan yang harus dijawab

Apa yang terjadi, di mana mulainya, dan apa yang harus disetujui pemilik layanan sebelum pemulihan?

## Batas kewenangan

- Rekomendasi pemulihan memerlukan persetujuan pemilik layanan; tulis siapa dan apa yang disetujui.
- Penyebab hanya boleh ditulis sebagai "terkonfirmasi" bila ada bukti yang menyingkirkan alternatifnya.

## Waktu dan alat

- Membaca bahan: sekitar 25 menit. Mengerjakan: sekitar 240 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Python 3, Tabel di browser, Editor Markdown (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. Belum pernah dinilai oleh peninjau manusia.

## Berkas

| Berkas | Isi |
|---|---|
| `android.csv` | Waktu lokal perangkat. |
| `web.csv` | Permintaan portal ke API, waktu WIB. |
| `gateway.jsonl` | Pengiriman dapat berulang dengan log_id sama. |
| `backend.csv` | Sumber ini terlambat masuk. |
| `perubahan.csv` | Perubahan pada hari itu. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
