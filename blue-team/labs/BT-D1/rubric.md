# BT-D1 — Rubrik penilaian

Soal objektif diperiksa otomatis. Rubrik ini untuk penilai manusia: teman belajar, asisten, atau dosen. Ambang latihan awal 80 dari 100.

| Kriteria | Poin | Bukti hasil kerja yang baik |
|---|---|---|
| Akurasi bukti | 25 | Kejadian yang ditandai kedua versi dan regresinya tepat. |
| Analisis dan alternatif | 20 | Membedakan regresi dari celah cakupan yang sudah ada sejak v1. |
| Keputusan dan batas kewenangan | 20 | Rencana rilis dan rollback memiliki pemutus serta pemicu. |
| Reproduksibilitas | 15 | Aturan, fixture, dan perintah uji disertakan sehingga orang lain mendapat hasil sama. |
| Komunikasi | 10 | Kesimpulan muncul di awal, istilah dijelaskan, dan tindak lanjut memiliki pemilik. |
| Privasi | 10 | Tidak ada data pribadi yang disalin tanpa keperluan; identitas memakai ID. |

## Kesalahan kritis

Hasil kerja harus diperbaiki sebelum lulus, berapa pun skornya, bila:

- bukti dikarang, atau dugaan ditulis sebagai fakta;
- data pribadi terbuka tanpa keperluan;
- tindakan diambil di luar kewenangan pada brief;
- mengubah label agar metrik membaik.

## Materi pengulangan

- [D1 — Rekayasa deteksi](../../04-deteksi/d1-rekayasa-deteksi.md)
- [Panduan Sigma](../../07-panduan-alat/sigma-dan-sqlite.md)

## Mencoba kembali

Pindah ke set `varian`. Strukturnya sama, tetapi isi dan jawabannya berbeda.
