# PRO-3 — Rubrik penilaian

Soal objektif diperiksa otomatis. Rubrik ini untuk penilai manusia: teman belajar, asisten, atau dosen. Ambang latihan awal 80 dari 100.

| Kriteria | Poin | Bukti hasil kerja yang baik |
|---|---|---|
| Akurasi bukti | 25 | Timeline memakai satu zona, tanpa duplikat, dengan sumber tiap baris. |
| Analisis dan alternatif | 20 | Dua hipotesis memiliki penyangkal dan data pemutus. |
| Keputusan dan batas kewenangan | 20 | Pemulihan menyebut penyetuju, uji, dan rollback. |
| Reproduksibilitas | 15 | Koreksi jam dan langkah deduplikasi ditulis. |
| Komunikasi | 10 | Kesimpulan muncul di awal, istilah dijelaskan, dan tindak lanjut memiliki pemilik. |
| Privasi | 10 | Tidak ada data pribadi yang disalin tanpa keperluan; identitas memakai ID. |

## Kesalahan kritis

Hasil kerja harus diperbaiki sebelum lulus, berapa pun skornya, bila:

- bukti dikarang, atau dugaan ditulis sebagai fakta;
- data pribadi terbuka tanpa keperluan;
- tindakan diambil di luar kewenangan pada brief;
- menyebut penyebab terkonfirmasi hanya karena waktunya berdekatan;
- menggabungkan permintaan yang tidak sampai ke gateway ke dalam rasio 503.

## Materi pengulangan

- [B4 — Observabilitas](../../02-telemetri/b4-observabilitas-web-api-android.md)
- [E3 — Pemulihan](../../05-respons/e3-pemulihan-dan-backup.md)
- [HTTP 503](../../../http-reference/status-codes/503-service-unavailable.md)

## Mencoba kembali

Pindah ke set `varian`. Strukturnya sama, tetapi isi dan jawabannya berbeda.

## Pertanyaan lisan dari sudut pandang atasan

1. Dua tim saling menyalahkan. Apa satu kalimat yang bisa Anda pertanggungjawabkan kepada keduanya?
2. Anda meminta saya mengembalikan perubahan dengan keyakinan sedang. Mengapa tidak menunggu bukti lengkap?
3. Mengapa kita baru tahu dari mahasiswa, dan perbaikan mana yang mencegahnya terulang?
