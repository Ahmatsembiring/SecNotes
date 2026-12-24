# BT-D2 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Berapa precision bila alert dibuat untuk skor ≥ 70? | 38,71 | 55,56 |
| t2 | Berapa recall bila alert dibuat untuk skor ≥ 70? | 66,67 | 68,18 |
| t3 | Berapa precision bila alert dibuat untuk skor ≥ 50? | 27,42 | 38,89 |
| t4 | Berapa recall bila alert dibuat untuk skor ≥ 50? | 94,44 | 95,45 |
| t5 | Berapa F1 pada ambang 50? | 42,5 | 55,26 |
| t6 | Berapa jam analis yang dibutuhkan untuk semua alert pada ambang 50? | 15,68 | 15,73 |
| t7 | Berapa jam analis yang dibutuhkan pada ambang 70? | 8,58 | 9,43 |

## Set utama

| Ambang | Precision | Recall | Jam triase |
|---|---|---|---|
| 70 | 38,71% | 66,67% | 8,58 |
| 50 | 27,42% | 94,44% | 15,68 |

F1 pada ambang 50 adalah 42,5%.

Ambang 50 menangkap lebih banyak kasus, tetapi kebutuhannya 15,68 jam. Bandingkan dengan kapasitas delapan jam per hari pada brief. Bagi selisih jam dengan selisih kasus yang tertangkap untuk mendapat biaya per kasus tambahan. Angka itu lebih mudah dibahas dengan pimpinan daripada F1.

"Tidak ada yang lolos" juga tidak tercapai: recall ambang 50 masih di bawah 100%. Kasus berskor rendah membutuhkan sumber data atau aturan lain, bukan ambang yang terus diturunkan.

## Mengapa bukan akurasi

Dari 240 kejadian, 222 negatif. Aturan yang tidak pernah berbunyi mendapat akurasi 222 ÷ 240 = 92,5% dan recall 0%. Data keamanan hampir selalu timpang seperti ini.

## Batas

F1 memperlakukan precision dan recall setara. Di lapangan, satu akun administrator yang terlewat dan satu alert percuma tidak setara. Label hasil tinjauan manusia juga bisa salah, dan kasus yang tidak pernah ditemukan tidak pernah masuk label. Recall di sini adalah recall terhadap label, bukan terhadap kenyataan.

## Set varian

Ambang 70: precision 55,56%, recall 68,18%. Ambang 50: precision 38,89%, recall 95,45%, 15,73 jam.

## Jawaban lain yang tetap sah

Ambang bertingkat sah: ≥ 70 menjadi tiket langsung, 50–69 ditinjau berkelompok sekali sehari. Jelaskan batas waktu tinjauannya.
