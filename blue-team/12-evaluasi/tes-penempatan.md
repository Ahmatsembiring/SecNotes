---
description: "Dua belas soal singkat untuk menentukan titik mulai di jalur Blue Team, beserta rekomendasi materi pengantar dan jalur cepat berbasis bukti."
related: []
---

# Tes penempatan

> **Ringkasan:** Dua belas soal, sekitar 15 menit. Tes ini memilih titik mulai; tidak menilai kecerdasan dan tidak memberi sertifikat. Jawab tanpa mencari di internet. Bila hanya menebak, hitung soal itu sebagai belum tahu.

Soal 1–4 menguji pengetahuan komputer umum, 5–8 Tingkat A, dan 9–12 Tingkat B–C. Catat berapa yang benar pada **setiap kelompok**, lalu lihat tabel di bawah soal.

## Kelompok 1 — Komputer dan data umum

```quiz
id: bt-tp-01
type: single
level: dasar
question: "Berkas `data.csv` berisi `nama,nilai` pada baris pertama. Apa arti baris itu?"
options:
  - text: "Nama kolom untuk baris-baris berikutnya"
    correct: true
    why: "CSV lazim memakai baris pertama sebagai judul kolom."
  - text: "Data mahasiswa pertama"
    why: "Isinya nama kolom, bukan nilai seorang mahasiswa."
  - text: "Kata sandi berkas"
    why: "CSV adalah teks biasa tanpa kata sandi."
  - text: "Perintah untuk membuka Excel"
    why: "CSV tidak memuat perintah pembuka."
```

```quiz
id: bt-tp-02
type: single
level: dasar
question: "Anda berada di folder `D:\\Latihan`. Apa yang dimaksud path relatif `data\\log.csv`?"
options:
  - text: "`C:\\data\\log.csv`"
    why: "Path relatif tidak dimulai dari drive C."
  - text: "`D:\\Latihan\\data\\log.csv`"
    correct: true
    why: "Path relatif dibaca dari folder tempat Anda berada."
  - text: "Berkas log.csv di mana pun"
    why: "Path menunjuk satu lokasi, bukan pencarian."
```

```quiz
id: bt-tp-03
type: input
level: dasar
question: "Pukul 14.00 WIB sama dengan pukul berapa UTC? Tulis dengan format JJ.MM."
accept:
  - "07.00"
  - "7.00"
  - "07:00"
  - "7:00"
hint: "WIB lebih cepat tujuh jam daripada UTC."
explanation: "WIB adalah UTC+7, jadi 14.00 − 7 jam = 07.00 UTC."
```

```quiz
id: bt-tp-04
type: input
level: dasar
question: "Dari 40 permintaan, 6 gagal. Berapa persen yang gagal?"
accept:
  - "15"
  - "15%"
  - "15 %"
  - "15,0"
  - "15.0"
explanation: "6 ÷ 40 = 0,15 atau 15%."
```

## Kelompok 2 — Dasar keamanan dan jaringan

```quiz
id: bt-tp-05
type: single
level: dasar
question: "Apa yang dilakukan DNS?"
options:
  - text: "Mengenkripsi isi halaman"
    why: "Itu tugas TLS."
  - text: "Menyimpan kata sandi pengguna"
    why: "DNS tidak menangani login."
  - text: "Menerjemahkan nama domain menjadi alamat IP"
    correct: true
    why: "Komputer memerlukan alamat IP untuk membuka koneksi."
  - text: "Memblokir semua situs berbahaya"
    why: "Sebagian penyedia DNS menawarkan penyaringan, tetapi itu bukan fungsi dasarnya."
```

```quiz
id: bt-tp-06
type: single
level: dasar
question: "Server membalas dengan status `503`. Apa yang dapat Anda pastikan?"
options:
  - text: "DNS gagal"
    why: "Bila DNS gagal, tidak akan ada status HTTP."
  - text: "Pengguna salah kata sandi"
    why: "Itu lazimnya 401."
  - text: "Server pasti diserang"
    why: "503 memiliki banyak penyebab biasa."
  - text: "Permintaan mendapat jawaban HTTP, dan layanan menyatakan belum dapat melayani"
    correct: true
    why: "Ada jawaban, sehingga DNS, koneksi, dan HTTP berjalan sampai titik itu."
```

```quiz
id: bt-tp-07
type: truefalse
level: dasar
statement: "Lima puluh kali login gagal dari satu alamat dalam satu menit membuktikan ada serangan."
answer: false
explanation: "Itu tanda yang perlu diperiksa. Penyebab lain: aplikasi menyimpan kata sandi lama, atau banyak pengguna berbagi satu alamat."
```

```quiz
id: bt-tp-08
type: single
level: dasar
question: "Apa beda aset dan risiko?"
options:
  - text: "Aset adalah perangkat keras; risiko adalah perangkat lunak"
    why: "Data, orang, dan layanan juga aset."
  - text: "Aset adalah hal bernilai; risiko adalah kemungkinan kerugian pada aset itu beserta dampaknya"
    correct: true
    why: "Risiko selalu dibicarakan terhadap sesuatu yang bernilai."
  - text: "Keduanya sama"
    why: "Aset tetap ada walaupun risikonya kecil."
```

## Kelompok 3 — Telemetri dan operasi

```quiz
id: bt-tp-09
type: single
level: menengah
question: "Sebuah log menulis `2026-05-07T01:08:00Z`. Log lain menulis `2026-05-07 08:08:00` tanpa zona. Apa langkah pertama?"
options:
  - text: "Menganggap log kedua terjadi tujuh jam kemudian"
    why: "Itu dugaan. 08.08 WIB justru sama dengan 01.08 UTC."
  - text: "Membuang log kedua"
    why: "Log itu tetap berguna setelah zonanya diketahui."
  - text: "Memastikan zona waktu log kedua sebelum menghubungkannya"
    correct: true
    why: "Keduanya bisa menunjuk waktu yang sama atau berbeda tujuh jam."
```

```quiz
id: bt-tp-10
type: single
level: menengah
question: "Dashboard login gagal turun 60% sejak format log diubah. Apa yang diperiksa lebih dulu?"
options:
  - text: "Siapa yang layak dipuji"
    why: "Penyebabnya belum diketahui."
  - text: "Kekuatan kata sandi pengguna"
    why: "Tidak menjelaskan penurunan tepat saat format berubah."
  - text: "Jumlah baris yang ditolak parser"
    correct: true
    why: "Perubahan format dapat membuat data tidak terbaca."
  - text: "Kapasitas basis data"
    why: "Mungkin saja, tetapi perubahan format lebih langsung terkait."
```

```quiz
id: bt-tp-11
type: single
level: menengah
question: "Tiket A: severity kritis, bukti lemah. Tiket B: severity sedang, batas tanggapan tiga menit lagi dan cukup dijawab satu kalimat. Apa urutan yang masuk akal?"
options:
  - text: "Kerjakan B sampai selesai, baru A"
    why: "Dampak A lebih besar; menunggu B selesai terlalu lama."
  - text: "Jawab B dengan singkat, lalu segera kerjakan A"
    correct: true
    why: "Keduanya tertangani tanpa menunda A secara berarti."
  - text: "Tutup A karena buktinya lemah"
    why: "Bukti lemah berarti perlu diperiksa, bukan diabaikan."
```

```quiz
id: bt-tp-12
type: single
level: menengah
question: "Email menunjukkan `spf=pass` untuk `promo.example` dan `dmarc=fail` untuk From `arunika.example`. Apa artinya?"
options:
  - text: "Email pasti dikirim kampus karena SPF lolos"
    why: "SPF lolos untuk domain lain."
  - text: "Email pasti berisi virus"
    why: "Autentikasi email tidak memeriksa isi."
  - text: "Pengirim amplop sah untuk promo.example, tetapi tidak selaras dengan domain From"
    correct: true
    why: "SPF memeriksa domain amplop; DMARC memeriksa kesesuaian dengan From."
```

## Titik mulai Anda

| Hasil | Mulai dari | Catatan |
|---|---|---|
| Kelompok 1 kurang dari 3 benar | Materi pengantar di bawah, lalu [A1](../01-fondasi/a1-peran-aset-dan-risiko.md) | Dua atau tiga malam pengantar akan menghemat banyak waktu |
| Kelompok 1 minimal 3, kelompok 2 kurang dari 3 | [A1](../01-fondasi/a1-peran-aset-dan-risiko.md) | Jalur biasa |
| Kelompok 2 minimal 3, kelompok 3 kurang dari 3 | [A4](../01-fondasi/a4-event-log-alert-incident.md) dan [BT-001](/blue-team/lab/bt-001) | Baca cepat A1–A3 |
| Kelompok 3 minimal 3 | Jalur cepat di bawah | Buktikan dulu lewat lab |

Dua belas soal tidak cukup untuk mengukur kemampuan. Bila hasil dan perasaan Anda berbeda, coba BT-001 selama 30 menit; lab itu petunjuk yang lebih baik.

## Materi pengantar

Bila istilah pada kelompok 1 masih asing:

1. **Berkas dan folder:** membuat folder latihan, mengenali ekstensi, dan memahami path. Latihan: simpan `events.csv` dari BT-001 dan buka di editor teks.
2. **Terminal:** `pwd`, `ls`, `cd`, dan membaca pesan kesalahan. PowerShell dan Bash mengenal ketiganya.
3. **Tabel:** mengurutkan, menyaring, dan menghitung. Coba di [penampil log](/blue-team/penampil-log).
4. **Jaringan dan HTTP:** [API, client, dan server](../../api-security/01-fundamentals/01-api-client-server-dan-resource.md), lalu [dari domain ke koneksi aman](../../api-security/01-fundamentals/02-dari-domain-ke-koneksi-aman.md).

## Jalur cepat berbasis bukti

Lewati modul dengan **menunjukkan hasil**, bukan dengan merasa sudah tahu:

| Bukti | Boleh melewati bacaan |
|---|---|
| [BT-001](/blue-team/lab/bt-001) set utama: semua soal objektif benar pada percobaan pertama, tanpa petunjuk | A1–A4 |
| [BT-B2](/blue-team/lab/bt-b2) dan [BT-B4](/blue-team/lab/bt-b4): sama seperti di atas | B1–B4 |
| [PRO-1](/blue-team/lab/pro-1): rubrik minimal 80 dari penilai manusia | Tingkat C |

Lab tetap dikerjakan. Bila gagal, baca modulnya lalu ulangi dengan set varian. Jangan melewati Tingkat D ke atas; tingkat itu bergantung pada kebiasaan yang dibentuk sebelumnya.

Berikutnya: [peta belajar](../peta-belajar.md).
