# BT-D3 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Berapa catatan riwayat yang cocok dengan indikator mana pun, tanpa melihat masa berlaku? | 10 | 9 |
| t2 | Berapa catatan yang cocok selama indikatornya masih berlaku? | 5 | 5 |
| t3 | Host mana yang cocok selama indikator masih berlaku? | LAB-07, PC-PERPUS-1 | PC-TU-3 |
| t4 | Host mana yang cocok dengan indikator setelah masa berlakunya berakhir? | PC-HUMAS-2 | LAB-04 |
| t5 | Berapa catatan yang nama prosesnya kosong? | 18 | 27 |

## Alasan di balik angka set utama

10 catatan cocok dengan daftar, hanya 5 di dalam masa berlaku. Host yang tersisa: LAB-07, PC-PERPUS-1. Host yang cocok dengan indikator kedaluwarsa: PC-HUMAS-2.

| Host | Mendukung | Menyangkal atau melemahkan | Keputusan |
|---|---|---|---|
| LAB-07 | Berulang hampir pada jam yang sama setiap hari dari `editor.exe`; editor tidak lazim menanyakan domain itu | Keyakinan indikator sedang; mungkin fitur pembaruan pihak ketiga | Lanjutkan. Minta pemilik memeriksa ekstensi editor |
| PC-PERPUS-1 | Cocok dengan berkas-bersama.example | Layanan umum, keyakinan rendah, dari browser, hanya sekali dalam masa berlaku | Tutup dengan catatan |
| PC-HUMAS-2 | Berulang | Indikator berakhir 20 hari sebelum periode; situs sudah dibersihkan | Bukan temuan |

SRV-WEB-01 cocok satu kali pada 9 Mei, dua hari *sebelum* indikator mulai berlaku, dan nama prosesnya kosong. Catat sebagai konteks berkeyakinan rendah, lalu tanyakan apakah pengirim mengetahui aktivitas sebelum 11 Mei.

18 catatan tidak memiliki nama proses, terutama dari server. Hipotesis "proses tak wajar" tidak dapat diuji di sana.

## Keputusan tentang indikator

- pembaruan-cepat.example: tetap dipakai sampai `valid_until`, lalu ditinjau.
- statistik-web.example: keluarkan dari pencocokan otomatis.
- berkas-bersama.example: jangan dijadikan alert sendirian karena terlalu umum.

Hunting yang tidak menemukan apa-apa tetap memiliki hasil bila Anda mencatat rentang data, celahnya, dan ide deteksi baru. Contoh di sini: "proses selain browser menanyakan domain yang jarang".

## Set varian

PC-TU-3 cocok lima kali di dalam masa berlaku, berulang tiap 12 jam, dengan indikator berkeyakinan tinggi. Nama prosesnya kosong. Prioritaskan melengkapi data proses sebelum menyimpulkan.

## Jawaban lain yang tetap sah

Memasukkan PC-PERPUS-1 ke daftar tinjauan masih wajar bila Anda menuliskannya sebagai prioritas rendah beserta alasannya.
