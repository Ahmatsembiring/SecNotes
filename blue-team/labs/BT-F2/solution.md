# BT-F2 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Pemeriksaan mana (cek_id) yang belum terpenuhi? | K102, K105, K106, K109 | K201, K202, K203, K205 |
| t2 | Berapa persen kontrol yang terpenuhi? | 60 | 60 |
| t3 | Workload mana yang memakai komponen di bawah build aman? | portal | notifikasi, pembayaran |
| t4 | Komponen rentan mana yang merupakan dependensi transitif? | pustaka-log | pustaka-xml |
| t5 | Berapa sumber log yang tidak dikumpulkan? | 2 | 1 |

## Alasan di balik angka set utama

Belum terpenuhi: K102, K105, K106, K109. Terpenuhi 60%.

| Workload | Temuan | Perbaikan |
|---|---|---|
| portal | Image memakai tag | Pakai digest dari hasil CI |
| portal | allowPrivilegeEscalation tidak ditulis | Tulis false |
| api-akademik | runAsNonRoot tidak ditulis | Siapkan image tanpa root, lalu tulis true |
| api-akademik | Rahasia ditulis langsung sebagai nilai | Pindah ke Secret atau pengelola rahasia, lalu **ganti rahasianya** |

Memindahkan rahasia saja tidak cukup karena nilai lama sudah ada di riwayat Git. [Dokumentasi Kubernetes](https://kubernetes.io/docs/concepts/configuration/secret/) juga mengingatkan bahwa Secret secara bawaan tersimpan tanpa enkripsi di etcd; aktifkan enkripsi dan batasi aksesnya.

Komponen rentan ada pada portal. Pada portal, `pustaka-log` build 88 terdampak, sedangkan build 91 di api-akademik tidak. Komponen `klien-db` build 40 melewati build aman 39.

## Bukti yang tidak akan ada

2 sumber tidak dikumpulkan: audit API cluster dan log registry. Event cluster hanya disimpan satu hari. Bila insiden ditemukan tiga hari kemudian, perubahan deployment dan pembacaan Secret tidak dapat ditelusuri.

Untuk audit cluster, tingkat Metadata mencatat siapa dan apa tanpa isi permintaan. Mulailah dari sana untuk Secret agar nilainya tidak ikut masuk log.

## Keputusan yang dapat dipertanggungjawabkan

Lanjut dengan syarat: rahasia api-akademik diganti dan dipindahkan **sebelum** rilis, audit Metadata aktif sebelum rilis, digest dan advisori kritis selesai pada rilis berikut dengan tenggat dan pemilik.

## Set varian

Seluruh temuan kontrol ada pada satu workload (notifikasi), tetapi pustaka-xml yang rentan dipakai keduanya. Workload dengan konfigurasi rapi pun tetap dapat memakai komponen rentan. Riwayat CI/CD tidak dikumpulkan, sehingga asal image tidak dapat dibuktikan.

## Jawaban lain yang tetap sah

Menahan rilis sampai semua kontrol terpenuhi juga sah bila tidak ada tenggat layanan. Jelaskan biaya penundaannya.
