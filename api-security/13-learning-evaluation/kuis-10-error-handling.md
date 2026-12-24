---
description: "Kuis Modul 10 — Error Handling: global error handler, kebocoran stack trace, status 5xx, failing closed menurut A10:2025, pesan login yang seragam, error dari mitra, caching response error, dan rollback transaksi."
related:
  - api-security/10-error-handling/01-desain-penanganan-error-api.md
  - api-security/04-http-response/03-standard-error-response-rfc-9457.md
---

# Kuis 10 — Error Handling

Kuis ini menguji pemahaman Modul 10. Materi yang diuji:
[Desain penanganan error API](../10-error-handling/01-desain-penanganan-error-api.md), dengan dasar format
dari [Standard error response (RFC 9457)](../04-http-response/03-standard-error-response-rfc-9457.md).

```quiz
id: api-m10-q01
type: single
level: dasar
question: "Bagaimana sebaiknya global error handler memperlakukan exception yang tidak terduga?"
options:
  - text: "Mengembalikan response generik dengan status `500` dan ID untuk korelasi, sementara detail error dicatat di log sisi server."
    correct: true
    why: "OWASP Error Handling Cheat Sheet menganjurkan response generik ke client dan detail error di log server."
  - text: "Mengembalikan pesan exception apa adanya agar pengembang client mudah men-debug."
    why: "Pesan exception dapat membuka struktur internal, query, atau versi pustaka."
  - text: "Mengembalikan `200 OK` dengan body kosong agar aplikasi tidak crash."
    why: "Status yang salah membuat client menganggap operasi berhasil."
  - text: "Menghentikan proses server agar error tidak terulang."
    why: "Itu menurunkan ketersediaan tanpa menyelesaikan masalah."
explanation: "Pesan untuk client dan informasi diagnosis untuk tim adalah dua keluaran berbeda dari satu kejadian."
```

```quiz
id: api-m10-q02
type: http
level: dasar
question: "Apa masalah utama response berikut di lingkungan produksi?"
code: |
  HTTP/1.1 500 Internal Server Error
  Content-Type: text/html

  <h1>Internal Server Error</h1>
  <pre>PSQLException: column "membr_id" does not exist
    at LoanRepository.findByMember(LoanRepository.java:88)
    at LoanService.listLoans(LoanService.java:41)</pre>
lang: http
options:
  - text: "Response membocorkan nama tabel dan kolom, nama kelas, serta nomor baris; seharusnya problem details generik dengan detail dicatat di log internal."
    correct: true
    why: "Informasi internal membantu pihak luar memetakan sistem dan tidak berguna bagi pengguna."
  - text: "Masalahnya hanya karena status seharusnya `400`."
    why: "Ini memang kesalahan server, sehingga `500` tepat. Masalahnya ada pada isi body."
  - text: "Masalahnya hanya `Content-Type` yang seharusnya `application/json`."
    why: "Format JSON tidak memperbaiki kebocoran stack trace."
  - text: "Tidak ada masalah karena error ini jarang terjadi."
    why: "Frekuensi tidak mengubah apa yang dibocorkan setiap kali error itu muncul."
explanation: "Halaman debug dan stack trace harus mati di produksi. Gunakan format error yang seragam untuk semua jalur."
```

```quiz
id: api-m10-q03
type: matching
level: menengah
question: "Cocokkan kondisi dengan status code yang paling tepat."
pairs:
  - left: "Layanan Katalog Nasional mengirim response yang tidak sesuai skema"
    right: "502 Bad Gateway"
  - left: "Layanan pembayaran tidak menjawab dalam batas waktu"
    right: "504 Gateway Timeout"
  - left: "Circuit breaker terbuka sehingga fitur dimatikan sementara"
    right: "503 Service Unavailable"
  - left: "Client memakai `DELETE` pada rute yang hanya mendukung `GET`"
    right: "405 Method Not Allowed"
  - left: "Exception tak terduga di kode aplikasi"
    right: "500 Internal Server Error"
explanation: "RFC 9110 mewajibkan header `Allow` pada `405`. `Retry-After` relevan untuk `503` bila waktu pemulihan diperkirakan."
```

```quiz
id: api-m10-q04
type: truefalse
level: menengah
statement: "Ketika layanan kebijakan otorisasi tidak merespons, mengizinkan permintaan (fail open) lebih aman karena pengguna tidak terganggu."
answer: false
explanation: "OWASP Top 10:2025 kategori A10 Mishandling of Exceptional Conditions menyoroti sistem yang gagal terbuka. Ketika keputusan otorisasi tidak dapat dibuat, permintaan ditolak, misalnya dengan `503`. Ketersediaan diatur melalui desain, bukan dengan melewati pemeriksaan."
```

```quiz
id: api-m10-q05
type: http
level: menengah
question: "Endpoint login mengembalikan dua response berbeda berikut. Apa masalahnya?"
code: |
  HTTP/1.1 401 Unauthorized
  WWW-Authenticate: Bearer realm="perpustakaan"
  Content-Type: application/problem+json

  {"type": "https://api.perpustakaan.example/problems/unknown-member", "title": "Nomor anggota tidak terdaftar", "status": 401}

  ---

  HTTP/1.1 401 Unauthorized
  WWW-Authenticate: Bearer realm="perpustakaan"
  Content-Type: application/problem+json

  {"type": "https://api.perpustakaan.example/problems/wrong-password", "title": "Kata sandi salah", "status": 401}
lang: http
options:
  - text: "Perbedaan response memberi tahu nomor anggota mana yang terdaftar; seharusnya satu pesan generik untuk semua penyebab kegagalan login."
    correct: true
    why: "OWASP Authentication Cheat Sheet menganjurkan pesan login yang generik apa pun penyebabnya. Penyebab rinci cukup di log."
  - text: "Masalahnya hanya status code yang seharusnya `403`."
    why: "Kegagalan kredensial tepat dijawab `401`. Masalahnya ada pada perbedaan isi."
  - text: "Tidak ada masalah karena keduanya memakai format problem details."
    why: "Format yang benar tetap dapat membocorkan informasi melalui perbedaan isi."
  - text: "Masalahnya hanya karena ada header `WWW-Authenticate`."
    why: "RFC 9110 mewajibkan header itu pada response `401`."
explanation: "Kebocoran dapat terjadi melalui perbedaan antara dua response, bukan hanya isi satu response."
```

```quiz
id: api-m10-q06
type: case
level: lanjut
question: "Response apa yang tepat untuk aplikasi pengguna?"
scenario: "Server Perpustakaan Nusantara memanggil API Katalog Nasional dan menerima `401 Unauthorized` karena kredensial server ke mitra sudah kedaluwarsa. Anggota M-77 sedang mencari buku di aplikasi Android ketika ini terjadi."
options:
  - text: "Menjawab `502` atau `503` dengan problem type milik sendiri, lalu mengirim alert ke tim operasi bahwa kredensial server ke mitra bermasalah."
    correct: true
    why: "`401` dari mitra menyangkut kredensial server, bukan pengguna. Bila diteruskan, aplikasi Android dapat mengira token pengguna tidak sah dan memaksa logout."
  - text: "Meneruskan `401` beserta body dari mitra apa adanya."
    why: "Status dan isinya menyesatkan client, dan body mitra dapat berisi informasi yang tidak tepercaya."
  - text: "Menjawab `200 OK` dengan daftar kosong."
    why: "Pengguna akan mengira buku tidak ada, dan masalah tidak terdeteksi."
  - text: "Meminta pengguna login ulang."
    why: "Login ulang pengguna tidak memperbaiki kredensial server."
explanation: "Terjemahkan error dari layanan hulu menjadi kontrak error milik sendiri."
```

```quiz
id: api-m10-q07
type: truefalse
level: menengah
statement: "Response `404` tanpa header `Cache-Control` dapat disimpan cache, karena RFC 9110 menggolongkan `404` sebagai heuristically cacheable."
answer: true
explanation: "Cache boleh menghitung masa simpan secara heuristik untuk status tertentu, termasuk `200`, `301`, dan `404`. Untuk response error pada endpoint terautentikasi, tambahkan `Cache-Control: no-store`."
```

```quiz
id: api-m10-q08
type: case
level: lanjut
question: "Penanganan mana yang sesuai prinsip failing closed?"
scenario: "Layanan transfer DompetKu sudah mendebit dompet W-3301, tetapi pencatatan kredit ke penerima gagal karena penyimpanan tidak tersedia. Client mengirim request dengan `Idempotency-Key`."
options:
  - text: "Membatalkan seluruh transaksi, menandai kunci idempotensi sebagai dapat diulang, lalu menjawab `503` dengan `Retry-After`."
    correct: true
    why: "A10:2025 menganjurkan rollback seluruh bagian transaksi lalu memulai lagi. Client dapat mengulang dengan aman memakai kunci yang sama."
  - text: "Membiarkan debit tercatat dan mengirim `200 OK` agar client tidak mengulang."
    why: "Saldo pengguna hilang dan transaksi tidak konsisten."
  - text: "Mengulang kredit tanpa batas hingga berhasil, sementara client menunggu."
    why: "Pengulangan tanpa batas menghabiskan sumber daya dan menahan client tanpa kepastian."
  - text: "Mengembalikan `400` karena request client dianggap salah."
    why: "Kegagalan terjadi di server, bukan di request client."
explanation: "Transaksi keuangan memerlukan atomisitas atau kompensasi yang dirancang sejak awal."
```

Terakhir diverifikasi: 2026-12-24.
