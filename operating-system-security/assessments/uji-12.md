---
description: "Delapan soal modul M12 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M12
---

# Uji M12 — Server Fundamentals

Kerjakan setelah membaca modul dan menyelesaikan [LAB-12](../laboratories/LAB-12.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-12-01
type: single
level: beginner
question: "Ciri utama sebuah server?"
options:
  - text: "Menyediakan layanan bagi komputer lain secara terus-menerus"
    correct: true
    why: "Peran, bukan bentuk perangkat."
  - text: "Selalu memakai Linux"
    why: "Windows Server juga umum."
  - text: "Selalu tanpa monitor"
    why: "Sering, tetapi bukan definisinya."
ref: "Modul M12: Server dan arsitekturnya"
review: "Baca ulang \"Server dan arsitekturnya\", lalu ulangi LAB-12 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-12-02
type: single
level: fundamental
question: "Mengapa server umumnya dipasang tanpa desktop?"
options:
  - text: "Desktop tidak bisa dipasang"
    why: "Bisa."
  - text: "Lisensi melarang"
    why: "Tidak pada distribusi umum."
  - text: "Lebih sedikit komponen, pembaruan, dan permukaan serangan"
    correct: true
    why: "Pengelolaan dilakukan lewat SSH atau alat otomatis."
ref: "Modul M12: Server dan arsitekturnya"
review: "Baca ulang \"Server dan arsitekturnya\", lalu ulangi LAB-12 sebelum mencoba lagi."
```

## Soal 3: Mencocokkan

```quiz
id: uji-12-03
type: matching
level: fundamental
question: "Cocokkan peran server."
explanation: "Pemisahan peran membatasi dampak gangguan."
pairs:
  - { left: "Reverse proxy", right: "Menerima permintaan dan meneruskannya ke aplikasi" }
  - { left: "Database", right: "Menyimpan data terstruktur" }
  - { left: "Bastion", right: "Pintu masuk administrasi yang diawasi" }
  - { left: "Cache", right: "Menyimpan hasil sementara agar cepat" }
ref: "Modul M12: Server dan arsitekturnya"
review: "Baca ulang \"Server dan arsitekturnya\", lalu ulangi LAB-12 sebelum mencoba lagi."
```

## Soal 4: Membaca output

```quiz
id: uji-12-04
type: output
level: intermediate
question: "Risiko dari keadaan ini?"
code: "$ systemctl is-active nginx; systemctl is-enabled nginx\nactive\ndisabled"
lang: console
options:
  - text: "Tidak ada"
    why: "Baru terasa saat reboot berikutnya."
  - text: "Situs mati setelah reboot"
    correct: true
    why: "Layanan berjalan sekarang tetapi tidak dimulai saat boot."
  - text: "NGINX tidak berjalan"
    why: "`active` berarti berjalan."
ref: "Modul M12: Server dan arsitekturnya"
review: "Baca ulang \"Server dan arsitekturnya\", lalu ulangi LAB-12 sebelum mencoba lagi."
```

## Soal 5: Studi kasus

```quiz
id: uji-12-05
type: case
level: advanced
scenario: "Aplikasi, database, dan backup berada pada satu server."
question: "Risiko terbesar?"
options:
  - text: "Terlalu mahal"
    why: "Justru murah, itulah alasan umum dilakukan."
  - text: "Tidak dapat dipantau"
    why: "Dapat."
  - text: "Satu kegagalan atau penyusupan menghilangkan layanan sekaligus backup-nya"
    correct: true
    why: "Pindahkan backup keluar host lebih dulu."
ref: "Modul M12: Server dan arsitekturnya"
review: "Baca ulang \"Server dan arsitekturnya\", lalu ulangi LAB-12 sebelum mencoba lagi."
```

## Soal 6: Benar atau salah

```quiz
id: uji-12-06
type: truefalse
level: intermediate
statement: "Uptime 900 hari menunjukkan server dikelola dengan baik."
explanation: "Kemungkinan besar pembaruan kernel belum diterapkan dan proses boot tidak pernah teruji."
answer: false
ref: "Modul M12: Server dan arsitekturnya"
review: "Baca ulang \"Server dan arsitekturnya\", lalu ulangi LAB-12 sebelum mencoba lagi."
```

## Soal 7: Praktik

```quiz
id: uji-12-07
type: input
level: fundamental
question: "Pada `data/server.json`, server mana yang disk-nya terpakai di atas 90%?"
explanation: "`jq -r '.server[] | select(.disk_persen > 90) | .nama' data/server.json`"
hint: "Gunakan `jq`."
accept: ["web-02"]
ref: "Modul M12: Server dan arsitekturnya"
review: "Baca ulang \"Server dan arsitekturnya\", lalu ulangi LAB-12 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-12-08
type: explain
level: expert
question: "Buat isi kartu inventaris server yang berguna saat gangguan pukul 03.00."
model: "Nama, peran, pemilik dan kontak, layanan serta port, ketergantungan ke dan dari sistem lain, lokasi konfigurasi, log, dan backup, cara masuk, langkah memulai ulang yang aman, serta tanggal pembaruan terakhir."
rubric:
  - "Ada pemilik dan kontak"
  - "Ada ketergantungan"
  - "Ada lokasi log, backup, dan cara pemulihan"
ref: "Modul M12: Server dan arsitekturnya"
review: "Baca ulang \"Server dan arsitekturnya\", lalu ulangi LAB-12 sebelum mencoba lagi."
```

## Materi yang diuji

- [Server dan arsitekturnya](../linux-server/fundamentals/arsitektur-server.md)
- Modul [Server Fundamentals](../linux-server/fundamentals/INDEX.md)
