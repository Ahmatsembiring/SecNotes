---
description: "Delapan soal modul M18 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M18
---

# Uji M18 — Windows Fundamentals

Kerjakan setelah membaca modul dan menyelesaikan [LAB-18](../laboratories/LAB-18.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-18-01
type: single
level: beginner
question: "Di mana Windows menyimpan sebagian besar konfigurasi sistem?"
options:
  - text: "`/etc`"
    why: "Itu Linux."
  - text: "Hanya file `.ini`"
    why: "Dipakai program lama."
  - text: "Registry"
    correct: true
    why: "Basis data hierarkis, misalnya hive HKLM."
ref: "Modul M18: Arsitektur Windows"
review: "Baca ulang \"Arsitektur Windows\", lalu ulangi LAB-18 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-18-02
type: single
level: fundamental
question: "Filesystem mana yang mendukung ACL?"
options:
  - text: "exFAT"
    why: "Tidak memiliki permission."
  - text: "NTFS"
    correct: true
    why: "Setiap file memiliki security descriptor."
  - text: "FAT32"
    why: "Tidak memiliki permission."
ref: "Modul M18: Filesystem Windows dan perbandingan dengan Linux"
review: "Baca ulang \"Filesystem Windows dan perbandingan dengan Linux\", lalu ulangi LAB-18 sebelum mencoba lagi."
```

## Soal 3: Konsep

```quiz
id: uji-18-03
type: single
level: fundamental
question: "File 6 GB gagal disalin ke USB. Penyebab paling mungkin?"
options:
  - text: "NTFS membatasi 4 GB"
    why: "Tidak."
  - text: "File berisi virus"
    why: "Tidak ada petunjuk ke arah itu."
  - text: "USB memakai FAT32 dengan batas sekitar 4 GB per file"
    correct: true
    why: "Format exFAT atau NTFS setelah mencadangkan isinya."
ref: "Modul M18: Filesystem Windows dan perbandingan dengan Linux"
review: "Baca ulang \"Filesystem Windows dan perbandingan dengan Linux\", lalu ulangi LAB-18 sebelum mencoba lagi."
```

## Soal 4: Benar atau salah

```quiz
id: uji-18-04
type: truefalse
level: intermediate
statement: "Shut down dengan Fast Startup aktif selalu memuat ulang kernel sepenuhnya."
explanation: "Sesi kernel disimpan ke disk. Gunakan Restart untuk pemuatan ulang penuh."
answer: false
ref: "Modul M18: Arsitektur Windows"
review: "Baca ulang \"Arsitektur Windows\", lalu ulangi LAB-18 sebelum mencoba lagi."
```

## Soal 5: Membaca output

```quiz
id: uji-18-05
type: output
level: intermediate
question: "Sistem apa ini?"
code: "Version        : 10.0.26300\nBuildNumber    : 26300"
lang: powershell
options:
  - text: "Windows 11, karena build 22000 ke atas"
    correct: true
    why: "Awalan versi tetap 10.0."
  - text: "Windows 10, karena versi 10.0"
    why: "Windows 11 mempertahankan awalan itu."
  - text: "Windows Server 2025"
    why: "Build-nya 26100, dan perlu melihat Caption."
ref: "Modul M18: Arsitektur Windows"
review: "Baca ulang \"Arsitektur Windows\", lalu ulangi LAB-18 sebelum mencoba lagi."
```

## Soal 6: Mencocokkan

```quiz
id: uji-18-06
type: matching
level: intermediate
question: "Cocokkan konsep Linux dengan Windows."
explanation: "Tujuannya mirip, mekanismenya berbeda."
pairs:
  - { left: "UID", right: "SID" }
  - { left: "systemd", right: "Service Control Manager" }
  - { left: "journald", right: "Event Log" }
  - { left: "cron", right: "Task Scheduler" }
ref: "Modul M18: Filesystem Windows dan perbandingan dengan Linux"
review: "Baca ulang \"Filesystem Windows dan perbandingan dengan Linux\", lalu ulangi LAB-18 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-18-07
type: case
level: advanced
scenario: "`sfc /scannow` melaporkan tidak dapat memperbaiki sebagian file."
question: "Langkah berikutnya?"
options:
  - text: "Langsung instal ulang"
    why: "Belum diperlukan."
  - text: "`DISM /Online /Cleanup-Image /RestoreHealth`, lalu ulangi `sfc`"
    correct: true
    why: "`sfc` mengambil salinan dari component store yang harus sehat lebih dulu."
  - text: "Unduh DLL dari situs sembarang"
    why: "Sumber tidak tepercaya."
ref: "Modul M18: Filesystem Windows dan perbandingan dengan Linux"
review: "Baca ulang \"Filesystem Windows dan perbandingan dengan Linux\", lalu ulangi LAB-18 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-18-08
type: explain
level: expert
question: "Jelaskan mengapa memperbarui program yang sedang berjalan lebih mudah di Linux daripada di Windows."
model: "Di Linux nama dan data terpisah: file lama dapat dihapus namanya sementara proses tetap memegang inode lama, dan file baru memakai nama yang sama. Windows umumnya mengunci file yang dimuat, sehingga penggantian dijadwalkan saat restart. Di Linux layanan tetap harus dimulai ulang."
rubric:
  - "Menyebut inode atau nama terpisah"
  - "Menyebut penguncian file"
  - "Layanan tetap perlu dimulai ulang"
ref: "Modul M18: Filesystem Windows dan perbandingan dengan Linux"
review: "Baca ulang \"Filesystem Windows dan perbandingan dengan Linux\", lalu ulangi LAB-18 sebelum mencoba lagi."
```

## Materi yang diuji

- [Arsitektur Windows](../windows/fundamentals/arsitektur-windows.md)
- [Filesystem Windows dan perbandingan dengan Linux](../windows/fundamentals/filesystem-dan-perbandingan.md)
- Modul [Windows Fundamentals](../windows/fundamentals/INDEX.md)
