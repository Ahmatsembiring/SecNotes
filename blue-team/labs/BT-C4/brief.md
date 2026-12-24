# BT-C4 — Email palsu dan akun yang terlupakan

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Dua mahasiswa meneruskan email yang mengatasnamakan kampus. Pada hari yang sama, audit direktori triwulanan selesai diekspor. Koordinator meminta satu laporan: pesan mana yang mencurigakan dan akun mana yang harus ditinjau.

## Pertanyaan yang harus dijawab

Pesan mana yang gagal membuktikan asalnya, dan akun mana yang perlu ditinjau pemiliknya?

## Batas kewenangan

- Jangan membalas pesan, membuka tautan, atau menghubungi domain pengirim.
- Anda memberi rekomendasi. Pemilik akun dan administrator direktori yang memutuskan penonaktifan.

## Waktu dan alat

- Membaca bahan: sekitar 18 menit. Mengerjakan: sekitar 80 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, Editor teks (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026.

## Berkas

| Berkas | Isi |
|---|---|
| `contoh-surat.eml` | Header dan isi satu pesan pada data. Domain fiktif, tanpa lampiran, tanpa tautan aktif. |
| `header.csv` | Ringkasan Authentication-Results yang ditulis server penerima kampus. |
| `akun.csv` | Ekspor direktori pada tanggal audit. |
| `perubahan-admin.csv` | Perubahan hak pada direktori. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
