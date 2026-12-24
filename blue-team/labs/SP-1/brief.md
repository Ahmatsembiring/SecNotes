# SP-1 — Analis SOC: satu hari alert menjadi kasus

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Anda menjadi analis senior pada shift siang. Tim pagi menangani puluhan alert dan menutup sebagian besar. Koordinator meminta Anda mengubah daftar itu menjadi kasus dan memeriksa mutu penutupannya.

## Pertanyaan yang harus dijawab

Dari puluhan alert, berapa kasus yang sebenarnya ada, dan alert mana yang ditutup tanpa dasar?

## Batas kewenangan

- Tinjauan mutu menilai proses, bukan mempermalukan orang. Data sengaja tidak memuat nama analis.
- Membuka ulang tiket boleh Anda lakukan; tindakan pada akun dan host tetap lewat pemilik.

## Waktu dan alat

- Membaca bahan: sekitar 20 menit. Mengerjakan: sekitar 180 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Python 3, SQLite, Editor Markdown (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. Belum pernah dinilai oleh peninjau manusia.

## Berkas

| Berkas | Isi |
|---|---|
| `alert.csv` | Seluruh alert beserta penanganannya. |
| `kasus-lama.csv` | Kasus dari hari sebelumnya. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
