---
description: "Kuis Tingkat A: Fondasi. Setiap pilihan memiliki alasan."
quizLevel: A
level: A
related: []
---

# Kuis Tingkat A — Fondasi

Kuis ini mencakup [A1](../01-fondasi/a1-peran-aset-dan-risiko.md), [A2](../01-fondasi/a2-perjalanan-permintaan.md), [A3](../01-fondasi/a3-windows-dan-linux.md), dan [A4](../01-fondasi/a4-event-log-alert-incident.md). Kerjakan setelah lab, tanpa membuka materi. Ambang latihan awal 80%. Baca alasan setiap pilihan, termasuk saat jawaban Anda benar.

```quiz
id: bt-a-01
type: single
level: dasar
ref: "A1"
review: "Ulangi: A1, bagian pemilik aset."
question: "Aset tanpa pemilik ditemukan saat inventaris. Mengapa ini masalah keamanan?"
options:
  - text: "Tidak ada yang berwenang memutuskan perbaikan atau menerima risikonya"
    correct: true
    why: "Tanpa pemilik, temuan berhenti di laporan."
  - text: "Aset itu pasti sudah diretas"
    why: "Ketiadaan pemilik tidak membuktikan kejadian."
  - text: "Aset itu pasti tidak penting"
    why: "Justru aset penting bisa luput karena semua orang mengira ada yang mengurus."
```

```quiz
id: bt-a-02
type: single
level: dasar
ref: "A1"
question: "Direktori pengguna dipakai portal, email, dan API. Apa akibatnya pada penilaian ketersediaan?"
options:
  - text: "Tidak berpengaruh karena pengguna jarang membukanya langsung"
    why: "Ketergantungan tidak langsung tetap menghentikan layanan."
  - text: "Kekritisannya mengikuti layanan yang bergantung padanya"
    correct: true
    why: "Bila direktori mati, semua layanan itu ikut terganggu."
  - text: "Cukup dinilai dari harga servernya"
    why: "Biaya perangkat tidak menggambarkan dampak."
```

```quiz
id: bt-a-03
type: matching
level: dasar
ref: "A2"
question: "Cocokkan gejala dengan tahap yang paling mungkin gagal."
pairs:
  - left: "NXDOMAIN"
    right: "Pencarian nama"
  - left: "Connection refused"
    right: "Koneksi TCP"
  - left: "Certificate has expired"
    right: "Pembentukan TLS"
  - left: "503 Service Unavailable"
    right: "Aplikasi atau layanan di baliknya"
explanation: "Setiap gejala memberi tahu tahap terakhir yang berhasil. Itu mempersempit pencarian sebelum membuka log."
```

```quiz
id: bt-a-04
type: truefalse
level: dasar
ref: "A2"
statement: "Status HTTP 200 membuktikan pengguna mendapat data yang benar."
answer: false
explanation: "200 menyatakan permintaan diproses. Isi dapat kosong, basi, atau milik orang lain."
```

```quiz
id: bt-a-05
type: single
level: menengah
ref: "A3"
question: "Layanan antivirus Windows tercatat berhenti, dan ada nomor perubahan yang disetujui. Apa langkah berikut?"
options:
  - text: "Tutup, karena ada nomor perubahan"
    why: "Nomor itu bisa untuk hal lain atau sudah berakhir."
  - text: "Langsung jalankan ulang layanan sendiri"
    why: "Mengubah host berada di luar kewenangan analis dan dapat menghapus petunjuk."
  - text: "Periksa apakah isi, waktu, dan target perubahan memang mencakupnya"
    correct: true
    why: "Nomor saja tidak menjelaskan kejadian."
```

```quiz
id: bt-a-06
type: matching
level: dasar
ref: "A4"
question: "Cocokkan istilah dengan contohnya."
pairs:
  - left: "Event"
    right: "Satu permintaan masuk ke portal"
  - left: "Log"
    right: "Baris yang mencatat permintaan itu"
  - left: "Alert"
    right: "Aturan menandai lonjakan 503"
  - left: "Incident"
    right: "Koordinator menyatakan gangguan perlu penanganan"
explanation: "Tidak semua event dicatat, tidak semua log menjadi alert, dan tidak semua alert menjadi insiden."
```

```quiz
id: bt-a-07
type: input
level: dasar
ref: "A4"
question: "Berkas berisi 27 baris data. Empat baris adalah pengiriman ulang dengan `event_id` yang sama. Berapa kejadian unik?"
accept:
  - "23"
hint: "Kurangi salinan."
explanation: "27 − 4 = 23. Tulis kedua angka: baris yang diterima dan kejadian unik."
```

```quiz
id: bt-a-08
type: explain
level: dasar
ref: "A4"
question: "Jelaskan kepada pengguna mengapa Anda belum bisa memastikan penyebab portal gagal pukul 09.00."
model: "Contoh: \"Kami melihat portal menolak sebagian permintaan pukul 09.00 sampai 09.04. Layanan lain tetap berjalan. Itu sudah pasti. Penyebabnya belum, karena catatan kami hanya menunjukkan akibatnya. Kami sedang menanyakan perubahan pagi ini kepada pengelola portal dan akan memberi kabar pukul 10.30.\""
rubric:
  - "Menyebut fakta beserta waktunya"
  - "Memisahkan yang belum diketahui"
  - "Tidak menyalahkan pihak mana pun"
  - "Memberi waktu kabar berikutnya"
```

## Setelah kuis

Untuk setiap soal yang keliru, tulis satu kalimat: "Saya mengira …, padahal …, karena …". Ulangi hanya soal itu setelah dua hari. Kuis memeriksa pengetahuan; kemampuan bekerja dinilai lewat lab dan proyek.
