# BT-C1 — Parser yang jujur tentang baris rusak

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Dashboard login terlihat lebih sepi dari biasanya. Tim aplikasi mengatakan volume log mereka normal. Anda memeriksa parser yang menghubungkan keduanya: apakah ada baris yang dibuang tanpa pemberitahuan?

## Pertanyaan yang harus dijawab

Berapa banyak log yang benar-benar dapat dianalisis, dan mengapa sisanya ditolak?

## Batas kewenangan

- Jalankan parser hanya pada salinan data latihan.
- Anda mengusulkan perubahan format; tim aplikasi yang mengubah kodenya.

## Waktu dan alat

- Membaca bahan: sekitar 15 menit. Mengerjakan: sekitar 75 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, Python 3 (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. parser.py dijalankan dengan Python 3.14.7 di Windows 11; keluarannya sama dengan hasil.csv.

## Berkas

| Berkas | Isi |
|---|---|
| `mentah.log` | Baris sebagaimana diterima kolektor: waktu terima, tanda \|, lalu isi log aplikasi. |
| `hasil.csv` | Satu baris per baris mentah, termasuk yang ditolak. |
| `parser.py` | Parser pustaka standar Python yang menghasilkan hasil.csv. Baca dulu sebelum menjalankan. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
