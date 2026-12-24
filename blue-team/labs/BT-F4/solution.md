# BT-F4 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Berapa jam kerja yang dibutuhkan seluruh pekerjaan per bulan? | 436,5 | 240 |
| t2 | Berapa jam untuk pekerjaan yang wajib saja? | 376,5 | 220 |
| t3 | Berapa jam kapasitas tim per bulan? | 460 | 290 |
| t4 | Berapa GB penyimpanan yang dibutuhkan saat semua retensi penuh? | 1781,5 | 950 |
| t5 | Sumber mana yang memuat data pribadi dan disimpan lebih dari 90 hari? | Direktori | Direktori, Portal |
| t6 | Berapa total biaya bulanan? | 95 | 56 |

## Set utama

| Ukuran | Nilai |
|---|---|
| Kebutuhan total | 436,5 jam |
| Pekerjaan wajib | 376,5 jam |
| Kapasitas | 460 jam |
| Penyimpanan | 1781,5 GB |
| Biaya | 95 juta rupiah per bulan |

Utilisasi total 436,5 ÷ 460 = 94,9%. Di atas kertas cukup. Sisanya 23,5 jam: satu insiden tambahan (15 jam) ditambah satu analis cuti seminggu (sekitar 30 jam) sudah melewati kapasitas. Pekerjaan wajib memakai 81,8%, sehingga yang tersisih lebih dulu adalah penyetelan aturan dan hunting, padahal penyetelan itulah yang menurunkan beban triase.

## Uji kepekaan

- Alert naik 30%: tambah 405 × 9 ÷ 60 = 60,75 jam, menjadi 497,25 jam atau 108%.
- Triase menjadi 6 menit: turun 67,5 jam, menjadi 369 jam atau 80%.

Memperbaiki mutu alert bernilai lebih besar daripada menambah setengah analis.

## Retensi dan privasi

Direktori menyimpan data pribadi lebih dari 90 hari. Alasannya mungkin kuat (penyelidikan akses), tetapi harus tertulis: tujuan, akses, cara penghapusan. DNS 30 hari memakan 195 GB dan sangat mengungkap kebiasaan orang; pembatasan akses lebih penting daripada memperpanjangnya.

## KPI dan penyalahgunaannya

| KPI | Dapat membaik secara palsu bila | Pendamping |
|---|---|---|
| Waktu menutup tiket | Tiket ditutup cepat tanpa bukti | Tiket yang dibuka ulang |
| Jumlah alert turun | Sumber log mati atau aturan dibisukan | Kesehatan sumber, uji regresi |
| Cakupan sumber log | Log terkumpul tetapi tidak dapat dipakai | Kelengkapan field |

## Contoh pesan utama memo

> Dana 95 juta rupiah per bulan cukup untuk pemantauan hari kerja dan dukungan luar jam kerja, tanpa cadangan bila insiden bertambah. Kami menyarankan menunda layanan intelijen (15 juta) dan memakai waktunya untuk memperbaiki aturan. Risiko tersisa: deteksi malam bergantung pada pihak dukungan dengan akses terbatas. Mohon keputusan tentang jam layanan dan retensi log direktori.

## Set varian

Kebutuhan 240 jam terhadap kapasitas 290 jam. Lebih longgar pada persentase, tetapi hanya dua analis: satu orang cuti menghilangkan hampir separuh kapasitas.

## Jawaban lain yang tetap sah

Mempertahankan layanan intelijen dan mengurangi dukungan luar jam kerja sah bila Anda menunjukkan bahwa tim mampu memakai intelijen itu. Yang dinilai adalah keterbukaan komprominya.
