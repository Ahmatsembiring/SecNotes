# SP-4 — Rubrik penilaian

Soal objektif diperiksa otomatis. Rubrik ini untuk penilai manusia: teman belajar, asisten, atau dosen. Ambang latihan awal 80 dari 100.

| Kriteria | Poin | Bukti hasil kerja yang baik |
|---|---|---|
| Akurasi bukti | 25 | Peristiwa penting berurutan dengan akun, identitas, dan alamat. |
| Analisis dan alternatif | 20 | Mengenali hilangnya visibilitas dan identitas yang sama di dua akun. |
| Keputusan dan batas kewenangan | 20 | Perbaikan disetujui pemilik data, memiliki uji dan rollback. |
| Reproduksibilitas | 15 | Orang lain dapat memperoleh angka yang sama dari berkas dan langkah yang ditulis. |
| Komunikasi | 10 | Kesimpulan muncul di awal, istilah dijelaskan, dan tindak lanjut memiliki pemilik. |
| Privasi | 10 | Tidak ada data pribadi yang disalin tanpa keperluan; identitas memakai ID. |

## Kesalahan kritis

Hasil kerja harus diperbaiki sebelum lulus, berapa pun skornya, bila:

- bukti dikarang, atau dugaan ditulis sebagai fakta;
- data pribadi terbuka tanpa keperluan;
- tindakan diambil di luar kewenangan pada brief;
- menganggap semua bucket publik sebagai pelanggaran;
- menyatakan tidak ada akses lain selama pencatatan berhenti.

## Materi pengulangan

- [F1 — Cloud dan IAM](../../06-lanjutan/f1-cloud-dan-iam.md)
- [F2 — Container dan CI/CD](../../06-lanjutan/f2-container-cicd-dan-sbom.md)

## Mencoba kembali

Pindah ke set `varian`. Strukturnya sama, tetapi isi dan jawabannya berbeda.

## Pertanyaan lisan dari sudut pandang atasan

1. Apakah data KRS bocor? Apa yang bisa dan belum bisa Anda pastikan?
2. Mengapa kita tidak menyimpan semua log selamanya?
3. Kontrol apa yang mencegah satu orang mematikan jejak audit lagi?
