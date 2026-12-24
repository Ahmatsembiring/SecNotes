---
description: "Delapan soal modul M16 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M16
---

# Uji M16 — Firewall and Server Security

Kerjakan setelah membaca modul dan menyelesaikan [LAB-16](../laboratories/LAB-16.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-16-01
type: single
level: beginner
question: "Arti kebijakan *default deny*?"
options:
  - text: "Semua ditolak kecuali yang diizinkan secara tegas"
    correct: true
    why: "Layanan baru tidak otomatis terbuka."
  - text: "Semua diizinkan kecuali yang dilarang"
    why: "Itu default allow."
  - text: "Firewall dimatikan"
    why: "Tidak."
ref: "Modul M16: Arsitektur firewall Linux"
review: "Baca ulang \"Arsitektur firewall Linux\", lalu ulangi LAB-16 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-16-02
type: single
level: fundamental
question: "Hubungan UFW dan nftables?"
options:
  - text: "Keduanya firewall terpisah yang saling menggantikan"
    why: "Memakai mesin yang sama."
  - text: "UFW berjalan di router"
    why: "Berjalan di host."
  - text: "UFW adalah antarmuka; penyaringannya dikerjakan Netfilter di kernel"
    correct: true
    why: "Begitu pula firewalld."
ref: "Modul M16: Arsitektur firewall Linux"
review: "Baca ulang \"Arsitektur firewall Linux\", lalu ulangi LAB-16 sebelum mencoba lagi."
```

## Soal 3: Konsep

```quiz
id: uji-16-03
type: single
level: intermediate
question: "Beda DROP dan REJECT?"
options:
  - text: "REJECT mengizinkan paket"
    why: "Keduanya menolak."
  - text: "DROP diam, REJECT memberi tahu pengirim"
    correct: true
    why: "Klien melihat timeout dibanding refused atau unreachable."
  - text: "DROP lebih lambat bagi server"
    why: "Bukan pembeda utamanya."
ref: "Modul M16: Arsitektur firewall Linux"
review: "Baca ulang \"Arsitektur firewall Linux\", lalu ulangi LAB-16 sebelum mencoba lagi."
```

## Soal 4: Membaca output

```quiz
id: uji-16-04
type: output
level: intermediate
question: "Paket mana yang dihitung aturan ini?"
code: "tcp dport { 22, 80, 443 } accept\ncounter packets 2 bytes 120 comment \"ditolak\""
lang: console
options:
  - text: "Semua paket"
    why: "Paket yang sudah diterima berhenti dievaluasi pada chain ini."
  - text: "Hanya paket SSH"
    why: "Port 22 sudah diterima di baris sebelumnya."
  - text: "Paket yang tidak cocok dengan aturan di atasnya"
    correct: true
    why: "Dievaluasi berurutan; setelah counter berlaku policy drop."
ref: "Modul M16: Arsitektur firewall Linux"
review: "Baca ulang \"Arsitektur firewall Linux\", lalu ulangi LAB-16 sebelum mencoba lagi."
```

## Soal 5: Benar atau salah

```quiz
id: uji-16-05
type: truefalse
level: intermediate
statement: "Port yang dipublikasikan Docker selalu tertahan aturan UFW."
explanation: "Docker memasang aturan sendiri pada jalur forward. Ikat ke `127.0.0.1` atau atur chain `DOCKER-USER`."
answer: false
ref: "Modul M16: Arsitektur firewall Linux"
review: "Baca ulang \"Arsitektur firewall Linux\", lalu ulangi LAB-16 sebelum mencoba lagi."
```

## Soal 6: Praktik

```quiz
id: uji-16-06
type: input
level: fundamental
question: "Mode SELinux yang menegakkan kebijakan? (satu kata)"
explanation: "`permissive` hanya mencatat, `disabled` mematikan."
hint: "Lihat `getenforce`."
accept: ["enforcing"]
ref: "Modul M16: SELinux, AppArmor, dan pengerasan server"
review: "Baca ulang \"SELinux, AppArmor, dan pengerasan server\", lalu ulangi LAB-16 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-16-07
type: case
level: advanced
scenario: "Setelah memindahkan situs ke `/data/www` di RHEL, NGINX memberi 403 padahal permission benar."
question: "Langkah yang tepat?"
options:
  - text: "Periksa penolakan AVC, lalu beri konteks `httpd_sys_content_t` dengan `semanage fcontext` dan `restorecon`"
    correct: true
    why: "Kebijakan MAC diperbaiki, bukan dimatikan."
  - text: "`setenforce 0` permanen"
    why: "Mematikan perlindungan untuk semua layanan."
  - text: "`chmod 777`"
    why: "Tidak memengaruhi SELinux dan membuka akses."
ref: "Modul M16: SELinux, AppArmor, dan pengerasan server"
review: "Baca ulang \"SELinux, AppArmor, dan pengerasan server\", lalu ulangi LAB-16 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-16-08
type: explain
level: expert
question: "Jelaskan cara menerapkan aturan firewall baru pada server jarak jauh tanpa risiko terkunci."
model: "Validasi sintaks, pastikan SSH diizinkan sebelum default deny, pasang pembatalan otomatis berjangka waktu, terapkan, uji dari luar host dengan sesi baru, baru batalkan pembatalan otomatis dan simpan permanen."
rubric:
  - "Validasi dan izin SSH lebih dulu"
  - "Pembatalan otomatis"
  - "Diuji dari luar host"
ref: "Modul M16: Arsitektur firewall Linux"
review: "Baca ulang \"Arsitektur firewall Linux\", lalu ulangi LAB-16 sebelum mencoba lagi."
```

## Materi yang diuji

- [Arsitektur firewall Linux](../linux-server/firewall/firewall-linux.md)
- [SELinux, AppArmor, dan pengerasan server](../linux-server/firewall/mac-dan-pengerasan.md)
- Modul [Firewall and Server Security](../linux-server/firewall/INDEX.md)
