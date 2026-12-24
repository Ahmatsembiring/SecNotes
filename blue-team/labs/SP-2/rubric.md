# SP-2 — Rubrik penilaian

Soal objektif diperiksa otomatis. Rubrik ini untuk penilai manusia: teman belajar, asisten, atau dosen. Ambang latihan awal 80 dari 100.

| Kriteria | Poin | Bukti hasil kerja yang baik |
|---|---|---|
| Akurasi bukti | 25 | Perhitungan jam, precision, dan kesehatan sumber benar. |
| Analisis dan alternatif | 20 | Membedakan tiga arti nol alert dan dampak field hilang. |
| Keputusan dan batas kewenangan | 20 | Rencana memiliki urutan, pemilik, uji, dan rollback. |
| Reproduksibilitas | 15 | Fixture dan perintah uji aturan disertakan di Git. |
| Komunikasi | 10 | Kesimpulan muncul di awal, istilah dijelaskan, dan tindak lanjut memiliki pemilik. |
| Privasi | 10 | Tidak ada data pribadi yang disalin tanpa keperluan; identitas memakai ID. |

## Kesalahan kritis

Hasil kerja harus diperbaiki sebelum lulus, berapa pun skornya, bila:

- bukti dikarang, atau dugaan ditulis sebagai fakta;
- data pribadi terbuka tanpa keperluan;
- tindakan diambil di luar kewenangan pada brief;
- melaporkan pemetaan teknik sebagai cakupan yang terbukti.

## Materi pengulangan

- [D1 — Rekayasa deteksi](../../04-deteksi/d1-rekayasa-deteksi.md)
- [D4 — Sensor dan integritas](../../04-deteksi/d4-sensor-endpoint-dan-integritas.md)

## Mencoba kembali

Pindah ke set `varian`. Strukturnya sama, tetapi isi dan jawabannya berbeda.

## Pertanyaan lisan dari sudut pandang atasan

1. Berapa persen ATT&CK yang kita tutup? Jawab tanpa menyesatkan saya.
2. Mengapa Anda mematikan aturan yang masih pernah menemukan kasus benar?
3. Bagaimana Anda membuktikan sebuah aturan bekerja bila kejadian nyatanya belum pernah ada?
