# BT-001 — Portal tidak dapat dibuka pukul 09.00

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Anda analis shift pagi di SOC Kampus Arunika. Tiket **TKT-0512-01** masuk dari meja layanan:

> Mahasiswa melaporkan portal tidak dapat dibuka pada 09.00 WIB. Apakah semua layanan terdampak?

Tim aplikasi mengirim potongan log portal dan API. Seseorang di grup obrolan sudah menulis "sepertinya kita diserang". Tugas Anda memisahkan apa yang tercatat dari apa yang diperkirakan.

Pada set utama, laporan pukul 09.00 WIB setara dengan 02.00 UTC.

## Pertanyaan yang harus dijawab

Mahasiswa melaporkan portal tidak dapat dibuka pada 09.00 WIB. Apakah semua layanan terdampak?

## Batas kewenangan

- Anda boleh membaca log, menghitung, dan menulis catatan eskalasi.
- Anda tidak boleh memulai ulang layanan, memblokir pengguna, atau mengumumkan insiden. Keputusan itu milik pemilik portal dan koordinator insiden.

## Waktu dan alat

- Membaca bahan: sekitar 10 menit. Mengerjakan: sekitar 45 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, Python atau PowerShell (tanpa instalasi).
- Status uji: tabel web, periksa.py, serta cuplikan Python dan PowerShell pada walkthrough dijalankan di Windows 11 pada 24 Desember 2026.

## Berkas

| Berkas | Isi |
|---|---|
| `events.csv` | Satu baris mewakili satu pengiriman log. Kejadian yang sama bisa terkirim lebih dari sekali. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
