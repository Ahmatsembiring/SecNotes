# BT-D4 — Dua sensor, satu perubahan resmi

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Rilis terjadwal berlangsung malam ini. EDR dan NDR sama-sama membuat alert, dan pemantau integritas mencatat beberapa berkas berubah. Tim rilis menjawab, "Semua itu dari kami." Anda diminta memeriksa pernyataan itu.

## Pertanyaan yang harus dijawab

Mengapa EDR dan NDR berbeda pendapat, dan perubahan berkas mana yang tidak dijelaskan rilis resmi?

## Batas kewenangan

- Jangan membuka atau menjalankan berkas yang berubah. Bekerja dengan path, hash, dan waktu.
- Keputusan mengembalikan rilis berada pada pemilik layanan.

## Waktu dan alat

- Membaca bahan: sekitar 15 menit. Mengerjakan: sekitar 75 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, PowerShell atau sha256sum (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026.

## Berkas

| Berkas | Isi |
|---|---|
| `edr.csv` | Alert dari agen pada host. |
| `ndr.csv` | Alert dari sensor jaringan. |
| `fim.csv` | Catatan pemantau integritas berkas (FIM). |
| `manifest-rilis.csv` | Hash berkas yang disetujui pada rilis hari itu. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
