---
description: "Evaluasi akhir jalur API Security: soal lintas modul tentang padanan OWASP Top 10 2021 dan 2025, batas makna status code, pemilihan header per jenis client, 405 dan 429, CORS berkredensial, HSTS, JavaScript interface di WebView, ASVS, dan desain fitur yang terintegrasi."
related:
  - api-security/INDEX.md
  - api-security/09-web-android-integration/02-peta-keterkaitan-web-android-api.md
  - http-reference/status-codes/perbandingan-status-code.md
---

# Kuis 13 — Evaluasi Akhir

Evaluasi akhir menggabungkan materi dari seluruh modul jalur
[API Security](../INDEX.md) dan [HTTP Reference Center](../../http-reference/INDEX.md). Kerjakan setelah
Anda menyelesaikan kuis 01 sampai 12. Bila ada soal yang salah, buka penjelasannya lalu kembali ke
materi yang dirujuk.

```quiz
id: api-m13-q01
type: matching
level: menengah
question: "Dokumen Web di repositori ini memakai OWASP Top 10 edisi 2021. Cocokkan kategori 2021 dengan padanannya di edisi 2025."
pairs:
  - left: "A10:2021 Server-Side Request Forgery"
    right: "Digabung ke A01:2025 Broken Access Control"
  - left: "A06:2021 Vulnerable and Outdated Components"
    right: "Diperluas menjadi A03:2025 Software Supply Chain Failures"
  - left: "A05:2021 Security Misconfiguration"
    right: "Naik menjadi A02:2025 Security Misconfiguration"
  - left: "A09:2021 Security Logging and Monitoring Failures"
    right: "Menjadi A09:2025 Security Logging and Alerting Failures"
explanation: "Tabel padanan lengkap ada di halaman Peta keterkaitan Web, Android, dan API. A10:2025 Mishandling of Exceptional Conditions adalah kategori baru."
```

```quiz
id: api-m13-q02
type: truefalse
level: dasar
statement: "Bila sebuah endpoint mengembalikan `500 Internal Server Error`, dapat disimpulkan endpoint itu memiliki kerentanan keamanan."
answer: false
explanation: "Status code hanya meringkas hasil satu request. `500` dapat muncul pada sistem yang dirancang dengan baik, misalnya ketika basis data sedang gangguan. Status code saja tidak dapat dipakai untuk menyimpulkan ada atau tidaknya kerentanan."
```

```quiz
id: api-m13-q03
type: single
level: menengah
question: "API JSON berikut hanya dipakai aplikasi Android native dan mengembalikan data pribadi. Kelompok header mana yang paling relevan?"
options:
  - text: "`Content-Type` yang akurat dan `Cache-Control: no-store`; header seperti `Content-Security-Policy` dan `X-Frame-Options` memberi sedikit manfaat atau tidak berpengaruh bagi client ini."
    correct: true
    why: "OWASP REST Security Cheat Sheet menyatakan sebagian header keamanan adalah arahan untuk browser dan tidak berpengaruh pada client non-browser."
  - text: "Semua header keamanan browser, karena setiap API wajib memilikinya."
    why: "Tidak semua header wajib untuk semua jenis API dan client. Pilih berdasarkan siapa yang membaca response."
  - text: "Header CORS dengan `Access-Control-Allow-Origin: *` agar aplikasi Android dapat membaca response."
    why: "HTTP client native tidak menerapkan CORS."
  - text: "Tidak perlu header apa pun karena aplikasi Android tidak membaca header."
    why: "`Content-Type` dan `Cache-Control` tetap dipakai HTTP client dan cache aplikasi."
explanation: "Bila API yang sama juga dipakai website, header untuk browser menjadi relevan bagi response yang dibaca browser."
```

```quiz
id: api-m13-q04
type: http
level: dasar
question: "Apa yang kurang dari response berikut menurut RFC 9110?"
code: |
  HTTP/1.1 405 Method Not Allowed
  Content-Type: application/problem+json

  {"type": "about:blank", "title": "Method Not Allowed", "status": 405}
lang: http
options:
  - text: "Header `Allow` yang menyebut method yang didukung resource, misalnya `Allow: GET, HEAD`."
    correct: true
    why: "RFC 9110 mewajibkan origin server menyertakan header `Allow` pada response `405`."
  - text: "Header `WWW-Authenticate`."
    why: "Header itu wajib pada `401`, bukan `405`."
  - text: "Header `Retry-After`."
    why: "Method yang tidak didukung tidak akan menjadi didukung dengan menunggu."
  - text: "Header `Location`."
    why: "`Location` dipakai pada `201` dan redirect."
explanation: "Header wajib per status code dirangkum di halaman perbandingan status code."
```

```quiz
id: api-m13-q05
type: http
level: dasar
question: "Bagaimana client yang baik menanggapi response berikut?"
code: |
  HTTP/1.1 429 Too Many Requests
  Retry-After: 120
  Content-Type: application/problem+json

  {"type": "https://perpustakaan.example/problems/batas-laju", "title": "Terlalu banyak permintaan", "status": 429}
lang: http
options:
  - text: "Menunggu setidaknya 120 detik sebelum mencoba lagi, dan memberi tahu pengguna bila perlu."
    correct: true
    why: "`Retry-After` dalam bentuk angka menyatakan jumlah detik yang perlu ditunggu."
  - text: "Segera mengulang request berkali-kali sampai berhasil."
    why: "Pengulangan langsung menambah beban dan memperpanjang pembatasan."
  - text: "Menghapus token dan meminta pengguna login ulang."
    why: "Pembatasan laju tidak berhubungan dengan sahnya token."
  - text: "Menganggap akun pengguna diblokir permanen."
    why: "`429` menyatakan pembatasan sementara."
explanation: "RFC 6585 menyatakan response `429` boleh menyertakan `Retry-After`. Client yang menghormatinya membantu menjaga ketersediaan."
```

```quiz
id: api-m13-q06
type: single
level: menengah
question: "Dashboard merchant di `https://dashboard.dompetku.example` memanggil API di origin lain dengan cookie sesi. Konfigurasi CORS mana yang benar?"
options:
  - text: "`Access-Control-Allow-Origin` berisi origin dashboard secara persis, `Access-Control-Allow-Credentials: true`, dan `Vary: Origin` bila nilai origin dipilih dinamis."
    correct: true
    why: "Untuk request berkredensial, browser menolak `*` sehingga origin harus disebut secara eksplisit."
  - text: "`Access-Control-Allow-Origin: *` dan `Access-Control-Allow-Credentials: true`."
    why: "Browser tidak mengizinkan kombinasi wildcard dengan kredensial."
  - text: "Memantulkan nilai header `Origin` apa pun dari request."
    why: "Itu sama dengan mengizinkan semua situs membaca response berkredensial."
  - text: "Tidak perlu CORS karena cookie sesi sudah `HttpOnly`."
    why: "`HttpOnly` mencegah JavaScript membaca cookie, bukan mengatur siapa yang boleh membaca response lintas origin."
explanation: "CORS mengatur izin baca di browser. CORS bukan pengganti autentikasi dan otorisasi di server."
```

```quiz
id: api-m13-q07
type: truefalse
level: menengah
statement: "Header `Strict-Transport-Security` wajib dipasang pada semua API dan memberi perlindungan yang sama kepada aplikasi Android native seperti kepada browser."
answer: false
explanation: "HSTS diproses oleh browser. HTTP library aplikasi native tidak memprosesnya, dan perlindungan setara untuk aplikasi Android adalah Network Security Configuration yang menolak lalu lintas cleartext. HSTS tetap berguna untuk host yang diakses browser."
```

```quiz
id: api-m13-q08
type: case
level: lanjut
question: "Desain mana yang paling tepat?"
scenario: "Aplikasi Android Perpustakaan Nusantara menampilkan halaman riwayat pinjaman di WebView. Tim mengusulkan JavaScript interface bernama `Akun` dengan method `getAccessToken()` agar halaman dapat memanggil API sendiri."
options:
  - text: "Tidak memberikan token ke halaman WebView; data diambil kode native lalu ditampilkan, atau halaman memakai sesi web sendiri melalui alur login yang sah."
    correct: true
    why: "Dokumentasi Android menganjurkan menghindari JavaScript interface untuk operasi sensitif atau data pengguna, karena interface tersedia untuk setiap frame di WebView, termasuk iframe."
  - text: "Memasang interface dan mengandalkan bahwa halaman hanya dari domain sendiri."
    why: "Konten pihak ketiga atau iframe di halaman itu juga dapat memanggil interface."
  - text: "Memasang interface, tetapi mengenkripsi token dengan Base64."
    why: "Base64 adalah encoding dan dapat dibalik siapa saja."
  - text: "Menyimpan token di `localStorage` WebView agar halaman dapat membacanya."
    why: "OWASP menyatakan pengenal sesi tidak disimpan di local storage karena selalu dapat diakses JavaScript."
explanation: "Batas kepercayaan antara kode native dan konten web harus dijaga dengan menjauhkan rahasia dari konten web."
```

```quiz
id: api-m13-q09
type: single
level: dasar
question: "Tim ingin memakai persyaratan keamanan yang dapat diverifikasi untuk API, bukan sekadar daftar risiko. Dokumen mana yang paling tepat?"
options:
  - text: "OWASP ASVS 5.0.0, misalnya bab V4 API and Web Service."
    correct: true
    why: "ASVS adalah standar verifikasi berisi persyaratan yang dapat diuji, sedangkan Top 10 adalah dokumen kesadaran risiko."
  - text: "OWASP API Security Top 10 2023 saja."
    why: "Top 10 membantu memprioritaskan risiko, tetapi tidak dirancang sebagai daftar persyaratan verifikasi."
  - text: "Daftar status code RFC 9110."
    why: "RFC 9110 mendefinisikan semantik HTTP, bukan persyaratan keamanan aplikasi."
  - text: "Dokumentasi OpenAPI milik API itu sendiri."
    why: "OpenAPI mendeskripsikan kontrak, bukan persyaratan keamanan yang harus dipenuhi."
explanation: "Gunakan Top 10 untuk memahami risiko dan ASVS untuk menyusun serta menguji persyaratan."
```

```quiz
id: api-m13-q10
type: case
level: lanjut
question: "Rancangan mana yang paling lengkap untuk fitur ini?"
scenario: "Perpustakaan Nusantara menambah fitur 'bagikan daftar bacaan': anggota dapat membagikan daftar bacaannya ke anggota lain. Fitur dipakai website dan aplikasi Android. Daftar memuat judul buku dan catatan pribadi."
options:
  - text: "Token terverifikasi untuk identitas; otorisasi objek berdasarkan relasi berbagi; DTO berbeda untuk pemilik dan penerima tanpa catatan pribadi; batas jumlah berbagi; `authz_fail` dicatat; error memakai problem details yang seragam."
    correct: true
    why: "Rancangan ini mencakup autentikasi, otorisasi objek dan properti, batas sumber daya, logging, dan kontrak error secara bersamaan."
  - text: "Membuat URL daftar bacaan yang sulit ditebak dan menganggapnya cukup."
    why: "URL dapat bocor, dan tidak ada kontrol properti, batas, maupun logging."
  - text: "Menyembunyikan catatan pribadi di tampilan aplikasi penerima."
    why: "Data yang terkirim tetap dapat dibaca dari response walaupun tidak ditampilkan."
  - text: "Membatasi fitur dengan CORS agar hanya website resmi yang dapat memakainya."
    why: "CORS tidak berlaku untuk client native dan bukan kontrol akses."
explanation: "Desain yang aman menggabungkan kontrol dari banyak modul, bukan mengandalkan satu mekanisme."
```

Terakhir diverifikasi: 2026-12-24.
