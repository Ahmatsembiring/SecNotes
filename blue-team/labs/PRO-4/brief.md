# PRO-4 — Pimpin operasi pertahanan kampus

> **Simulasi sintetis:** Kampus Arunika, orang, dan seluruh datanya fiktif. Data dibuat untuk latihan ini, bukan hasil tangkapan sistem nyata.

## Peran dan situasi

Anda memimpin pertahanan kampus selama satu tahun simulasi. Dana tidak cukup untuk semua usulan. Setelah rencana disusun, penilai menjalankan simulasi insiden yang menguji apakah pilihan Anda berfungsi.

## Pertanyaan yang harus dijawab

Dengan dana terbatas, kontrol mana yang dipilih, dan dapatkah Anda mempertahankannya saat insiden terjadi?

## Batas kewenangan

- Seluruh simulasi berlangsung di atas kertas.
- Pimpinan menyetujui anggaran dan menerima risiko. Bagian hukum memutuskan pemberitahuan. Anda memberi rekomendasi beserta akibatnya.
- Proyek ini belum lulus tanpa penilai manusia.

## Waktu dan alat

- Membaca bahan: sekitar 30 menit. Mengerjakan: sekitar 300 menit. Angka ini perkiraan penulis, bukan hasil pengukuran.
- Alat: Spreadsheet, Editor Markdown, Penilai manusia (tanpa instalasi).
- Status uji: tabel web dan periksa.py dijalankan pada 24 Desember 2026. Belum pernah dinilai oleh peninjau manusia.

## Berkas

| Berkas | Isi |
|---|---|
| `kontrol.csv` | Usulan kontrol untuk satu tahun. Poin risiko adalah penilaian latihan. |
| `anggaran.csv` | Batas dana. |
| `retensi.csv` | Volume dan lama simpan. |
| `simulasi.jsonl` | Baca bertahap bersama penilai. Tulis keputusan sebelum membuka baris berikutnya. |

Ada tiga set data dengan struktur sama: `contoh` dipakai di demonstrasi, `utama` untuk soal, dan `varian` untuk mencoba kembali. Arti setiap field ada di tab Data dan di `lab.json`.
