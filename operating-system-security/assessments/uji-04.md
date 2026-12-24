---
description: "Delapan soal modul M04 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: M04
---

# Uji M04 — Linux Text Processing

Kerjakan setelah membaca modul dan menyelesaikan [LAB-04](../laboratories/LAB-04.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-04-01
type: single
level: beginner
question: "Apa yang dilakukan `|`?"
options:
  - text: "Menjalankan program kedua hanya bila yang pertama berhasil"
    why: "Itu `&&`."
  - text: "Menghubungkan stdout sebuah program ke stdin program berikutnya"
    correct: true
    why: "Tidak ada file sementara; keduanya berjalan bersamaan."
  - text: "Menyimpan output ke file"
    why: "Itu `>`."
ref: "Modul M04: Stream, pengalihan, dan regex"
review: "Baca ulang \"Stream, pengalihan, dan regex\", lalu ulangi LAB-04 sebelum mencoba lagi."
```

## Soal 2: Konsep

```quiz
id: uji-04-02
type: single
level: fundamental
question: "Mengapa `uniq` hampir selalu didahului `sort`?"
options:
  - text: "Agar lebih cepat"
    why: "Tujuannya kebenaran, bukan kecepatan."
  - text: "`uniq` hanya membandingkan baris yang berdekatan"
    correct: true
    why: "Tanpa pengurutan, duplikat berjauhan tidak terhitung bersama."
  - text: "`uniq` tidak menerima input pipe"
    why: "Menerima."
ref: "Modul M04: Stream, pengalihan, dan regex"
review: "Baca ulang \"Stream, pengalihan, dan regex\", lalu ulangi LAB-04 sebelum mencoba lagi."
```

## Soal 3: Praktik

```quiz
id: uji-04-03
type: input
level: fundamental
question: "Berapa permintaan berstatus 401 pada `log/akses.log`?"
explanation: "`awk '$9 == 401' log/akses.log | wc -l`. Memakai kolom lebih aman daripada `grep 401`."
hint: "Status adalah kolom ke-9."
accept: ["4"]
ref: "Modul M04: Mengolah CSV, JSON, dan log"
review: "Baca ulang \"Mengolah CSV, JSON, dan log\", lalu ulangi LAB-04 sebelum mencoba lagi."
```

## Soal 4: Praktik

```quiz
id: uji-04-04
type: input
level: intermediate
question: "Berapa total gaji seluruh pegawai di `data/pegawai.csv`? (angka saja)"
explanation: "`awk -F, 'NR>1 {t+=$5} END {print t}' data/pegawai.csv`. `NR>1` melewati judul."
hint: "Kolom ke-5, lewati baris pertama."
accept: ["66200000", "66.200.000"]
ref: "Modul M04: Mengolah CSV, JSON, dan log"
review: "Baca ulang \"Mengolah CSV, JSON, dan log\", lalu ulangi LAB-04 sebelum mencoba lagi."
```

## Soal 5: Membaca output

```quiz
id: uji-04-05
type: output
level: intermediate
question: "Kesimpulan mana yang didukung output ini?"
code: "$ awk '$9 == 401 {print $1, $7}' log/akses.log | sort | uniq -c\n      4 203.0.113.55 /login"
lang: console
options:
  - text: "Satu alamat gagal login empat kali"
    correct: true
    why: "Hanya itu yang ditunjukkan data ini."
  - text: "Akun berhasil dibobol"
    why: "Butuh bukti login berhasil dari alamat yang sama."
  - text: "Server sedang diserang banyak alamat"
    why: "Hanya satu alamat yang tampil."
ref: "Modul M04: Mengolah CSV, JSON, dan log"
review: "Baca ulang \"Mengolah CSV, JSON, dan log\", lalu ulangi LAB-04 sebelum mencoba lagi."
```

## Soal 6: Konsep

```quiz
id: uji-04-06
type: single
level: intermediate
question: "Pola mana yang mencocokkan baris yang **diawali** ERROR?"
options:
  - text: "`ERROR$`"
    why: "`$` berarti akhir baris."
  - text: "`*ERROR`"
    why: "Itu gaya wildcard shell; pada regex `*` mengulang karakter sebelumnya."
  - text: "`^ERROR`"
    correct: true
    why: "`^` berarti awal baris."
ref: "Modul M04: Stream, pengalihan, dan regex"
review: "Baca ulang \"Stream, pengalihan, dan regex\", lalu ulangi LAB-04 sebelum mencoba lagi."
```

## Soal 7: Studi kasus

```quiz
id: uji-04-07
type: case
level: advanced
scenario: "`grep pola besar.log > besar.log` dijalankan dan file menjadi kosong."
question: "Mengapa?"
options:
  - text: "Shell mengosongkan file tujuan sebelum `grep` membacanya"
    correct: true
    why: "Pengalihan disiapkan lebih dulu. Tulis ke file lain lalu ganti namanya."
  - text: "`grep` menghapus baris yang cocok"
    why: "`grep` tidak pernah mengubah input."
  - text: "Pola tidak cocok dengan apa pun"
    why: "File tetap kosong walaupun ada yang cocok."
ref: "Modul M04: Stream, pengalihan, dan regex"
review: "Baca ulang \"Stream, pengalihan, dan regex\", lalu ulangi LAB-04 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-04-08
type: explain
level: expert
question: "Jelaskan mengapa `jq` lebih tepat daripada `grep` untuk mengambil nilai dari JSON."
model: "JSON bersifat terstruktur: urutan kunci, spasi, dan baris baru tidak berarti. `grep` bekerja per baris sehingga hasilnya berubah bila format berubah, sedangkan `jq` mengurai struktur dan menghormati tipe data serta kutip."
rubric:
  - "Menyebut struktur versus baris"
  - "Memberi contoh format yang merusak `grep`"
  - "Menyebut tipe data atau escape"
ref: "Modul M04: Mengolah CSV, JSON, dan log"
review: "Baca ulang \"Mengolah CSV, JSON, dan log\", lalu ulangi LAB-04 sebelum mencoba lagi."
```

## Materi yang diuji

- [Stream, pengalihan, dan regex](../linux/text-processing/stream-dan-regex.md)
- [Mengolah CSV, JSON, dan log](../linux/text-processing/csv-json-log.md)
- Modul [Linux Text Processing](../linux/text-processing/INDEX.md)
