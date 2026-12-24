---
description: "Delapan soal modul M10 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M10
---

# Uji M10 — Linux Storage and Filesystem Management

Kerjakan setelah membaca modul dan menyelesaikan [LAB-10](../laboratories/LAB-10.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-10-01
type: single
level: beginner
question: "Apa yang dilakukan `mount`?"
options:
  - text: "Memformat disk"
    why: "Itu `mkfs`, yang menghapus isi."
  - text: "Menyalin isi disk"
    why: "Itu `dd` atau `rsync`."
  - text: "Menempatkan filesystem ke sebuah direktori sehingga isinya dapat diakses"
    correct: true
    why: "Satu pohon `/` dapat berisi banyak filesystem."
ref: "Modul M10: Lapisan storage"
review: "Baca ulang \"Lapisan storage\", lalu ulangi LAB-10 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-10-02
type: single
level: fundamental
question: "`df` dan `du` berbeda dalam hal apa?"
options:
  - text: "`df` membaca filesystem, `du` menjumlahkan file yang terlihat"
    correct: true
    why: "Perbedaannya mengungkap file terhapus yang masih terbuka."
  - text: "`df` untuk file, `du` untuk disk"
    why: "Terbalik."
  - text: "Tidak berbeda"
    why: "Hasilnya dapat jauh berbeda."
ref: "Modul M10: Kapasitas disk dan backup"
review: "Baca ulang \"Kapasitas disk dan backup\", lalu ulangi LAB-10 sebelum mencoba lagi."
```

## Soal 3: Benar atau salah

```quiz
id: uji-10-03
type: truefalse
level: intermediate
statement: "RAID 1 menggantikan kebutuhan backup."
explanation: "RAID melindungi dari kerusakan satu disk. Penghapusan, ransomware, dan kesalahan aplikasi langsung tersalin ke disk kedua."
answer: false
ref: "Modul M10: Lapisan storage"
review: "Baca ulang \"Lapisan storage\", lalu ulangi LAB-10 sebelum mencoba lagi."
```

## Soal 4: Membaca output

```quiz
id: uji-10-04
type: output
level: intermediate
question: "Aplikasi gagal membuat file baru dengan `No space left on device`. Penyebabnya?"
code: "$ df -h /data | tail -1\n/dev/sdb1   50G   21G   27G  44% /data\n$ df -i /data | tail -1\n/dev/sdb1  3276800 3276800  0  100% /data"
lang: console
options:
  - text: "Disk penuh"
    why: "`df -h` menunjukkan 44%."
  - text: "Filesystem rusak"
    why: "Tidak ada bukti ke arah itu."
  - text: "Inode habis karena terlalu banyak file kecil"
    correct: true
    why: "Ruang masih 27 GB, tetapi inode 100%."
ref: "Modul M10: Kapasitas disk dan backup"
review: "Baca ulang \"Kapasitas disk dan backup\", lalu ulangi LAB-10 sebelum mencoba lagi."
```

## Soal 5: Konsep

```quiz
id: uji-10-05
type: single
level: intermediate
question: "Mengapa memakai UUID di `/etc/fstab`?"
options:
  - text: "Wajib menurut kernel"
    why: "Nama perangkat tetap diterima."
  - text: "Nama seperti `/dev/sdb` dapat berubah urutan"
    correct: true
    why: "UUID melekat pada filesystem."
  - text: "UUID lebih cepat dibaca"
    why: "Tidak ada perbedaan yang berarti."
ref: "Modul M10: Lapisan storage"
review: "Baca ulang \"Lapisan storage\", lalu ulangi LAB-10 sebelum mencoba lagi."
```

## Soal 6: Praktik

```quiz
id: uji-10-06
type: input
level: advanced
question: "Aturan backup 3-2-1: berapa salinan yang harus berada di lokasi lain?"
explanation: "Tiga salinan, dua media berbeda, satu di lokasi lain."
hint: "Angka terakhir."
accept: ["1", "satu"]
ref: "Modul M10: Kapasitas disk dan backup"
review: "Baca ulang \"Kapasitas disk dan backup\", lalu ulangi LAB-10 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-10-07
type: case
level: advanced
scenario: "Backup harian selalu \"sukses\" selama setahun, tetapi saat dibutuhkan arsipnya kosong."
question: "Kontrol apa yang hilang?"
options:
  - text: "Kompresi yang lebih kuat"
    why: "Tidak membuktikan isi."
  - text: "Disk yang lebih besar"
    why: "Kapasitas bukan masalahnya."
  - text: "Uji pemulihan berkala dengan pembandingan isi"
    correct: true
    why: "Exit status 0 hanya menyatakan prosesnya selesai."
ref: "Modul M10: Kapasitas disk dan backup"
review: "Baca ulang \"Kapasitas disk dan backup\", lalu ulangi LAB-10 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-10-08
type: explain
level: expert
question: "Jelaskan RPO dan RTO dan pengaruhnya pada rancangan backup toko daring."
model: "RPO adalah banyaknya data yang boleh hilang, menentukan seberapa sering backup. RTO adalah lama pemulihan yang diterima, menentukan metode dan kesiapan. Toko dengan RPO 15 menit membutuhkan replikasi atau arsip log transaksi, bukan dump harian."
rubric:
  - "Kedua istilah dibedakan"
  - "Dihubungkan dengan frekuensi dan metode"
  - "Contoh angka"
ref: "Modul M10: Kapasitas disk dan backup"
review: "Baca ulang \"Kapasitas disk dan backup\", lalu ulangi LAB-10 sebelum mencoba lagi."
```

## Materi yang diuji

- [Lapisan storage](../linux/storage/lapisan-storage.md)
- [Kapasitas disk dan backup](../linux/storage/kapasitas-dan-backup.md)
- Modul [Linux Storage and Filesystem Management](../linux/storage/INDEX.md)
