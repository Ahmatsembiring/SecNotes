---
description: "Delapan soal modul M24 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M24
---

# Uji M24 — Active Directory Fundamentals

Kerjakan setelah membaca modul dan menyelesaikan [LAB-24](../laboratories/LAB-24.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-24-01
type: single
level: beginner
question: "Fungsi domain controller?"
options:
  - text: "Menjadi router"
    why: "Bukan fungsinya."
  - text: "Menyimpan semua file pengguna"
    why: "Itu file server."
  - text: "Menyimpan direktori dan melayani autentikasi domain"
    correct: true
    why: "Minimal dua agar tidak menjadi titik kegagalan tunggal."
ref: "Modul M24: Struktur Active Directory"
review: "Baca ulang \"Struktur Active Directory\", lalu ulangi LAB-24 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-24-02
type: single
level: fundamental
question: "OU dipakai untuk apa?"
options:
  - text: "Menautkan GPO dan mendelegasikan pengelolaan"
    correct: true
    why: "Untuk hak akses gunakan group."
  - text: "Memberi izin folder"
    why: "ACL tidak menerima OU."
  - text: "Membuat batas keamanan antar cabang"
    why: "Batas keamanan adalah forest."
ref: "Modul M24: Struktur Active Directory"
review: "Baca ulang \"Struktur Active Directory\", lalu ulangi LAB-24 sebelum mencoba lagi."
```

## Soal 3: Mencocokkan

```quiz
id: uji-24-03
type: matching
level: intermediate
question: "Cocokkan istilah Kerberos."
explanation: "Empat istilah ini cukup untuk membaca sebagian besar kesalahan Kerberos."
pairs:
  - { left: "TGT", right: "Bukti identitas untuk meminta tiket layanan" }
  - { left: "Tiket layanan", right: "Akses ke satu layanan tertentu" }
  - { left: "KDC", right: "Penerbit tiket di domain controller" }
  - { left: "SPN", right: "Nama yang mengenali sebuah layanan" }
ref: "Modul M24: Kerberos, NTLM, dan pengamanan identitas"
review: "Baca ulang \"Kerberos, NTLM, dan pengamanan identitas\", lalu ulangi LAB-24 sebelum mencoba lagi."
```

## Soal 4: Membaca output

```quiz
id: uji-24-04
type: output
level: intermediate
question: "Citra tidak disebut di ACL folder. Mengapa ia punya akses?"
code: "citra -> GG_Keuangan -> DL_Laporan_Baca -> \\\\fs01\\laporan (Read)"
lang: powershell
options:
  - text: "Karena citra administrator"
    why: "Tidak ada petunjuk itu."
  - text: "Haknya diperoleh lewat keanggotaan group bertingkat (AGDLP)"
    correct: true
    why: "Mengelola akses cukup dengan mengubah keanggotaan."
  - text: "Ada celah keamanan"
    why: "Ini rancangan yang dianjurkan."
ref: "Modul M24: Struktur Active Directory"
review: "Baca ulang \"Struktur Active Directory\", lalu ulangi LAB-24 sebelum mencoba lagi."
```

## Soal 5: Praktik

```quiz
id: uji-24-05
type: input
level: intermediate
question: "Selisih waktu maksimum bawaan Kerberos, dalam menit?"
explanation: "Selisih lebih besar membuat autentikasi ditolak. Sinkronkan waktu dengan DC."
hint: "Satu digit."
accept: ["5", "lima"]
ref: "Modul M24: Kerberos, NTLM, dan pengamanan identitas"
review: "Baca ulang \"Kerberos, NTLM, dan pengamanan identitas\", lalu ulangi LAB-24 sebelum mencoba lagi."
```

## Soal 6: Benar atau salah

```quiz
id: uji-24-06
type: truefalse
level: advanced
statement: "Domain adalah batas keamanan terkuat di Active Directory."
explanation: "Batas keamanannya adalah forest; administrator satu domain berpotensi memengaruhi domain lain di forest yang sama."
answer: false
ref: "Modul M24: Struktur Active Directory"
review: "Baca ulang \"Struktur Active Directory\", lalu ulangi LAB-24 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-24-07
type: case
level: advanced
scenario: "Helpdesk perlu mereset password pegawai cabang."
question: "Solusi dengan hak minimum?"
options:
  - text: "Bagikan password administrator"
    why: "Tidak ada akuntabilitas."
  - text: "Delegasikan hak reset password pada OU cabang ke group helpdesk"
    correct: true
    why: "Satu kemampuan, satu cakupan, dapat diaudit."
  - text: "Masukkan ke Domain Admins"
    why: "Hak jauh melebihi kebutuhan."
ref: "Modul M24: Kerberos, NTLM, dan pengamanan identitas"
review: "Baca ulang \"Kerberos, NTLM, dan pengamanan identitas\", lalu ulangi LAB-24 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-24-08
type: explain
level: expert
question: "Jelaskan mengapa admin domain tidak boleh login ke PC pengguna biasa."
model: "Kredensial atau tiketnya berada di memori komputer itu selama sesi. Bila PC sudah disusupi, akun paling berkuasa ikut terpapar dan seluruh domain terancam. Pakai akun terpisah per tingkat dan komputer admin khusus."
rubric:
  - "Kredensial terpapar di host"
  - "Dampak ke seluruh domain"
  - "Pemisahan tingkat dan perangkat admin"
ref: "Modul M24: Kerberos, NTLM, dan pengamanan identitas"
review: "Baca ulang \"Kerberos, NTLM, dan pengamanan identitas\", lalu ulangi LAB-24 sebelum mencoba lagi."
```

## Materi yang diuji

- [Struktur Active Directory](../windows-server/active-directory/struktur-ad.md)
- [Kerberos, NTLM, dan pengamanan identitas](../windows-server/active-directory/autentikasi-dan-keamanan-ad.md)
- Modul [Active Directory Fundamentals](../windows-server/active-directory/INDEX.md)
