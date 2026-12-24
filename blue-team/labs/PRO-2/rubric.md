# PRO-2 — Rubrik penilaian

Soal objektif diperiksa otomatis. Rubrik ini untuk penilai manusia: teman belajar, asisten, atau dosen. Ambang latihan awal 80 dari 100.

| Kriteria | Poin | Bukti hasil kerja yang baik |
|---|---|---|
| Akurasi bukti | 25 | Metrik v1, v2, dan v3 benar serta disertai jumlah mentah. |
| Analisis dan alternatif | 20 | Mengelompokkan kekeliruan dan menemukan kelemahan v2 pada akun admin. |
| Keputusan dan batas kewenangan | 20 | Rilis bertahap, pemicu rollback, dan pemilik jelas. |
| Reproduksibilitas | 15 | SQL, versi aturan, dan waktu pembekuan tersedia; orang lain mendapat angka sama. |
| Komunikasi | 10 | Kesimpulan muncul di awal, istilah dijelaskan, dan tindak lanjut memiliki pemilik. |
| Privasi | 10 | Tidak ada data pribadi yang disalin tanpa keperluan; identitas memakai ID. |

## Kesalahan kritis

Hasil kerja harus diperbaiki sebelum lulus, berapa pun skornya, bila:

- bukti dikarang, atau dugaan ditulis sebagai fakta;
- data pribadi terbuka tanpa keperluan;
- tindakan diambil di luar kewenangan pada brief;
- menyetel aturan dengan data uji lalu melaporkannya sebagai hasil uji;
- menghapus kasus sulit dari data.

## Materi pengulangan

- [D1 — Rekayasa deteksi](../../04-deteksi/d1-rekayasa-deteksi.md)
- [D2 — Kualitas deteksi](../../04-deteksi/d2-kualitas-deteksi.md)

## Mencoba kembali

Pindah ke set `varian`. Strukturnya sama, tetapi isi dan jawabannya berbeda.

## Pertanyaan lisan dari sudut pandang atasan

1. Alert turun jauh. Bagaimana saya tahu Anda tidak sekadar mematikan alarm?
2. Mengapa akun admin diperlakukan berbeda, dan siapa yang menyetujui perlakuan itu?
3. Bila bulan depan hasilnya memburuk, bagaimana Anda mengetahuinya sebelum saya bertanya?
