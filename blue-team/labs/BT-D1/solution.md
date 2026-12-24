# BT-D1 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Kejadian mana yang ditandai aturan versi 1? | F101, F102, F105, F106, F107, F108, F110, F112 | F201, F202, F203, F204, F205, F207, F208, F210 |
| t2 | Kejadian mana yang ditandai aturan versi 2? | F102, F106, F110 | F201, F207, F208, F210 |
| t3 | Regresi: kejadian berlabel perlu ditinjau mana yang ditangkap v1 tetapi dilewatkan v2? | F107 | F203, F204 |
| t4 | Berapa precision aturan versi 1? | 37,5 | 62,5 |
| t5 | Berapa precision aturan versi 2? | 66,67 | 75 |
| t6 | Berapa recall aturan versi 2? | 50 | 60 |

## Alasan di balik angka set utama

| Versi | Ditandai | Precision | Recall |
|---|---|---|---|
| v1 | F101, F102, F105, F106, F107, F108, F110, F112 | 37,5% | 75% |
| v2 | F102, F106, F110 | 66,67% | 50% |

Precision naik, recall turun. F107 memakai CHG-0555, yaitu nomor perubahan milik aset lain. V2 melewatkannya. Siapa pun dapat mengisi kolom teks dengan nomor sembarang.

F111 (Backup Operators) dilewatkan **kedua** versi karena grupnya tidak ada di daftar. Ini celah cakupan, bukan regresi. Perlakukan sebagai pekerjaan terpisah.

F110 berlabel wajar tetapi ditandai v2: persetujuan darurat dicatat terlambat. Positif palsu ini masih berguna karena memaksa pencatatan disiplin.

## Keputusan yang disarankan

Jangan merilis v2 apa adanya. Usulan v3: turunkan prioritas (bukan membisukan) bila `change_id` **cocok dengan kalender**, yaitu asetnya sama, waktunya di dalam jendela, dan statusnya disetujui. Sampai data kalender tersedia untuk SIEM, pertahankan v1 dengan pengayaan nomor perubahan pada tiket.

## Rencana pengembalian versi

1. Simpan kedua versi di Git. Setiap perubahan menyertakan hasil fixture.
2. Jalankan versi baru berdampingan tanpa membuat tiket selama satu periode.
3. Rollback bila ada satu saja kasus regresi atau volume keluar dari rentang yang disepakati.
4. Pemilik deteksi memutuskan; koordinator shift diberi tahu.

## Set varian

Dua regresi muncul (F203, F204): nomor yang sudah ditutup dan nomor untuk grup lain. Precision v2 75%, recall 60%.

## Jawaban lain yang tetap sah

Merilis v2 dengan aturan pendamping yang memeriksa nomor perubahan tidak valid dapat diterima, asalkan kedua aturan diuji bersama pada fixture yang sama.
