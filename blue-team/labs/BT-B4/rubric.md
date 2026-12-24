# BT-B4 — Rubrik penilaian

Soal objektif diperiksa otomatis. Rubrik ini untuk penilai manusia: teman belajar, asisten, atau dosen. Ambang latihan awal 80 dari 100.

| Kriteria | Poin | Bukti hasil kerja yang baik |
|---|---|---|
| Akurasi bukti | 25 | Jejak request_id di tiga sumber benar dan memakai satu zona waktu. |
| Analisis dan alternatif | 20 | Memisahkan tiga jenis kegagalan, bukan satu penyebab umum. |
| Keputusan dan batas kewenangan | 20 | Menyerahkan pencabutan token kepada pemilik. |
| Reproduksibilitas | 15 | Orang lain dapat memperoleh angka yang sama dari berkas dan langkah yang ditulis. |
| Komunikasi | 10 | Kesimpulan muncul di awal, istilah dijelaskan, dan tindak lanjut memiliki pemilik. |
| Privasi | 10 | Contoh token tidak disalin ke laporan; versi tersamar tetap berguna. |

## Kesalahan kritis

Hasil kerja harus diperbaiki sebelum lulus, berapa pun skornya, bila:

- bukti dikarang, atau dugaan ditulis sebagai fakta;
- data pribadi terbuka tanpa keperluan;
- tindakan diambil di luar kewenangan pada brief;
- menyalin nilai token ke laporan;
- mengusulkan mencoba token.

## Materi pengulangan

- [B4 — Observabilitas web, API, dan Android](../../02-telemetri/b4-observabilitas-web-api-android.md)
- [Logging dan monitoring API](../../../api-security/11-logging-monitoring/01-logging-dan-monitoring-api.md)

## Mencoba kembali

Pindah ke set `varian`. Strukturnya sama, tetapi isi dan jawabannya berbeda.
