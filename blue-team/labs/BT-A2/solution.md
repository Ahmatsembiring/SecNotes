# BT-A2 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Tahap (lapisan) mana yang paling lama? | HTTP | DNS |
| t2 | Berapa lama tahap TLS? | 45 | 65 |
| t3 | Berapa total waktu dari awal sampai respons selesai? | 312 | 298 |
| t4 | Fakta mana yang terlihat di jaringan tetapi tidak tercatat di server? | F01, F05 | F01 |
| t5 | Fakta mana yang hanya dapat diketahui dari log server? | F06, F07, F09 | F06, F07, F09, F11 |
| t6 | Fakta mana yang tidak tersedia dari kedua sumber? | F08, F10 | F05, F08, F10 |

## Alasan di balik angka set utama

Tahap paling lama adalah HTTP (221 ms dari 312 ms). TLS memakan 45 ms. Untuk keluhan "portal lambat", mulai dari waktu proses server, bukan dari jaringan. Satu permintaan tetap belum mewakili semua pengguna.

- Jaringan saja: F01, F05. Pertanyaan DNS biasa dan SNI terlihat di jalur, sedangkan log aplikasi tidak menyimpannya.
- Server saja: F06, F07, F09. Path, status, dan ID permintaan berada di dalam enkripsi TLS.
- Tidak tersedia: F08, F10.

## Jawaban untuk dosen

> Pada koneksi HTTPS yang berjalan normal, pengamat jaringan dapat melihat alamat tujuan, ukuran, waktu, dan biasanya nama situs. Isi halaman, termasuk nilai, terenkripsi. Pengecualiannya antara lain perangkat yang dikelola kampus dan memasang sertifikat pemeriksa TLS. Saya belum memeriksa apakah kampus memakainya; Unit TI Infrastruktur dapat memastikan.

## Set varian

Tahap terlama berpindah ke DNS (140 ms), sehingga pemeriksaan pertama adalah resolver. F05 tidak terlihat karena data varian mengasumsikan ECH aktif ([RFC 9849](https://www.rfc-editor.org/info/rfc9849)). Hilangnya SNI di sana wajar, bukan bukti ada yang bersembunyi.

## Jawaban lain yang tetap sah

Pada t1 dan p1, menyebut HTTP sebagai gabungan proses server dan pengiriman isi lebih teliti daripada menyebutnya waktu server saja. Keduanya diterima bila batasnya ditulis.
