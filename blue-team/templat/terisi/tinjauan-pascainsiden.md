<!-- Contoh terisi. Data sintetis: BT-E1, set contoh. -->
# Tinjauan pascainsiden — Folder tugas dapat dibuka tanpa login

> Tinjauan ini mencari kondisi yang memungkinkan kejadian, bukan orang yang bersalah.

| Kolom | Isi |
|---|---|
| Tanggal tinjauan dan peserta | 15 Mei 2026; koordinator, pemilik layanan, penyelidik |
| Ringkasan | Folder tugas pada penyimpanan cloud berstatus publik sejak sehari sebelum laporan. Akses dicabut 20 menit setelah laporan diterima. |

## Interval penting
| Interval | Lama | Dari – sampai (bukti) |
|---|---|---|
| Laporan ke verifikasi | 7 menit | 10.00 – 10.07 WIB (I301, I302) |
| Laporan ke pernyataan insiden | 12 menit | 10.00 – 10.12 WIB (I301, I303) |
| Laporan ke akses dicabut | 20 menit | 10.00 – 10.20 WIB (I301, I304) |
| Jarak dua pembaruan manajemen | 47 menit | 10.15 – 11.02 WIB (U301, U302) |
| Mulai terbuka ke laporan | Sekitar sehari; jam tepatnya tidak diketahui | I302 |

## Yang berjalan baik
- Laporan diverifikasi sebelum insiden dinyatakan.
- Pemilik layanan sendiri yang memutuskan pencabutan akses.

## Kondisi yang berperan
| Kondisi | Bukti | Mengapa masuk akal pada saat itu |
|---|---|---|
| Tidak ada alert saat folder menjadi publik | Diketahui dari laporan pengguna (I301) | Perubahan izin dianggap urusan pemilik folder |
| Peran komunikasi kosong | peran.csv | Belum pernah dibutuhkan |
| Koordinator merangkap pencatat | peran.csv | Tim kecil |

## Yang belum terjawab
- Siapa yang membaca folder selama terbuka.
- Bagaimana setelan berubah menjadi publik.

## Perbaikan
| Tindakan | Jenis | Pemilik | Tenggat | Bukti selesai |
|---|---|---|---|---|
| Alert ketika folder internal menjadi publik | Deteksi | Tim deteksi | 29 Mei 2026 | Uji dengan folder dummy memicu alert |
| Setelan bawaan menolak akses publik | Cegah | Unit TI Infrastruktur | 5 Juni 2026 | Percobaan membuka folder dummy ditolak |
| Tunjuk peran komunikasi dan pengganti | Respons | Koordinator | 22 Mei 2026 | Daftar peran terisi dan diuji di simulasi |

## Pemeriksaan ulang
12 Juni 2026 oleh pemilik risiko, yang tidak mengerjakan perbaikan.
