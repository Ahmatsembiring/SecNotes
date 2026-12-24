<!-- Contoh terisi. Data sintetis: BT-E3, set contoh. -->
# Rencana pemulihan — Data KRS

| Kolom | Isi |
|---|---|
| Pemilik layanan dan penyetuju | Bagian Akademik |
| Target RPO / RTO | 60 menit / 120 menit — titik akhir RTO: tervalidasi |
| Salinan yang dipakai dan umurnya | 08.30 WIB (01.30 UTC), 30 menit sebelum gangguan 09.00 WIB |
| Tempat pemulihan | Folder baru `pulih-01`, bukan sistem asli |

## Syarat sebelum mulai
- [ ] Penyebab ditangani — belum tercatat pada data latihan
- [x] Keadaan sekarang disimpan
- [x] Pemilik menyetujui salinan yang dipakai (anggapan latihan)

## Langkah
| No | Tindakan | Pelaksana | Uji keberhasilan |
|---|---|---|---|
| 1 | Salin cadangan ke folder baru | Unit TI Infrastruktur | Hash salinan sama |
| 2 | Bandingkan jumlah dan isi per krs_id | Unit TI Aplikasi | Laporan perbandingan |
| 3 | Bekukan pengubahan baris yang berbeda | Bagian Akademik | Baris ditandai |
| 4 | Validasi alur lihat dan ubah KRS | Bagian Akademik | Tiga contoh berhasil |

## Perbandingan data
| Ukuran | Sumber | Hasil pulih | Selisih |
|---|---|---|---|
| Jumlah baris | 15 | 14 | 1 hilang |
| Baris dengan isi sama | — | 12 | 2 berisi versi lama |

## Data yang berbeda atau hilang
| ID | Keadaan | Usulan | Persetujuan |
|---|---|---|---|
| K3015 | Tidak ada pada hasil pulih | Masukkan ulang dari log perubahan | [Bagian Akademik] |
| K3004 | 15 SKS; sumber terakhir 16 | Konfirmasi pilihan mahasiswa | [Bagian Akademik] |
| K3008 | 15 SKS; sumber terakhir 16 | Konfirmasi pilihan mahasiswa | [Bagian Akademik] |

## Validasi pemilik
Layanan menyala 09.50 WIB dan tervalidasi 10.20 WIB. RPO aktual 30 menit. RTO aktual 80 menit sampai tervalidasi. Keduanya memenuhi target.

## Langkah mundur
Bila validasi gagal, arahkan kembali ke halaman pemeliharaan; hasil pulih tidak menggantikan data mana pun. Pemutus: Bagian Akademik.

## Pemantauan sesudahnya
Galat penyimpanan KRS dan laporan pusat bantuan selama tiga hari. Pemilik: Unit TI Aplikasi.
