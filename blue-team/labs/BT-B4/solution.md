# BT-B4 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | request_id mana yang tidak pernah sampai ke gateway? | req-a03 | req-v02, req-v09 |
| t2 | request_id mana yang sampai ke gateway tetapi tidak ke backend? | req-a06 | req-v05 |
| t3 | request_id mana yang gagal di backend? | req-a04, req-a08 | req-v07 |
| t4 | Berapa detik jam ponsel berbeda dari jam gateway? | 95 | -40 |
| t5 | Berapa baris log klien memuat data yang tidak boleh dicatat? | 2 | 3 |
| t6 | Berapa median waktu tunggu backend menurut gateway? | 169 | 162 |

## Tiga kegagalan, tiga lapisan (set utama)

| request_id | Lapisan | Bukti | Pihak yang ditanya |
|---|---|---|---|
| req-a03 | Sebelum gateway | Timeout di klien, tidak ada di gateway | Tim Android dan jaringan |
| req-a06 | Gateway | Status 429, `upstream_ms` kosong | Pemilik gateway |
| req-a04, req-a08 | Backend | 500 dan DB_TIMEOUT | Pemilik backend dan basis data |

Jam ponsel berbeda 95 detik dari gateway. Tanpa koreksi, permintaan terlihat dikirim setelah server menjawab.

Median waktu tunggu backend 169 ms. Median dipilih karena dua kegagalan bernilai hampir 3 detik akan menarik rata-rata ke atas.

## Rahasia di dalam log

2 baris memuat header Authorization. [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) memasukkan access token ke dalam data yang tidak semestinya dicatat langsung. [Panduan Android](https://developer.android.com/privacy-and-security/risks/log-info-disclosure) juga meminta aplikasi tidak mencatat data sensitif.

Urutan yang wajar: beri tahu pemilik API dan tim Android, batasi akses ke berkas log ini, minta pemilik mencabut token terkait, perbaiki kode pencatatan, lalu tentukan nasib salinan lama sesuai kebijakan retensi. Jangan mengetes token untuk "memastikan".

## Set varian

Jam ponsel justru tertinggal (-40 detik), dua permintaan tidak sampai gateway, dan 3 baris bocor.

## Jawaban lain yang tetap sah

Untuk penyamaran, mengganti token dengan hash bergaram dapat diterima bila korelasi antar baris dibutuhkan. Jelaskan siapa yang memegang garamnya.
