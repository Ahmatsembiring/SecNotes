# BT-A1 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Berapa aset yang terdaftar? | 9 | 7 |
| t2 | Aset mana yang belum memiliki pemilik? | AST-05, AST-08 | AST-24 |
| t3 | Aset mana yang paling banyak dibutuhkan aset lain? | AST-05 | AST-25 |
| t4 | Bila aset pada t3 berhenti, aset mana yang langsung ikut berhenti? | AST-01, AST-02, AST-03, AST-04, AST-06 | AST-21, AST-22 |
| t5 | Aset mana yang kebutuhan ketersediaannya 5 dan target pulihnya paling lama 2 jam? | AST-01, AST-02, AST-05, AST-07 | AST-21, AST-22, AST-23 |
| t6 | Berapa hubungan ketergantungan yang berdampak menurun, bukan berhenti? | 4 | 4 |

## Alasan di balik angka set utama

Direktori Pengguna (AST-05) dibutuhkan lima aset: AST-01, AST-02, AST-03, AST-04, AST-06. Aset itu juga termasuk yang belum memiliki pemilik (AST-05, AST-08). Kombinasi "paling banyak dibutuhkan" dan "tidak ada pemilik" lebih mendesak daripada nilai CIA mana pun.

Basis Data Akademik (AST-07) hanya muncul sekali sebagai kebutuhan langsung, yaitu untuk AST-02. Namun AST-01 dan AST-03 membutuhkan AST-02, sehingga gangguan AST-07 tetap menghentikan portal dan aplikasi Android. Menghitung kemunculan saja membuat AST-07 terlihat kurang penting.

Aset dengan ketersediaan 5 dan RTO paling lama 2 jam: AST-01, AST-02, AST-05, AST-07.

## Urutan prioritas yang wajar

1. AST-05: menghentikan lima layanan dan belum memiliki pemilik.
2. AST-07: menghentikan API, lalu portal dan aplikasi Android.
3. AST-02: titik temu portal dan aplikasi Android.
4. AST-01: layanan yang langsung dirasakan mahasiswa.
5. AST-04: jalur komunikasi saat insiden. Bila email padam, notifikasi ikut terhambat.

AST-08 (server log) bernilai ketersediaan 3, tetapi kehilangan log mengurangi kemampuan menyelidiki. Layak disebut sebagai catatan.

## Set varian

AST-25 paling banyak dibutuhkan, tetapi hanya AST-21, AST-22 yang langsung berhenti; sisanya menurun. Jumlah kemunculan bukan ukuran keparahan.

## Jawaban lain yang tetap sah

Urutan 2 dan 3 dapat ditukar bila argumennya jelas, misalnya API memiliki lebih banyak titik kegagalan. Yang tidak dapat diterima adalah urutan tanpa alasan dampak.
