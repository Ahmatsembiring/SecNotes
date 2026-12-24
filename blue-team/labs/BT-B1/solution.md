# BT-B1 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Berapa catatan pada proses.csv? | 9 | 10 |
| t2 | Catatan mana yang command_line-nya kosong? | P102, P105, P108, P109 | P202, P205, P208, P210 |
| t3 | Dua record_id mana yang menggambarkan pembuatan powershell.exe yang sama? | P104, P105 | P204, P205 |
| t4 | record_id mana saja yang merupakan anak langsung dari powershell.exe? | P106, P107 | P206, P207, P209 |
| t5 | Pukul berapa WIB powershell.exe pertama kali dibuat? | 14:00:31 | 10:00:31 |
| t6 | Berapa program unik (kolom image) yang dijalankan akun SYSTEM? | 4 | 4 |

## Timeline set utama

Pukul 14.00.12 WIB Task Scheduler aktif (P103). Pada 14:00:31 WIB powershell.exe dibuat dan tercatat dua kali (P104, P105). Anak langsungnya P106, P107: msinfo32.exe dan pindai-inventaris.exe dengan opsi `--semua-berkas`.

CHG-0513 berlaku 14.00–14.30 WIB untuk `WS-LAB-*` dengan isi "inventaris aplikasi terjadwal". Waktu, target, dan isi cocok. Pemindaian semua berkas masuk akal sebagai penyebab lambat, tetapi data ini tidak memuat pemakaian CPU atau disk. Hubungan sebab-akibatnya masih dugaan.

## Keterbatasan

- Catatan P102, P105, P108, P109 tidak memiliki baris perintah.
- Proses yang sudah berjalan sebelum ekspor dimulai tidak terlihat.
- Isi `inventaris-aplikasi.ps1` tidak ada di data.

## Contoh balasan

> Pada 14.00.31 WIB komputer WS-LAB-07 menjalankan inventaris aplikasi terjadwal (CHG-0513). Pemindaian seluruh berkas kemungkinan menyebabkan perlambatan, tetapi data kinerja belum tersedia. Tidak ada bukti program tidak sah dalam ekspor ini. Saya meminta pemilik perubahan memindahkan jadwal ke luar jam praktikum dan mengonfirmasi isi skrip. Bila lambat terjadi di luar 14.00–14.30, mohon kabari beserta waktunya.

## Set varian

Proses dimulai 10:00:31 WIB, sedangkan jendela CHG-0520 baru dibuka 11.00 WIB. Target dan isi cocok, waktunya tidak. Kemungkinannya: jadwal salah zona waktu, perubahan dimajukan tanpa pembaruan tiket, atau aktivitas lain yang menyerupai. Ajukan ke pemilik perubahan; jangan menutup tiket sebagai "sesuai jadwal".

## Jawaban lain yang tetap sah

Menghitung powershell sebagai satu kejadian atau dua catatan sama-sama sah selama istilahnya jelas. Soal t3 meminta catatan.
