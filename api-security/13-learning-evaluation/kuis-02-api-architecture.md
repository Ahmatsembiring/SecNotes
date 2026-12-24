---
description: "Kuis Modul 02 — API Architecture: REST dan constraint-nya, GraphQL, SOAP, gRPC, WebSocket, webhook, SSE, versioning, BFF, serta autentikasi antarlayanan."
related:
  - api-security/02-api-architecture/01-rest-dan-restful.md
  - api-security/02-api-architecture/03-websocket-webhook-sse.md
---

# Kuis 02 — API Architecture

Kuis ini menguji pemahaman Modul 02. Materi yang diuji:
[REST dan RESTful](../02-api-architecture/01-rest-dan-restful.md),
[GraphQL, SOAP, dan gRPC](../02-api-architecture/02-graphql-soap-grpc.md),
[WebSocket, webhook, dan SSE](../02-api-architecture/03-websocket-webhook-sse.md), serta
[Monolith, microservices, dan jenis API](../02-api-architecture/04-monolith-microservices-dan-jenis-api.md).

```quiz
id: api-m02-q01
type: single
level: dasar
question: "Apa konsekuensi keamanan dari constraint *stateless* pada REST?"
options:
  - text: "Setiap request harus diautentikasi dan diotorisasi sendiri, karena server tidak mengandalkan konteks dari request sebelumnya."
    correct: true
    why: "Request yang membawa seluruh konteksnya diperiksa ulang setiap kali. Tidak ada asumsi bahwa langkah sebelumnya sudah memeriksa hak akses."
  - text: "Server tidak perlu memeriksa token karena REST tidak menyimpan state."
    why: "Justru karena tidak ada state percakapan, token harus diperiksa pada setiap request."
  - text: "Semua response REST boleh di-cache oleh siapa saja."
    why: "Kebolehan caching ditentukan header seperti `Cache-Control`, bukan oleh constraint stateless."
  - text: "REST tidak dapat dipakai oleh aplikasi Android."
    why: "REST dipakai luas oleh aplikasi Android; constraint stateless tidak membatasi jenis client."
explanation: "Constraint REST memiliki makna praktis bagi keamanan, salah satunya pemeriksaan penuh pada setiap request."
```

```quiz
id: api-m02-q02
type: truefalse
level: menengah
statement: "Karena GraphQL hanya memiliki satu endpoint seperti `/graphql`, otorisasi cukup diperiksa satu kali di endpoint tersebut."
answer: false
explanation: "Satu query GraphQL dapat meminta banyak objek dan field sekaligus. Otorisasi harus diperiksa untuk setiap objek dan field yang diminta, biasanya di lapisan resolver atau logika bisnis, bukan hanya di pintu masuk endpoint."
```

```quiz
id: api-m02-q03
type: matching
level: dasar
question: "Cocokkan gaya komunikasi dengan cirinya."
pairs:
  - left: "REST"
    right: "Resource diidentifikasi URL dan dioperasikan dengan method HTTP"
  - left: "GraphQL"
    right: "Client menentukan sendiri field yang diminta dalam satu query"
  - left: "SOAP"
    right: "Pesan berupa amplop XML dengan kontrak WSDL"
  - left: "gRPC"
    right: "Kontrak file .proto dengan serialisasi biner"
  - left: "WebSocket"
    right: "Saluran dua arah yang tetap terbuka setelah handshake"
  - left: "Server-Sent Events"
    right: "Aliran event satu arah dari server ke client"
explanation: "Setiap gaya memiliki kebutuhan keamanan khas, tetapi prinsip autentikasi, otorisasi, dan validasi input tetap sama."
```

```quiz
id: api-m02-q04
type: http
level: menengah
question: "Perpustakaan Nusantara menerima webhook berikut dari DompetKu. Apa yang harus dilakukan pertama kali sebelum memproses isinya?"
code: |
  POST /v1/webhooks/dompetku HTTP/1.1
  Host: api.perpustakaan.example
  Content-Type: application/json
  DompetKu-Signature: t=1798102800, v1=5b0c7e2a9d41f8c3

  {"eventId": "EVT-88120", "type": "payment.succeeded", "orderId": "F-3307"}
lang: http
options:
  - text: "Memverifikasi tanda tangan terhadap body mentah, memeriksa waktu, dan menolak ID event yang sudah pernah diproses."
    correct: true
    why: "Webhook datang dari internet. Tanda tangan membuktikan keaslian, waktu dan ID event mencegah pengulangan."
  - text: "Langsung menandai denda F-3307 lunas karena request datang ke URL rahasia."
    why: "URL webhook bukan rahasia yang kuat dan dapat bocor. Keaslian harus dibuktikan per pesan."
  - text: "Memeriksa header `Host` untuk memastikan pengirimnya DompetKu."
    why: "`Host` menunjuk server tujuan, yaitu milik penerima sendiri, bukan identitas pengirim."
  - text: "Mengirim body webhook kembali ke DompetKu untuk dibandingkan."
    why: "Itu tidak membuktikan apa pun. Konfirmasi dilakukan dengan memanggil API DompetKu untuk status pembayaran, setelah tanda tangan valid."
explanation: "Header tanda tangan di contoh ini fiktif. Standar terbuka untuk menandatangani pesan HTTP adalah RFC 9421 (HTTP Message Signatures)."
```

```quiz
id: api-m02-q05
type: truefalse
level: dasar
statement: "Webhook adalah request HTTP yang dikirim penyedia layanan ke URL milik penerima ketika sebuah event terjadi."
answer: true
explanation: "Arah komunikasinya terbalik dari API biasa: penyedia menjadi client yang memanggil server penerima. Karena itu penerima harus memverifikasi pesan, dan pengirim harus memvalidasi URL tujuan."
```

```quiz
id: api-m02-q06
type: single
level: menengah
question: "Apa manfaat keamanan utama pola Backend for Frontend (BFF) untuk website?"
options:
  - text: "Token dipegang server BFF, sedangkan browser hanya memegang cookie sesi `HttpOnly` yang tidak dapat dibaca JavaScript."
    correct: true
    why: "Token yang tidak berada di JavaScript tidak dapat dibaca melalui XSS. BFF juga dapat menyesuaikan API untuk kebutuhan satu jenis client."
  - text: "BFF membuat otorisasi di backend utama tidak diperlukan lagi."
    why: "Backend utama tetap harus memeriksa otorisasi. BFF adalah client tepercaya tambahan, bukan pengganti kontrol."
  - text: "BFF menghilangkan kebutuhan akan HTTPS."
    why: "Semua jalur tetap harus memakai TLS."
  - text: "BFF membuat API tidak dapat diakses aplikasi Android."
    why: "Aplikasi Android dapat memiliki BFF sendiri atau memakai API secara langsung."
explanation: "BFF adalah pola arsitektur untuk mengurangi paparan token di client web dan menyesuaikan API per jenis client."
```

```quiz
id: api-m02-q07
type: http
level: menengah
question: "Aplikasi Android menerima response berikut. Tindakan apa yang tepat bagi tim pengembang aplikasi?"
code: |
  HTTP/1.1 200 OK
  Content-Type: application/json
  Deprecation: @1796083200
  Sunset: Thu, 01 Jul 2027 00:00:00 GMT
  Link: <https://developer.perpustakaan.example/migrasi-v2>; rel="deprecation"; type="text/html"

  {"items": [], "nextCursor": null}
lang: http
options:
  - text: "Merencanakan migrasi ke versi baru sebelum tanggal pada header `Sunset`, dengan panduan di tautan `rel=\"deprecation\"`."
    correct: true
    why: "`Deprecation` menandai versi yang tidak dianjurkan lagi, sedangkan `Sunset` menunjuk waktu ketika resource diperkirakan tidak tersedia."
  - text: "Menganggap response gagal karena ada header peringatan."
    why: "Status `200` tetap berhasil. Deprecation tidak mengubah perilaku saat ini."
  - text: "Mengabaikan header karena hanya relevan untuk browser."
    why: "Header ini relevan untuk semua client, termasuk aplikasi Android dengan versi lama yang masih beredar."
  - text: "Segera menghapus aplikasi dari toko aplikasi."
    why: "Tidak ada alasan untuk tindakan sedrastis itu; yang dibutuhkan adalah rencana migrasi."
explanation: "Versioning yang terkelola memberi waktu kepada client untuk bermigrasi dan mencegah versi lama terlupakan."
```

```quiz
id: api-m02-q08
type: case
level: lanjut
question: "Desain mana yang paling tepat untuk komunikasi antarlayanan?"
scenario: "Layanan rekomendasi memanggil layanan pinjaman di jaringan internal Perpustakaan Nusantara tanpa autentikasi, dengan alasan 'jaringan internal sudah tepercaya'. Layanan pinjaman mengembalikan riwayat pinjaman anggota mana pun yang diminta."
options:
  - text: "Mewajibkan autentikasi antarlayanan, misalnya mTLS atau token layanan, dan memberi layanan rekomendasi hanya izin minimum yang ia butuhkan."
    correct: true
    why: "Prinsip Zero Trust dan least privilege: identitas layanan diverifikasi, dan hak aksesnya dibatasi sehingga satu layanan yang disusupi tidak membuka semua data."
  - text: "Memindahkan kedua layanan ke subnet yang sama agar lebih aman."
    why: "Kedekatan jaringan tidak menggantikan autentikasi dan otorisasi."
  - text: "Mengganti nama endpoint internal agar sulit ditebak."
    why: "Keamanan tidak boleh bergantung pada kerahasiaan nama endpoint."
  - text: "Membiarkannya karena firewall sudah memblokir akses dari internet."
    why: "Firewall tidak melindungi dari layanan internal yang disusupi atau salah konfigurasi."
explanation: "Pada arsitektur microservices, setiap batas antarlayanan adalah batas kepercayaan yang perlu dijaga."
```

Terakhir diverifikasi: 2026-12-24.
