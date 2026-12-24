# BT-E3 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | krs_id mana yang ada di sumber tetapi tidak ada di cadangan? | K1056, K1057, K1058, K1059, K1060 | K2049, K2050 |
| t2 | krs_id mana yang ada di keduanya tetapi jumlah SKS-nya berbeda? | K1004, K1008, K1012, K1016 | K2004, K2008, K2012 |
| t3 | Berapa menit data yang berisiko hilang (RPO aktual)? | 95 | 40 |
| t4 | Berapa menit sampai layanan tervalidasi (RTO aktual)? | 205 | 265 |
| t5 | Berapa menit antara layanan menyala dan layanan tervalidasi? | 75 | 165 |
| t6 | Berapa persen data sumber yang tersedia di cadangan, berdasarkan ID? | 91,67 | 96 |

## Set utama

| Ukuran | Target | Aktual | Hasil |
|---|---|---|---|
| RPO | 60 menit | 95 menit | **Tidak tercapai** |
| RTO | 240 menit | 205 menit | Tercapai |

Pemulihan menghasilkan 91,67% data menurut ID. Hilang: K1056, K1057, K1058, K1059, K1060. Berisi versi lama: K1004, K1008, K1012, K1016.

Pengumuman "sudah kembali normal" keluar terlalu cepat. Layanan menyala 75 menit sebelum validasi, dan selama itu mahasiswa dapat melihat SKS lama lalu mengubahnya. Perubahan baru di atas data lama menyulitkan rekonsiliasi.

## Rencana data hilang

1. Bekukan sementara pengubahan pada ID yang hilang atau berbeda.
2. Ambil perubahan setelah titik backup dari log transaksi atau log API. Bagian Akademik menyetujui sumbernya.
3. Bila tidak dapat dilengkapi, minta mahasiswa terkait memeriksa KRS. Hubungi hanya yang terdampak.
4. Catat setiap koreksi: nilai lama, nilai baru, sumber, dan pemutus.

## Perbaikan

Jadwal backup saat ini tidak mungkin memenuhi RPO 60 menit bila jarak antar backup melebihi 60 menit. Pilihannya memperpendek jarak, menambah pengiriman log transaksi, atau menyetujui RPO yang lebih longgar. Itu keputusan pemilik layanan beserta biayanya.

Pantau rasio kesalahan, jumlah KRS yang berubah, dan keluhan selama sedikitnya satu siklus kerja penuh. Tambahkan uji pemulihan berkala; pesan "backup berhasil" hanya membuktikan berkasnya tertulis.

## Set varian

RPO tercapai (40 menit), tetapi RTO 265 menit melewati target 240. Sebagian besar waktu habis setelah layanan menyala, yaitu 165 menit validasi. Perbaiki prosedur validasinya, bukan alat backup.

## Jawaban lain yang tetap sah

Menghitung RTO sampai layanan menyala dapat diterima bila definisi itu tertulis dalam kesepakatan layanan. Laporkan keduanya agar tidak menyesatkan.
