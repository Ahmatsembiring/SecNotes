# SP-4 — Cloud security analyst: tiga akun, satu jejak

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Kampus memakai beberapa akun cloud. Tinjauan bulanan menemukan bucket publik, dan jejak audit salah satu akun sempat berhenti. Anda diminta menjelaskan apa yang terjadi dan apa yang harus diperbaiki.

## Pertanyaan yang harus dijawab

Peristiwa mana yang mengurangi kemampuan melihat, dan konfigurasi mana yang membuka data?

## Batas kewenangan

- Tidak ada akses ke akun nyata; semua nomor akun fiktif.
- Penutupan akses dan pencabutan kunci dilakukan tim cloud dengan persetujuan pemilik data.

## Waktu dan alat

- Membaca bahan: sekitar 25 menit. Mengerjakan: sekitar 210 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: jq, Python 3, Editor Markdown (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. Belum pernah dinilai oleh peninjau manusia. Data meniru nama field CloudTrail; tidak ada akun cloud yang dipakai.

## Berkas

| Berkas | Isi |
|---|---|
| `peristiwa.jsonl` | Jejak audit gabungan. Nomor akun dan ARN fiktif. |
| `konfigurasi.csv` | Keadaan sumber daya pada saat tinjauan. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
