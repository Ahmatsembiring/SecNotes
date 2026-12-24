# BT-001 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Berapa baris data di events.csv (tanpa baris judul)? | 8 | 10 |
| t2 | Berapa kejadian unik? | 7 | 8 |
| t3 | event_id mana yang terkirim lebih dari sekali? | E02 | E13 |
| t4 | event_id mana yang statusnya tidak tercatat? | E05 | E14 |
| t5 | Pukul berapa WIB respons 503 pertama dari portal? | 09:00:03 | 13:30:09 |
| t6 | Urutkan event_id portal yang unik dari yang paling awal. | E01, E02, E04, E06 | E11, E13, E14, E15, E16, E18 |
| t7 | Berapa persen kejadian portal unik yang berstatus 503? | 50 | 16,67 |
| t8 | Berapa kejadian API unik yang tercatat berstatus 200? | 2 | 1 |

## Alasan di balik angka set utama

- **Baris dan kejadian.** Ada 8 baris dan 7 kejadian unik karena E02 terkirim dua kali dengan isi identik.
- **Data yang belum lengkap.** E05 berasal dari API dan tidak memiliki status. Kita tidak tahu apakah permintaan itu berhasil.
- **Portal.** Kejadian uniknya E01, E02, E04, E06. E02 (09.00.03 WIB) dan E04 (09.00.31 WIB) berstatus 503, jadi 2 dari 4 atau 50%.
- **Pemulihan.** E06 pada 09.02.00 WIB memperlihatkan satu respons 200. Satu permintaan berhasil belum membuktikan portal pulih untuk semua pengguna.
- **API.** E03 dan E07 berstatus 200, sedangkan E05 tidak diketahui. Pertanyaan "apakah semua layanan terdampak" dijawab: portal menunjukkan kegagalan pada sampel ini; API memiliki dua respons berhasil dan satu yang tidak diketahui, sehingga belum dapat dinyatakan sehat seluruhnya. Email, direktori, dan layanan lain tidak ada dalam data.

## Yang tidak dapat disimpulkan

Persentase 50% hanya berlaku untuk empat kejadian ini. Berkas tidak memuat penyebab, durasi pasti gangguan, jumlah pengguna terdampak, tanda serangan, atau kondisi seluruh API. Status 503 berarti server sedang tidak dapat menangani permintaan; kelebihan beban, pemeliharaan, dan kerusakan komponen di belakangnya sama-sama mungkin. Lihat [503 Service Unavailable](../../../http-reference/status-codes/503-service-unavailable.md).

## Gangguan atau insiden keamanan?

Yang terbukti adalah gangguan ketersediaan pada sebagian sampel. Dugaan serangan membutuhkan bukti lain, misalnya lonjakan permintaan dari sumber tertentu atau perubahan tidak sah. Catat sebagai gangguan layanan dengan penyebab belum diketahui, lalu naikkan klasifikasinya bila bukti baru mendukung.

## Contoh catatan eskalasi

> **Untuk: pemilik Portal Mahasiswa.** Pada 12 Mei 2026, dua dari empat kejadian portal dalam sampel berstatus 503: E02 (09.00.03 WIB) dan E04 (09.00.31 WIB). E06 pada 09.02.00 WIB berhasil, tetapi pemulihan penuh belum terbukti. API memiliki dua respons 200 dan satu status tidak tercatat (E05). Penyebab belum diketahui dan belum ada bukti serangan. Mohon metrik kesehatan, log lengkap 08.50–09.15 WIB, dan catatan perubahan pagi ini. Saya memantau tiket ini dan akan memperbarui setelah data diterima.

## Set varian

Di sini API juga memiliki satu 503 (E12), E13 terkirim tiga kali, dan E14 adalah kejadian portal tanpa status. Proporsi 503 portal 16,67%. Karena E14 tidak diketahui, proporsi sebenarnya bisa lebih tinggi; tuliskan batas itu.

## Jawaban lain yang tetap sah

- Untuk t7, menghitung hanya kejadian berstatus tercatat dapat diterima pada laporan bila penyebutnya disebutkan. Pada set varian hasilnya menjadi 20%, bukan 16,67%. Pemeriksa otomatis memakai definisi pada soal.
- Klasifikasi awal "gangguan, penyebab belum diketahui" dan "event menunggu data" sama-sama sah selama alasannya ditulis.
