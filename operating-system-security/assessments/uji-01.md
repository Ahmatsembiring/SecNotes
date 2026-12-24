---
description: "Delapan soal modul M01 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M01
---

# Uji M01 — Linux Fundamentals

Kerjakan setelah membaca modul dan menyelesaikan [LAB-01](../laboratories/LAB-01.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-01-01
type: single
level: beginner
question: "Apa tugas utama kernel?"
options:
  - text: "Memasang dan memperbarui aplikasi"
    why: "Itu tugas package manager."
  - text: "Menampilkan jendela terminal"
    why: "Itu tugas emulator terminal."
  - text: "Mengatur CPU, memori, perangkat, dan izin bagi semua proses"
    correct: true
    why: "Kernel satu-satunya bagian yang mengakses perangkat keras secara langsung."
  - text: "Menerjemahkan command yang Anda ketik"
    why: "Itu tugas shell, program biasa di user space."
ref: "Modul M01: Arsitektur Linux: kernel, shell, dan distribusi"
review: "Baca ulang \"Arsitektur Linux: kernel, shell, dan distribusi\", lalu ulangi LAB-01 sebelum mencoba lagi."
```

## Soal 2: Benar atau salah

```quiz
id: uji-01-02
type: truefalse
level: beginner
statement: "Terminal dan shell adalah program yang sama."
explanation: "Terminal menampilkan teks dan mengirim ketikan; shell (misalnya Bash) menafsirkannya. Satu terminal dapat menjalankan shell berbeda."
answer: false
ref: "Modul M01: Arsitektur Linux: kernel, shell, dan distribusi"
review: "Baca ulang \"Arsitektur Linux: kernel, shell, dan distribusi\", lalu ulangi LAB-01 sebelum mencoba lagi."
```

## Soal 3: Mencocokkan

```quiz
id: uji-01-03
type: matching
level: fundamental
question: "Cocokkan distribusi dengan cirinya."
explanation: "Keluarga menentukan package manager dan siklus dukungan, bukan kernelnya."
pairs:
  - { left: "Debian", right: "Rilis stabil, paket .deb" }
  - { left: "RHEL", right: "Dukungan komersial panjang, paket .rpm" }
  - { left: "Arch", right: "Rolling release, pacman" }
  - { left: "Fedora", right: "Siklus cepat, hulu bagi RHEL" }
ref: "Modul M01: Arsitektur Linux: kernel, shell, dan distribusi"
review: "Baca ulang \"Arsitektur Linux: kernel, shell, dan distribusi\", lalu ulangi LAB-01 sebelum mencoba lagi."
```

## Soal 4: Membaca output

```quiz
id: uji-01-04
type: output
level: fundamental
question: "Apa kesimpulan paling tepat dari output berikut?"
code: "$ uname -r\n6.18.33.2-microsoft-standard-WSL2\n$ . /etc/os-release; echo $PRETTY_NAME\nUbuntu 24.04.5 LTS"
lang: console
options:
  - text: "Output salah karena kernel harus bernama generic"
    why: "`generic` hanya nama varian kernel Ubuntu di mesin biasa."
  - text: "Userland Ubuntu berjalan di atas kernel WSL2 buatan Microsoft"
    correct: true
    why: "Kernel dan distribusi berasal dari dua sumber yang berbeda."
  - text: "Ubuntu sudah diganti oleh Microsoft"
    why: "Hanya kernelnya yang disediakan WSL2."
ref: "Modul M01: Arsitektur Linux: kernel, shell, dan distribusi"
review: "Baca ulang \"Arsitektur Linux: kernel, shell, dan distribusi\", lalu ulangi LAB-01 sebelum mencoba lagi."
```

## Soal 5: Konsep

```quiz
id: uji-01-05
type: single
level: intermediate
question: "Urutan boot yang benar pada mesin UEFI?"
options:
  - text: "GRUB, UEFI, systemd, kernel"
    why: "Firmware selalu berjalan paling awal."
  - text: "UEFI, systemd, kernel, GRUB"
    why: "systemd adalah proses pertama yang dijalankan kernel, jadi tidak mungkin mendahuluinya."
  - text: "UEFI, GRUB, kernel + initramfs, systemd, target"
    correct: true
    why: "Setiap tahap memuat dan menyerahkan kendali ke tahap berikutnya."
ref: "Modul M01: Proses boot dan systemd"
review: "Baca ulang \"Proses boot dan systemd\", lalu ulangi LAB-01 sebelum mencoba lagi."
```

## Soal 6: Praktik

```quiz
id: uji-01-06
type: input
level: intermediate
question: "Pada mesin apa pun, PID berapa yang dimiliki init (systemd)?"
explanation: "Kernel menjalankan init sebagai proses pertama, sehingga selalu PID 1."
hint: "Lihat `ps -p 1`."
accept: ["1"]
ref: "Modul M01: Proses boot dan systemd"
review: "Baca ulang \"Proses boot dan systemd\", lalu ulangi LAB-01 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-01-07
type: case
level: advanced
scenario: "Anda mewarisi server dan diminta memastikan masih mendapat pembaruan keamanan."
question: "Data apa yang paling menentukan?"
options:
  - text: "Nama dan versi distribusi, lalu dicocokkan dengan tanggal akhir dukungan resmi"
    correct: true
    why: "Dukungan ditentukan rilis distribusi, bukan umur server."
  - text: "Nomor versi kernel dari kernel.org"
    why: "Distribusi menambal kernel lama sendiri, jadi nomor hulu dapat menyesatkan."
  - text: "Lama server menyala"
    why: "Uptime hanya menunjukkan kapan terakhir reboot."
ref: "Modul M01: Arsitektur Linux: kernel, shell, dan distribusi"
review: "Baca ulang \"Arsitektur Linux: kernel, shell, dan distribusi\", lalu ulangi LAB-01 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-01-08
type: explain
level: expert
question: "Jelaskan perjalanan sebuah `cat catatan.txt` dari ketikan sampai teks muncul."
model: "Shell mencari program `cat` lewat PATH, membuat proses baru, lalu program itu meminta kernel membuka dan membaca file melalui system call. Kernel memeriksa izin, membaca dari cache atau disk, dan mengembalikan data. `cat` menulisnya ke stdout, yang terhubung ke terminal."
rubric:
  - "Menyebut peran shell dan PATH"
  - "Menyebut system call dan pemeriksaan izin oleh kernel"
  - "Membedakan stdout dan terminal"
ref: "Modul M01: Arsitektur Linux: kernel, shell, dan distribusi"
review: "Baca ulang \"Arsitektur Linux: kernel, shell, dan distribusi\", lalu ulangi LAB-01 sebelum mencoba lagi."
```

## Materi yang diuji

- [Arsitektur Linux: kernel, shell, dan distribusi](../linux/fundamentals/arsitektur-linux.md)
- [Proses boot dan systemd](../linux/fundamentals/proses-boot.md)
- Modul [Linux Fundamentals](../linux/fundamentals/INDEX.md)
