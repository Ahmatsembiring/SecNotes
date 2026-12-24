---
description: "Delapan soal modul M17 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M17
---

# Uji M17 — Linux Server Monitoring and Troubleshooting dan Troubleshooting Server

Kerjakan setelah membaca modul dan menyelesaikan [LAB-17](../laboratories/LAB-17.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-17-01
type: single
level: beginner
question: "Langkah pertama yang paling baik saat menerima laporan gangguan?"
options:
  - text: "Mengubah beberapa pengaturan sekaligus"
    why: "Anda tidak tahu mana yang berpengaruh."
  - text: "Merumuskan gejala: apa, siapa, sejak kapan, apa yang berubah"
    correct: true
    why: "Menentukan arah pemeriksaan."
  - text: "Memulai ulang server"
    why: "Menghapus petunjuk."
ref: "Modul M17: Metode troubleshooting"
review: "Baca ulang \"Metode troubleshooting\", lalu ulangi LAB-17 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-17-02
type: single
level: fundamental
question: "Metode USE memeriksa apa untuk setiap sumber daya?"
options:
  - text: "Uptime, speed, energy"
    why: "Bukan kepanjangannya."
  - text: "Utilization, saturation, errors"
    correct: true
    why: "Cocok untuk CPU, memori, disk, dan jaringan."
  - text: "Users, servers, events"
    why: "Bukan kepanjangannya."
ref: "Modul M17: Memantau server"
review: "Baca ulang \"Memantau server\", lalu ulangi LAB-17 sebelum mencoba lagi."
```

## Soal 3: Membaca output

```quiz
id: uji-17-03
type: output
level: intermediate
question: "Apa akar masalah yang perlu dicegah?"
code: "/dev/loop2       11M   11M     0 100% /mnt/lab17\n-rw-r--r-- 1 siswa siswa  10M Dec 24 04:29 debug.log"
lang: console
options:
  - text: "Log debug tumbuh tanpa rotasi dan pemantauan"
    correct: true
    why: "Menghapus file hanya memulihkan gejala."
  - text: "Layanan tidak dimulai ulang"
    why: "Akan gagal lagi."
  - text: "Disk rusak"
    why: "Tidak ada bukti kesalahan I/O."
ref: "Modul M17: Delapan gejala dan alur pemeriksaannya"
review: "Baca ulang \"Delapan gejala dan alur pemeriksaannya\", lalu ulangi LAB-17 sebelum mencoba lagi."
```

## Soal 4: Konsep

```quiz
id: uji-17-04
type: single
level: intermediate
question: "Alert mana yang paling berguna?"
options:
  - text: "CPU pernah mencapai 90%"
    why: "Lonjakan sesaat adalah normal."
  - text: "Setiap baris WARNING"
    why: "Menyebabkan alert diabaikan."
  - text: "Persentase permintaan gagal melebihi 2% selama 5 menit"
    correct: true
    why: "Berkaitan dengan dampak dan dapat ditindaklanjuti."
ref: "Modul M17: Memantau server"
review: "Baca ulang \"Memantau server\", lalu ulangi LAB-17 sebelum mencoba lagi."
```

## Soal 5: Benar atau salah

```quiz
id: uji-17-05
type: truefalse
level: intermediate
statement: "Kejadian yang berdekatan waktunya pasti saling menyebabkan."
explanation: "Kedekatan waktu hanya memberi hipotesis yang harus diuji."
answer: false
ref: "Modul M17: Metode troubleshooting"
review: "Baca ulang \"Metode troubleshooting\", lalu ulangi LAB-17 sebelum mencoba lagi."
```

## Soal 6: Praktik

```quiz
id: uji-17-06
type: input
level: intermediate
question: "Pada `log/aplikasi.log`, pukul berapa koneksi database mulai gagal? (JJ:MM:DD)"
explanation: "Baris ERROR pertama menyebut `koneksi-db gagal`; 503 pertama muncul empat detik kemudian."
hint: "Cari ERROR pertama."
accept: ["08:05:40"]
ref: "Modul M17: Metode troubleshooting"
review: "Baca ulang \"Metode troubleshooting\", lalu ulangi LAB-17 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-17-07
type: case
level: advanced
scenario: "Setelah layanan dimulai ulang masalah hilang, tetapi kembali setiap tiga hari."
question: "Langkah berikutnya?"
options:
  - text: "Rekam memori, koneksi, dan file terbuka dari waktu ke waktu untuk mencari yang terus tumbuh"
    correct: true
    why: "Pola berkala mengarah ke kebocoran atau tugas terjadwal."
  - text: "Jadwalkan restart setiap dua hari dan tutup tiket"
    why: "Menutupi penyebab."
  - text: "Ganti server"
    why: "Belum ada diagnosis."
ref: "Modul M17: Metode troubleshooting"
review: "Baca ulang \"Metode troubleshooting\", lalu ulangi LAB-17 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-17-08
type: explain
level: expert
question: "Tulis kerangka laporan pascainsiden yang tidak menyalahkan orang."
model: "Ringkasan dampak, kronologi dengan waktu, akar masalah dan faktor pendukung, cara terdeteksi, yang berjalan baik, serta tindakan perbaikan dengan pemilik dan tenggat. Fokus pada sistem yang memungkinkan kesalahan, bukan pada orangnya."
rubric:
  - "Kronologi dan dampak"
  - "Akar masalah dibedakan dari pemicu"
  - "Tindakan dengan pemilik dan tenggat"
ref: "Modul M17: Metode troubleshooting"
review: "Baca ulang \"Metode troubleshooting\", lalu ulangi LAB-17 sebelum mencoba lagi."
```

## Materi yang diuji

- [Metode troubleshooting](../linux-server/troubleshooting/metode-troubleshooting.md)
- [Memantau server](../linux-server/monitoring/pemantauan.md)
- [Delapan gejala dan alur pemeriksaannya](../linux-server/troubleshooting/delapan-kasus-server.md)
- Modul [Linux Server Monitoring and Troubleshooting](../linux-server/monitoring/INDEX.md)
- Modul [Troubleshooting Server](../linux-server/troubleshooting/INDEX.md)
