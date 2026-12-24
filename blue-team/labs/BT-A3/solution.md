# BT-A3 — Pembahasan

## Kunci soal objektif

Nilai berikut dihitung dari berkas di `data/` oleh dua mesin terpisah (TypeScript dan Python).

| Kode | Pertanyaan | Set utama | Set varian |
|---|---|---|---|
| t1 | Berapa item yang diperiksa pada host Linux? | 9 | 6 |
| t2 | Item mana yang belum memiliki acuan? | I14 | I25 |
| t3 | Item akun, grup, layanan, atau izin mana yang menyimpang dari acuan? | I02, I03, I10, I12, I15 | I24, I26, I31 |
| t4 | Dari penyimpangan pada t3, mana yang tidak memiliki tiket perubahan? | I02, I03, I12, I15 | I26, I31 |
| t5 | Berapa persen item akun, grup, layanan, dan izin yang menyimpang? | 45,45 | 33,33 |

## Alasan di balik angka set utama

Menyimpang: I02, I03, I10, I12, I15. Tanpa tiket: I02, I03, I12, I15. I10 memiliki CHG-0512; tetap periksa apakah tiket itu memang mengizinkan `deploy` masuk grup `sudo` dan sampai kapan.

I14 belum memiliki acuan. Port 8080 bisa berupa titik pemeriksaan kesehatan atau layanan yang terlupa. Tulis "belum dinilai".

## Yang memengaruhi bukti

- **I12, rsyslog berhenti.** Log dari host ini mungkin tidak sampai ke server pusat. Sepi bukan berarti sehat.
- **I16, selisih 184 detik.** Urutan kejadian lintas host akan salah lebih dari tiga menit. Catat selisihnya sebelum menggabungkan timeline. Item waktu tidak dihitung pada t3 karena acuannya berupa rentang, tetapi 184 jelas di luar 0–5.

## Prioritas

Mulai dari I12 dan I16 karena keduanya menentukan apakah bukti lain dapat dipercaya. Berikutnya I03 dan I02 (hak administrator untuk akun praktik, akun Guest aktif), lalu I15 karena `0644` membuat berkas konfigurasi terbaca semua pengguna lokal.

## Jawaban lain yang tetap sah

Mendahulukan I03 dapat diterima bila WS-LAB-07 dipakai bersama banyak mahasiswa. Sebutkan alasan itu dan tetap laporkan I12 sebagai celah bukti.
