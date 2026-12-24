---
description: "Kuis Tingkat E: Respons dan pemulihan. Setiap pilihan memiliki alasan."
quizLevel: E
level: E
related: []
---

# Kuis Tingkat E — Respons dan pemulihan

Kuis ini mencakup [E1](../05-respons/e1-respons-insiden.md), [E2](../05-respons/e2-forensik-dan-integritas-bukti.md), [E3](../05-respons/e3-pemulihan-dan-backup.md), dan [E4](../05-respons/e4-hardening-dan-patch.md). Kerjakan setelah lab, tanpa membuka materi. Ambang latihan awal 80%. Baca alasan setiap pilihan, termasuk saat jawaban Anda benar.

```quiz
id: bt-e-01
type: single
level: dasar
ref: "E1"
question: "Media sosial menyebut data email bocor. Belum ada bukti di log. Di mana klaim ini ditulis?"
options:
  - text: "Pada cakupan terkonfirmasi, agar aman"
    why: "Cakupan terkonfirmasi memerlukan bukti."
  - text: "Tidak ditulis, karena hanya rumor"
    why: "Rumor yang berdampak tetap perlu diperiksa."
  - text: "Pada daftar yang belum diverifikasi, beserta rencana pemeriksaannya"
    correct: true
    why: "Klaim tercatat tanpa menjadi fakta."
```

```quiz
id: bt-e-02
type: single
level: menengah
ref: "E1"
question: "Akun dinonaktifkan pukul 14.10. Akses terakhir akun itu pukul 14.31. Apa penjelasan yang diperiksa lebih dulu?"
options:
  - text: "Sesi atau token lama masih berlaku, atau jam sumber berbeda"
    correct: true
    why: "Keduanya umum dan dapat diperiksa."
  - text: "Containment pasti berhasil, lognya salah"
    why: "Mengabaikan bukti yang tidak cocok."
  - text: "Penyerang menembus server direktori"
    why: "Mungkin, tetapi memerlukan bukti tambahan."
```

```quiz
id: bt-e-03
type: truefalse
level: dasar
ref: "E2"
statement: "Hash yang cocok membuktikan isi berkas benar sejak dibuat."
answer: false
explanation: "Hash hanya membuktikan isi sama dengan saat hash dicatat. Bila berkas sudah berubah sebelumnya, hash tetap cocok."
```

```quiz
id: bt-e-04
type: matching
level: menengah
ref: "E2"
question: "Cocokkan keadaan bukti dengan tindakan."
pairs:
  - left: "Hash cocok, penguasaan lengkap"
    right: "Pakai pada salinan kerja"
  - left: "Hash cocok, ada jeda empat jam"
    right: "Pakai dengan catatan dan minta penjelasan"
  - left: "Hash berbeda, sumber asli masih ada"
    right: "Ambil ulang salinan dan cari kapan berubah"
explanation: "Integritas isi dan penguasaan dinilai terpisah karena menjawab pertanyaan berbeda."
```

```quiz
id: bt-e-05
type: input
level: dasar
ref: "E3"
question: "Backup terakhir 08.25, gangguan 10.00, layanan tervalidasi 13.25. Berapa menit RPO aktual?"
accept:
  - "95"
  - "95 menit"
hint: "RPO melihat ke belakang dari saat gangguan."
explanation: "RPO aktual = 10.00 − 08.25 = 95 menit. RTO sampai tervalidasi 205 menit."
```

```quiz
id: bt-e-06
type: single
level: dasar
ref: "E3"
question: "Hasil pemulihan memiliki jumlah baris sama dengan sumber. Apa yang belum terbukti?"
options:
  - text: "Tidak ada; pemulihan berhasil"
    why: "Jumlah hanyalah satu pemeriksaan."
  - text: "Isi setiap baris merupakan versi yang benar"
    correct: true
    why: "Baris lama dan baru dapat berjumlah sama."
  - text: "Bahwa backup pernah dibuat"
    why: "Itu sudah jelas dari adanya hasil."
```

```quiz
id: bt-e-07
type: case
level: menengah
ref: "E4"
scenario: "X: CVSS 9,8, tidak terpapar internet, belum ada bukti eksploitasi, kekritisan 2. Y: CVSS 7,2, terpapar internet, sudah dieksploitasi di dunia nyata, kekritisan 4. Jendela malam ini cukup untuk satu."
question: "Mana yang didahulukan?"
options:
  - text: "X, karena skornya tertinggi"
    why: "Mengabaikan paparan, eksploitasi, dan kekritisan."
  - text: "Tidak satu pun sampai keduanya bisa"
    why: "Menunda Y membiarkan risiko yang paling nyata."
  - text: "Y, karena eksploitasi dan paparannya nyata"
    correct: true
    why: "Skor keparahan tidak mengetahui keadaan kampus."
```

```quiz
id: bt-e-08
type: explain
level: menengah
ref: "E1"
question: "Tulis pembaruan pukul 08.45 untuk pimpinan ketika jumlah orang terdampak belum diketahui."
model: "\"Sebagian nilai dapat dilihat pihak yang tidak berhak. Fitur nilai dimatikan pukul 08.38; KRS tetap berjalan. Jumlah orang terdampak masih dihitung dari catatan akses. Kami meminta persetujuan untuk membiarkan fitur mati sampai perbaikan diuji. Kabar berikutnya pukul 09.15.\""
rubric:
  - "Dampak ditulis tanpa istilah teknis"
  - "Yang belum diketahui disebut"
  - "Meminta satu keputusan"
  - "Memberi jadwal kabar berikutnya"
```

## Setelah kuis

Untuk setiap soal yang keliru, tulis satu kalimat: "Saya mengira …, padahal …, karena …". Ulangi hanya soal itu setelah dua hari. Kuis memeriksa pengetahuan; kemampuan bekerja dinilai lewat lab dan proyek.
