# SP-1 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Entitas mana yang memiliki delapan alert atau lebih? | SRV-API-02, a_612 | SRV-WEB-01, svc-arsip |
| t2 | Berapa alert yang ditutup tanpa alasan? | 7 | 6 |
| t3 | Berapa alert yang ditanggapi melewati SLA? | 11 | 13 |
| t4 | Berapa menit median waktu tanggapan untuk severity 4? | 10,98 | 12,72 |
| t5 | Berapa alert yang entitasnya sudah menjadi kasus berjalan? | 18 | 12 |
| t6 | Berapa alert terbuka yang belum ditanggapi? | 10 | 6 |

## Set utama

| Ukuran | Nilai |
|---|---|
| Entitas dengan ≥ 8 alert | SRV-API-02, a_612 |
| Ditutup tanpa alasan | 7 |
| Ditanggapi melewati SLA | 11 |
| Median tanggapan severity 4 | 10,98 menit |
| Milik kasus berjalan | 18 |
| Belum ditanggapi | 10 |

SRV-API-02 dan a_612 dibuat menonjol pada data ini. SRV-API-02 sudah memiliki kasus berjalan (KS-11), sehingga alert barunya memperbarui kasus itu. a_612 belum memiliki kasus dan layak dibuatkan satu.

PC-TU-3 memiliki kasus **selesai**. Alert baru pada host itu tidak otomatis termasuk kasus lama. Periksa apakah polanya sama dengan yang dulu dikonfirmasi.

## Mutu penutupan

Buka ulang lebih dulu penutupan tanpa alasan yang severity-nya 3 atau 4, atau yang entitasnya terdapat pada t1. Untuk sisanya, minta alasan dilengkapi. Jadikan kolom alasan wajib dengan pilihan baku ditambah teks bebas.

## Yang membedakan tingkat senior

Analis pemula menyelesaikan alert satu per satu. Analis senior menemukan bahwa sebagian alert adalah satu cerita, menunjukkan celah proses, dan membuat shift berikutnya lebih ringan. SLA yang tercapai karena alert ditutup tanpa alasan adalah kegagalan yang terlihat seperti keberhasilan.

## Set varian

Entitas menonjol: SRV-WEB-01, svc-arsip. Penutupan tanpa alasan: 6.

## Jawaban lain yang tetap sah

Pengelompokan menurut aturan sah untuk masalah yang menimpa banyak host sekaligus, misalnya kesalahan konfigurasi setelah pembaruan massal.
