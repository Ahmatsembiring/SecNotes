---
description: "Kuis Tingkat C: Operasi SOC. Setiap pilihan memiliki alasan."
quizLevel: C
level: C
related: []
---

# Kuis Tingkat C — Operasi SOC

Kuis ini mencakup [C1](../03-operasi-soc/c1-pengumpulan-dan-mutu-log.md), [C2](../03-operasi-soc/c2-siem-baseline-dan-dashboard.md), [C3](../03-operasi-soc/c3-antrean-prioritas-dan-serah-terima.md), dan [C4](../03-operasi-soc/c4-email-identitas-dan-akses.md). Kerjakan setelah lab, tanpa membuka materi. Ambang latihan awal 80%. Baca alasan setiap pilihan, termasuk saat jawaban Anda benar.

```quiz
id: bt-c-01
type: input
level: dasar
ref: "C1"
question: "Parser menerima 188 dari 200 baris. Berapa persen baris yang ditolak?"
accept:
  - "6"
  - "6%"
  - "6 %"
  - "6,0"
  - "6.0"
explanation: "200 − 188 = 12 ditolak. 12 ÷ 200 = 6%."
```

```quiz
id: bt-c-02
type: single
level: menengah
ref: "C1"
question: "Status bernilai `OK`, sedangkan kontrak data meminta angka. Apa tindakan parser yang baik?"
options:
  - text: "Mengubahnya menjadi 200"
    why: "Itu dugaan yang menjadi data."
  - text: "Membuang baris tanpa catatan"
    why: "Kehilangan data tidak akan terlihat."
  - text: "Menolak baris, menyimpan alasannya, lalu menanyakan artinya kepada pemilik sumber"
    correct: true
    why: "Data tetap ada dan dapat diproses ulang setelah artinya pasti."
```

```quiz
id: bt-c-03
type: single
level: dasar
ref: "C1"
question: "Waktu ingest lebih awal daripada waktu kejadian. Apa arti yang paling mungkin?"
options:
  - text: "Jam pengirim lebih cepat daripada seharusnya"
    correct: true
    why: "Log tidak dapat diterima sebelum kejadiannya terjadi."
  - text: "Jaringan sangat cepat"
    why: "Kecepatan jaringan tidak membuat selisih negatif."
  - text: "Log terkirim dua kali"
    why: "Duplikat tidak mengubah urutan waktu."
```

```quiz
id: bt-c-04
type: single
level: menengah
ref: "C2"
question: "Sumber arsip diam tiga jam; jeda wajarnya 24 jam. Sumber API diam 40 menit; jeda wajarnya 10 menit. Mana yang ditindaklanjuti?"
options:
  - text: "Arsip, karena diam lebih lama"
    why: "Tiga jam masih wajar untuk arsip."
  - text: "API, karena melewati jeda wajarnya"
    correct: true
    why: "Diam dinilai terhadap kebiasaan sumber itu sendiri."
  - text: "Keduanya dengan prioritas sama"
    why: "Hanya satu yang menyimpang."
```

```quiz
id: bt-c-05
type: matching
level: dasar
ref: "C3"
question: "Cocokkan istilah triase dengan pertanyaannya."
pairs:
  - left: "Severity"
    right: "Seberapa parah bila benar?"
  - left: "Confidence"
    right: "Seberapa yakin ini benar?"
  - left: "Priority"
    right: "Kapan harus dikerjakan?"
  - left: "SLA"
    right: "Batas waktu apa yang disepakati?"
explanation: "Menukar severity dan confidence membuat tim mengumumkan insiden dari bukti lemah, atau menunda kejadian besar yang sudah jelas."
```

```quiz
id: bt-c-06
type: case
level: menengah
ref: "C3"
scenario: "Izin penyimpanan berubah pukul 07.15. Ada perubahan disetujui untuk aset yang sama pukul 07.00–08.00 berjudul \"Penataan izin arsip\". Log menunjukkan akses diberikan kepada seluruh staf."
question: "Apa keputusan yang paling tepat?"
options:
  - text: "Tutup, karena cocok dengan perubahan"
    why: "Kecocokan isi belum terbukti."
  - text: "Cabut izinnya segera"
    why: "Belum ada bukti kesalahan dan bukan kewenangan analis."
  - text: "Tanyakan kepada pemilik apakah cakupan \"seluruh staf\" termasuk rencana"
    correct: true
    why: "Aset dan waktu cocok; isinya belum pasti."
```

```quiz
id: bt-c-07
type: truefalse
level: dasar
ref: "C4"
statement: "Kode TOTP dari aplikasi autentikator termasuk metode tahan phishing."
answer: false
explanation: "Kode dapat diketik pada halaman tiruan dan diteruskan selama masih berlaku. NIST SP 800-63B-4 tidak menggolongkan OTP sebagai tahan phishing. Passkey atau kunci keamanan terikat pada alamat situs."
```

```quiz
id: bt-c-08
type: explain
level: menengah
ref: "C3"
question: "Tulis pesan eskalasi untuk penambahan anggota ke Domain Admins tanpa nomor perubahan."
model: "\"Pukul 06.25 WIB a_ops2 menambahkan a_417 ke Domain Admins tanpa nomor perubahan (B-303). Bila tidak sah, akun itu dapat mengubah semua layanan. Apakah penambahan ini Anda setujui? Mohon jawab sebelum 07.20; setelah itu kami meneruskan ke koordinator. Kami belum mengubah apa pun.\""
rubric:
  - "Memuat waktu dan ID bukti"
  - "Menjelaskan dampak dalam satu kalimat"
  - "Mengajukan satu pertanyaan yang dapat dijawab"
  - "Menyebut tenggat dan langkah berikut"
```

## Setelah kuis

Untuk setiap soal yang keliru, tulis satu kalimat: "Saya mengira …, padahal …, karena …". Ulangi hanya soal itu setelah dua hari. Kuis memeriksa pengetahuan; kemampuan bekerja dinilai lewat lab dan proyek.
