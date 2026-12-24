# SP-2 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Gabungkan set contoh dengan kesehatan sumber:

   ```bash
   sqlite3 -box -cmd ".import --csv aturan.csv a" -cmd ".import --csv sumber.csv s" ":memory:" "SELECT a.aturan_id, a.nama, s.keadaan, a.alert_90h, CASE WHEN a.alert_90h > 0 THEN round(100.0 * a.benar_90h / a.alert_90h, 1) END AS precision_persen, round(a.alert_90h * a.menit_per_alert / 60.0, 1) AS jam FROM a JOIN s USING (sumber) ORDER BY jam DESC;"
   ```

2. R303 memiliki nol alert. Sumbernya mati, jadi angka nol tidak berarti aman. Kolom precision kosong karena pembaginya nol.
3. R302 belum pernah diuji. Alert-nya ada, tetapi tidak ada bukti bahwa kasus yang seharusnya tertangkap memang tertangkap.
4. R301, R302, R303 berurutan memakai jam terbanyak. Total 34 jam per 90 hari.
5. Aturan pertama yang ditangani bukan yang paling ribut, melainkan yang *diam karena rusak*.
