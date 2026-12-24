---
description: "Delapan soal modul M07 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M07
---

# Uji M07 — Linux Package Management

Kerjakan setelah membaca modul dan menyelesaikan [LAB-07](../laboratories/LAB-07.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Mencocokkan

```quiz
id: uji-07-01
type: matching
level: beginner
question: "Cocokkan distribusi dengan package manager-nya."
explanation: "Ketiganya mengatur dependency dan memeriksa tanda tangan."
pairs:
  - { left: "Ubuntu", right: "apt" }
  - { left: "Fedora", right: "dnf" }
  - { left: "Arch", right: "pacman" }
ref: "Modul M07: Dari repository sampai terpasang"
review: "Baca ulang \"Dari repository sampai terpasang\", lalu ulangi LAB-07 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-07-02
type: single
level: fundamental
question: "Beda `apt update` dan `apt upgrade`?"
options:
  - text: "`update` untuk aplikasi, `upgrade` untuk kernel"
    why: "Keduanya mencakup semua paket."
  - text: "`update` memperbarui daftar paket; `upgrade` memasang versi baru"
    correct: true
    why: "Karena itu `update` dijalankan lebih dulu."
  - text: "Keduanya sama"
    why: "`update` tidak memasang apa pun."
ref: "Modul M07: Dari repository sampai terpasang"
review: "Baca ulang \"Dari repository sampai terpasang\", lalu ulangi LAB-07 sebelum mencoba lagi."
```

## Soal 3: Konsep

```quiz
id: uji-07-03
type: single
level: fundamental
question: "Paket mana pemilik file `/usr/bin/ls` di Ubuntu? Pilih command."
options:
  - text: "`dpkg -L ls`"
    why: "`-L` menampilkan isi paket, dan `ls` bukan nama paket."
  - text: "`apt show ls`"
    why: "Menampilkan informasi paket menurut nama."
  - text: "`dpkg -S /usr/bin/ls`"
    correct: true
    why: "Mencari paket pemilik file."
ref: "Modul M07: Dari repository sampai terpasang"
review: "Baca ulang \"Dari repository sampai terpasang\", lalu ulangi LAB-07 sebelum mencoba lagi."
```

## Soal 4: Membaca output

```quiz
id: uji-07-04
type: output
level: intermediate
question: "Apa arti `5` pada output ini?"
code: "$ dpkg -V sl\n??5??????   /usr/games/sl"
lang: console
options:
  - text: "Checksum file berbeda dari yang dicatat paket"
    correct: true
    why: "File berubah setelah dipasang. Selidiki sebelum memasang ulang."
  - text: "Ada lima kesalahan"
    why: "Angka itu penanda posisi, bukan jumlah."
  - text: "Paket versi 5"
    why: "Tidak berhubungan dengan versi."
ref: "Modul M07: Dari repository sampai terpasang"
review: "Baca ulang \"Dari repository sampai terpasang\", lalu ulangi LAB-07 sebelum mencoba lagi."
```

## Soal 5: Benar atau salah

```quiz
id: uji-07-05
type: truefalse
level: intermediate
statement: "Menambah `[trusted=yes]` pada repository adalah cara benar mengatasi `NO_PUBKEY`."
explanation: "Itu mematikan pemeriksaan tanda tangan. Pasang kunci resmi dan ikat dengan `signed-by=`."
answer: false
ref: "Modul M07: Dari repository sampai terpasang"
review: "Baca ulang \"Dari repository sampai terpasang\", lalu ulangi LAB-07 sebelum mencoba lagi."
```

## Soal 6: Studi kasus

```quiz
id: uji-07-06
type: case
level: advanced
scenario: "Setelah pembaruan OpenSSL, pemindai masih menandai layanan web rentan."
question: "Penyebab paling mungkin?"
options:
  - text: "Harus memasang ulang sistem"
    why: "Berlebihan."
  - text: "Proses lama masih memakai pustaka lama di memori"
    correct: true
    why: "Mulai ulang layanan; `needrestart` membantu menemukannya."
  - text: "Pembaruan OpenSSL tidak pernah berpengaruh"
    why: "Berpengaruh setelah layanan dimuat ulang."
ref: "Modul M07: Dari repository sampai terpasang"
review: "Baca ulang \"Dari repository sampai terpasang\", lalu ulangi LAB-07 sebelum mencoba lagi."
```

## Soal 7: Konsep

```quiz
id: uji-07-07
type: single
level: advanced
question: "Mengapa `pacman -Sy paket` dihindari di Arch?"
options:
  - text: "Opsi itu tidak ada"
    why: "Ada, tetapi tidak didukung sebagai cara kerja."
  - text: "Membuat pembaruan sebagian sehingga versi pustaka tidak cocok"
    correct: true
    why: "Gunakan `pacman -Syu`."
  - text: "Opsi itu menghapus cache"
    why: "Itu `-Sc`."
ref: "Modul M07: Dari repository sampai terpasang"
review: "Baca ulang \"Dari repository sampai terpasang\", lalu ulangi LAB-07 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-07-08
type: explain
level: expert
question: "Susun prosedur pembaruan bulanan untuk lima server."
model: "Inventaris dan baca pengumuman, uji di satu server non-kritis, pastikan backup dan jalur kembali, terapkan bertahap dengan jeda, mulai ulang layanan atau host bila perlu, validasi fungsi dari sisi pengguna, lalu catat versi dan pengecualian."
rubric:
  - "Ada tahap uji dan bertahap"
  - "Ada rollback"
  - "Ada validasi dan catatan"
ref: "Modul M07: Dari repository sampai terpasang"
review: "Baca ulang \"Dari repository sampai terpasang\", lalu ulangi LAB-07 sebelum mencoba lagi."
```

## Materi yang diuji

- [Dari repository sampai terpasang](../linux/package-management/repository-dan-kepercayaan.md)
- Modul [Linux Package Management](../linux/package-management/INDEX.md)
