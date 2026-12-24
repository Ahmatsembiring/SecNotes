# BT-E1 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Buka `inject.jsonl` set contoh, urutkan waktu, dan baca **satu baris saja**. I301 adalah laporan yang belum diverifikasi. Keputusan pertama: verifikasi, belum menyatakan insiden.
2. Baris kedua memberi bukti terverifikasi. Kini ada fakta (setelan publik) dan dampak (tugas dapat dibuka tanpa login).
3. I303 menyatakan insiden pada 10:12:00 WIB, 12 menit setelah laporan pertama.
4. Buka `peran.csv`: 1 peran kosong, yaitu Komunikasi. Pencatat dirangkap koordinator. Rangkap jabatan ini boleh pada insiden kecil, tetapi berisiko saat keputusan menumpuk.
5. Hitung jeda pembaruan: 47 menit. Manajemen tidak mendengar apa pun selama itu walaupun akses sudah dicabut pada menit ke-20.
6. Contoh satu baris log keputusan:

   | Waktu | Keputusan | Alasan dan bukti | Pemutus | Tinjau ulang |
   |---|---|---|---|---|
   | 10.20 WIB | Cabut akses publik | I302: setelan publik sejak kemarin | p_22 | 10.50 WIB |

7. Bedakan **containment** (akses dicabut) dari **selesai**. Siapa yang sudah membuka folder itu belum diketahui.
