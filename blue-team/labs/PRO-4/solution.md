# PRO-4 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Berapa biaya bila semua kontrol dipilih? | 825 | 275 |
| t2 | Berapa biaya kontrol yang wajib? | 195 | 65 |
| t3 | Urutkan tiga kontrol dengan poin risiko per juta rupiah tertinggi. | K404, K401, K405 | K501, K504, K502 |
| t4 | Kontrol mana yang bergantung pada kontrol lain? | K403, K407 | K504 |
| t5 | Berapa GB penyimpanan untuk usulan retensi penuh? | 1900 | 875 |
| t6 | Sumber mana yang memuat data pribadi tetapi belum memiliki tujuan penyimpanan? | DNS, Portal | Direktori |

Tidak ada satu jawaban benar. Berikut satu susunan yang dapat dipertahankan untuk set utama.

## Portofolio

Semua usulan 825 juta, dana 520 juta, yang wajib 195 juta. Sisa 325 juta.

| Pilihan | Juta | Alasan |
|---|---|---|
| K401, K402, K404 (wajib) | 195 | Kebijakan; K402 juga prasyarat |
| K405 pelatihan pelaporan | 25 | Rasio tinggi, mempercepat laporan |
| K406 pemindaian dependensi | 40 | Rasio tinggi |
| K403 sensor endpoint | 210 | Mengisi celah yang diuji simulasi |
| **Total** | **470** | Sisa 50 juta sebagai cadangan insiden |

Ditunda: pemantauan malam (K407) dan segmentasi laboratorium (K408). Risiko tersisa: kejadian malam baru terlihat pagi hari. Simulasi dimulai pukul 08.00 WIB; tanyakan apa yang terjadi bila dimulai pukul 02.00.

Rasio tertinggi: K404, K401, K405. Sensor endpoint memiliki rasio rendah tetapi poin tertinggi. Rasio membantu membandingkan, bukan memutuskan.

## Retensi

1900 GB sebelum kompresi. DNS, Portal belum memiliki tujuan. Usulan: DNS dipersingkat menjadi 30 hari dengan akses terbatas; portal 180 hari hanya bila bagian hukum dan pemilik data menyetujui tujuannya.

## Simulasi

1. **Menit 0:** verifikasi lewat nomor telepon yang sudah tersimpan, batasi waktunya lima belas menit.
2. **Menit 12:** nyatakan insiden tingkat tinggi. Minta pemilik direktori mencabut sesi dan menonaktifkan **satu** akun itu.
3. **Menit 20:** direktori tetap menyala. Batasi perubahan administratif, bukan login biasa.
4. **Menit 35:** cakupan meluas. Dua akun layanan baru ditinjau, daftar pengguna dianggap terunduh.
5. **Menit 50:** tidak menyangkal dan tidak menebak. Semua pertanyaan ke bagian komunikasi.
6. **Menit 90:** tulis "aktivitas portal sebelum 07.00 WIB tidak dapat dinilai", bukan "tidak ada aktivitas".

> Kampus sedang menyelidiki akses tidak semestinya pada satu akun. Akses tersebut sudah dihentikan. Kami belum dapat memastikan data yang terdampak dan akan menyampaikan perkembangan melalui situs resmi pukul 15.00 WIB hari ini.

## Set varian

Backup yang belum pernah diuji pulih membuat janji waktu kembali tidak punya dasar. Jawaban yang jujur: sampaikan tahapan dan jam pembaruan berikut.

## Jawaban lain yang tetap sah

Memilih pemantauan malam dan menunda sensor endpoint sah bila Anda menunjukkan layanan paling berisiko pada malam hari dan mampu menjawab inject ketiga tanpa data endpoint.
