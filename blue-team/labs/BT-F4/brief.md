# BT-F4 — Berapa orang untuk menjaga kampus?

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Rektorat menyediakan dana untuk SOC kecil dan bertanya, "Cukup atau tidak?" Anda memegang perkiraan beban kerja, kapasitas, volume log, dan biaya. Semua angka adalah asumsi yang harus Anda buka kepada pimpinan.

## Pertanyaan yang harus dijawab

Dengan asumsi yang terbuka, apakah kapasitas dan anggaran cukup, dan apa yang dikorbankan bila tidak?

## Batas kewenangan

- Anda menyajikan pilihan dan akibatnya. Pimpinan memutuskan anggaran dan menerima risiko.
- Retensi data pribadi ditetapkan bersama bagian hukum dan pemilik data.

## Waktu dan alat

- Membaca bahan: sekitar 18 menit. Mengerjakan: sekitar 90 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, Spreadsheet (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. Seluruh angka biaya dan beban adalah asumsi latihan.

## Berkas

| Berkas | Isi |
|---|---|
| `beban.csv` | Perkiraan pekerjaan SOC per bulan. |
| `tim.csv` | Orang yang tersedia. |
| `log.csv` | Usulan retensi per sumber. |
| `biaya.csv` | Asumsi biaya dalam juta rupiah per bulan. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
