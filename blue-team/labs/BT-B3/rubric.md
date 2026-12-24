# BT-B3 — Rubrik penilaian

Soal objektif diperiksa otomatis. Rubrik ini untuk penilai manusia: teman belajar, asisten, atau dosen. Ambang latihan awal 80 dari 100.

| Kriteria | Poin | Bukti hasil kerja yang baik |
|---|---|---|
| Akurasi bukti | 25 | Pasangan uid dan request_id benar beserta konversi waktunya. |
| Analisis dan alternatif | 20 | Menghubungkan ketidakcocokan dengan letak sensor dan keadaan koneksi. |
| Keputusan dan batas kewenangan | 20 | Mengusulkan data tambahan dari firewall atau load balancer. |
| Reproduksibilitas | 15 | Orang lain dapat memperoleh angka yang sama dari berkas dan langkah yang ditulis. |
| Komunikasi | 10 | Kesimpulan muncul di awal, istilah dijelaskan, dan tindak lanjut memiliki pemilik. |
| Privasi | 10 | Tidak ada data pribadi yang disalin tanpa keperluan; identitas memakai ID. |

## Kesalahan kritis

Hasil kerja harus diperbaiki sebelum lulus, berapa pun skornya, bila:

- bukti dikarang, atau dugaan ditulis sebagai fakta;
- data pribadi terbuka tanpa keperluan;
- tindakan diambil di luar kewenangan pada brief;
- mengklaim mengetahui isi TLS dari rekaman;
- menyebut PCAP latihan sebagai tangkapan nyata.

## Materi pengulangan

- [B3 — Jaringan, Wireshark, dan Zeek](../../02-telemetri/b3-jaringan-wireshark-dan-zeek.md)
- [Panduan Wireshark dan Zeek](../../07-panduan-alat/wireshark-dan-zeek.md)

## Mencoba kembali

Pindah ke set `varian`. Strukturnya sama, tetapi isi dan jawabannya berbeda.
