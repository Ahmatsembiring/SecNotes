# BT-F1 — Hak cloud yang tidak pernah dipakai

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Audit tahunan meminta role cadangan mengikuti hak minimum. Tim cloud khawatir pencabutan izin menghentikan backup malam. Anda memegang satu hari peristiwa cloud dan daftar izin role tersebut.

## Pertanyaan yang harus dijawab

Izin mana yang dapat dicabut tanpa menghentikan pekerjaan, dan peristiwa mana yang perlu dijelaskan pemilik akun?

## Batas kewenangan

- Tidak ada akses ke akun cloud nyata. Seluruh ARN memakai nomor akun 000000000000.
- Perubahan kebijakan IAM dilakukan tim cloud setelah pemilik backup setuju.

## Waktu dan alat

- Membaca bahan: sekitar 18 menit. Mengerjakan: sekitar 80 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, jq (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. Data meniru nama field CloudTrail; tidak ada akun cloud yang dipakai.

## Berkas

| Berkas | Isi |
|---|---|
| `peristiwa.jsonl` | Nama field mengikuti CloudTrail. Akun, ARN, dan sumber daya fiktif. |
| `izin.csv` | Izin yang diberikan kepada role arunika-cadangan. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
