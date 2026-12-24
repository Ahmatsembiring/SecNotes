# BT-E2 — Bukti yang berubah di tengah jalan

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Tiga bukti dari insiden latihan sampai di ruang analisis. Petugas pertama sudah mencatat hash saat pengumpulan. Anda memeriksa apakah salinan yang diterima masih sama dan apakah perpindahannya tercatat.

## Pertanyaan yang harus dijawab

Salinan mana yang masih dapat dipercaya, dan di mana rantai penguasaan terputus?

## Batas kewenangan

- Bekerja hanya pada salinan. Berkas asli tidak dibuka.
- Anda melaporkan ketidakcocokan. Keputusan memakai atau menolak bukti ada pada koordinator dan bagian hukum.

## Waktu dan alat

- Membaca bahan: sekitar 15 menit. Mengerjakan: sekitar 75 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: PowerShell atau sha256sum, Tabel di browser (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. Get-FileHash (Windows PowerShell 5.1) dan sha256sum dijalankan pada ketiga berkas bukti.

## Berkas

| Berkas | Isi |
|---|---|
| `bukti-portal.log` | Salinan kerja. Hitung sendiri hash-nya. |
| `bukti-akun.txt` | Salinan kerja. Hitung sendiri hash-nya. |
| `bukti-catatan.txt` | Salinan kerja. Hitung sendiri hash-nya. |
| `manifest.csv` | Hash yang dicatat petugas saat bukti dikumpulkan. |
| `pemeriksaan.csv` | Hash salinan yang Anda unduh, dihitung oleh pembuat lab dari berkas yang sama. |
| `penguasaan.csv` | Setiap perpindahan bukti. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
