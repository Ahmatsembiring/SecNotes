# SP-2 — Detection engineer: merawat portofolio aturan

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Anda mewarisi portofolio aturan dari tim yang sudah bubar. Pimpinan bertanya berapa persen ATT&CK yang "tertutup". Sebelum menjawab, Anda memeriksa apakah aturan-aturan itu masih hidup.

## Pertanyaan yang harus dijawab

Aturan mana yang diperbaiki, diuji, atau dipensiunkan lebih dulu?

## Batas kewenangan

- Perubahan pada aturan produksi melalui tinjauan rekan dan pemilik aturan.
- Pemetaan ATT&CK dipakai untuk membahas perilaku yang teramati, bukan sebagai skor keamanan.

## Waktu dan alat

- Membaca bahan: sekitar 20 menit. Mengerjakan: sekitar 210 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: SQLite, sigma-cli (opsional), Git (opsional).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. Belum pernah dinilai oleh peninjau manusia.

## Berkas

| Berkas | Isi |
|---|---|
| `aturan.csv` | Kinerja 90 hari terakhir. |
| `sumber.csv` | Keadaan sumber log. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
