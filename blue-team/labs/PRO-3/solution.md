# PRO-3 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Berapa catatan gateway unik? | 88 | 79 |
| t2 | Berapa persen permintaan unik di gateway yang berstatus 503? | 21,59 | 13,92 |
| t3 | Pukul berapa WIB 503 pertama tercatat di gateway? | 09:25:36 | 14:15:31 |
| t4 | Pukul berapa WIB 503 terakhir tercatat di gateway? | 09:44:41 | 14:28:00 |
| t5 | request_id Android mana yang tidak pernah sampai ke gateway? | r1-022, r1-047 | r2-015 |
| t6 | Berapa menit median keterlambatan log backend? | 19,41 | 13,1 |

## Fakta, set utama

- 88 catatan gateway unik, 21,59% berstatus 503.
- 503 terlihat dari 09:25:36 sampai 09:44:41 WIB, pada web **dan** Android.
- Backend mencatat DB_POOL_HABIS dengan 50 koneksi terpakai, sama dengan batasnya. Pemakaian sudah naik ke 36–48 beberapa menit sebelumnya.
- Log backend terlambat median 19,41 menit.
- r1-022, r1-047 tidak pernah sampai ke gateway.
- Jam ponsel tertinggal 75 detik dari gateway.

## Dua hipotesis

| | H1: kueri laporan tanpa batas waktu menahan koneksi | H2: rilis Android 4.3 membuat terlalu banyak permintaan |
|---|---|---|
| Mendukung | CHG-0761 menghapus batas waktu; koneksi naik bertahap; mekanismenya cocok | CHG-0762 dimulai lima menit sebelum 503 pertama |
| Menyangkal | Belum ada daftar kueri yang berjalan | Web ikut gagal; versi 4.3 hanya sebagian kecil; volume permintaan tidak naik |
| Data pemutus | Daftar kueri lama pada basis data | Jumlah permintaan per versi aplikasi |

H1 lebih kuat, keyakinan sedang. Perubahannya terjadi 15 menit sebelum rekaman dimulai, tetapi akibatnya muncul 40 menit setelah perubahan itu. Perubahan yang paling dekat waktunya bukan yang paling cocok mekanismenya.

## Rekomendasi

1. Kembalikan konfigurasi versi 41 (CHG-0761). Persetujuan: pemilik API Akademik. Risiko: laporan panjang gagal lagi.
2. Jeda rilis bertahap Android sampai H2 disingkirkan. Persetujuan: Unit TI Aplikasi. Murah dan dapat dibalik.
3. Jangan sekadar menaikkan batas koneksi. Beban pindah ke basis data dan bukti penyebab hilang.
4. Uji sesudahnya: 503, `koneksi_db` di bawah 25, dan dua alur nyata (web dan Android) selama 30 menit.

Berhentinya 503 belum membuktikan pemulihan, karena penyebabnya masih terpasang.

## Pencegahan

Alert pada koneksi 80% dari batas, uji beban untuk perubahan batas waktu, dan perbaikan keterlambatan log backend. Selama gangguan, tim tidak mungkin melihat galat backend tepat waktu.

## Set varian

CHG-0770 menurunkan ukuran kumpulan koneksi sekitar 90 detik sebelum 503 pertama, dan mekanismenya cocok langsung. Keyakinan lebih tinggi daripada set utama. Jam ponsel justru lebih cepat 140 detik.

## Jawaban lain yang tetap sah

Mendahulukan jeda rilis Android dapat diterima karena paling mudah dibalik, asalkan pengembalian CHG-0761 berjalan paralel dan alasannya tidak menyatakan Android sebagai penyebab.
