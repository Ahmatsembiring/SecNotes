# BT-B2 — Portal terputus dan log menghilang

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Pemantau eksternal mencatat portal beberapa kali tidak menjawab. Administrator mengekspor journal selama 50 menit. Ia menambahkan: "Setelah itu tenang, sepertinya sudah pulih." Anda diminta memeriksa apakah ketenangan itu nyata.

## Pertanyaan yang harus dijawab

Apa yang terjadi pada layanan portal, dan bagian waktu mana yang tidak dapat kita ceritakan?

## Batas kewenangan

- Analisis hanya pada ekspor. Jangan memulai ulang layanan atau mengubah konfigurasi rotasi.
- Kesimpulan tentang periode tanpa data harus ditulis sebagai kemungkinan.

## Waktu dan alat

- Membaca bahan: sekitar 15 menit. Mengerjakan: sekitar 60 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Tabel di browser, jq, journalctl (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. Perintah jq pada walkthrough dijalankan dengan jq 1.8.2.

## Berkas

| Berkas | Isi |
|---|---|
| `journal.jsonl` | Format mengikuti journalctl -o json dengan field terpilih. Isinya sintetis. |
| `layanan.log` | Varian teks biasa berwaktu lokal WIB tanpa penanda zona. Rotasi berkas terjadi di tengah kejadian. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
