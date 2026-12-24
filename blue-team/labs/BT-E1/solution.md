# BT-E1 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Informasi mana yang belum diverifikasi? | I101, I105 | I202, I205 |
| t2 | Informasi mana yang menyatakan insiden? | I104 | I204 |
| t3 | Pukul berapa WIB insiden dinyatakan? | 08:21:00 | 13:33:00 |
| t4 | inject_id mana yang berisi bukti terverifikasi tentang layanan? | I102, I103, I108 | I203, I207 |
| t5 | Berapa peran yang belum memiliki orang? | 2 | 1 |
| t6 | Berapa menit jeda terpanjang antar pembaruan kepada manajemen? | 48 | 24 |

## Alasan di balik angka set utama

Belum diverifikasi: I101, I105. Laporan pertama kemudian dikuatkan bukti, sedangkan klaim kebocoran email tidak memiliki bukti apa pun. Insiden dinyatakan lewat I104 pada 08:21:00 WIB, 21 menit setelah laporan pertama.

Dua peran kosong adalah Komunikasi dan Pencatat. Akibatnya dapat diduga: jeda pembaruan mencapai 48 menit, melewati kebijakan 30 menit, tepat ketika bagian hukum bertanya.

## Cakupan

| Terkonfirmasi | Diduga | Belum diperiksa |
|---|---|---|
| Portal dan API nilai; a_517 membuka 212 halaman nilai | Akun lain memakai celah yang sama sejak CHG-0650 | Email (hanya rumor), aplikasi Android yang memakai API sama |

Akun a_517 mungkin dipakai pelaku, dipinjam orang lain, atau dijalankan skrip yang salah. Data menunjukkan akun, bukan orang.

## Tindakan yang sebanding

Mematikan fitur nilai, bukan seluruh portal, membatasi dampak sambil menjaga KRS tetap berjalan. "Uji lulus di lingkungan uji" belum cukup untuk menyalakan kembali. Minta uji dengan akun berbeda di produksi oleh pemilik layanan dan pemantauan akses lintas akun.

## Contoh pembaruan

> **Status 09.30 WIB, insiden tingkat tinggi.** Sejak rilis CHG-0650, sebagian halaman nilai dapat dibuka akun yang tidak berhak. Fitur nilai dimatikan pukul 08.38; layanan lain berjalan. Satu akun terbukti membuka 212 halaman. Jumlah orang terdampak dan akun lain masih dihitung. Klaim di media sosial tentang email belum memiliki bukti. Kami meminta penunjukan penanggung jawab komunikasi. Pembaruan berikut 10.00 WIB.

Kewajiban pemberitahuan kepada subjek data atau lembaga diputuskan bagian hukum menurut aturan yang berlaku, termasuk UU Nomor 27 Tahun 2022. Analis menyediakan fakta dan waktunya.

## Kriteria menutup

Celah tertutup dan diuji di produksi, cakupan akun selesai dihitung, pemberitahuan diputuskan, pemantauan tambahan berjalan pada periode yang disepakati, dan tinjauan pascainsiden dijadwalkan.

## Set varian

Email sempat diduga terdampak, lalu dijelaskan oleh pencabutan token terjadwal. Cakupan boleh mengecil; tulis alasannya. Penyelidik teknis belum ditunjuk.

## Jawaban lain yang tetap sah

Menyatakan insiden lebih awal, setelah informasi kedua, dapat diterima. Menunggu lebih lama daripada informasi ketiga sulit dipertahankan karena dampaknya sudah terbukti.
