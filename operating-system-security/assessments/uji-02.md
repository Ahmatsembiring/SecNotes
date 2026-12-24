---
description: "Delapan soal modul M02 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M02
---

# Uji M02 — Linux Filesystem

Kerjakan setelah membaca modul dan menyelesaikan [LAB-02](../laboratories/LAB-02.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Mencocokkan

```quiz
id: uji-02-01
type: matching
level: beginner
question: "Cocokkan direktori dengan isinya."
explanation: "Pembagian ini mengikuti Filesystem Hierarchy Standard."
pairs:
  - { left: "/etc", right: "Konfigurasi sistem" }
  - { left: "/var/log", right: "Log" }
  - { left: "/home", right: "Data pengguna" }
  - { left: "/proc", right: "Informasi proses dari kernel" }
  - { left: "/tmp", right: "File sementara" }
ref: "Modul M02: Peta direktori Linux"
review: "Baca ulang \"Peta direktori Linux\", lalu ulangi LAB-02 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-02-02
type: single
level: beginner
question: "Path mana yang absolut?"
options:
  - text: "./syslog"
    why: "Berarti di direktori kerja ini."
  - text: "/var/log/syslog"
    correct: true
    why: "Dimulai dari `/`, sehingga artinya sama dari direktori mana pun."
  - text: "../log/syslog"
    why: "Bergantung direktori kerja saat ini."
ref: "Modul M02: Peta direktori Linux"
review: "Baca ulang \"Peta direktori Linux\", lalu ulangi LAB-02 sebelum mencoba lagi."
```

## Soal 3: Benar atau salah

```quiz
id: uji-02-03
type: truefalse
level: fundamental
statement: "Ukuran file di `/proc` menunjukkan ruang disk yang dipakainya."
explanation: "`/proc` adalah filesystem virtual. Isinya dibuat kernel saat dibaca dan tidak memakai disk."
answer: false
ref: "Modul M02: Peta direktori Linux"
review: "Baca ulang \"Peta direktori Linux\", lalu ulangi LAB-02 sebelum mencoba lagi."
```

## Soal 4: Membaca output

```quiz
id: uji-02-04
type: output
level: fundamental
question: "Apa arti angka `2` setelah permission?"
code: "265674 -rw-r--r-- 2 siswa siswa 260 Dec 20 08:00 catatan.txt"
lang: console
options:
  - text: "File berukuran dua blok"
    why: "Ukuran ada di kolom 260."
  - text: "Ada dua nama yang menunjuk inode ini"
    correct: true
    why: "Kolom itu jumlah hard link."
  - text: "File memiliki dua versi"
    why: "Filesystem biasa tidak menyimpan versi."
ref: "Modul M02: Inode, tautan, dan jenis filesystem"
review: "Baca ulang \"Inode, tautan, dan jenis filesystem\", lalu ulangi LAB-02 sebelum mencoba lagi."
```

## Soal 5: Konsep

```quiz
id: uji-02-05
type: single
level: intermediate
question: "Mengapa hard link tidak dapat dibuat ke partisi lain?"
options:
  - text: "Nomor inode hanya berlaku di dalam satu filesystem"
    correct: true
    why: "Hard link adalah nama tambahan untuk inode yang sama."
  - text: "Partisi lain selalu read-only"
    why: "Tidak ada hubungannya."
  - text: "Hard link hanya untuk direktori"
    why: "Justru hard link ke direktori tidak diizinkan."
ref: "Modul M02: Inode, tautan, dan jenis filesystem"
review: "Baca ulang \"Inode, tautan, dan jenis filesystem\", lalu ulangi LAB-02 sebelum mencoba lagi."
```

## Soal 6: Studi kasus

```quiz
id: uji-02-06
type: case
level: advanced
scenario: "`df` menunjukkan 100%, admin menghapus log 20 GB, tetapi angka tidak berubah."
question: "Penyebab paling mungkin?"
options:
  - text: "`df` perlu di-refresh setiap jam"
    why: "`df` membaca keadaan saat itu."
  - text: "File masuk ke tempat sampah"
    why: "`rm` tidak memakai tempat sampah."
  - text: "File masih dibuka oleh sebuah proses"
    correct: true
    why: "Data baru dibebaskan setelah tidak ada nama dan tidak ada proses yang membukanya. Periksa dengan `lsof +L1`."
ref: "Modul M02: Inode, tautan, dan jenis filesystem"
review: "Baca ulang \"Inode, tautan, dan jenis filesystem\", lalu ulangi LAB-02 sebelum mencoba lagi."
```

## Soal 7: Praktik

```quiz
id: uji-02-07
type: input
level: intermediate
question: "Berapa jumlah file biasa (bukan direktori) di seluruh dataset `~/latihan` yang masih asli?"
explanation: "`find . -type f | wc -l` menghitung file saja, termasuk file tersembunyi `.env.contoh`."
hint: "Gunakan `find` dengan `-type f`."
accept: ["13"]
ref: "Modul M02: Peta direktori Linux"
review: "Baca ulang \"Peta direktori Linux\", lalu ulangi LAB-02 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-02-08
type: explain
level: expert
question: "Jelaskan mengapa mengganti nama file 50 GB di filesystem yang sama selesai seketika, tetapi memindahkannya ke disk lain lama."
model: "Mengganti nama hanya mengubah entri direktori yang menunjuk inode; data tidak bergerak. Ke disk lain, inode tidak dapat dipakai, sehingga `mv` menyalin seluruh data lalu menghapus sumbernya."
rubric:
  - "Menyebut entri direktori dan inode"
  - "Menyebut salin lalu hapus antar filesystem"
  - "Menyimpulkan risiko bila proses terputus"
ref: "Modul M02: Inode, tautan, dan jenis filesystem"
review: "Baca ulang \"Inode, tautan, dan jenis filesystem\", lalu ulangi LAB-02 sebelum mencoba lagi."
```

## Materi yang diuji

- [Peta direktori Linux](../linux/filesystem/hierarki-direktori.md)
- [Inode, tautan, dan jenis filesystem](../linux/filesystem/inode-dan-tautan.md)
- Modul [Linux Filesystem](../linux/filesystem/INDEX.md)
