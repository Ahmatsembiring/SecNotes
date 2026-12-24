# BT-C3 — Lima tiket dan satu analis

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Shift Anda baru mulai. Ada lima tiket terbuka dan satu analis, yaitu Anda. Shift sebelumnya meninggalkan bukti tetapi tidak sempat menulis urutan kerja. Skor awal dihitung dari severity dikali kekritisan aset.

## Pertanyaan yang harus dijawab

Tiket mana yang dikerjakan lebih dulu, dan apa yang harus diketahui shift berikutnya?

## Batas kewenangan

- Anda boleh mengubah prioritas kerja dan meminta eskalasi.
- Menonaktifkan akun, memblokir akses, dan mengembalikan perubahan memerlukan persetujuan pemilik layanan.

## Waktu dan alat

- Membaca bahan: sekitar 12 menit. Mengerjakan: sekitar 70 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026.

## Berkas

| Berkas | Isi |
|---|---|
| `tiket.csv` | Lima tiket terbuka pada awal shift. |
| `aset.csv` | Kekritisan aset menurut pemilik layanan. |
| `bukti.csv` | Bukti yang dilampirkan shift sebelumnya. |
| `perubahan.csv` | Perubahan pada hari yang sama. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
