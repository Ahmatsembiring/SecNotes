# BT-F3 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Berapa baris yang berisi objek JSON sah? | 19 | 18 |
| t2 | Berapa kejadian unik di antara baris JSON yang sah? | 16 | 14 |
| t3 | event_id mana yang severity-nya kosong atau tidak dikenal? | Q105, Q112 | Q204, Q206, Q210 |
| t4 | event_id mana yang asetnya tidak ada di inventaris? | Q107, Q114 | Q203 |
| t5 | Berapa draf tiket yang dihasilkan? | 14 | 11 |
| t6 | Berapa draf yang severity-nya tinggi atau kritis? | 4 | 4 |

## Set utama

19 baris JSON sah, 16 kejadian unik, Q105, Q112 ditolak karena severity, dan 14 draf dibuat. 4 draf bertingkat tinggi atau kritis. Q107, Q114 tetap menjadi draf dengan catatan "aset tidak ada di inventaris".

Menebak `parah` sebagai kritis terlihat membantu, tetapi menyembunyikan perubahan format sensor. Tolak, catat, dan minta pemilik sensor memperbaikinya.

## Titik persetujuan

| Tindakan | Otomatis? | Alasan |
|---|---|---|
| Validasi, deduplikasi, pengayaan lokal | Ya | Dapat diulang dan tidak mengubah sistem |
| Membuat draf | Ya | Kesalahan mudah dibuang |
| Mengirim tiket | Setelah tinjauan analis | Menghabiskan waktu tim lain |
| Menonaktifkan akun, mengisolasi host | Tidak | Dampak langsung; perlu pemilik layanan |

Penyetuju perlu melihat bukti asli, skor beserta rumusnya, dan data yang belum lengkap.

## Kegagalan yang aman

- `aset.csv` hilang: skrip berhenti dengan `FileNotFoundError`. Ini lebih baik daripada membuat draf tanpa pemilik.
- Antrean kosong: hasil "draf 0". Tambahkan pemeriksaan kesehatan sumber, karena nol dapat berarti sensor mati.
- Penolakan tinggi: tetapkan ambang, misalnya 20%, lalu beri tahu pemilik pipeline.

## Set varian

`HIGH` ditolak walaupun artinya mudah ditebak. Bila sensor memang mengirim bahasa Inggris, tambahkan pemetaan **eksplisit** beserta ujinya.

## Jawaban lain yang tetap sah

Pemetaan severity dari sensor lain dapat diterima bila tertulis di konfigurasi, disetujui pemilik sensor, dan memiliki uji.
