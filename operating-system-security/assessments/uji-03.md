---
description: "Delapan soal modul M03 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M03
---

# Uji M03 — Essential Linux Commands

Kerjakan setelah membaca modul dan menyelesaikan [LAB-03](../laboratories/LAB-03.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-03-01
type: single
level: beginner
question: "Command mana yang menampilkan file tersembunyi tanpa `.` dan `..`?"
options:
  - text: "`ls -A`"
    correct: true
    why: "*Almost all*: semua kecuali dua entri khusus itu."
  - text: "`ls -a`"
    why: "Ikut menampilkan `.` dan `..`."
  - text: "`ls -h`"
    why: "`-h` hanya mengubah format ukuran, dan perlu `-l`."
ref: "Modul M03: Cara membaca dan menyusun command"
review: "Baca ulang \"Cara membaca dan menyusun command\", lalu ulangi LAB-03 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-03-02
type: single
level: fundamental
question: "Apa fungsi `--` pada `rm -- -rf`?"
options:
  - text: "Memaksa penghapusan rekursif"
    why: "Justru mencegah `-rf` dibaca sebagai opsi."
  - text: "Menjadikan command berjalan sebagai root"
    why: "Tidak berhubungan dengan hak akses."
  - text: "Mengakhiri daftar opsi sehingga `-rf` dianggap nama file"
    correct: true
    why: "Konvensi ini didukung hampir semua utilitas GNU."
ref: "Modul M03: Cara membaca dan menyusun command"
review: "Baca ulang \"Cara membaca dan menyusun command\", lalu ulangi LAB-03 sebelum mencoba lagi."
```

## Soal 3: Benar atau salah

```quiz
id: uji-03-03
type: truefalse
level: fundamental
statement: "Wildcard `*.txt` diuraikan oleh program `ls`."
explanation: "Shell menguraikannya sebelum `ls` dijalankan. Karena itu `echo *.txt` memberi daftar yang sama."
answer: false
ref: "Modul M03: Cara membaca dan menyusun command"
review: "Baca ulang \"Cara membaca dan menyusun command\", lalu ulangi LAB-03 sebelum mencoba lagi."
```

## Soal 4: Membaca output

```quiz
id: uji-03-04
type: output
level: intermediate
question: "Mengapa muncul pesan ini?"
code: "$ rm laporan akhir.txt\nrm: cannot remove 'laporan': No such file or directory\nrm: cannot remove 'akhir.txt': No such file or directory"
lang: console
options:
  - text: "Tidak punya izin"
    why: "Pesannya akan berbunyi `Permission denied`."
  - text: "Spasi tanpa kutip memecah nama menjadi dua argument"
    correct: true
    why: "Gunakan `rm -- 'laporan akhir.txt'`."
  - text: "File dikunci program lain"
    why: "Linux tidak mencegah penghapusan karena itu."
ref: "Modul M03: Cara membaca dan menyusun command"
review: "Baca ulang \"Cara membaca dan menyusun command\", lalu ulangi LAB-03 sebelum mencoba lagi."
```

## Soal 5: Konsep

```quiz
id: uji-03-05
type: single
level: intermediate
question: "Anda ingin menyalin folder beserta waktu dan permission-nya. Pilih command."
options:
  - text: "`cp proyek cadangan/`"
    why: "Menolak direktori karena tanpa `-r`."
  - text: "`mv proyek cadangan/`"
    why: "Memindahkan, bukan menyalin."
  - text: "`cp -a proyek cadangan/`"
    correct: true
    why: "`-a` rekursif sekaligus mempertahankan atribut."
ref: "Modul M03: Cara membaca dan menyusun command"
review: "Baca ulang \"Cara membaca dan menyusun command\", lalu ulangi LAB-03 sebelum mencoba lagi."
```

## Soal 6: Praktik

```quiz
id: uji-03-06
type: input
level: intermediate
question: "File terbesar di folder `log` dataset asli adalah? (nama saja)"
explanation: "`ls -S log | head -1` mengurutkan dari yang terbesar."
hint: "Opsi `-S` pada `ls`."
accept: ["akses.log", "log/akses.log"]
ref: "Modul M03: Cara membaca dan menyusun command"
review: "Baca ulang \"Cara membaca dan menyusun command\", lalu ulangi LAB-03 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-03-07
type: case
level: advanced
scenario: "Skrip rekan berisi `rm -rf \"$TARGET\"/*`. Suatu hari `TARGET` kosong."
question: "Perbaikan paling tepat?"
options:
  - text: "`rm -rf -- \"${TARGET:?belum diisi}\"/*`"
    correct: true
    why: "Shell berhenti dengan pesan sebelum command dijalankan."
  - text: "Menambah `sudo`"
    why: "Memperbesar kerusakan."
  - text: "Menghapus tanda kutip"
    why: "Kutip tidak menyebabkan masalah dan tetap diperlukan."
ref: "Modul M03: Cara membaca dan menyusun command"
review: "Baca ulang \"Cara membaca dan menyusun command\", lalu ulangi LAB-03 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-03-08
type: explain
level: expert
question: "Jelaskan urutan yang dilakukan shell terhadap `ls -l $HOME/*.txt > daftar 2>&1`."
model: "Shell memecah kata, mengganti variabel `$HOME`, memperluas `*.txt`, menyiapkan pengalihan dari kiri ke kanan (stdout ke file, lalu stderr ke tujuan stdout), kemudian menjalankan `ls` dengan daftar argument yang sudah jadi."
rubric:
  - "Ekspansi terjadi sebelum program berjalan"
  - "Pengalihan diproses kiri ke kanan"
  - "`ls` tidak pernah melihat tanda `*` maupun `>`"
ref: "Modul M03: Cara membaca dan menyusun command"
review: "Baca ulang \"Cara membaca dan menyusun command\", lalu ulangi LAB-03 sebelum mencoba lagi."
```

## Materi yang diuji

- [Cara membaca dan menyusun command](../linux/essential-commands/cara-kerja-command.md)
- Modul [Essential Linux Commands](../linux/essential-commands/INDEX.md)
