# BT-B2 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Berapa catatan dalam journal.jsonl? | 41 | 42 |
| t2 | Berapa catatan dengan tingkat error atau lebih parah (PRIORITY 0–3)? | 3 | 2 |
| t3 | Berapa kali systemd memulai kembali portal.service? | 3 | 2 |
| t4 | Berapa lama jeda terpanjang antar catatan? | 976 | 620 |
| t5 | Pukul berapa WIB kesalahan basis data pertama tercatat? | 11:10:00 | 20:05:00 |
| t6 | Unit mana yang mencatat pesan pengiriman log tertunda (suspended)? | rsyslog.service | rsyslog.service |

## Rekonstruksi set utama

| WIB | Bukti | Fakta |
|---|---|---|
| 11:10:00 | PRIORITY 3 pertama | Portal gagal karena batas koneksi basis data tercapai |
| 11.10.00–11.10.39 | 3 error, 3 kali mulai ulang | Layanan gagal berulang lalu dinyalakan lagi oleh systemd |
| 11.21.45 | rsyslogd *suspended* | Pengiriman log tertunda |
| 11.22–11.38 | tidak ada catatan | **Tidak diketahui** |
| 11.38.05 | rsyslogd *resumed* | Pengiriman log berjalan lagi |

Jeda terpanjang 976 detik, sekitar 16 menit. Pada waktu normal, jarak antar catatan portal 60–90 detik.

## Apa arti periode kosong

"Tenang" tidak terbukti. Beberapa kemungkinan: portal sehat tetapi lognya tidak tersimpan, portal kembali gagal, atau host sempat berhenti. Pesan rsyslogd mendukung kemungkinan pertama, tetapi tidak menyingkirkan yang lain. Isi celah itu dengan log load balancer, metrik basis data, dan pemantau eksternal.

Tulis juga batas penyebab: "batas koneksi tercapai" adalah gejala. Lonjakan pengguna, koneksi yang tidak ditutup, dan konfigurasi yang terlalu rendah sama-sama mungkin.

## Contoh permintaan

> Mohon log load balancer dan metrik koneksi basis data untuk SRV-WEB-01, 14 Mei 2026 pukul 11.05–11.45 WIB, serta journal lokal sebelum dirotasi. Data yang kami miliki kosong sekitar 11.22–11.38 WIB. Mohon jangan menghapus berkas rotasi sampai analisis selesai.

## Set varian

2 kesalahan, 2 kali mulai ulang, dan jeda 620 detik mulai sekitar 20.15 WIB.

## Jawaban lain yang tetap sah

Batas jeda boleh ditulis dari catatan terakhir sebelum kosong sampai catatan pertama sesudahnya, atau dari pesan rsyslogd. Sebutkan definisinya.
