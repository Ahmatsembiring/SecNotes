# BT-D1 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Baca `aturan-v1.yml`. `selection` meminta dua syarat sekaligus: `action` = group_add **dan** `group_name` salah satu dari tiga nama. Daftar di bawah satu field berarti "atau".
2. Terapkan pada `fixture.csv` set contoh: F301, F302, F303, F305, F306.
3. Baca `aturan-v2.yml`. Tambahannya `change_id: ''`, artinya nomor perubahan kosong. Hasil: F301, F305.
4. Bandingkan dengan label. V1 menandai 5, dua di antaranya perlu ditinjau: precision 40%. V2 menandai 2, satu benar: 50%.
5. Cari yang hilang. F303 perlu ditinjau karena nomor perubahannya dari tahun lalu, tetapi v2 menganggap kolom terisi sudah cukup. Itu **regresi**.

## Dengan Sigma dan SQLite

```bash
sigma convert -t sqlite --without-pipeline aturan-v2.yml
```

Backend sqlite menulis kueri terhadap tabel bernama `logs`. Karena itu, impor fixture dengan nama tabel tersebut, lalu jalankan kuerinya:

```bash
sqlite3 -csv -cmd ".import --csv fixture.csv logs" ":memory:" "SELECT event_id FROM logs WHERE action='group_add' AND group_name IN ('Domain Admins','Administrators','sudo') AND change_id='';"
```

Konversi yang berhasil hanya membuktikan sintaksnya terbaca. Perilaku aturan baru terbukti setelah hasil kueri dibandingkan dengan label.
