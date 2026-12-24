---
description: "Delapan soal modul M15 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M15
---

# Uji M15 — Database Server Administration

Kerjakan setelah membaca modul dan menyelesaikan [LAB-15](../laboratories/LAB-15.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-15-01
type: single
level: beginner
question: "Apa fungsi `COMMIT`?"
options:
  - text: "Menjadikan perubahan transaksi permanen"
    correct: true
    why: "Sebelumnya masih dapat dibatalkan dengan `ROLLBACK`."
  - text: "Membuat backup"
    why: "Gunakan dump atau alat backup."
  - text: "Membuka koneksi"
    why: "Dilakukan klien."
ref: "Modul M15: Layanan, koneksi, akun, dan transaksi"
review: "Baca ulang \"Layanan, koneksi, akun, dan transaksi\", lalu ulangi LAB-15 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-15-02
type: single
level: fundamental
question: "Hak paling tepat untuk aplikasi yang membaca dan menambah pesanan?"
options:
  - text: "Akun root"
    why: "Satu celah aplikasi menguasai seluruh server."
  - text: "`SELECT, INSERT` pada tabel terkait"
    correct: true
    why: "Sesuai kebutuhannya."
  - text: "`ALL PRIVILEGES` pada `*.*`"
    why: "Setara administrator."
ref: "Modul M15: Layanan, koneksi, akun, dan transaksi"
review: "Baca ulang \"Layanan, koneksi, akun, dan transaksi\", lalu ulangi LAB-15 sebelum mencoba lagi."
```

## Soal 3: Membaca output

```quiz
id: uji-15-03
type: output
level: intermediate
question: "Apa arti kesalahan ini?"
code: "ERROR 1142 (42000): DROP command denied to user 'app'@'127.0.0.1' for table `toko`.`pesanan`"
lang: console
options:
  - text: "Tabel tidak ada"
    why: "Itu ERROR 1146."
  - text: "Login berhasil, tetapi akun tidak berhak melakukan `DROP`"
    correct: true
    why: "Pembatasan bekerja sesuai rancangan."
  - text: "Password salah"
    why: "Itu ERROR 1045."
ref: "Modul M15: Layanan, koneksi, akun, dan transaksi"
review: "Baca ulang \"Layanan, koneksi, akun, dan transaksi\", lalu ulangi LAB-15 sebelum mencoba lagi."
```

## Soal 4: Benar atau salah

```quiz
id: uji-15-04
type: truefalse
level: fundamental
statement: "Database sebaiknya mendengarkan di `0.0.0.0` agar mudah dikelola."
explanation: "Ikat ke loopback atau jaringan internal. Untuk administrasi gunakan SSH tunnel."
answer: false
ref: "Modul M15: Layanan, koneksi, akun, dan transaksi"
review: "Baca ulang \"Layanan, koneksi, akun, dan transaksi\", lalu ulangi LAB-15 sebelum mencoba lagi."
```

## Soal 5: Konsep

```quiz
id: uji-15-05
type: single
level: intermediate
question: "Mengapa `--single-transaction` dipakai pada dump InnoDB?"
options:
  - text: "Memberi salinan konsisten tanpa mengunci tabel"
    correct: true
    why: "Memakai snapshot transaksi."
  - text: "Mempercepat restore"
    why: "Bukan tujuannya."
  - text: "Mengenkripsi dump"
    why: "Dump tetap teks biasa."
ref: "Modul M15: Backup dan restore database"
review: "Baca ulang \"Backup dan restore database\", lalu ulangi LAB-15 sebelum mencoba lagi."
```

## Soal 6: Praktik

```quiz
id: uji-15-06
type: input
level: intermediate
question: "Alat apa yang memulihkan dump PostgreSQL berformat custom (`-Fc`)?"
explanation: "`psql` hanya untuk dump berupa SQL teks."
hint: "Bukan `psql`."
accept: ["pg_restore"]
ref: "Modul M15: Backup dan restore database"
review: "Baca ulang \"Backup dan restore database\", lalu ulangi LAB-15 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-15-07
type: case
level: advanced
scenario: "`UPDATE pesanan SET total=0` dijalankan tanpa `WHERE` di dalam transaksi yang belum selesai."
question: "Tindakan pertama?"
options:
  - text: "`COMMIT`"
    why: "Membuat kesalahan permanen."
  - text: "Mematikan server database"
    why: "Tidak perlu dan mengganggu pengguna lain."
  - text: "`ROLLBACK`"
    correct: true
    why: "Membatalkan seluruh perubahan transaksi itu."
ref: "Modul M15: Layanan, koneksi, akun, dan transaksi"
review: "Baca ulang \"Layanan, koneksi, akun, dan transaksi\", lalu ulangi LAB-15 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-15-08
type: explain
level: expert
question: "Bandingkan backup logis dan fisik serta kapan memilihnya."
model: "Logis (`pg_dump`, `mariadb-dump`) berupa perintah SQL: portabel antarversi, tetapi lambat dipulihkan untuk data besar. Fisik menyalin file data: cepat dan mendukung pemulihan ke titik waktu bersama log transaksi, tetapi terikat versi. Data besar dengan RTO ketat memilih fisik."
rubric:
  - "Perbedaan bentuk"
  - "Kelebihan dan batas masing-masing"
  - "Dikaitkan dengan RTO atau RPO"
ref: "Modul M15: Backup dan restore database"
review: "Baca ulang \"Backup dan restore database\", lalu ulangi LAB-15 sebelum mencoba lagi."
```

## Materi yang diuji

- [Layanan, koneksi, akun, dan transaksi](../linux-server/database/akun-dan-hak-akses.md)
- [Backup dan restore database](../linux-server/database/backup-dan-restore.md)
- Modul [Database Server Administration](../linux-server/database/INDEX.md)
