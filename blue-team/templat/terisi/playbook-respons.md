<!-- Contoh terisi. Berdasarkan simulasi BT-E1, set contoh. Batas waktu adalah usulan latihan. -->
# Playbook — Folder cloud dapat dibuka tanpa login

| Kolom | Isi |
|---|---|
| Versi, pemilik, tanggal uji terakhir | 0.1; Unit TI Infrastruktur; belum diuji |
| Dipakai bila | Pengujian dari luar atau setelan membuktikan data internal dapat dibaca publik |
| Tidak dipakai bila | Folder memang diklasifikasikan publik dan pemilik mengonfirmasi |

## Peran
| Peran | Orang utama | Pengganti |
|---|---|---|
| Koordinator insiden | p_21 | [harus ditunjuk] |
| Pemilik layanan | p_22 | [harus ditunjuk] |
| Penyelidik teknis | p_23 | [harus ditunjuk] |
| Komunikasi | **Kosong pada data contoh** | [harus ditunjuk] |
| Pencatat | p_21 | Sebaiknya bukan koordinator |

## Langkah
| No | Tindakan | Pelaksana | Pemutus | Bukti selesai | Batas waktu |
|---|---|---|---|---|---|
| 1 | Verifikasi setelan dan klasifikasi data | Penyelidik | — | Ekspor setelan | 15 menit |
| 2 | Simpan setelan dan log akses sebelum mengubah | Penyelidik | — | Hash ekspor | 20 menit |
| 3 | Nyatakan insiden dan tingkatnya | Koordinator | Koordinator | Log keputusan | 20 menit |
| 4 | Cabut akses publik | Pemilik layanan | Pemilik layanan | Pengujian dari luar ditolak | 30 menit |
| 5 | Periksa siapa yang membaca | Penyelidik | — | Daftar akses atau celah log | 4 jam |
| 6 | Serahkan fakta untuk keputusan pemberitahuan | Koordinator | Bagian hukum | Keputusan tertulis | Menurut ketentuan |

## Bukti yang diamankan lebih dulu
- Setelan izin sebelum diubah.
- Log akses objek sejak akses publik dibuka. Bila tidak aktif, tulis sebagai celah.

## Komunikasi
| Penerima | Kapan | Isi minimum |
|---|---|---|
| Manajemen | Saat dinyatakan dan setelah akses dicabut | Dampak, tindakan, yang belum diketahui |
| Pelapor | Setelah verifikasi | Terima kasih dan langkah yang diperlukan |

## Kriteria penutupan
- Akses publik ditolak pada pengujian dari luar.
- Rentang keterbukaan dan pembaca diketahui, atau batasnya dinyatakan.
- Pemilik perubahan setelan ditemukan dan pencegahannya ditugaskan.

## Langkah mundur
Bila pencabutan memutus layanan sah, beri akses kepada grup tertentu, bukan membuka kembali untuk publik.
