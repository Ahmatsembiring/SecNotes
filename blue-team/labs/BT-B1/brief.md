# BT-B1 — Laboratorium komputer melambat pukul 14.00

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Asisten laboratorium melapor: "Komputer praktikum mendadak lambat sekitar pukul 14.00." Pada layar mahasiswa tidak ada program aneh. Tim endpoint mengirim ekspor pembuatan proses dari satu komputer dan kalender perubahan.

## Pertanyaan yang harus dijawab

Proses apa yang berjalan pada jam keluhan, siapa induknya, dan apakah perubahan terjadwal menjelaskannya?

## Batas kewenangan

- Hanya baca data. Jangan menghentikan proses atau tugas terjadwal.
- Pertanyaan tentang isi skrip diajukan kepada pemilik perubahan.

## Waktu dan alat

- Membaca bahan: sekitar 15 menit. Mengerjakan: sekitar 60 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, PowerShell (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. Data berupa CSV, bukan EVTX; pembacaan EVTX dilatih di panduan Event Viewer.

## Berkas

| Berkas | Isi |
|---|---|
| `proses.csv` | Gabungan event 4688 (audit Windows) dan Sysmon Event ID 1 dari komputer laboratorium. |
| `perubahan.csv` | Perubahan yang disetujui pada minggu yang sama. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
