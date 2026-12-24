---
description: "Kuis Tingkat B: Telemetri. Setiap pilihan memiliki alasan."
quizLevel: B
level: B
related: []
---

# Kuis Tingkat B — Telemetri

Kuis ini mencakup [B1](../02-telemetri/b1-windows-event-dan-sysmon.md), [B2](../02-telemetri/b2-linux-journal-dan-syslog.md), [B3](../02-telemetri/b3-jaringan-wireshark-dan-zeek.md), dan [B4](../02-telemetri/b4-observabilitas-web-api-android.md). Kerjakan setelah lab, tanpa membuka materi. Ambang latihan awal 80%. Baca alasan setiap pilihan, termasuk saat jawaban Anda benar.

```quiz
id: bt-b-01
type: single
level: menengah
ref: "B1"
question: "Event 4688 ada, tetapi kolom baris perintah kosong. Apa penjelasan paling umum?"
options:
  - text: "Pencatatan baris perintah tidak diaktifkan pada kebijakan audit"
    correct: true
    why: "Secara bawaan bagian itu kosong."
  - text: "Penyerang menghapus baris perintah"
    why: "Mungkin saja, tetapi pengaturan bawaan jauh lebih umum."
  - text: "Proses tidak memiliki baris perintah"
    why: "Setiap proses memilikinya; yang tidak ada adalah catatannya."
```

```quiz
id: bt-b-02
type: single
level: dasar
ref: "B1"
question: "Mengapa relasi induk–anak sebaiknya memakai ProcessGuid, bukan ProcessId?"
options:
  - text: "ProcessGuid lebih pendek"
    why: "Justru lebih panjang; alasannya keunikan."
  - text: "ProcessId dapat dipakai ulang oleh proses lain"
    correct: true
    why: "Dua proses berbeda bisa memiliki ID sama pada waktu berbeda."
  - text: "ProcessId hanya ada di Linux"
    why: "Windows juga memakainya."
```

```quiz
id: bt-b-03
type: output
level: menengah
ref: "B2"
question: "Layanan portal gagal. Pesan mana yang paling dekat dengan penyebab?"
code: |
  01:08:00  portal    koneksi basis data ditolak: batas koneksi tercapai
  01:08:01  systemd   portal.service: Main process exited, status=1/FAILURE
  01:08:02  systemd   portal.service: Failed with result 'exit-code'.
lang: text
options:
  - text: "Baris kedua, karena menyebut FAILURE"
    why: "Itu akibat proses berhenti."
  - text: "Baris ketiga, karena paling akhir"
    why: "Pesan terakhir merangkum hasil, bukan penyebab."
  - text: "Baris pertama, dari aplikasi"
    correct: true
    why: "Aplikasi menulis masalah yang dialaminya. Dua baris systemd mencatat akibatnya."
explanation: "Batas koneksi masih dapat memiliki penyebab lain. Berikutnya tanyakan mengapa koneksi habis."
```

```quiz
id: bt-b-04
type: input
level: dasar
ref: "B2"
question: "`__REALTIME_TIMESTAMP` bernilai `1778115620000000`. Dibagi berapa agar menjadi detik?"
accept:
  - "1000000"
  - "1.000.000"
  - "1 000 000"
  - "1000000 (mikrodetik)"
  - "satu juta"
  - "sejuta"
explanation: "Nilainya mikrodetik sejak 1 Januari 1970 UTC, sehingga dibagi satu juta."
```

```quiz
id: bt-b-05
type: single
level: menengah
ref: "B3"
question: "`conn_state` bernilai S0 pada beberapa koneksi. Apa yang terlihat?"
options:
  - text: "Permintaan koneksi terlihat, tetapi tidak ada jawaban"
    correct: true
    why: "Bisa karena server, firewall, atau titik rekam yang hanya melihat satu arah."
  - text: "Koneksi selesai normal"
    why: "Itu SF."
  - text: "Server menolak secara eksplisit"
    why: "Itu REJ."
```

```quiz
id: bt-b-06
type: truefalse
level: dasar
ref: "B3"
statement: "Koneksi TLS yang berhasil (`SF`) berarti aplikasi mengembalikan halaman tanpa kesalahan."
answer: false
explanation: "SF hanya menyatakan koneksi TCP selesai normal. Aplikasi di dalam TLS masih dapat mengembalikan 500 atau 503."
```

```quiz
id: bt-b-07
type: single
level: menengah
ref: "B4"
question: "Aplikasi Android mencatat timeout untuk `req-88`. Tidak ada `req-88` di gateway. Kesimpulan yang tepat?"
options:
  - text: "Gateway mengembalikan 503"
    why: "Bila begitu, akan ada catatan di gateway."
  - text: "Permintaan tidak tercatat sampai di gateway; masalah dapat berada di perangkat, jaringan, atau pencatatan"
    correct: true
    why: "Ketiadaan di gateway mempersempit lokasi, tetapi belum menunjuk satu penyebab."
  - text: "Backend lambat"
    why: "Tidak ada bukti permintaan sampai ke backend."
```

```quiz
id: bt-b-08
type: explain
level: menengah
ref: "B4"
question: "Jam ponsel 23 detik lebih lambat daripada server. Bagaimana Anda menemukan dan melaporkannya?"
model: "Cari `request_id` yang ada di kedua sumber, hitung selisih waktu pada beberapa permintaan, dan pakai nilai yang konsisten. Laporkan: waktu asli, koreksi +23 detik, waktu hasil, dan cara mengukurnya. Sebutkan bahwa selisih ini termasuk waktu perjalanan jaringan dan dapat berubah."
rubric:
  - "Memakai pengenal yang sama di dua sumber"
  - "Memeriksa lebih dari satu permintaan"
  - "Menyimpan waktu asli"
  - "Menyebut keterbatasan koreksi"
```

## Setelah kuis

Untuk setiap soal yang keliru, tulis satu kalimat: "Saya mengira …, padahal …, karena …". Ulangi hanya soal itu setelah dua hari. Kuis memeriksa pengetahuan; kemampuan bekerja dinilai lewat lab dan proyek.
