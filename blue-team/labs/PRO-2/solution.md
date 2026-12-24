# PRO-2 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Berapa precision v1 pada data latih? | 18,46 | 18,18 |
| t2 | Berapa recall v2 pada data latih? | 58,33 | 60 |
| t3 | Kasus positif mana pada data latih yang ditangkap v1 tetapi dilewatkan v2? | G1L001, G1L074, G1L121, G1L146, G1L148 | G2L038, G2L042, G2L045, G2L065 |
| t4 | Berapa precision v2 pada data uji? | 76,92 | 85,71 |
| t5 | Berapa recall v2 pada data uji? | 90,91 | 50 |
| t6 | Berapa menit analis yang habis untuk positif palsu v1 pada data uji? | 506 | 418 |

## Hasil acuan, set utama

| Aturan | Data | Precision | Recall |
|---|---|---|---|
| v1 | latih | 18,46% | 100% |
| v2 | latih | — | 58,33% |
| v2 | uji | 76,92% | 90,91% |

V1 menghabiskan 506 menit triase untuk positif palsu pada minggu uji.

Usulan rekan menaikkan precision, tetapi melewatkan G1L001, G1L074, G1L121, G1L146, G1L148. Semuanya akun admin dengan satu atau dua alamat. Justru di sana akibatnya paling besar.

## Satu v3 yang masuk akal

```sql
SELECT * FROM jendela
WHERE CAST(gagal AS INTEGER) >= 5
  AND (CAST(ip_berbeda AS INTEGER) >= 3 OR jenis_akun = 'admin');
```

Kegagalan akun layanan dikirim ke laporan harian untuk pemiliknya: pola "gagal banyak, satu alamat, tidak pernah berhasil" menunjukkan rahasia yang kedaluwarsa. Bila akun layanan tiba-tiba muncul dari tiga alamat, syarat pertama tetap menangkapnya.

## Hal yang dinilai peninjau

- V3 dibekukan sebelum data uji dibuka, dibuktikan dengan riwayat Git.
- Precision dan recall uji dilaporkan bersama TP, FP, FN, dan TN. Dengan belasan kasus positif, satu kasus menggeser recall beberapa poin; jangan mengklaim ketelitian yang tidak dimiliki data.
- Data ini sintetis. Hasil 100% di sini tidak menjanjikan apa pun di produksi.

## Set varian

V2 pada data uji: precision 85,71%, recall 50%. Kasus latih yang dilewatkan: G2L038, G2L042, G2L045, G2L065.

## Jawaban lain yang tetap sah

V3 dengan skor bertingkat, misalnya menambah bobot untuk login berhasil sesudah kegagalan, juga sah. Setiap bobot perlu alasan dan hasil uji.
