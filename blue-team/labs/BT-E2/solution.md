# BT-E2 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | evidence_id mana yang hash salinannya berbeda dari manifest? | EV-101 | EV-202 |
| t2 | Serah terima mana yang jedanya lebih dari satu jam? | CoC-106 | CoC-202 |
| t3 | Berapa menit jeda serah terima terpanjang? | 270 | 270 |
| t4 | Bukti mana yang tidak memiliki catatan penguasaan sama sekali? | tidak ada | EV-203 |
| t5 | Berapa detik jam sistem asal bukti log portal menyimpang dari UTC? | 37 | 37 |

## Set utama

| Bukti | Hash | Penguasaan | Pemakaian |
|---|---|---|---|
| EV-101 log portal | **Berbeda** | Lengkap | Jangan dipakai sebelum diambil ulang dari sumber |
| EV-102 ekspor akun | Cocok | Lengkap | Dapat dipakai |
| EV-103 catatan petugas | Cocok | Jeda 270 menit pada CoC-106 | Isi identik; jelaskan jedanya |

Isi EV-101 berubah meskipun ukurannya sama: `403` menjadi `200`. Pada latihan ini perubahannya disisipkan pembuat lab. Memeriksa ukuran saja tidak akan menemukannya.

Karena manifest hanya menyimpan hash, isi aslinya tidak dapat dipulihkan dari hash. Anda tahu ada perubahan, tetapi letaknya baru diketahui bila salinan asli tersedia.

EV-103 menunjukkan sisi lain: hash yang cocok *setelah* jeda menguatkan bahwa isinya tidak berubah, asalkan manifest sendiri disimpan terpisah. Bila manifest disimpan bersama bukti, orang yang dapat mengubah bukti juga dapat mengubah hash-nya.

Jam sistem asal menyimpang 37 detik. [RFC 3227](https://www.rfc-editor.org/rfc/rfc3227) meminta selisih jam dicatat. Catat koreksinya, jangan mengubah waktu di dalam bukti.

## Contoh catatan keterbatasan

> Salinan kerja EV-101 tidak identik dengan berkas saat dikumpulkan. Analisis atas berkas itu dihentikan. Kami meminta salinan baru dari media asli dan catatan siapa yang mengakses salinan antara 09.30 dan 13.00 WIB. Kesimpulan yang memakai EV-101 ditarik sampai verifikasi selesai.

## Set varian

EV-202 berubah, dan EV-203 tidak memiliki catatan penguasaan meskipun hash-nya cocok.

## Jawaban lain yang tetap sah

Memakai EV-101 sebagai petunjuk, bukan bukti, dapat diterima bila ditandai jelas dan setiap temuan diperiksa ulang dari sumber lain.
