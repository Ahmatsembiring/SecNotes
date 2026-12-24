# BT-C1 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Buka `mentah.log` set contoh. Baca satu baris dari kiri: waktu kolektor menerima (UTC), tanda `|`, waktu kejadian (+07:00), sumber, lalu pasangan `nama=nilai`.
2. Buka `hasil.csv`. Saring `hasil` = `ditolak`. Muncul baris 5, 9, 13. Alasan tersering: status bukan angka.
3. Cocokkan baris 5 di log mentah. Isinya `status=OK`. Parser mengharapkan angka, sehingga menolaknya. Baris aslinya sah bagi pembuat aplikasi, tetapi tidak sah menurut kontrak data.
4. Kelengkapan: 13 diterima dari 16 baris, 81,25%.
5. Keterlambatan adalah ingest dikurangi kejadian. Median 5 detik. Baris 11 terlambat sekitar 15 menit; median tidak banyak terpengaruh, rata-rata akan melonjak.
6. Baris 15 memiliki waktu kejadian setelah waktu ingest. Log tidak mungkin diterima sebelum terjadi. Kemungkinan jam pengirim terlalu cepat.

## Menjalankan parser

Simpan `mentah.log` dan `parser.py` di satu folder kosong. Di PowerShell atau terminal Linux:

```text
python parser.py mentah.log hasil-saya.csv
```

Keluaran untuk set contoh:

```text
16 baris dibaca, 13 diterima, 3 ditolak
```

Bandingkan `hasil-saya.csv` dengan `hasil.csv`. Di PowerShell: `Compare-Object (Get-Content hasil.csv) (Get-Content hasil-saya.csv)`. Tanpa keluaran berarti sama. Bila `python` tidak dikenal, coba `py` di Windows atau `python3` di Linux.
