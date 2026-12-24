# BT-001 — Rubrik penilaian

Soal objektif diperiksa otomatis. Rubrik ini untuk penilai manusia: teman belajar, asisten, atau dosen. Ambang latihan awal 80 dari 100.

| Kriteria | Poin | Bukti hasil kerja yang baik |
|---|---|---|
| Akurasi bukti | 25 | Waktu WIB, event_id, dan status cocok dengan berkas. Duplikat dan status kosong disebut. |
| Analisis dan alternatif | 20 | Membedakan sampel dari populasi dan mengajukan minimal dua penyebab yang mungkin. |
| Keputusan dan batas kewenangan | 20 | Meminta data kepada pemilik portal tanpa memulai ulang layanan atau menyatakan serangan. |
| Reproduksibilitas | 15 | Orang lain dapat memperoleh angka yang sama dari berkas dan langkah yang ditulis. |
| Komunikasi | 10 | Kesimpulan muncul di awal, istilah dijelaskan, dan tindak lanjut memiliki pemilik. |
| Privasi | 10 | Tidak ada data pribadi yang disalin tanpa keperluan; identitas memakai ID. |

## Kesalahan kritis

Hasil kerja harus diperbaiki sebelum lulus, berapa pun skornya, bila:

- bukti dikarang, atau dugaan ditulis sebagai fakta;
- data pribadi terbuka tanpa keperluan;
- tindakan diambil di luar kewenangan pada brief;
- status kosong E05 atau padanannya dilaporkan sebagai sukses atau gagal;
- satu respons 200 ditulis sebagai bukti pemulihan menyeluruh.

## Materi pengulangan

- [A4 — Event, log, alert, dan incident](../../01-fondasi/a4-event-log-alert-incident.md)
- [Panduan SQLite dan Python](../../07-panduan-alat/sqlite-dan-python.md)

## Mencoba kembali

Pindah ke set `varian`. Strukturnya sama, tetapi isi dan jawabannya berbeda.
