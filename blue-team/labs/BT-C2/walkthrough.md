# BT-C2 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Buka `ingest.csv` set contoh: 249 kejadian. Lihat grafik volume. Penurunannya kecil dan mudah dianggap wajar.
2. Saring `source` satu per satu, urutkan `event_time_utc` menurun, lalu catat waktu teratas. Tiga sumber masih mengirim sampai mendekati akhir. Sumber `api` berhenti pada 10:19:54 WIB.
3. Buka `sumber.csv`. Jeda wajar api 10 menit. Diamnya jauh melewati itu, jadi ini masalah pengiriman atau layanan, belum dapat dibedakan.
4. Hitung rasio 503 portal: 8,33%. Panel ini tidak menunjukkan apa pun tentang sumber yang diam. Itulah sebabnya kesehatan sumber memerlukan panel sendiri.

## Dengan SQLite

Di folder berisi `ingest.csv`:

```bash
sqlite3 -box -cmd ".import --csv ingest.csv ingest" ":memory:" "SELECT source, count(*) AS n, max(event_time_utc) AS terakhir FROM ingest GROUP BY source ORDER BY terakhir;"
```

`.import --csv` memuat berkas ke tabel sementara di memori. `max` pada teks ISO 8601 dengan zona yang sama menghasilkan waktu terbaru. Baris teratas adalah sumber yang paling lama diam.

## Membuat dashboard lokal

```text
python dasbor.py
```

Buka `dasbor.html` di browser. Panel "Kesehatan sumber" memberi teks BERHENTI MENGIRIM, bukan hanya warna. Bila muncul `FileNotFoundError`, terminal belum berada di folder yang sama dengan CSV.
