---
description: "Delapan soal modul OS25 dari tingkat beginner sampai expert, lengkap dengan pembahasan."
moduleRef: OS25
---

# Uji OS25 — Operating System Security

Kerjakan setelah membaca modul dan menyelesaikan [LAB-25](../laboratories/LAB-25.md). Soal isian memakai dataset yang sama dengan lab. Soal "jelaskan kembali" Anda nilai sendiri dengan rubrik.

## Soal 1: Konsep

```quiz
id: uji-25-01
type: single
level: beginner
question: "Autentikasi dan otorisasi berbeda karena?"
options:
  - text: "Yang pertama memastikan identitas, yang kedua menentukan haknya"
    correct: true
    why: "Lolos login belum berarti boleh mengakses."
  - text: "Keduanya sama"
    why: "Sering tertukar, dan itu sumber celah."
  - text: "Otorisasi terjadi lebih dulu"
    why: "Identitas harus diketahui dahulu."
ref: "Modul OS25: Batas keamanan dan kontrol akses"
review: "Baca ulang \"Batas keamanan dan kontrol akses\", lalu ulangi LAB-25 sebelum mencoba lagi."
```

## Soal 2: Mencocokkan

```quiz
id: uji-25-02
type: matching
level: fundamental
question: "Cocokkan model kontrol akses."
explanation: "Ketiganya biasa dipakai bersama."
pairs:
  - { left: "DAC", right: "Pemilik objek menentukan izin" }
  - { left: "MAC", right: "Kebijakan sistem berlaku di atas kehendak pemilik" }
  - { left: "RBAC", right: "Hak diberikan melalui peran" }
ref: "Modul OS25: Batas keamanan dan kontrol akses"
review: "Baca ulang \"Batas keamanan dan kontrol akses\", lalu ulangi LAB-25 sebelum mencoba lagi."
```

## Soal 3: Konsep

```quiz
id: uji-25-03
type: single
level: intermediate
question: "Perbedaan isolasi container dan VM yang paling penting?"
options:
  - text: "Container punya kernel sendiri"
    why: "Itu VM."
  - text: "VM tidak terisolasi"
    why: "VM memakai hypervisor."
  - text: "Container berbagi kernel dengan host"
    correct: true
    why: "Celah kernel berpotensi menembus isolasinya."
ref: "Modul OS25: Isolasi proses dan perlindungan memori"
review: "Baca ulang \"Isolasi proses dan perlindungan memori\", lalu ulangi LAB-25 sebelum mencoba lagi."
```

## Soal 4: Membaca output

```quiz
id: uji-25-04
type: output
level: intermediate
question: "Apa artinya?"
code: "$ sysctl kernel.randomize_va_space\nkernel.randomize_va_space = 2"
lang: console
options:
  - text: "ASLR penuh aktif"
    correct: true
    why: "Nilai 0 mematikan, 1 sebagian, 2 penuh."
  - text: "Ada dua ruang alamat"
    why: "Nilai itu mode, bukan jumlah."
  - text: "ASLR mati"
    why: "Itu nilai 0."
ref: "Modul OS25: Isolasi proses dan perlindungan memori"
review: "Baca ulang \"Isolasi proses dan perlindungan memori\", lalu ulangi LAB-25 sebelum mencoba lagi."
```

## Soal 5: Benar atau salah

```quiz
id: uji-25-05
type: truefalse
level: intermediate
statement: "ASLR dan DEP membuat pembaruan keamanan tidak diperlukan."
explanation: "Keduanya mempersulit eksploitasi, bug tetap ada."
answer: false
ref: "Modul OS25: Isolasi proses dan perlindungan memori"
review: "Baca ulang \"Isolasi proses dan perlindungan memori\", lalu ulangi LAB-25 sebelum mencoba lagi."
```

## Soal 6: Studi kasus

```quiz
id: uji-25-06
type: case
level: advanced
scenario: "CVSS 9,8 pada mesin terisolasi dan CVSS 7,5 yang sedang dieksploitasi pada server publik."
question: "Mana yang didahulukan?"
options:
  - text: "Selalu skor tertinggi"
    why: "Skor tidak memuat konteks lingkungan Anda."
  - text: "Keduanya menunggu jadwal bulanan"
    why: "Terlalu lama untuk yang sedang dieksploitasi."
  - text: "Server publik dengan kerentanan yang sedang dieksploitasi"
    correct: true
    why: "Keterjangkauan dan eksploitasi nyata menaikkan risiko sebenarnya."
ref: "Modul OS25: Pengerasan, patch, integritas, dan respons insiden"
review: "Baca ulang \"Pengerasan, patch, integritas, dan respons insiden\", lalu ulangi LAB-25 sebelum mencoba lagi."
```

## Soal 7: Praktik

```quiz
id: uji-25-07
type: input
level: intermediate
question: "Skrip `integritas.sh periksa` mengembalikan exit status berapa bila ada file berubah?"
explanation: "0 berarti utuh. Exit status memungkinkan pemantauan otomatis."
hint: "Bukan 0."
accept: ["1"]
ref: "Modul OS25: Pengerasan, patch, integritas, dan respons insiden"
review: "Baca ulang \"Pengerasan, patch, integritas, dan respons insiden\", lalu ulangi LAB-25 sebelum mencoba lagi."
```

## Soal 8: Jelaskan kembali

```quiz
id: uji-25-08
type: explain
level: expert
question: "Host diduga disusupi. Jelaskan tindakan satu jam pertama dan alasannya."
model: "Catat waktu, isolasi jaringan tanpa mematikan, kumpulkan data yang mudah hilang (proses, koneksi, memori), amankan log dan hash bukti, tentukan cakupan, dan libatkan pihak berwenang sesuai prosedur. Mematikan host menghapus bukti di memori; membersihkan terlalu cepat merusak penyelidikan."
rubric:
  - "Isolasi, bukan mematikan"
  - "Urutan bukti dari yang mudah hilang"
  - "Pencatatan dan eskalasi"
ref: "Modul OS25: Pengerasan, patch, integritas, dan respons insiden"
review: "Baca ulang \"Pengerasan, patch, integritas, dan respons insiden\", lalu ulangi LAB-25 sebelum mencoba lagi."
```

## Materi yang diuji

- [Batas keamanan dan kontrol akses](../security/batas-dan-kontrol-akses.md)
- [Isolasi proses dan perlindungan memori](../security/isolasi-dan-memori.md)
- [Pengerasan, patch, integritas, dan respons insiden](../security/pengerasan-dan-operasi.md)
- Modul [Operating System Security](../security/INDEX.md)
