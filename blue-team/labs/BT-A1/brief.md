# BT-A1 — Peta aset dan ketergantungan kampus

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Anda analis baru di Kampus Arunika. Minggu lalu direktori pengguna terganggu dan empat unit saling menunggu karena tidak ada yang tahu siapa yang boleh mengambil keputusan. Koordinator SOC meminta peta aset sebelum shift malam dimulai.

## Pertanyaan yang harus dijawab

Bila satu komponen berhenti, layanan mana yang ikut terdampak dan siapa yang harus dihubungi?

## Batas kewenangan

- Anda boleh menganalisis daftar dan mengusulkan pemilik.
- Penetapan pemilik, RTO, dan tingkat risiko diputuskan pimpinan unit, bukan analis.

## Waktu dan alat

- Membaca bahan: sekitar 10 menit. Mengerjakan: sekitar 50 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, Spreadsheet (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026.

## Berkas

| Berkas | Isi |
|---|---|
| `aset.csv` | Satu baris per aset: pemilik, nilai kebutuhan CIA, jumlah pengguna, dan target waktu pulih. |
| `ketergantungan.csv` | Aset pada kolom asset_id membutuhkan aset pada kolom bergantung_pada. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
