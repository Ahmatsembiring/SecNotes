---
description: "Delapan soal modul M23 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M23
---

# Uji M23 — Windows Server dan Group Policy

Kerjakan setelah membaca modul dan menyelesaikan [LAB-23](../laboratories/LAB-23.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-23-01
type: single
level: beginner
question: "Beda role dan feature di Windows Server?"
options:
  - text: "Role fungsi utama server, feature kemampuan pendukung"
    correct: true
    why: "Contoh: DNS Server dan .NET Framework."
  - text: "Sama saja"
    why: "Server Manager memisahkannya."
  - text: "Role untuk pengguna, feature untuk admin"
    why: "Bukan."
ref: "Modul M23: Mengelola Windows Server"
review: "Baca ulang \"Mengelola Windows Server\", lalu ulangi LAB-23 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-23-02
type: single
level: fundamental
question: "Keuntungan utama Server Core?"
options:
  - text: "Punya desktop lebih cepat"
    why: "Tidak memiliki desktop."
  - text: "Gratis"
    why: "Lisensinya sama."
  - text: "Komponen dan pembaruan lebih sedikit"
    correct: true
    why: "Dikelola jarak jauh dengan Windows Admin Center atau PowerShell."
ref: "Modul M23: Mengelola Windows Server"
review: "Baca ulang \"Mengelola Windows Server\", lalu ulangi LAB-23 sebelum mencoba lagi."
```

## Soal 3: Praktik

```quiz
id: uji-23-03
type: input
level: fundamental
question: "Tingkat mana yang diterapkan terakhir pada GPO: Local, Site, Domain, atau OU?"
explanation: "Urutannya LSDOU; yang terakhir menang kecuali ada Enforced."
hint: "LSDOU"
accept: ["ou"]
ref: "Modul M23: Bekerja dengan Group Policy"
review: "Baca ulang \"Bekerja dengan Group Policy\", lalu ulangi LAB-23 sebelum mencoba lagi."
```

## Soal 4: Membaca output

```quiz
id: uji-23-04
type: output
level: intermediate
question: "IIS \"Running\" tetapi pengguna menerima 503. Apa artinya output ini?"
code: "PS> (Get-WebAppPoolState DefaultAppPool).Value\nStopped"
lang: powershell
options:
  - text: "Application pool berhenti, sehingga tidak ada proses yang melayani situs"
    correct: true
    why: "Cari penyebab di event WAS sebelum menjalankannya lagi."
  - text: "Sertifikat kedaluwarsa"
    why: "Gejalanya kesalahan TLS."
  - text: "DNS salah"
    why: "Permintaan sudah sampai ke IIS."
ref: "Modul M23: Mengelola Windows Server"
review: "Baca ulang \"Mengelola Windows Server\", lalu ulangi LAB-23 sebelum mencoba lagi."
```

## Soal 5: Konsep

```quiz
id: uji-23-05
type: single
level: intermediate
question: "GPO pengaturan komputer ditautkan ke OU berisi pengguna. Hasilnya?"
options:
  - text: "Berlaku untuk semua komputer"
    why: "Tidak."
  - text: "Merusak akun"
    why: "Tidak."
  - text: "Tidak berpengaruh pada komputer mereka"
    correct: true
    why: "Pengaturan komputer mengikuti lokasi objek komputer, kecuali memakai loopback untuk kebutuhan khusus."
ref: "Modul M23: Bekerja dengan Group Policy"
review: "Baca ulang \"Bekerja dengan Group Policy\", lalu ulangi LAB-23 sebelum mencoba lagi."
```

## Soal 6: Benar atau salah

```quiz
id: uji-23-06
type: truefalse
level: intermediate
statement: "Remote Desktop aman dibuka ke internet asalkan password kuat."
explanation: "Gunakan VPN atau RD Gateway dengan MFA dan batasi sumbernya."
answer: false
ref: "Modul M23: Mengelola Windows Server"
review: "Baca ulang \"Mengelola Windows Server\", lalu ulangi LAB-23 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-23-07
type: case
level: advanced
scenario: "Setelah GPO baru, sebagian komputer tidak dapat mengakses aplikasi."
question: "Langkah pertama?"
options:
  - text: "Pasang ulang komputer"
    why: "Kebijakan akan berlaku lagi."
  - text: "Bandingkan `gpresult /h` dari komputer yang terdampak dan yang tidak"
    correct: true
    why: "Menunjukkan GPO dan pengaturan yang berbeda."
  - text: "Hapus semua GPO"
    why: "Menghilangkan kontrol keamanan."
ref: "Modul M23: Bekerja dengan Group Policy"
review: "Baca ulang \"Bekerja dengan Group Policy\", lalu ulangi LAB-23 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-23-08
type: explain
level: expert
question: "Mengapa hak menyunting GPO harus diperlakukan setara administrator?"
model: "Satu GPO dapat mengubah konfigurasi, menjalankan skrip startup, dan mengubah keanggotaan group lokal pada semua komputer di bawahnya. Karena itu hak sunting dibatasi, perubahan ditinjau, dicadangkan, dan diaudit."
rubric:
  - "Dampak ke banyak komputer"
  - "Contoh kemampuan"
  - "Kontrol: peninjauan dan audit"
ref: "Modul M23: Bekerja dengan Group Policy"
review: "Baca ulang \"Bekerja dengan Group Policy\", lalu ulangi LAB-23 sebelum mencoba lagi."
```

## Materi yang diuji

- [Mengelola Windows Server](../windows-server/administration/mengelola-windows-server.md)
- [Bekerja dengan Group Policy](../windows-server/group-policy/bekerja-dengan-gpo.md)
- Modul [Windows Server](../windows-server/administration/INDEX.md)
- Modul [Group Policy](../windows-server/group-policy/INDEX.md)
