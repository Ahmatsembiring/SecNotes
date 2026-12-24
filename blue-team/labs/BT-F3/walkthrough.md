# BT-F3 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Simpan `antrean.jsonl`, `aset.csv`, dan `pipeline.py` set contoh di satu folder. Baca `pipeline.py`: impornya hanya `csv`, `json`, `sys`, dan `datetime`. Tidak ada modul jaringan.
2. Jalankan uji dulu:

   ```text
   python pipeline.py --uji
   ```

   Hasil: `uji lulus: 4 pernyataan`.

3. Jalankan `python pipeline.py`. Hasil set contoh: `draf 6, ditolak 2, duplikat 1`.
4. Cocokkan: file memiliki 9 baris. Satu bukan JSON, jadi 8 sah. Unik 7. Q304 ditolak karena severity kosong. Sisa 6 draf. 6 + 2 + 1 = 9: tidak ada baris yang hilang diam-diam.
5. Buka `draf-tiket.jsonl`. Q306 tampil paling atas tanpa skor karena asetnya tidak dikenal. Menaruhnya di bawah akan menyembunyikan celah inventaris.
6. Buka `ditolak.jsonl`. Setiap baris memiliki nomor dan alasan.

Jalankan dua kali. Hasilnya sama karena pipeline menulis ulang keluarannya, tidak menambah di akhir. Sifat ini disebut **idempoten**.
