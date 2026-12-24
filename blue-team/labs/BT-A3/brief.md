# BT-A3 — Inventaris dua host latihan

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Sebelum dua host masuk pemantauan SOC, Anda diminta mencatat keadaannya. Administrator sudah menjalankan inventaris dan memberikan hasil ekspor. Tidak ada akses langsung ke host.

## Pertanyaan yang harus dijawab

Konfigurasi mana pada host Windows dan Linux yang menyimpang dari acuan, dan mana yang perlu ditanyakan dulu?

## Batas kewenangan

- Tugas ini hanya membandingkan dan bertanya. Jangan menonaktifkan akun, menutup port, atau mengubah izin.
- Perintah pada walkthrough boleh dicoba hanya pada komputer Anda sendiri dan hanya untuk membaca.

## Waktu dan alat

- Membaca bahan: sekitar 12 menit. Mengerjakan: sekitar 55 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, PowerShell, Shell Linux (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026.

## Berkas

| Berkas | Isi |
|---|---|
| `inventaris.csv` | Nilai yang ditemukan pada dua host dibandingkan dengan acuan yang disetujui. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
