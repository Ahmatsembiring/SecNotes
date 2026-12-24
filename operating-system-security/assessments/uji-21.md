---
description: "Delapan soal modul M21 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M21
---

# Uji M21 — Windows User, Permission and Security

Kerjakan setelah membaca modul dan menyelesaikan [LAB-21](../laboratories/LAB-21.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-21-01
type: single
level: beginner
question: "Apa identitas sebenarnya sebuah akun Windows?"
options:
  - text: "SID"
    correct: true
    why: "Nama dapat diganti, SID tetap."
  - text: "Nama tampilan"
    why: "Hanya label."
  - text: "Alamat email"
    why: "Tidak dipakai untuk pemeriksaan akses lokal."
ref: "Modul M21: Identitas, token, dan ACL"
review: "Baca ulang \"Identitas, token, dan ACL\", lalu ulangi LAB-21 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-21-02
type: single
level: fundamental
question: "Beda DACL dan SACL?"
options:
  - text: "DACL untuk file, SACL untuk folder"
    why: "Berlaku untuk keduanya."
  - text: "Sama saja"
    why: "Tidak."
  - text: "DACL mengatur akses, SACL mengatur pencatatan"
    correct: true
    why: "Keduanya bagian security descriptor."
ref: "Modul M21: Identitas, token, dan ACL"
review: "Baca ulang \"Identitas, token, dan ACL\", lalu ulangi LAB-21 sebelum mencoba lagi."
```

## Soal 3: Praktik

```quiz
id: uji-21-03
type: input
level: intermediate
question: "Share: Read. NTFS: Modify. Hak efektif lewat jaringan?"
explanation: "Yang paling ketat berlaku. Secara lokal tetap Modify."
hint: "Ambil yang paling ketat."
accept: ["read", "baca"]
ref: "Modul M21: Identitas, token, dan ACL"
review: "Baca ulang \"Identitas, token, dan ACL\", lalu ulangi LAB-21 sebelum mencoba lagi."
```

## Soal 4: Membaca output

```quiz
id: uji-21-04
type: output
level: intermediate
question: "Apa arti `(OI)(CI)(F)`?"
code: "rahasia PC-LATIHAN\\siswa:(OI)(CI)(F)"
lang: powershell
options:
  - text: "Full control yang diwariskan ke file dan subfolder"
    correct: true
    why: "OI = object inherit, CI = container inherit."
  - text: "Hanya folder ini"
    why: "Itu bila tanpa OI dan CI."
  - text: "Akses ditolak"
    why: "Ditandai `(DENY)`."
ref: "Modul M21: Identitas, token, dan ACL"
review: "Baca ulang \"Identitas, token, dan ACL\", lalu ulangi LAB-21 sebelum mencoba lagi."
```

## Soal 5: Benar atau salah

```quiz
id: uji-21-05
type: truefalse
level: intermediate
statement: "BitLocker melindungi data dari malware ketika Windows sedang berjalan."
explanation: "Volume sudah terbuka saat itu. BitLocker melindungi dari pencurian perangkat atau disk."
answer: false
ref: "Modul M21: UAC, Defender, Firewall, BitLocker, dan auditing"
review: "Baca ulang \"UAC, Defender, Firewall, BitLocker, dan auditing\", lalu ulangi LAB-21 sebelum mencoba lagi."
```

## Soal 6: Konsep

```quiz
id: uji-21-06
type: single
level: intermediate
question: "Mengapa memakai akun Standard untuk pekerjaan harian?"
options:
  - text: "Lebih cepat"
    why: "Tidak ada pengaruh berarti."
  - text: "Agar Defender aktif"
    why: "Aktif untuk semua akun."
  - text: "Program yang disusupi tidak langsung memperoleh hak administrator"
    correct: true
    why: "Pemisahan akun lebih kuat daripada UAC saja."
ref: "Modul M21: UAC, Defender, Firewall, BitLocker, dan auditing"
review: "Baca ulang \"UAC, Defender, Firewall, BitLocker, dan auditing\", lalu ulangi LAB-21 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-21-07
type: case
level: advanced
scenario: "Pengguna baru saja dimasukkan ke group, tetapi folder tetap *Access is denied*."
question: "Pemeriksaan pertama?"
options:
  - text: "Matikan UAC"
    why: "Tidak berhubungan."
  - text: "Minta login ulang lalu lihat `whoami /groups`"
    correct: true
    why: "Token dibuat saat login."
  - text: "Beri Full control ke Everyone"
    why: "Membuka data ke semua orang."
ref: "Modul M21: Identitas, token, dan ACL"
review: "Baca ulang \"Identitas, token, dan ACL\", lalu ulangi LAB-21 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-21-08
type: explain
level: expert
question: "Jelaskan mengapa \"tidak memberi izin\" lebih baik daripada memakai *Deny*."
model: "Tanpa izin, akses sudah ditolak. Deny berlaku lintas group dan sulit dilacak: pengguna yang berada di dua group dapat terkunci tanpa sebab yang jelas. Deny cocok hanya untuk pengecualian sempit yang terdokumentasi."
rubric:
  - "Penolakan bawaan disebut"
  - "Dampak lintas group"
  - "Kapan Deny wajar"
ref: "Modul M21: Identitas, token, dan ACL"
review: "Baca ulang \"Identitas, token, dan ACL\", lalu ulangi LAB-21 sebelum mencoba lagi."
```

## Materi yang diuji

- [Identitas, token, dan ACL](../windows/permissions/identitas-dan-acl.md)
- [UAC, Defender, Firewall, BitLocker, dan auditing](../windows/permissions/perlindungan-windows.md)
- Modul [Windows User, Permission and Security](../windows/permissions/INDEX.md)
