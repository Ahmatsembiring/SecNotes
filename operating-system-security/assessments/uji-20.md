---
description: "Delapan soal modul M20 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M20
---

# Uji M20 — Windows PowerShell

Kerjakan setelah membaca modul dan menyelesaikan [LAB-20](../laboratories/LAB-20.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-20-01
type: single
level: beginner
question: "Apa yang mengalir di pipeline PowerShell?"
options:
  - text: "File sementara"
    why: "Tidak dibuat."
  - text: "Object .NET dengan property dan method"
    correct: true
    why: "Karena itu tidak perlu memotong kolom teks."
  - text: "Teks saja"
    why: "Itu Bash."
ref: "Modul M20: PowerShell dan pipeline object"
review: "Baca ulang \"PowerShell dan pipeline object\", lalu ulangi LAB-20 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-20-02
type: single
level: fundamental
question: "Cmdlet untuk melihat property sebuah object?"
options:
  - text: "`Get-Help`"
    why: "Menampilkan bantuan cmdlet."
  - text: "`Get-Item`"
    why: "Mengambil item."
  - text: "`Get-Member`"
    correct: true
    why: "Menampilkan tipe, property, dan method."
ref: "Modul M20: PowerShell dan pipeline object"
review: "Baca ulang \"PowerShell dan pipeline object\", lalu ulangi LAB-20 sebelum mencoba lagi."
```

## Soal 3: Konsep

```quiz
id: uji-20-03
type: single
level: fundamental
question: "Mengapa `Format-Table` harus berada di akhir pipeline?"
options:
  - text: "Hasilnya instruksi tampilan, bukan data asli"
    correct: true
    why: "Mengekspornya menghasilkan property yang aneh."
  - text: "Karena lambat"
    why: "Bukan alasannya."
  - text: "Karena butuh Administrator"
    why: "Tidak."
ref: "Modul M20: PowerShell dan pipeline object"
review: "Baca ulang \"PowerShell dan pipeline object\", lalu ulangi LAB-20 sebelum mencoba lagi."
```

## Soal 4: Membaca output

```quiz
id: uji-20-04
type: output
level: intermediate
question: "Mengapa hasilnya mengejutkan?"
code: "PS> '900' -gt '8000'\nTrue"
lang: powershell
options:
  - text: "`-gt` berarti lebih kecil"
    why: "Berarti lebih besar."
  - text: "Yang dibandingkan string, bukan angka"
    correct: true
    why: "Ubah dengan `[int]`."
  - text: "PowerShell salah menghitung"
    why: "Operator mengikuti tipe operand kiri."
ref: "Modul M20: PowerShell dan pipeline object"
review: "Baca ulang \"PowerShell dan pipeline object\", lalu ulangi LAB-20 sebelum mencoba lagi."
```

## Soal 5: Praktik

```quiz
id: uji-20-05
type: input
level: intermediate
question: "Berapa pegawai dengan gaji minimal 9.000.000 pada `pegawai.csv`?"
explanation: "`(Import-Csv data\\pegawai.csv | Where-Object { [int]$_.gaji -ge 9000000 }).Count`"
hint: "Konversi `[int]`."
accept: ["3"]
ref: "Modul M20: PowerShell dan pipeline object"
review: "Baca ulang \"PowerShell dan pipeline object\", lalu ulangi LAB-20 sebelum mencoba lagi."
```

## Soal 6: Benar atau salah

```quiz
id: uji-20-06
type: truefalse
level: intermediate
statement: "Execution policy `Restricted` adalah batas keamanan terhadap penyerang."
explanation: "Microsoft menyatakan itu fitur pencegah ketidaksengajaan. Gunakan App Control dan hak minimum."
answer: false
ref: "Modul M20: Skrip, kesalahan, dan execution policy"
review: "Baca ulang \"Skrip, kesalahan, dan execution policy\", lalu ulangi LAB-20 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-20-07
type: case
level: advanced
scenario: "`try { Get-Item x } catch { ... }`: kesalahan muncul, tetapi `catch` tidak berjalan."
question: "Perbaikannya?"
options:
  - text: "Jalankan sebagai Administrator"
    why: "Tidak berhubungan."
  - text: "Tambahkan `-ErrorAction Stop`"
    correct: true
    why: "`catch` hanya menangkap kesalahan terminating."
  - text: "Ganti `catch` dengan `finally`"
    why: "`finally` selalu berjalan, bukan penangkap."
ref: "Modul M20: Skrip, kesalahan, dan execution policy"
review: "Baca ulang \"Skrip, kesalahan, dan execution policy\", lalu ulangi LAB-20 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-20-08
type: explain
level: expert
question: "Kapan Bash lebih tepat daripada PowerShell, dan sebaliknya?"
model: "Bash cocok untuk merangkai program Unix dan aliran teks besar di Linux. PowerShell cocok ketika data terstruktur, API Windows, atau ekspor CSV/JSON dibutuhkan. Pertimbangkan pula alat yang dikuasai tim dan tersedia di target."
rubric:
  - "Teks dibanding object"
  - "Contoh untuk masing-masing"
  - "Faktor lingkungan dan tim"
ref: "Modul M20: PowerShell dan pipeline object"
review: "Baca ulang \"PowerShell dan pipeline object\", lalu ulangi LAB-20 sebelum mencoba lagi."
```

## Materi yang diuji

- [PowerShell dan pipeline object](../windows/powershell/pipeline-object.md)
- [Skrip, kesalahan, dan execution policy](../windows/powershell/skrip-powershell.md)
- Modul [Windows PowerShell](../windows/powershell/INDEX.md)
