# BT-E4 — Langkah kerja dengan data contoh

> **Catatan:** Demonstrasi ini memakai set `contoh`. Angkanya berbeda dari soal utama dan varian, jadi yang perlu Anda pindahkan adalah caranya.

1. Gabungkan `inventaris.csv` dan `advisori.csv` set contoh lewat `produk`. Bandingkan `build` dengan `build_aman` sebagai **angka**.
2. Rentan: P301, P302, P304. P303 memakai build 920, di atas 905, jadi sudah aman walaupun produknya disebut advisori.
3. CVSS tertinggi dimiliki P302 (9,8), tetapi hostnya server uji, tidak terpapar internet, dan peluang eksploitasinya 0,03.
4. Terpapar internet dan sudah dieksploitasi: P301. CVSS-nya 8,1. Inilah yang didahulukan.
5. Periksa pengecualian: EX-301 sudah berakhir kemarin. Pengecualian yang berakhir tidak otomatis diperpanjang.

## Dengan SQLite

```bash
sqlite3 -box -cmd ".import --csv inventaris.csv inv" -cmd ".import --csv advisori.csv adv" ":memory:" "SELECT item_id, host, cvss, epss, dieksploitasi, terpapar_internet FROM inv JOIN adv USING (produk) WHERE CAST(build AS INTEGER) < CAST(build_aman AS INTEGER) ORDER BY dieksploitasi DESC, terpapar_internet DESC, CAST(epss AS REAL) DESC;"
```

`CAST` penting karena `.import` membuat kolom teks. Tanpa `CAST`, "920" dan "1000" dibandingkan per huruf dan hasilnya salah.
