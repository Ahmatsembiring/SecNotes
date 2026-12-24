---
description: "Delapan soal modul M19 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M19
---

# Uji M19 — Windows Command Prompt

Kerjakan setelah membaca modul dan menyelesaikan [LAB-19](../laboratories/LAB-19.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-19-01
type: single
level: beginner
question: "Padanan `ls` di Command Prompt?"
options:
  - text: "`type`"
    why: "Menampilkan isi file."
  - text: "`dir`"
    correct: true
    why: "Command internal cmd.exe."
  - text: "`list`"
    why: "Tidak ada."
ref: "Modul M19: Menguasai Command Prompt"
review: "Baca ulang \"Menguasai Command Prompt\", lalu ulangi LAB-19 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-19-02
type: single
level: fundamental
question: "Apa fungsi `2>nul`?"
options:
  - text: "Membuang pesan kesalahan"
    correct: true
    why: "`nul` setara `/dev/null`."
  - text: "Menulis ke file bernama nul"
    why: "`nul` adalah nama perangkat."
  - text: "Menjalankan dua kali"
    why: "Angka 2 adalah nomor stream."
ref: "Modul M19: Menguasai Command Prompt"
review: "Baca ulang \"Menguasai Command Prompt\", lalu ulangi LAB-19 sebelum mencoba lagi."
```

## Soal 3: Membaca output

```quiz
id: uji-19-03
type: output
level: intermediate
question: "Apakah penyalinan berhasil?"
code: "C:\\LatihanOS> robocopy data cadangan /e /njh /njs /ndl /nfl\nC:\\LatihanOS> echo %ERRORLEVEL%\n1"
lang: powershell
options:
  - text: "Tidak, bukan 0 berarti gagal"
    why: "Tidak berlaku untuk robocopy."
  - text: "Tidak dapat diketahui"
    why: "Kode itu terdokumentasi."
  - text: "Ya, ada file yang disalin"
    correct: true
    why: "Kode 0–7 berarti sukses; 8 ke atas gagal."
ref: "Modul M19: Menguasai Command Prompt"
review: "Baca ulang \"Menguasai Command Prompt\", lalu ulangi LAB-19 sebelum mencoba lagi."
```

## Soal 4: Praktik

```quiz
id: uji-19-04
type: input
level: intermediate
question: "Berapa baris berisi `ERROR` di `log\\aplikasi.log`?"
explanation: "`find /c \"ERROR\" log\\aplikasi.log`."
hint: "`find /c`"
accept: ["4"]
ref: "Modul M19: Menguasai Command Prompt"
review: "Baca ulang \"Menguasai Command Prompt\", lalu ulangi LAB-19 sebelum mencoba lagi."
```

## Soal 5: Konsep

```quiz
id: uji-19-05
type: single
level: intermediate
question: "Mengapa `for %F in (*.log) do echo %F` gagal di file batch?"
options:
  - text: "Di file batch harus ditulis `%%F`"
    correct: true
    why: "`%` tunggal ditafsirkan sebagai variabel atau argument."
  - text: "`for` tidak ada di batch"
    why: "Ada."
  - text: "Wildcard tidak didukung"
    why: "Didukung."
ref: "Modul M19: Menguasai Command Prompt"
review: "Baca ulang \"Menguasai Command Prompt\", lalu ulangi LAB-19 sebelum mencoba lagi."
```

## Soal 6: Benar atau salah

```quiz
id: uji-19-06
type: truefalse
level: intermediate
statement: "`del *.log` memindahkan file ke Recycle Bin."
explanation: "Penghapusan lewat command line langsung permanen. Uji polanya dengan `dir *.log`."
answer: false
ref: "Modul M19: Menguasai Command Prompt"
review: "Baca ulang \"Menguasai Command Prompt\", lalu ulangi LAB-19 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-19-07
type: case
level: advanced
scenario: "Backup dengan `robocopy sumber tujuan /mir` menghapus arsip lama di tujuan."
question: "Penjelasannya?"
options:
  - text: "robocopy rusak"
    why: "Berperilaku sesuai dokumentasi."
  - text: "Disk penuh"
    why: "Tidak menyebabkan penghapusan."
  - text: "`/mir` menghapus isi tujuan yang tidak ada di sumber"
    correct: true
    why: "Selalu simulasikan dengan `/l` dan jaga path tujuan."
ref: "Modul M19: Menguasai Command Prompt"
review: "Baca ulang \"Menguasai Command Prompt\", lalu ulangi LAB-19 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-19-08
type: explain
level: expert
question: "Jelaskan mengapa mengurai output `ipconfig` di skrip mudah rusak, dan alternatifnya."
model: "Teksnya mengikuti bahasa Windows dan tata letaknya dapat berubah. PowerShell `Get-NetIPConfiguration` mengembalikan object dengan nama property tetap."
rubric:
  - "Bahasa dan format disebut"
  - "Alternatif berbasis object"
  - "Contoh property"
ref: "Modul M19: Menguasai Command Prompt"
review: "Baca ulang \"Menguasai Command Prompt\", lalu ulangi LAB-19 sebelum mencoba lagi."
```

## Materi yang diuji

- [Menguasai Command Prompt](../windows/cmd/menguasai-cmd.md)
- Modul [Windows Command Prompt](../windows/cmd/INDEX.md)
