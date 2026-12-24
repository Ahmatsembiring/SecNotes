---
description: "Delapan soal modul M14 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M14
---

# Uji M14 — Web Server Administration

Kerjakan setelah membaca modul dan menyelesaikan [LAB-14](../laboratories/LAB-14.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-14-01
type: single
level: beginner
question: "Apa tugas reverse proxy?"
options:
  - text: "Menerima permintaan klien lalu meneruskannya ke aplikasi di belakangnya"
    correct: true
    why: "Juga tempat TLS, batas ukuran, dan log."
  - text: "Menyembunyikan alamat klien dari internet"
    why: "Itu forward proxy."
  - text: "Menyimpan database"
    why: "Bukan tugasnya."
ref: "Modul M14: Perjalanan sebuah permintaan"
review: "Baca ulang \"Perjalanan sebuah permintaan\", lalu ulangi LAB-14 sebelum mencoba lagi."
```

## Soal 2: Mencocokkan

```quiz
id: uji-14-02
type: matching
level: fundamental
question: "Cocokkan status dengan artinya di reverse proxy."
explanation: "Tiga yang pertama mengarah ke kondisi backend."
pairs:
  - { left: "502", right: "Backend menolak atau memberi jawaban tidak sah" }
  - { left: "504", right: "Backend terlalu lama menjawab" }
  - { left: "503", right: "Layanan sementara tidak tersedia" }
  - { left: "404", right: "Path tidak ditemukan" }
ref: "Modul M14: Perjalanan sebuah permintaan"
review: "Baca ulang \"Perjalanan sebuah permintaan\", lalu ulangi LAB-14 sebelum mencoba lagi."
```

## Soal 3: Konsep

```quiz
id: uji-14-03
type: single
level: fundamental
question: "Apa yang dijalankan sebelum `systemctl reload nginx`?"
options:
  - text: "`sudo nginx -s stop`"
    why: "Mematikan layanan."
  - text: "`sudo rm -r /var/cache/nginx`"
    why: "Tidak berkaitan."
  - text: "`sudo nginx -t`"
    correct: true
    why: "Memeriksa sintaks dan file yang dirujuk."
ref: "Modul M14: Konfigurasi NGINX dengan TLS dan aplikasi"
review: "Baca ulang \"Konfigurasi NGINX dengan TLS dan aplikasi\", lalu ulangi LAB-14 sebelum mencoba lagi."
```

## Soal 4: Membaca output

```quiz
id: uji-14-04
type: output
level: intermediate
question: "Apa yang harus diperiksa pertama?"
code: "connect() failed (111: Connection refused) while connecting to upstream,\nupstream: \"http://127.0.0.1:8000/\""
lang: console
options:
  - text: "DNS klien"
    why: "Permintaan sudah sampai ke NGINX."
  - text: "Apakah aplikasi berjalan dan mendengarkan di 127.0.0.1:8000"
    correct: true
    why: "`systemctl status` dan `ss -tln`."
  - text: "Sertifikat TLS"
    why: "Kesalahan terjadi pada koneksi ke backend HTTP."
ref: "Modul M14: Perjalanan sebuah permintaan"
review: "Baca ulang \"Perjalanan sebuah permintaan\", lalu ulangi LAB-14 sebelum mencoba lagi."
```

## Soal 5: Benar atau salah

```quiz
id: uji-14-05
type: truefalse
level: intermediate
statement: "Sertifikat self-signed mengenkripsi lalu lintas."
explanation: "Enkripsinya sama. Yang tidak ada adalah pembuktian identitas oleh pihak yang dipercaya klien."
answer: true
ref: "Modul M14: Konfigurasi NGINX dengan TLS dan aplikasi"
review: "Baca ulang \"Konfigurasi NGINX dengan TLS dan aplikasi\", lalu ulangi LAB-14 sebelum mencoba lagi."
```

## Soal 6: Praktik

```quiz
id: uji-14-06
type: input
level: intermediate
question: "Arahan NGINX 1.24 untuk mendengarkan HTTPS dengan HTTP/2 di port 443? (tanpa titik koma)"
explanation: "Arahan terpisah `http2 on;` baru ada sejak 1.25.1."
hint: "Satu baris `listen`."
accept: ["listen 443 ssl http2"]
ref: "Modul M14: Konfigurasi NGINX dengan TLS dan aplikasi"
review: "Baca ulang \"Konfigurasi NGINX dengan TLS dan aplikasi\", lalu ulangi LAB-14 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-14-07
type: case
level: advanced
scenario: "Aplikasi di belakang proxy mencatat semua klien sebagai 127.0.0.1."
question: "Perbaikan yang aman?"
options:
  - text: "Percayai header itu dari semua sumber"
    why: "Klien dapat memalsukan alamatnya."
  - text: "Buka port aplikasi ke internet"
    why: "Menghilangkan perlindungan proxy."
  - text: "Kirim `X-Forwarded-For` dan percayai hanya bila berasal dari alamat proxy"
    correct: true
    why: "Header dapat dipalsukan bila diterima dari siapa pun."
ref: "Modul M14: Perjalanan sebuah permintaan"
review: "Baca ulang \"Perjalanan sebuah permintaan\", lalu ulangi LAB-14 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-14-08
type: explain
level: expert
question: "Jelaskan mengapa aplikasi sebaiknya mendengarkan di 127.0.0.1 walaupun firewall sudah ada."
model: "Dua lapis tidak gagal bersamaan: bila aturan firewall keliru, port aplikasi tetap tidak terjangkau. Seluruh lalu lintas juga dipaksa melewati proxy sehingga TLS, pembatasan, dan log berlaku."
rubric:
  - "Pertahanan berlapis"
  - "Jalur dipaksa lewat proxy"
  - "Cara membuktikan dengan `ss`"
ref: "Modul M14: Konfigurasi NGINX dengan TLS dan aplikasi"
review: "Baca ulang \"Konfigurasi NGINX dengan TLS dan aplikasi\", lalu ulangi LAB-14 sebelum mencoba lagi."
```

## Materi yang diuji

- [Perjalanan sebuah permintaan](../linux-server/web-server/perjalanan-permintaan.md)
- [Konfigurasi NGINX dengan TLS dan aplikasi](../linux-server/web-server/konfigurasi-nginx.md)
- Modul [Web Server Administration](../linux-server/web-server/INDEX.md)
