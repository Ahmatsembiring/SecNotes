# BT-F3 — Pipeline yang berhenti sebelum mengirim

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Analis menghabiskan pagi menyalin alert ke tiket. Tim meminta otomasi. Koordinator setuju dengan satu syarat: pipeline boleh membuat **draf**, tidak boleh mengirim tiket atau menonaktifkan akun.

## Pertanyaan yang harus dijawab

Bagaimana mengubah antrean kejadian menjadi draf tiket tanpa menyembunyikan data rusak dan tanpa bertindak sendiri?

## Batas kewenangan

- Pipeline berjalan offline dan hanya menulis dua berkas hasil.
- Jangan menambahkan kode jaringan, kredensial, atau tindakan pada sistem.

## Waktu dan alat

- Membaca bahan: sekitar 15 menit. Mengerjakan: sekitar 90 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Python 3, Tabel di browser (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. pipeline.py dan uji bawaannya dijalankan dengan Python 3.14.7 di Windows 11 dan Python 3.14.4 di WSL2.

## Berkas

| Berkas | Isi |
|---|---|
| `antrean.jsonl` | JSON Lines dari beberapa sensor. Sengaja memuat baris rusak dan duplikat. |
| `aset.csv` | Data lokal, tidak ada pencarian ke layanan luar. |
| `pipeline.py` | Validasi, deduplikasi, pengayaan, dan draf tiket. Tidak memiliki kode jaringan. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
