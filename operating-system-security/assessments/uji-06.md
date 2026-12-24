---
description: "Delapan soal modul M06 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M06
---

# Uji M06 — Process and Resource Management

Kerjakan setelah membaca modul dan menyelesaikan [LAB-06](../laboratories/LAB-06.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-06-01
type: single
level: beginner
question: "Apa itu PPID?"
options:
  - text: "Port yang dipakai proses"
    why: "Lihat dengan `ss -p`."
  - text: "PID proses induk"
    correct: true
    why: "Berguna untuk mengetahui siapa yang menjalankan sebuah proses."
  - text: "Prioritas proses"
    why: "Itu nilai nice."
ref: "Modul M06: Siklus hidup proses dan sinyal"
review: "Baca ulang \"Siklus hidup proses dan sinyal\", lalu ulangi LAB-06 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-06-02
type: single
level: fundamental
question: "Sinyal apa yang dikirim `kill PID` secara bawaan?"
options:
  - text: "SIGTERM (15)"
    correct: true
    why: "Meminta berhenti dan memberi kesempatan membersihkan."
  - text: "SIGKILL (9)"
    why: "Hanya dengan `-9`."
  - text: "SIGHUP (1)"
    why: "Biasanya untuk memuat ulang konfigurasi."
ref: "Modul M06: Siklus hidup proses dan sinyal"
review: "Baca ulang \"Siklus hidup proses dan sinyal\", lalu ulangi LAB-06 sebelum mencoba lagi."
```

## Soal 3: Praktik

```quiz
id: uji-06-03
type: input
level: intermediate
question: "Proses dihentikan oleh SIGTERM. Exit status yang dilihat shell?"
explanation: "Shell melaporkan 128 + nomor sinyal: 128 + 15."
hint: "128 + nomor sinyal."
accept: ["143"]
ref: "Modul M06: Siklus hidup proses dan sinyal"
review: "Baca ulang \"Siklus hidup proses dan sinyal\", lalu ulangi LAB-06 sebelum mencoba lagi."
```

## Soal 4: Membaca output

```quiz
id: uji-06-04
type: output
level: intermediate
question: "Apakah server ini kekurangan memori?"
code: "               total        used        free      shared  buff/cache   available\nMem:           7.6Gi       1.9Gi       210Mi        15Mi       5.5Gi       5.5Gi"
lang: console
options:
  - text: "Ya, `free` hanya 210 MiB"
    why: "Memori kosong yang kecil adalah normal di Linux."
  - text: "Ya, cache terlalu besar"
    why: "Cache mempercepat baca dan dapat dilepas."
  - text: "Tidak, 5,5 GiB masih tersedia"
    correct: true
    why: "Kolom `available` yang menentukan. Cache dilepas bila diperlukan."
ref: "Modul M06: Membaca CPU, memori, dan disk"
review: "Baca ulang \"Membaca CPU, memori, dan disk\", lalu ulangi LAB-06 sebelum mencoba lagi."
```

## Soal 5: Konsep

```quiz
id: uji-06-05
type: single
level: intermediate
question: "Load average 8 pada mesin 12 inti berarti?"
options:
  - text: "Belum jenuh; bandingkan dengan jumlah inti"
    correct: true
    why: "Rata-rata 8 tugas berjalan atau menunggu untuk 12 inti."
  - text: "CPU terpakai 800%"
    why: "Load bukan persentase CPU."
  - text: "Pasti macet"
    why: "Tergantung jumlah inti dan jenis tunggunya."
ref: "Modul M06: Membaca CPU, memori, dan disk"
review: "Baca ulang \"Membaca CPU, memori, dan disk\", lalu ulangi LAB-06 sebelum mencoba lagi."
```

## Soal 6: Studi kasus

```quiz
id: uji-06-06
type: case
level: advanced
scenario: "Load average tinggi, tetapi CPU hampir idle dan banyak proses berstatus `D`."
question: "Ke mana Anda melihat berikutnya?"
options:
  - text: "Menambah inti CPU"
    why: "CPU bukan hambatannya."
  - text: "Menghentikan proses `D` dengan `kill -9`"
    why: "Sinyal baru diproses setelah I/O selesai."
  - text: "Penyimpanan: `iostat -xz` dan log kernel"
    correct: true
    why: "`D` berarti menunggu I/O yang tidak dapat diinterupsi, dan ikut dihitung dalam load."
ref: "Modul M06: Membaca CPU, memori, dan disk"
review: "Baca ulang \"Membaca CPU, memori, dan disk\", lalu ulangi LAB-06 sebelum mencoba lagi."
```

## Soal 7: Benar atau salah

```quiz
id: uji-06-07
type: truefalse
level: fundamental
statement: "Zombie menghabiskan banyak memori."
explanation: "Zombie hanya menyisakan satu entri tabel proses. Perbaiki induknya yang tidak memanggil `wait`."
answer: false
ref: "Modul M06: Siklus hidup proses dan sinyal"
review: "Baca ulang \"Siklus hidup proses dan sinyal\", lalu ulangi LAB-06 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-06-08
type: explain
level: expert
question: "Jelaskan kepada rekan mengapa `kill -9` sebaiknya pilihan terakhir."
model: "SIGKILL tidak dapat ditangkap, sehingga program tidak sempat menulis data, melepas kunci, atau menutup koneksi. Database atau file dapat tertinggal dalam keadaan tidak konsisten. Kirim SIGTERM, tunggu, periksa penyebab, baru SIGKILL."
rubric:
  - "Program tidak sempat membersihkan"
  - "Contoh akibat nyata"
  - "Urutan tindakan yang disarankan"
ref: "Modul M06: Siklus hidup proses dan sinyal"
review: "Baca ulang \"Siklus hidup proses dan sinyal\", lalu ulangi LAB-06 sebelum mencoba lagi."
```

## Materi yang diuji

- [Siklus hidup proses dan sinyal](../linux/processes/siklus-hidup-proses.md)
- [Membaca CPU, memori, dan disk](../linux/processes/membaca-resource.md)
- Modul [Process and Resource Management](../linux/processes/INDEX.md)
