---
description: "Kuis Tingkat D: Deteksi. Setiap pilihan memiliki alasan."
quizLevel: D
level: D
related: []
---

# Kuis Tingkat D — Deteksi

Kuis ini mencakup [D1](../04-deteksi/d1-rekayasa-deteksi.md), [D2](../04-deteksi/d2-kualitas-deteksi.md), [D3](../04-deteksi/d3-threat-hunting-dan-intelijen.md), dan [D4](../04-deteksi/d4-sensor-endpoint-dan-integritas.md). Kerjakan setelah lab, tanpa membuka materi. Ambang latihan awal 80%. Baca alasan setiap pilihan, termasuk saat jawaban Anda benar.

```quiz
id: bt-d-01
type: single
level: menengah
ref: "D1"
question: "`sigma convert` selesai tanpa kesalahan. Apa yang sudah terbukti?"
options:
  - text: "Aturan sah dan dapat diterjemahkan ke bahasa tujuan"
    correct: true
    why: "Perilakunya baru diketahui setelah dijalankan pada fixture."
  - text: "Aturan menemukan semua kasus"
    why: "Konversi tidak membaca data."
  - text: "Nama field cocok dengan SIEM Anda"
    why: "Perlu dibandingkan dengan skema nyata."
```

```quiz
id: bt-d-02
type: input
level: menengah
ref: "D2"
question: "Aturan berbunyi 45 kali, 15 di antaranya benar. Ada 20 kasus sebenarnya. Berapa recall-nya dalam persen?"
accept:
  - "75"
  - "75%"
  - "75 %"
  - "75,0"
  - "75.0"
hint: "Recall memakai jumlah kasus sebenarnya sebagai pembagi."
explanation: "Recall = 15 ÷ 20 = 75%. Precision-nya 15 ÷ 45 = 33,3%."
```

```quiz
id: bt-d-03
type: single
level: menengah
ref: "D1"
question: "Versi baru menurunkan alert dari 40 menjadi 6 dan melewatkan satu kasus yang dulu tertangkap. Apa sebutannya dan langkahnya?"
options:
  - text: "Peningkatan precision; segera rilis"
    why: "Precision mungkin naik, tetapi recall turun."
  - text: "Regresi; nilai dampak kasus itu sebelum memutuskan rilis"
    correct: true
    why: "Berkurangnya alert tidak membenarkan kasus yang hilang tanpa keputusan sadar."
  - text: "Positif palsu; hapus dari fixture"
    why: "Kasus itu benar. Menghapusnya menyembunyikan masalah."
```

```quiz
id: bt-d-04
type: truefalse
level: dasar
ref: "D2"
statement: "Akurasi 99,5% berarti deteksi bekerja dengan baik."
answer: false
explanation: "Bila hanya 0,5% kejadian yang perlu tindakan, sistem yang tidak pernah berbunyi pun memiliki akurasi 99,5%. Lihat precision, recall, dan jumlah alert."
```

```quiz
id: bt-d-05
type: single
level: menengah
ref: "D3"
question: "Domain pada daftar indikator berlaku 3–10 Mei. Host menghubunginya 14 Mei. Bagaimana memperlakukannya?"
options:
  - text: "Format host itu"
    why: "Tidak ada dasar yang cukup dan bukti ikut hilang."
  - text: "Abaikan tanpa mencatat"
    why: "Catatan membantu bila bukti lain muncul."
  - text: "Catat sebagai konteks di luar masa berlaku, dengan bobot rendah"
    correct: true
    why: "Domain dapat berpindah pemilik atau sudah dibersihkan."
```

```quiz
id: bt-d-06
type: single
level: menengah
ref: "D3"
question: "Mana hipotesis hunting yang dapat diuji?"
options:
  - text: "Bila akun layanan dipakai orang, akan ada login interaktif dari akun svc- dalam 30 hari terakhir pada log direktori"
    correct: true
    why: "Menyebut perilaku, sumber, rentang, dan hasil yang menyangkalnya."
  - text: "Ada penyerang canggih di jaringan"
    why: "Tidak menyebut apa yang akan terlihat atau menyangkalnya."
  - text: "Cari semua yang mencurigakan"
    why: "Tidak ada kriteria selesai."
```

```quiz
id: bt-d-07
type: single
level: dasar
ref: "D4"
question: "EDR tidak menemukan apa pun pada printer yang menurut NDR sering berkomunikasi keluar. Penjelasan terbaik?"
options:
  - text: "NDR salah"
    why: "Belum ada bukti yang menyangkal hasil jaringan."
  - text: "Printer kemungkinan tidak memiliki agen EDR"
    correct: true
    why: "Ketiadaan hasil dari sensor yang tidak ada di sana bukan bukti."
  - text: "Printer aman karena EDR diam"
    why: "EDR tidak melihat perangkat itu."
```

```quiz
id: bt-d-08
type: explain
level: lanjut
ref: "D1"
question: "Pimpinan bertanya, \"Berapa persen MITRE ATT&CK yang sudah kita tutup?\" Tulis jawaban singkat."
model: "\"Persentase itu tidak dapat saya pertanggungjawabkan, karena satu aturan hanya melihat sebagian bentuk suatu teknik. Yang dapat saya sampaikan: tiga perilaku berdampak besar yang sudah diuji dapat kami lihat, yaitu perubahan grup istimewa, penghentian log, dan login akun layanan. Dua yang belum terlihat adalah perubahan grup lokal di server Linux dan aktivitas perangkat tanpa agen. Kami mengusulkan memulai dari yang pertama.\""
rubric:
  - "Tidak memberi persentase palsu"
  - "Menyebut perilaku yang sudah diuji"
  - "Menyebut yang belum terlihat"
  - "Mengusulkan langkah berikutnya"
```

## Setelah kuis

Untuk setiap soal yang keliru, tulis satu kalimat: "Saya mengira …, padahal …, karena …". Ulangi hanya soal itu setelah dua hari. Kuis memeriksa pengetahuan; kemampuan bekerja dinilai lewat lab dan proyek.
