# BT-D3 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Tulis hipotesis lebih dulu: "Bila ada host yang memakai situs unduhan tiruan, riwayat DNS menunjukkan pertanyaan ke domain itu **selama indikator berlaku**, dari proses yang tidak semestinya."
2. Buka `indikator.csv` set contoh. Catat masa berlaku tiap domain.
3. Cari kedua domain di `riwayat.csv`. Seluruhnya 4 catatan cocok.
4. Bandingkan `time_utc` dengan `valid_from` dan `valid_until`. Tersisa 2 catatan dari LAB-01.
5. LAB-03 cocok dengan indikator yang sudah berakhir. LAB-05 cocok dengan domain yang berlaku, tetapi *sebelum* masa berlakunya. Pengirim belum memiliki dasar untuk tanggal itu; catat sebagai konteks, jangan dibuang.
6. Penyangkal untuk LAB-01: prosesnya `browser.exe`, dua pertanyaan berjarak hampir 15 menit, tidak berulang pada hari lain. Kunjungan biasa mungkin saja.
7. Putuskan: keyakinan rendah sampai sedang; minta riwayat unduhan dari pemilik laboratorium.

## Dengan SQLite

```bash
sqlite3 -box -cmd ".import --csv riwayat.csv r" -cmd ".import --csv indikator.csv i" ":memory:" "SELECT r.record_id, r.time_utc, r.host, r.domain, r.time_utc BETWEEN i.valid_from AND i.valid_until AS berlaku FROM r JOIN i USING (domain) ORDER BY r.time_utc;"
```

Kolom `berlaku` bernilai 1 bila waktunya berada di dalam masa berlaku.
