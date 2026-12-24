# BT-A2 — Perjalanan satu permintaan portal

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Seorang dosen khawatir tim jaringan dapat membaca nilai mahasiswa. Pada saat yang sama, tim aplikasi mengeluh portal terasa lambat. Anda diberi rincian waktu satu permintaan dan daftar fakta yang mungkin tersedia.

## Pertanyaan yang harus dijawab

Saat mahasiswa membuka nilai, fakta apa yang terlihat di jaringan, apa yang hanya diketahui server, dan apa yang tidak tercatat di mana pun?

## Batas kewenangan

- Gunakan hanya data yang disediakan. Jangan menangkap lalu lintas jaringan kampus atau jaringan orang lain.
- Penjelasan kepada dosen tidak boleh menjanjikan hal yang belum diperiksa pada konfigurasi nyata.

## Waktu dan alat

- Membaca bahan: sekitar 12 menit. Mengerjakan: sekitar 50 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026.

## Berkas

| Berkas | Isi |
|---|---|
| `tahap.csv` | Urutan tahap satu permintaan beserta waktu mulai dan selesai relatif terhadap awal. |
| `fakta.csv` | Potongan informasi tentang permintaan yang sama dan siapa yang dapat melihatnya. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
