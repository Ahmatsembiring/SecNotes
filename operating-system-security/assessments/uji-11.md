---
description: "Delapan soal modul M11 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M11
---

# Uji M11 — Bash Scripting

Kerjakan setelah membaca modul dan menyelesaikan [LAB-11](../laboratories/LAB-11.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-11-01
type: single
level: beginner
question: "Fungsi baris `#!/usr/bin/env bash`?"
options:
  - text: "Menentukan interpreter yang menjalankan skrip"
    correct: true
    why: "Dibaca kernel ketika file dieksekusi."
  - text: "Komentar tanpa pengaruh"
    why: "Hanya bila bukan baris pertama."
  - text: "Memberi izin eksekusi"
    why: "Itu `chmod +x`."
ref: "Modul M11: Dasar Bash yang benar sejak awal"
review: "Baca ulang \"Dasar Bash yang benar sejak awal\", lalu ulangi LAB-11 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-11-02
type: single
level: fundamental
question: "Penugasan variabel mana yang benar?"
options:
  - text: "`$nama=\"Andi Pratama\"`"
    why: "`$` hanya untuk membaca."
  - text: "`nama=\"Andi Pratama\"`"
    correct: true
    why: "Tanpa spasi di sekitar `=`."
  - text: "`nama = \"Andi Pratama\"`"
    why: "Bash menganggap `nama` sebagai command."
ref: "Modul M11: Dasar Bash yang benar sejak awal"
review: "Baca ulang \"Dasar Bash yang benar sejak awal\", lalu ulangi LAB-11 sebelum mencoba lagi."
```

## Soal 3: Konsep

```quiz
id: uji-11-03
type: single
level: intermediate
question: "Apa fungsi `set -o pipefail`?"
options:
  - text: "Mempercepat pipeline"
    why: "Tidak."
  - text: "Pipeline dianggap gagal bila salah satu command-nya gagal"
    correct: true
    why: "Tanpa itu hanya command terakhir yang dilihat."
  - text: "Menghentikan skrip pada variabel kosong"
    why: "Itu `set -u`."
ref: "Modul M11: Penanganan kesalahan dan skrip yang aman"
review: "Baca ulang \"Penanganan kesalahan dan skrip yang aman\", lalu ulangi LAB-11 sebelum mencoba lagi."
```

## Soal 4: Praktik

```quiz
id: uji-11-04
type: input
level: intermediate
question: "Apa output `x=5; echo $((x / 2))`?"
explanation: "Aritmetika Bash hanya bilangan bulat, pecahannya dibuang."
hint: "Bash tidak mengenal pecahan."
accept: ["2"]
ref: "Modul M11: Dasar Bash yang benar sejak awal"
review: "Baca ulang \"Dasar Bash yang benar sejak awal\", lalu ulangi LAB-11 sebelum mencoba lagi."
```

## Soal 5: Membaca output

```quiz
id: uji-11-05
type: output
level: intermediate
question: "Mengapa skrip melaporkan sukses?"
code: "$ (cat tidak-ada.csv | sort > hasil.csv) 2>/dev/null; echo $?\n0"
lang: console
options:
  - text: "Exit status berasal dari `sort`, bukan `cat`"
    correct: true
    why: "Tambahkan `set -o pipefail`."
  - text: "`cat` tidak pernah gagal"
    why: "Gagal dengan status 1."
  - text: "`2>/dev/null` mengubah exit status"
    why: "Hanya membuang pesannya."
ref: "Modul M11: Penanganan kesalahan dan skrip yang aman"
review: "Baca ulang \"Penanganan kesalahan dan skrip yang aman\", lalu ulangi LAB-11 sebelum mencoba lagi."
```

## Soal 6: Benar atau salah

```quiz
id: uji-11-06
type: truefalse
level: advanced
statement: "`eval \"$input\"` aman bila input berasal dari rekan satu tim."
explanation: "Isinya tetap dijalankan sebagai kode. Kesalahan ketik atau data tak terduga cukup untuk merusak. Gunakan array dan `case`."
answer: false
ref: "Modul M11: Penanganan kesalahan dan skrip yang aman"
review: "Baca ulang \"Penanganan kesalahan dan skrip yang aman\", lalu ulangi LAB-11 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-11-07
type: case
level: advanced
scenario: "Skrip backup kadang berjalan dua kali bersamaan dan merusak arsip."
question: "Perbaikan?"
options:
  - text: "Menambah `sleep`"
    why: "Hanya memperkecil kemungkinan."
  - text: "Menjalankan sebagai root"
    why: "Tidak berhubungan."
  - text: "Kunci dengan `flock` dan tulis ke file sementara lalu `mv`"
    correct: true
    why: "Mencegah tumpang tindih dan arsip setengah jadi."
ref: "Modul M11: Penanganan kesalahan dan skrip yang aman"
review: "Baca ulang \"Penanganan kesalahan dan skrip yang aman\", lalu ulangi LAB-11 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-11-08
type: explain
level: expert
question: "Jelaskan mengapa `\"$@\"` hampir selalu lebih tepat daripada `$*`."
model: "`\"$@\"` mempertahankan setiap argument sebagai satu satuan walaupun berisi spasi. `$*` tanpa kutip memecah dan memperluas wildcard; dengan kutip menggabungkan semuanya menjadi satu teks."
rubric:
  - "Menyebut argument berspasi"
  - "Membedakan bentuk berkutip"
  - "Contoh nama file"
ref: "Modul M11: Dasar Bash yang benar sejak awal"
review: "Baca ulang \"Dasar Bash yang benar sejak awal\", lalu ulangi LAB-11 sebelum mencoba lagi."
```

## Materi yang diuji

- [Dasar Bash yang benar sejak awal](../linux/bash-scripting/dasar-bash.md)
- [Penanganan kesalahan dan skrip yang aman](../linux/bash-scripting/skrip-aman.md)
- Modul [Bash Scripting](../linux/bash-scripting/INDEX.md)
