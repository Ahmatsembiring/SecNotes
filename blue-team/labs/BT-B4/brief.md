# BT-B4 — Satu transaksi, tiga sumber log

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Mahasiswa melaporkan aplikasi Android gagal memuat nilai. Tim Android menyalahkan server, tim server menyalahkan jaringan. Anda memegang potongan log dari aplikasi, gateway, dan backend untuk satu perangkat uji.

## Pertanyaan yang harus dijawab

Di lapisan mana transaksi mahasiswa gagal, dan data apa yang seharusnya tidak pernah masuk log?

## Batas kewenangan

- Jangan memakai atau menguji token apa pun yang muncul di log, walaupun terlihat palsu.
- Pencabutan token dan perubahan kode dilakukan pemilik layanan.

## Waktu dan alat

- Membaca bahan: sekitar 15 menit. Mengerjakan: sekitar 75 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, Python (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026.

## Berkas

| Berkas | Isi |
|---|---|
| `client.jsonl` | Log yang dikirim aplikasi saat pengguna menyetujui pengiriman diagnosis. |
| `gateway.jsonl` | Satu baris per permintaan yang sampai ke gateway. |
| `backend.jsonl` | Satu baris per permintaan yang diproses backend. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
