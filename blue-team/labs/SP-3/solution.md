# SP-3 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Urutkan tiga artefak pertama setelah waktu dikoreksi. | X101, X102, X103 | X201, X202, X203 |
| t2 | Pukul berapa WIB (setelah koreksi) containment pertama dilakukan? | 10:35:00 | 13:15:00 |
| t3 | Artefak mana yang merupakan tindakan containment? | X109, X111, X112 | X205, X207 |
| t4 | Berapa detik selisih antara artefak pertama dan terakhir setelah koreksi? | 2700 | 1100 |
| t5 | Host mana yang buktinya bermasalah pada hash atau penguasaan? | SRV-FILE-01 | SRV-WEB-01 |
| t6 | Artefak akses apa yang terakhir terjadi (bukan tindakan responder)? | X110 | X206 |

## Set utama

Tiga artefak pertama setelah koreksi: X101, X102, X103. Rentang seluruh kejadian 2700 detik, yaitu 45 menit. Containment pertama 10:35:00 WIB; tindakan containment: X109, X111, X112.

Laporan awal keliru karena jam PC-TU-3 lebih cepat tujuh menit. Menurut waktu tercatat, login ke SRV-DIR-01 (10.13.25) mendahului koneksi berkala di PC-TU-3 (10.14.00). Setelah dikoreksi, koneksi itu terjadi pukul 10.07.00 dan login server menyusul pukul 10.15.00.

## Apakah containment berhasil?

Bertahap. Akun dinonaktifkan pukul 10.35 WIB, tetapi X110 menunjukkan arsip dibaca pada 10.36 lewat sesi yang masih terbuka. Akses berkas baru berhenti setelah sesi diputus pukul 10.40. Perangkat asal dipisahkan pukul 10.45. Pelajaran untuk playbook: nonaktifkan akun **dan** cabut sesi, lalu pisahkan perangkat asal, dalam satu langkah terkoordinasi.

## Yang diketahui dan tidak

| Pernyataan | Status |
|---|---|
| 318 berkas keuangan dibaca | Fakta dari log berkas |
| Arsip 84 MB dibuat | Fakta |
| Arsip dibaca setelah akun dinonaktifkan | Fakta |
| Arsip dikirim ke luar | **Belum diketahui.** Perlu volume keluar pada log jaringan |
| s_31 melakukannya dengan sengaja | Tidak didukung bukti. Lampiran email mendahului semuanya |

## Batas bukti

SRV-FILE-01 memiliki rantai penguasaan yang tidak lengkap. Memori PC-TU-3 tidak diambil sebelum perangkat dimatikan, sehingga proses dan koneksi saat itu tidak dapat diperiksa. [RFC 3227](https://www.rfc-editor.org/rfc/rfc3227) menganjurkan pengumpulan mulai dari yang paling mudah hilang.

## Yang membedakan tingkat senior

Menyatakan batas kepada pimpinan tanpa kehilangan arah: "Kami menganggap data keuangan berisiko dan bertindak atas dasar itu, sambil memeriksa apakah data benar-benar keluar."

## Set varian

Log SRV-WEB-01 berubah saat penyalinan, sehingga harus diambil ulang. Setelah koreksi, dua login op_7 dari alamat berbeda hanya berjarak 75 detik.

## Jawaban lain yang tetap sah

Memisahkan perangkat lebih dulu sebelum menonaktifkan akun sah bila perangkat itu satu-satunya sumber sesi. Sebutkan risiko sesi dari tempat lain.
