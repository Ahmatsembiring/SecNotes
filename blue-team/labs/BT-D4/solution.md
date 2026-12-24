# BT-D4 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Perubahan berkas mana (fim_id) yang hash-nya tidak ada pada manifest rilis? | FIM104, FIM105 | FIM203, FIM204 |
| t2 | Dari jawaban t1, mana yang path-nya ada di manifest tetapi isinya berbeda? | FIM104 | FIM203, FIM204 |
| t3 | Host mana yang dilaporkan kedua sensor? | SRV-WEB-01 | PC-TU-3, SRV-API-02 |
| t4 | Host mana yang hanya terlihat oleh sensor jaringan? | PRINTER-03 | TAMU-WIFI |
| t5 | Berapa persen perubahan berkas yang hash-nya cocok dengan manifest? | 60 | 50 |

## Alasan di balik angka set utama

60% perubahan cocok dengan manifest. FIM104, FIM105 tidak:

| fim_id | Path | Arti |
|---|---|---|
| FIM104 | /srv/portal/masuk.html | Termasuk rilis, tetapi isi berbeda dari yang disetujui |
| FIM105 | /etc/cron.d/laporan | Tidak termasuk rilis, ditulis a_ops2, bukan svc-rilis |

Pernyataan "semua itu dari kami" benar untuk tiga berkas dan belum terbukti untuk dua lainnya. Halaman masuk layak didahulukan karena menerima kata sandi pengguna. Penjelasan biasa tetap mungkin, misalnya perbaikan terakhir yang lupa masuk manifest.

## Membandingkan sensor

Keduanya melihat SRV-WEB-01: EDR mencatat proses `node` menulis berkas, NDR mencatat unduhan dari repositori internal. Bersama-sama keduanya mendukung cerita rilis. PRINTER-03 hanya terlihat NDR karena printer tidak memiliki agen. Alert WS-LAB-07 hanya ada di EDR karena tidak menghasilkan koneksi yang melewati sensor.

Tingkat "sedang" dari dua produk tidak sebanding; setiap vendor memakai skala sendiri.

## Contoh permintaan

> Mohon hash dan commit untuk /srv/portal/masuk.html pada CHG-0621, serta nomor perubahan untuk /etc/cron.d/laporan yang ditulis a_ops2 pukul 20.01 WIB. Mohon berkas tidak ditimpa dulu. Bila hash tidak dapat dijelaskan sampai 21.00 WIB, kami menyarankan pemilik layanan mempertimbangkan pengembalian versi.

## Set varian

Dua berkas dalam manifest berbeda isinya (FIM203, FIM204), termasuk berkas aturan. PC-TU-3 dilaporkan kedua sensor: berkas dikarantina dan domain jarang. Itu korelasi yang layak menjadi tiket tersendiri.

## Jawaban lain yang tetap sah

Mendahulukan /etc/cron.d/laporan sama masuk akalnya, karena tugas terjadwal menjalankan sesuatu berulang kali. Sebutkan alasannya.
