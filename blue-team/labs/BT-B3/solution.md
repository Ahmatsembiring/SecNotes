# BT-B3 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Berapa koneksi TCP dalam conn.jsonl? | 6 | 5 |
| t2 | uid koneksi mana yang tidak pernah dibalas (S0)? | C11Arnk03 | C12Arnk02, C12Arnk03 |
| t3 | Nama apa saja yang dijawab NXDOMAIN? | portl.arunika.example | api-lama.arunika.example, cdn.arunika.exmple |
| t4 | request_id mana yang tidak memiliki koneksi pasangan pada conn.jsonl? | req-1104 | req-1203, req-1204 |
| t5 | Koneksi mana (uid) yang tidak memiliki catatan di log aplikasi? | C11Arnk03 | C12Arnk02, C12Arnk03 |
| t6 | Berapa total byte payload dari server (resp_bytes) pada semua koneksi? | 16715 | 14606 |

## Korelasi set utama

Dari 6 koneksi, lima memiliki pasangan di aplikasi. C11Arnk03 tidak, karena berstatus S0: tidak ada balasan yang terlihat sehingga permintaan HTTP tidak terjadi. Log aplikasi tidak dapat mencatat permintaan yang tidak pernah diterimanya.

req-1104 hanya ada di aplikasi. IP kliennya 203.0.113.77, dari luar kampus. Sensor internal tidak berada di jalur itu. Jadi pernyataan "semua permintaan tercatat" benar dari sudut pandang aplikasi, dan pernyataan tim jaringan juga benar.

Koneksi 51005 berstatus RSTR dan aplikasi mencatat 500. Server memutus koneksi setelah error. Keduanya konsisten.

portl.arunika.example dijawab NXDOMAIN. Nama itu mirip "portal" tanpa huruf "a". Salah ketik mungkin; satu pertanyaan tidak cukup untuk menduga hal lain.

## Batas metadata

Dari TLS terlihat IP, port, waktu, ukuran, dan nama server. Path, status, dan identitas pengguna berasal dari log aplikasi. Isi terenkripsi tidak dapat dinilai dari rekaman. S0 juga dapat muncul karena sensor kehilangan paket balasan, jadi tulis "tidak terlihat balasan", bukan "server mati".

## Set varian

Dua koneksi S0 (C12Arnk02, C12Arnk03) dan dua permintaan dari luar (req-1203, req-1204). Dua klien berbeda gagal terhubung dalam 21 detik, lebih layak ditanyakan ke tim jaringan dibanding satu kejadian tunggal.

## Jawaban lain yang tetap sah

Penjelasan lain untuk S0, misalnya firewall membuang SYN atau rute balik berbeda, sama sahnya selama disertai bukti yang akan membedakannya.
