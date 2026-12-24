---
description: "Kuis Tingkat F: Cloud, otomasi, dan tata kelola. Setiap pilihan memiliki alasan."
quizLevel: F
level: F
related: []
---

# Kuis Tingkat F — Cloud, otomasi, dan tata kelola

Kuis ini mencakup [F1](../06-lanjutan/f1-cloud-dan-iam.md), [F2](../06-lanjutan/f2-container-cicd-dan-sbom.md), [F3](../06-lanjutan/f3-otomasi-soc.md), dan [F4](../06-lanjutan/f4-arsitektur-dan-tata-kelola-soc.md). Kerjakan setelah lab, tanpa membuka materi. Ambang latihan awal 80%. Baca alasan setiap pilihan, termasuk saat jawaban Anda benar.

```quiz
id: bt-f-01
type: single
level: menengah
ref: "F1"
question: "Izin hapus tidak dipakai dalam satu hari log. Apa langkah berikut?"
options:
  - text: "Cari pemilik dan pekerjaan yang jarang berjalan sebelum mencabut bertahap"
    correct: true
    why: "Pekerjaan bulanan tidak akan terlihat pada satu hari."
  - text: "Cabut sekarang"
    why: "Dapat memutus pekerjaan yang jarang."
  - text: "Biarkan selamanya"
    why: "Hak berlebih tetap risiko."
```

```quiz
id: bt-f-02
type: single
level: dasar
ref: "F1"
question: "Bucket penyimpanan yang dikelola pelanggan terbuka untuk publik. Siapa yang bertanggung jawab atas pengaturannya?"
options:
  - text: "Penyedia cloud, karena pusat datanya miliknya"
    why: "Penyedia menjaga infrastrukturnya."
  - text: "Pelanggan"
    correct: true
    why: "Konfigurasi akses dan data berada di sisi pelanggan pada model tanggung jawab bersama."
  - text: "Tidak ada; itu risiko cloud"
    why: "Pengaturannya dapat dan harus dikelola."
```

```quiz
id: bt-f-03
type: truefalse
level: dasar
ref: "F2"
statement: "Secret Kubernetes aman ditaruh di Git karena isinya sudah base64."
answer: false
explanation: "Base64 hanya pengodean dan dapat dikembalikan siapa pun. Rahasia yang pernah masuk Git harus diganti."
```

```quiz
id: bt-f-04
type: single
level: dasar
ref: "F2"
question: "Mengapa image dirujuk dengan digest?"
options:
  - text: "Agar image bebas kelemahan"
    why: "Digest tidak menilai isi."
  - text: "Agar image lebih kecil"
    why: "Rujukan tidak mengubah ukuran."
  - text: "Agar isi yang dijalankan tetap sama walaupun tag dipindahkan"
    correct: true
    why: "Digest dihitung dari isi image."
```

```quiz
id: bt-f-05
type: input
level: dasar
ref: "F3"
question: "Pipeline membaca 30 baris: 4 ditolak, 3 duplikat. Berapa draf yang dihasilkan?"
accept:
  - "23"
explanation: "30 − 4 − 3 = 23. Setiap baris harus berakhir sebagai draf, duplikat, atau ditolak."
```

```quiz
id: bt-f-06
type: single
level: dasar
ref: "F3"
question: "Bagian mana yang paling memerlukan persetujuan manusia?"
options:
  - text: "Menonaktifkan akun pengguna"
    correct: true
    why: "Berdampak langsung pada orang dan dapat salah dalam jumlah banyak."
  - text: "Menggabungkan pemilik aset ke tiket"
    why: "Mudah diperbaiki dan tidak berdampak langsung."
  - text: "Menghitung duplikat"
    why: "Tidak mengubah layanan."
```

```quiz
id: bt-f-07
type: input
level: dasar
ref: "F4"
question: "Triase 900 alert per bulan memerlukan 8 menit per alert. Berapa jam per bulan?"
accept:
  - "120"
  - "120 jam"
explanation: "900 × 8 ÷ 60 = 120 jam."
```

```quiz
id: bt-f-08
type: explain
level: lanjut
ref: "F4"
question: "Dana cukup untuk satu alat baru atau satu analis. Sepertiga alert saat ini tidak terbaca. Beri rekomendasi singkat."
model: "\"Kami menyarankan satu analis. Alat baru akan menambah alert, padahal sepertiga alert sekarang belum terbaca. Analis dapat membaca sisanya dan memperbaiki aturan yang ribut. Risiko tersisa: bagian jaringan yang belum terpantau tetap belum terlihat sampai anggaran berikutnya. Kami akan meninjau pilihan ini setelah tiga bulan berdasarkan persentase alert yang terbaca.\""
rubric:
  - "Rekomendasi muncul di awal"
  - "Alasannya memakai data yang tersedia"
  - "Menyebut risiko tersisa"
  - "Menetapkan waktu dan ukuran peninjauan"
```

## Setelah kuis

Untuk setiap soal yang keliru, tulis satu kalimat: "Saya mengira …, padahal …, karena …". Ulangi hanya soal itu setelah dua hari. Kuis memeriksa pengetahuan; kemampuan bekerja dinilai lewat lab dan proyek.
