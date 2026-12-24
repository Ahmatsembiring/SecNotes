---
description: "Kuis Modul 11 — Logging & Monitoring: log, metrik, trace, dan alert; data yang tidak boleh dicatat; kosakata event OWASP; W3C Trace Context; template rute; serta membaca sinyal monitoring sebagai indikasi, bukan bukti."
related:
  - api-security/11-logging-monitoring/01-logging-dan-monitoring-api.md
---

# Kuis 11 — Logging & Monitoring

Kuis ini menguji pemahaman Modul 11. Materi yang diuji:
[Logging dan monitoring API](../11-logging-monitoring/01-logging-dan-monitoring-api.md).

```quiz
id: api-m11-q01
type: matching
level: dasar
question: "Cocokkan alat observabilitas dengan fungsinya."
pairs:
  - left: "Log"
    right: "Catatan rinci tentang satu kejadian"
  - left: "Metrik"
    right: "Angka teragregasi dari waktu ke waktu, misalnya jumlah 5xx per menit"
  - left: "Trace"
    right: "Jejak satu request ketika melewati beberapa layanan"
  - left: "Alert"
    right: "Pemberitahuan ke tim ketika kondisi tertentu terpenuhi"
explanation: "Keempatnya saling melengkapi. Alert biasanya dipicu metrik atau pola log, lalu ditelusuri dengan trace dan log."
```

```quiz
id: api-m11-q02
type: single
level: dasar
question: "Bagian request mana yang **tidak** boleh dicatat apa adanya di log aplikasi?"
options:
  - text: "Nilai header `Authorization` berisi access token."
    correct: true
    why: "OWASP Logging Cheat Sheet memasukkan access token, kata sandi, dan ID sesi ke daftar data yang dikecualikan dari log."
  - text: "Method HTTP dan template rute."
    why: "Keduanya berguna untuk diagnosis dan tidak sensitif."
  - text: "Status code response."
    why: "Status code diperlukan untuk analisis dan alert."
  - text: "Correlation ID."
    why: "Correlation ID dibuat untuk ditelusuri dan tidak berisi rahasia."
explanation: "Log sering dibaca lebih banyak orang dan disimpan lebih lama daripada data aslinya, sehingga rahasia di log menjadi kebocoran."
```

```quiz
id: api-m11-q03
type: truefalse
level: menengah
statement: "OWASP Logging Vocabulary Cheat Sheet sudah menyediakan nama event untuk semua kejadian, sehingga tim tidak perlu membuat event tambahan."
answer: false
explanation: "Kosakata itu adalah titik awal yang konsisten. Event khusus seperti `outbound_request_blocked` atau `unhandled_exception` tidak ada di dalamnya, sehingga tim boleh menambahkannya selama terdokumentasi dan konsisten."
```

```quiz
id: api-m11-q04
type: http
level: menengah
question: "Header berikut mengikuti format W3C Trace Context. Bagian mana yang merupakan trace ID?"
code: |
  traceparent: 00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01
lang: http
options:
  - text: "`0af7651916cd43dd8448eb211c80319c`"
    correct: true
    why: "Formatnya adalah versi, trace ID, parent ID, dan trace flags. Trace ID sama di seluruh layanan yang dilewati satu request."
  - text: "`00`"
    why: "Itu versi format."
  - text: "`b7ad6b7169203331`"
    why: "Itu parent ID, yang berubah di setiap layanan."
  - text: "`01`"
    why: "Itu trace flags, misalnya penanda bahwa trace di-sampling."
explanation: "Header `traceparent` dari internet tetap input tidak tepercaya dan perlu divalidasi formatnya."
```

```quiz
id: api-m11-q05
type: single
level: menengah
question: "Mengapa log lebih baik mencatat template rute seperti `/v1/loans/{loanId}` daripada URL lengkap?"
options:
  - text: "URL lengkap dapat memuat query string berisi data sensitif, sedangkan template rute mudah dikelompokkan untuk analisis tanpa membawa nilai parameter."
    correct: true
    why: "ID objek yang dibutuhkan dapat dicatat di field terpisah setelah dipertimbangkan, tanpa ikut membawa seluruh query string."
  - text: "Template rute membuat log terenkripsi."
    why: "Template rute tidak berhubungan dengan enkripsi."
  - text: "URL lengkap tidak dapat disimpan dalam format JSON."
    why: "URL dapat disimpan sebagai string."
  - text: "Template rute membuat log tidak perlu dilindungi aksesnya."
    why: "Log tetap perlu kontrol akses dan deteksi perubahan."
explanation: "Pilih isi log secara sadar: cukup untuk diagnosis dan investigasi, tanpa menyimpan rahasia."
```

```quiz
id: api-m11-q06
type: single
level: menengah
question: "Apa masalah utama baris log berikut?"
code: |
  {"datetime": "2026-12-20T08:15:02Z", "appid": "perpustakaan.loan-service",
   "event": "authn_login_success:M-77", "level": "INFO",
   "email": "rina@contoh.example", "accessToken": "eyJhbGciOiJFUzI1NiJ9.eyJzdWIiOiJNLTc3In0.c2ln"}
lang: json
options:
  - text: "Log menyimpan access token dan data pribadi yang tidak dibutuhkan; token harus dikeluarkan, dan email dihapus atau diganti pengenal yang lebih aman."
    correct: true
    why: "Siapa pun yang membaca log dapat memakai token itu. Data pribadi di log juga memperluas dampak kebocoran."
  - text: "Masalahnya hanya `level` yang seharusnya `CRITICAL`."
    why: "Login berhasil adalah event informasi. Masalah utamanya adalah isi yang sensitif."
  - text: "Masalahnya hanya format waktu yang memakai UTC."
    why: "Waktu dalam format internasional dengan zona waktu yang jelas justru memudahkan pengurutan log dari banyak layanan."
  - text: "Tidak ada masalah karena log hanya dibaca tim internal."
    why: "Log dapat menjadi target serangan, dan akses internal pun perlu dibatasi."
explanation: "Ikuti daftar data yang dikecualikan pada OWASP Logging Cheat Sheet."
```

```quiz
id: api-m11-q07
type: truefalse
level: menengah
statement: "Lonjakan response `403` di dashboard monitoring sudah membuktikan bahwa API sedang diserang."
answer: false
explanation: "Sinyal monitoring adalah indikasi. Lonjakan `403` dapat disebabkan bug client, migrasi versi, atau perubahan kebijakan. Status code saja tidak dapat dipakai untuk menyimpulkan adanya serangan atau kerentanan, sehingga setiap alert ditelusuri dengan konteks log."
```

```quiz
id: api-m11-q08
type: case
level: lanjut
question: "Langkah awal mana yang paling tepat?"
scenario: "Alert berbunyi: akun M-77 memicu 40 event `authz_fail` terhadap ID pinjaman berbeda dalam 5 menit. Tim belum tahu apakah ini serangan atau bug."
options:
  - text: "Menelusuri event tersebut dengan correlation ID dan versi aplikasi client untuk mencari pola, sebelum menyimpulkan penyebabnya."
    correct: true
    why: "Konteks log membedakan bug client, misalnya versi aplikasi yang salah menyusun ID, dari percobaan akses objek orang lain."
  - text: "Langsung menghapus akun M-77."
    why: "Tindakan drastis tanpa analisis dapat merugikan pengguna sah bila penyebabnya bug."
  - text: "Menonaktifkan alert agar tidak mengganggu."
    why: "Itu menghilangkan kemampuan deteksi."
  - text: "Mengubah semua response `404` menjadi `200` agar tidak ada lagi `authz_fail`."
    why: "Itu menghilangkan perlindungan dan merusak kontrak API."
explanation: "Alert yang baik memiliki pemilik dan runbook, sehingga langkah investigasi sudah jelas."
```

Terakhir diverifikasi: 2026-12-24.
