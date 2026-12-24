# SP-2 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Aturan mana yang sumber lognya mati? | R106 | R205 |
| t2 | Aturan mana yang belum pernah diuji? | R104, R108 | R202 |
| t3 | Urutkan tiga aturan yang paling banyak memakai jam analis. | R101, R104, R103 | R203, R204, R202 |
| t4 | Berapa jam analis yang dipakai seluruh aturan dalam 90 hari? | 373,18 | 132,47 |
| t5 | Aturan mana yang memiliki alert tetapi precision-nya di bawah 5%? | R101, R103, R104 | R203 |
| t6 | Aturan mana yang belum memiliki pemilik? | R103, R108 | R203 |

## Set utama

Sumber mati: R106. Belum pernah diuji: R104, R108. Precision di bawah 5%: R101, R103, R104. Tanpa pemilik: R103, R108. Seluruh aturan memakai 373,18 jam, dan tiga terbesar adalah R101, R104, R103.

| Urutan | Aturan | Tindakan |
|---|---|---|
| 1 | R106 Unduhan massal cloud | Pulihkan sumber, lalu uji ulang dari fixture |
| 2 | R103 Proses jarang dari editor | Sumber endpoint sehat, tetapi `parent_image` hilang; aturan ini bergantung pada induk proses. Tetapkan pemilik |
| 3 | R101 Login gagal | 144,7 jam per 90 hari dengan precision 2,5%. Pakai pelajaran PRO-2 |
| 4 | R104 Domain jarang | 133,5 jam, precision 0,7%, belum diuji. Jadikan bahan hunting, bukan alert |
| 5 | R108 Berkas web berubah | Uji pertama dan pemilik; kaitkan dengan manifest rilis |

R105 (log dihapus) hanya berbunyi tiga kali dan semuanya benar. Pertahankan dan uji berkala.

## Tentang persentase cakupan

Tujuh aturan memiliki pemetaan teknik, tetapi satu sumbernya mati, satu kehilangan field penting, dan dua belum pernah diuji. Pernyataan yang jujur: "Kami memiliki aturan untuk tujuh teknik; tiga di antaranya memiliki sumber sehat dan uji 90 hari terakhir." Satu aturan juga hanya melihat sebagian cara sebuah teknik muncul.

Ketiganya R101, R102, dan R105. Uji R103 terakhir 200 hari lalu dan field pentingnya hilang.

## Yang membedakan tingkat senior

Kemampuan mempensiunkan aturan dengan alasan tertulis, membangun uji yang berjalan setiap kali aturan berubah, dan menolak metrik yang menyesatkan pimpinan.

## Set varian

R205 diam karena sumber jaringan mati. R206 memiliki precision 100%, tetapi field `actor` hilang sehingga analis tidak tahu siapa yang harus dihubungi.

## Jawaban lain yang tetap sah

R101 dapat didahulukan bila beban analis sudah mengganggu penanganan insiden. Pemulihan sumber R106 tetap harus berjalan paralel.
