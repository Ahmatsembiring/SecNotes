# PRO-2 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Impor data latih set contoh ke SQLite dan lihat siapa yang memicu v1:

   ```bash
   sqlite3 -box -cmd ".import --csv latih.csv jendela" ":memory:" "SELECT jenis_akun, label, count(*) AS n, sum(CAST(menit_triase AS INTEGER)) AS menit FROM jendela WHERE CAST(gagal AS INTEGER) >= 5 GROUP BY jenis_akun, label;"
   ```

2. Precision v1 pada data latih contoh 26,67%. Lihat kelompok `layanan`: banyak gagal, satu alamat, tidak pernah berhasil. Polanya konfigurasi rusak.
3. Coba v2. Recall 50%. Yang hilang: G3L021, G3L032. Buka barisnya dan lihat `jenis_akun`.
4. Ubah pertanyaan. Bukan "berapa ambang terbaik?", tetapi "kelompok mana yang memiliki pola berbeda?"
5. Tulis v3 sebagai beberapa syarat yang masing-masing punya alasan. Simpan ke Git, catat waktunya, baru buka `uji.csv`.
6. Laporkan hasil uji apa adanya, termasuk bila lebih buruk daripada data latih.
