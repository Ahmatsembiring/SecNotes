---
description: "Delapan soal modul M05 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M05
---

# Uji M05 — Linux User and Permission

Kerjakan setelah membaca modul dan menyelesaikan [LAB-05](../laboratories/LAB-05.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Praktik

```quiz
id: uji-05-01
type: input
level: beginner
question: "Tulis bentuk oktal dari `rwxr-x---`."
explanation: "r=4, w=2, x=1. Pemilik 7, group 5, lainnya 0."
hint: "Jumlahkan tiap kelompok tiga huruf."
accept: ["750", "0750"]
ref: "Modul M05: Permission, ACL, dan bit khusus"
review: "Baca ulang \"Permission, ACL, dan bit khusus\", lalu ulangi LAB-05 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-05-02
type: single
level: beginner
question: "Apa arti `x` pada sebuah direktori?"
options:
  - text: "Direktori dapat dijalankan sebagai program"
    why: "Hanya berlaku untuk file."
  - text: "Boleh melihat daftar isi"
    why: "Itu `r`."
  - text: "Boleh masuk dan mengakses isinya bila namanya diketahui"
    correct: true
    why: "Tanpa `x`, file di dalamnya tidak terjangkau."
ref: "Modul M05: Permission, ACL, dan bit khusus"
review: "Baca ulang \"Permission, ACL, dan bit khusus\", lalu ulangi LAB-05 sebelum mencoba lagi."
```

## Soal 3: Konsep

```quiz
id: uji-05-03
type: single
level: fundamental
question: "File mana yang menyimpan hash password?"
options:
  - text: "/etc/group"
    why: "Berisi keanggotaan group."
  - text: "/etc/shadow"
    correct: true
    why: "Hanya dapat dibaca root dan group shadow."
  - text: "/etc/passwd"
    why: "Dapat dibaca semua orang; kolom password hanya berisi `x`."
ref: "Modul M05: Pengguna, group, dan file identitas"
review: "Baca ulang \"Pengguna, group, dan file identitas\", lalu ulangi LAB-05 sebelum mencoba lagi."
```

## Soal 4: Membaca output

```quiz
id: uji-05-04
type: output
level: intermediate
question: "`budi` anggota group `proyek`. Dapatkah ia menulis file ini?"
code: "-rw-r--r-- 1 siswa proyek 8 Dec 24 04:28 a.txt"
lang: console
options:
  - text: "Ya, karena ia anggota group"
    why: "Keanggotaan menentukan kelompok hak mana yang berlaku, bukan otomatis boleh menulis."
  - text: "Ya, bila direktorinya dapat ditulis"
    why: "Itu memungkinkan menghapus atau mengganti file, bukan menulis ke isinya."
  - text: "Tidak, group hanya memiliki `r`"
    correct: true
    why: "Bukan pemilik, jadi berlaku kelompok hak kedua: `r--`."
ref: "Modul M05: Permission, ACL, dan bit khusus"
review: "Baca ulang \"Permission, ACL, dan bit khusus\", lalu ulangi LAB-05 sebelum mencoba lagi."
```

## Soal 5: Konsep

```quiz
id: uji-05-05
type: single
level: intermediate
question: "Folder bersama harus membuat file baru otomatis milik group `proyek`. Apa yang dipasang?"
options:
  - text: "SGID pada direktori (`chmod g+s`)"
    correct: true
    why: "File baru mewarisi group direktori."
  - text: "Sticky bit"
    why: "Membatasi siapa yang boleh menghapus."
  - text: "SUID pada direktori"
    why: "Tidak berpengaruh di Linux."
ref: "Modul M05: Permission, ACL, dan bit khusus"
review: "Baca ulang \"Permission, ACL, dan bit khusus\", lalu ulangi LAB-05 sebelum mencoba lagi."
```

## Soal 6: Benar atau salah

```quiz
id: uji-05-06
type: truefalse
level: advanced
statement: "`chmod 777` layak dipakai sementara di produksi asalkan dikembalikan."
explanation: "Selama terbuka, akun mana pun dapat mengubah isi, dan \"sementara\" sering terlupakan. Beri hak kepada group atau ACL yang tepat."
answer: false
ref: "Modul M05: Permission, ACL, dan bit khusus"
review: "Baca ulang \"Permission, ACL, dan bit khusus\", lalu ulangi LAB-05 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-05-07
type: case
level: advanced
scenario: "Setelah `usermod -aG docker andi`, sesi andi tetap ditolak."
question: "Penjelasan yang benar?"
options:
  - text: "Harus reboot"
    why: "Tidak perlu; login ulang cukup."
  - text: "Keanggotaan dibaca saat login; andi perlu login ulang"
    correct: true
    why: "Perlu dipertimbangkan pula bahwa group `docker` setara akses root."
  - text: "`-aG` salah dan harus `-G`"
    why: "`-G` tanpa `-a` justru membuang group lain."
ref: "Modul M05: Pengguna, group, dan file identitas"
review: "Baca ulang \"Pengguna, group, dan file identitas\", lalu ulangi LAB-05 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-05-08
type: explain
level: expert
question: "Rancang izin untuk aplikasi web: kode dibaca layanan, folder unggahan dapat ditulis, deploy oleh group tim. Jelaskan."
model: "Kode dimiliki akun deploy dengan group layanan dan mode 750/640 sehingga layanan hanya membaca. Folder unggahan terpisah milik layanan, di luar jalur yang dieksekusi. Tim memperoleh akses lewat group, rahasia bermode 640. Dengan begitu aplikasi yang disusupi tidak dapat mengubah kodenya sendiri."
rubric:
  - "Layanan tidak dapat menulis kode"
  - "Folder unggahan dipisah"
  - "Akses tim lewat group, bukan 777"
ref: "Modul M05: Permission, ACL, dan bit khusus"
review: "Baca ulang \"Permission, ACL, dan bit khusus\", lalu ulangi LAB-05 sebelum mencoba lagi."
```

## Materi yang diuji

- [Permission, ACL, dan bit khusus](../linux/permissions/model-permission.md)
- [Pengguna, group, dan file identitas](../linux/permissions/pengguna-dan-group.md)
- Modul [Linux User and Permission](../linux/permissions/INDEX.md)
