---
description: "Kuis Modul 03 — HTTP Request: anatomi request, sifat method (safe, idempotent), PUT vs PATCH, parameter dan body, content negotiation, validasi input, parameter ganda, dan method override."
related:
  - api-security/03-http-request/02-http-methods-dan-sifatnya.md
  - api-security/03-http-request/03-parameter-body-dan-content-negotiation.md
---

# Kuis 03 — HTTP Request

Kuis ini menguji pemahaman Modul 03. Materi yang diuji:
[Anatomi HTTP request](../03-http-request/01-anatomi-http-request.md),
[HTTP methods dan sifatnya](../03-http-request/02-http-methods-dan-sifatnya.md), serta
[Parameter, body, dan content negotiation](../03-http-request/03-parameter-body-dan-content-negotiation.md).

```quiz
id: api-m03-q01
type: single
level: dasar
question: "Kelompok method mana yang semuanya tergolong *safe* menurut RFC 9110?"
options:
  - text: "GET, HEAD, OPTIONS"
    correct: true
    why: "Method safe tidak dimaksudkan untuk mengubah state di server. GET, HEAD, OPTIONS, dan TRACE termasuk di dalamnya."
  - text: "GET, POST, PUT"
    why: "POST dan PUT dimaksudkan untuk mengubah state, sehingga tidak safe."
  - text: "PUT, DELETE, PATCH"
    why: "Ketiganya mengubah resource. PUT dan DELETE idempotent, tetapi tidak safe."
  - text: "POST, PATCH, OPTIONS"
    why: "POST dan PATCH mengubah state."
explanation: "Safe dan idempotent adalah dua sifat berbeda. Method yang safe pasti idempotent, tetapi tidak sebaliknya."
```

```quiz
id: api-m03-q02
type: matching
level: dasar
question: "Cocokkan method dengan sifat atau kegunaannya."
pairs:
  - left: "PUT"
    right: "Mengganti seluruh representasi resource; idempotent"
  - left: "PATCH"
    right: "Mengubah sebagian resource; tidak dijamin idempotent"
  - left: "DELETE"
    right: "Menghapus resource; idempotent tetapi tidak safe"
  - left: "OPTIONS"
    right: "Menanyakan kemampuan komunikasi; dipakai pada preflight CORS"
  - left: "POST"
    right: "Memproses data sesuai semantik resource; umumnya tidak idempotent"
explanation: "Sifat method menentukan apakah request aman diulang. Itulah alasan operasi POST memerlukan kunci idempotensi."
```

```quiz
id: api-m03-q03
type: http
level: dasar
question: "Endpoint ini hanya menerima JSON. Response apa yang paling tepat untuk request berikut?"
code: |
  POST /v1/loans HTTP/1.1
  Host: api.perpustakaan.example
  Authorization: Bearer <token-fiktif>
  Content-Type: application/xml

  <loan><bookId>B-1024</bookId></loan>
lang: http
options:
  - text: "`415 Unsupported Media Type`, karena tipe konten body tidak didukung endpoint."
    correct: true
    why: "Server menolak format body yang tidak didukung. Menolak lebih awal juga mengurangi permukaan serangan dari parser yang tidak diperlukan."
  - text: "`200 OK` setelah mengubah XML menjadi JSON secara otomatis."
    why: "Menerima format yang tidak didokumentasikan menambah parser dan risiko, misalnya pada pemrosesan XML."
  - text: "`404 Not Found`"
    why: "Resource-nya ada. Masalahnya adalah format body."
  - text: "`401 Unauthorized`"
    why: "Masalahnya bukan autentikasi."
explanation: "Gunakan `415` untuk tipe konten yang tidak didukung dan `400` atau `422` untuk body yang formatnya benar tetapi isinya tidak valid."
```

```quiz
id: api-m03-q04
type: truefalse
level: dasar
statement: "Token akses sebaiknya dikirim melalui query string karena body request lebih mudah tercatat di log."
answer: false
explanation: "URL beserta query string cenderung tercatat di log server, proxy, riwayat browser, dan header Referer. Kredensial dikirim melalui header seperti `Authorization`."
```

```quiz
id: api-m03-q05
type: http
level: menengah
question: "Request berikut memuat parameter `pageSize` dua kali. Desain server mana yang paling aman?"
code: |
  GET /v1/catalog/books?query=rempah&pageSize=10&pageSize=5000 HTTP/1.1
  Host: api.perpustakaan.example
  Accept: application/json
lang: http
options:
  - text: "Menolak request dengan parameter ganda yang ambigu, atau menerapkan satu aturan yang sama di semua lapisan, lalu tetap menegakkan batas maksimum `pageSize`."
    correct: true
    why: "Komponen berbeda dapat memilih nilai yang berbeda. Aturan tunggal dan batas maksimum mencegah ketidakkonsistenan dan response raksasa."
  - text: "Mengambil nilai terakhir tanpa batas maksimum."
    why: "Tanpa batas maksimum, client dapat meminta data dalam jumlah sangat besar."
  - text: "Membiarkan gateway dan aplikasi memilih nilai masing-masing."
    why: "Perbedaan interpretasi antarlapisan membuat pemeriksaan di satu lapisan tidak berlaku di lapisan lain."
  - text: "Mengembalikan `500 Internal Server Error`."
    why: "Kondisi ini dapat diperkirakan dan harus dijawab sebagai error client, bukan error server."
explanation: "Validasi input yang aman mencakup bentuk parameter, bukan hanya nilainya."
```

```quiz
id: api-m03-q06
type: single
level: menengah
question: "Dari bagian request berikut, mana yang dapat dipercaya server sebagai identitas pemanggil?"
options:
  - text: "Klaim di dalam access token setelah tanda tangan, penerbit, audiens, dan masa berlakunya diverifikasi server."
    correct: true
    why: "Server memverifikasi sendiri bukti kriptografis tersebut, sehingga identitasnya dapat diandalkan."
  - text: "Field `memberId` di body JSON."
    why: "Body diisi client dan dapat berisi nilai apa pun."
  - text: "Header `User-Agent` yang menyebut nama aplikasi resmi."
    why: "`User-Agent` dapat diisi bebas oleh client mana pun."
  - text: "Header kustom `X-Member-Role: admin`."
    why: "Header kustom dari client tidak boleh menentukan hak akses."
explanation: "Identitas diambil dari kredensial yang diverifikasi, bukan dari data yang dinyatakan client."
```

```quiz
id: api-m03-q07
type: truefalse
level: menengah
statement: "Header `Vary: Accept-Language` memberi tahu cache bahwa representasi response dapat berbeda tergantung nilai header `Accept-Language` pada request."
answer: true
explanation: "Tanpa `Vary`, cache dapat menyajikan representasi untuk satu bahasa kepada client yang meminta bahasa lain. Prinsip yang sama berlaku untuk header lain yang memengaruhi isi response."
```

```quiz
id: api-m03-q08
type: case
level: lanjut
question: "Keputusan desain mana yang paling tepat?"
scenario: "Gateway Perpustakaan Nusantara memblokir method DELETE untuk anggota. Framework aplikasi di belakangnya mendukung header `X-HTTP-Method-Override` yang mengubah POST menjadi DELETE setelah melewati gateway."
options:
  - text: "Menonaktifkan method override, atau memastikan otorisasi dilakukan di aplikasi setelah method dinormalisasi, berdasarkan method yang benar-benar dijalankan."
    correct: true
    why: "Keputusan otorisasi harus berlaku untuk operasi yang benar-benar dieksekusi. Perbedaan interpretasi antara gateway dan aplikasi membuat pemeriksaan di gateway tidak efektif."
  - text: "Menambahkan aturan gateway yang memblokir kata DELETE di body."
    why: "Pendekatan daftar hitam mudah terlewat dan tidak menyelesaikan akar masalahnya."
  - text: "Membiarkan karena hanya pengembang yang tahu header tersebut."
    why: "Keamanan tidak boleh bergantung pada ketidaktahuan orang lain."
  - text: "Mengganti nama header override menjadi nama yang sulit ditebak."
    why: "Nama header bukan kontrol keamanan."
explanation: "Otorisasi fungsi dibahas lebih lanjut di API5:2023 Broken Function Level Authorization."
```

Terakhir diverifikasi: 2026-12-24.
