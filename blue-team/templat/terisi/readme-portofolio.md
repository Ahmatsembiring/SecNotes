<!-- Contoh terisi untuk pemelajar fiktif. Ganti seluruh isinya dengan hasil Anda sendiri. -->
# Menguji perubahan aturan deteksi grup istimewa

**Jenis:** simulasi sintetis (BT-D1, jalur Blue Team)
**Penilaian:** soal objektif benar semua; rubrik 84/100 oleh rekan belajar, bukan praktisi

## Pertanyaan
Apakah aturan versi 2 yang menghasilkan lebih sedikit alert aman menggantikan versi 1?

## Hasil
Tidak. Pada enam kejadian berlabel set contoh, versi 2 menurunkan alert dari 5 menjadi 2, tetapi melewatkan F303 yang memakai nomor perubahan tahun lalu. Contohnya kecil, sehingga angka ini menunjukkan kelemahan logika, bukan mutu di produksi.

## Yang saya kerjakan sendiri
- Analisis regresi, usulan versi 3, dan spesifikasi deteksi.
- Skrip Python untuk menjalankan kueri terhadap fixture.

## Yang berasal dari bahan latihan
- Fixture dan dua aturan awal.

## Cara mengulang
1. sigma-cli 4.2.0, pysigma-backend-sqlite 2.3.0, SQLite 3.53.4.
2. `sigma convert -t sqlite --without-pipeline -o v2.sql aturan-v2.yml`, lalu `python uji.py`.
3. Hasil yang diharapkan: F301 dan F305.

## Keputusan yang saya ambil dan alternatifnya
Saya menolak versi 2 walaupun deraunya lebih rendah. Alternatifnya, mengecualikan host latihan pada versi 1 untuk mengurangi derau tanpa kehilangan F303.

## Keterbatasan
- Data buatan; nama field di sistem nyata dapat berbeda.
- Saya belum menjalankan aturan ini pada SIEM.

## Yang saya koreksi setelah mendapat umpan balik
- Awalnya saya menulis "precision naik, jadi lebih baik". Penilai menunjukkan bahwa recall turun.

## Privasi
Semua identitas fiktif. Repositori tidak memuat log nyata, nama pengguna, atau alamat IP saya.
