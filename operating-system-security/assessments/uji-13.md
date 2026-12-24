---
description: "Delapan soal modul M13 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M13
---

# Uji M13 — SSH and Remote Administration

Kerjakan setelah membaca modul dan menyelesaikan [LAB-13](../laboratories/LAB-13.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-13-01
type: single
level: beginner
question: "Kunci mana yang boleh dipasang di server?"
options:
  - text: "Kunci publik (`.pub`)"
    correct: true
    why: "Disimpan di `~/.ssh/authorized_keys`."
  - text: "Kunci privat"
    why: "Tidak boleh meninggalkan perangkat Anda."
  - text: "Keduanya"
    why: "Server cukup memiliki kunci publik."
ref: "Modul M13: Cara kerja SSH"
review: "Baca ulang \"Cara kerja SSH\", lalu ulangi LAB-13 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-13-02
type: single
level: fundamental
question: "Apa arti peringatan `REMOTE HOST IDENTIFICATION HAS CHANGED`?"
options:
  - text: "Aman diabaikan"
    why: "Verifikasi fingerprint lewat jalur lain lebih dulu."
  - text: "Kunci host berbeda dari yang tersimpan; verifikasi dahulu"
    correct: true
    why: "Bisa karena instal ulang, bisa karena penyadapan."
  - text: "Password Anda salah"
    why: "Pesannya `Permission denied`."
ref: "Modul M13: Cara kerja SSH"
review: "Baca ulang \"Cara kerja SSH\", lalu ulangi LAB-13 sebelum mencoba lagi."
```

## Soal 3: Praktik

```quiz
id: uji-13-03
type: input
level: fundamental
question: "Permission oktal untuk `~/.ssh/authorized_keys`?"
explanation: "Bila group atau orang lain dapat menulis, `sshd` menolak memakainya (StrictModes)."
hint: "Hanya pemilik yang membaca dan menulis."
accept: ["600", "0600"]
ref: "Modul M13: Mengamankan server SSH"
review: "Baca ulang \"Mengamankan server SSH\", lalu ulangi LAB-13 sebelum mencoba lagi."
```

## Soal 4: Membaca output

```quiz
id: uji-13-04
type: output
level: intermediate
question: "Metode login apa yang masih ditawarkan server?"
code: "citra@172.30.0.10: Permission denied (publickey)."
lang: console
options:
  - text: "Tidak ada, layanan mati"
    why: "Layanan menjawab, jadi hidup."
  - text: "Hanya kunci publik"
    correct: true
    why: "Daftar dalam kurung adalah metode yang ditawarkan."
  - text: "Password dan kunci"
    why: "Akan tertulis `(publickey,password)`."
ref: "Modul M13: Mengamankan server SSH"
review: "Baca ulang \"Mengamankan server SSH\", lalu ulangi LAB-13 sebelum mencoba lagi."
```

## Soal 5: Konsep

```quiz
id: uji-13-05
type: single
level: intermediate
question: "Command untuk melihat konfigurasi SSH yang benar-benar berlaku?"
options:
  - text: "`sudo sshd -T`"
    correct: true
    why: "Menggabungkan semua file dan nilai bawaan."
  - text: "`cat /etc/ssh/sshd_config`"
    why: "Tidak menampilkan drop-in dan nilai bawaan."
  - text: "`ssh -v`"
    why: "Rincian sisi klien."
ref: "Modul M13: Mengamankan server SSH"
review: "Baca ulang \"Mengamankan server SSH\", lalu ulangi LAB-13 sebelum mencoba lagi."
```

## Soal 6: Studi kasus

```quiz
id: uji-13-06
type: case
level: advanced
scenario: "Anda akan mematikan login password di server jarak jauh."
question: "Urutan paling aman?"
options:
  - text: "Ubah lalu reboot"
    why: "Bila salah, Anda terkunci di luar."
  - text: "Tutup sesi lama lalu reload"
    why: "Kehilangan jalan kembali."
  - text: "Uji kunci, `sshd -t`, reload, uji dari sesi baru, baru tutup sesi lama"
    correct: true
    why: "Sesi lama menjadi jalan kembali."
ref: "Modul M13: Mengamankan server SSH"
review: "Baca ulang \"Mengamankan server SSH\", lalu ulangi LAB-13 sebelum mencoba lagi."
```

## Soal 7: Benar atau salah

```quiz
id: uji-13-07
type: truefalse
level: intermediate
statement: "Mengganti port SSH menggantikan kebutuhan autentikasi kunci."
explanation: "Hanya mengurangi kebisingan log. Layanan tetap ditemukan oleh pemindaian."
answer: false
ref: "Modul M13: Mengamankan server SSH"
review: "Baca ulang \"Mengamankan server SSH\", lalu ulangi LAB-13 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-13-08
type: explain
level: expert
question: "Bandingkan ProxyJump dengan agent forwarding dari sisi keamanan."
model: "ProxyJump meneruskan koneksi terenkripsi melalui bastion; autentikasi ke tujuan dilakukan dari laptop dan kunci tidak dapat dipakai bastion. Agent forwarding membuka akses ke agent, sehingga admin bastion dapat memakai kunci Anda selama sesi berlangsung."
rubric:
  - "Letak autentikasi dijelaskan"
  - "Risiko agent pada bastion"
  - "Rekomendasi yang jelas"
ref: "Modul M13: Cara kerja SSH"
review: "Baca ulang \"Cara kerja SSH\", lalu ulangi LAB-13 sebelum mencoba lagi."
```

## Materi yang diuji

- [Cara kerja SSH](../linux-server/ssh/cara-kerja-ssh.md)
- [Mengamankan server SSH](../linux-server/ssh/mengamankan-ssh.md)
- Modul [SSH and Remote Administration](../linux-server/ssh/INDEX.md)
