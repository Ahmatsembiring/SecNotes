---
description: "Menyusun pipeline bertahap"
labId: LAB-04
moduleRef: M04
labOs: "Linux"
labLevel: intermediate
minutes: 35
verified: tested
---

# LAB-04 — Menemukan pola pada log

**Diuji** pada 2026-12-24 di container Ubuntu 24.04. Output di bawah adalah rekaman; PID, waktu, dan ukuran Anda akan berbeda.

## Informasi lab

| | |
|---|---|
| ID | LAB-04 |
| Sistem operasi | Linux |
| Tingkat | intermediate |
| Perkiraan waktu | 35 menit |
| Alat | grep, awk, sort, uniq, jq |
| Dataset | `log/`, `data/` |
| Prasyarat | LAB-01 |

## Tujuan

- Menyusun pipeline bertahap.
- Menghubungkan dua log.
- Memeriksa hasil dengan cara kedua.

## Langkah

### 1. Kenali format

```console
$ head -2 log/akses.log
192.0.2.10 - - [20/Dec/2026:08:00:01 +0700] "GET / HTTP/1.1" 200 5120 "-" "Mozilla/5.0"
192.0.2.10 - - [20/Dec/2026:08:00:02 +0700] "GET /css/gaya.css HTTP/1.1" 200 2048 "-" "Mozilla/5.0"
```

Kolom 1 alamat, 7 path, 9 status, 10 ukuran.

### 2. Hitung status

```console
$ awk '{print $9}' log/akses.log | sort | uniq -c | sort -rn
      6 200
      4 401
      3 503
      1 404
      1 304
      1 302
```

Total harus 16, sama dengan jumlah baris.

### 3. Siapa yang ditolak

```console
$ awk '$9 == 401 {print $1, $7}' log/akses.log | sort | uniq -c
      4 203.0.113.55 /login
```

Satu alamat, satu path, berulang.

### 4. Bandingkan dengan log autentikasi

```console
$ grep -c 'Failed password' log/auth.log; grep 'Accepted' log/auth.log
4
Dec 20 07:58:12 web-01 sshd[1201]: Accepted publickey for andi from 192.0.2.10 port 51514 ssh2
Dec 20 08:10:11 web-01 sshd[1301]: Accepted password for bunga from 192.0.2.24 port 52200 ssh2
```

Kegagalan saja belum cukup. Pertanyaan terpentingnya: adakah login berhasil sesudahnya?

### 5. Cari penyebab 503

```console
$ awk '$9 == 503 {print $4, $7}' log/akses.log; grep -E 'ERROR|pulih' log/aplikasi.log
[20/Dec/2026:08:05:44 /laporan
[20/Dec/2026:08:05:50 /laporan
[20/Dec/2026:08:06:02 /laporan
2026-12-20T08:05:40 ERROR koneksi-db gagal host=db-01 alasan="connection refused"
2026-12-20T08:05:44 ERROR laporan id=77 status=503
2026-12-20T08:05:50 ERROR laporan id=78 status=503
2026-12-20T08:06:02 ERROR laporan id=79 status=503
2026-12-20T08:08:30 INFO  koneksi-db pulih host=db-01
```

Cocokkan menitnya: kesalahan aplikasi menjelaskan status 503.

### 6. Data terstruktur

```console
$ jq -r '.server[] | select(.disk_persen > 80) | "\(.nama) \(.disk_persen)%"' data/server.json
web-02 91%
```

Tidak perlu mengurai teks.

## Interpretasi

Alamat `203.0.113.55` gagal login di web **dan** SSH, tetapi tidak ada `Accepted` dari alamat itu. Kesimpulan yang didukung data: percobaan masuk yang belum terbukti berhasil. Sementara itu 503 pada `/laporan` disebabkan koneksi database ditolak, masalah berbeda yang kebetulan berdekatan waktunya.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| Kolom awk bergeser | Format log bukan *combined*; periksa `head -1`. |

## Pembersihan

Tidak ada file yang dibuat.

## Pertanyaan evaluasi

1. Bagaimana membuktikan pipeline status tidak kehilangan baris?
2. Apakah percobaan login itu penyebab 503?

<details><summary>Pembahasan</summary>

1. Jumlahkan kolom pertama (6+4+3+1+1+1) dan bandingkan dengan `wc -l log/akses.log`, yaitu 16.
2. Tidak ada bukti. Log aplikasi menunjukkan koneksi database ditolak. Waktu yang berdekatan bukan hubungan sebab akibat.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Pipeline | Angka 6, 4, 3, 1, 1, 1 | 3 |
| Korelasi | 503 dihubungkan ke log aplikasi | 4 |
| Kesimpulan jujur | Tidak mengklaim login berhasil | 3 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
