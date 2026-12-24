---
description: "Kuis Modul 01 — Fundamentals: API sebagai kontrak, client di luar kendali server, origin, TLS, komponen infrastruktur, HTTP stateless, idempotensi, dan correlation ID."
related:
  - api-security/01-fundamentals/01-api-client-server-dan-resource.md
  - api-security/01-fundamentals/04-siklus-request-response-dan-state.md
---

# Kuis 01 — Fundamentals

Kuis ini menguji pemahaman Modul 01. Materi yang diuji:
[API, client, server, dan resource](../01-fundamentals/01-api-client-server-dan-resource.md),
[Dari domain ke koneksi aman](../01-fundamentals/02-dari-domain-ke-koneksi-aman.md),
[Komponen infrastruktur API](../01-fundamentals/03-komponen-infrastruktur-api.md), dan
[Siklus request-response dan state](../01-fundamentals/04-siklus-request-response-dan-state.md).

```quiz
id: api-m01-q01
type: single
level: dasar
question: "Prinsip apa yang paling mendasar ketika merancang keamanan sebuah API?"
options:
  - text: "Client berada di luar kendali server, sehingga semua yang dikirim client diperlakukan sebagai input yang tidak tepercaya."
    correct: true
    why: "Website dapat diubah lewat alat pengembang dan aplikasi Android dapat dimodifikasi. Server hanya dapat mengandalkan apa yang ia verifikasi sendiri."
  - text: "Aplikasi resmi buatan tim sendiri dapat dipercaya sepenuhnya."
    why: "Aplikasi resmi berjalan di perangkat pengguna. Kodenya dapat dianalisis dan request-nya dapat dibuat ulang oleh program lain."
  - text: "Keamanan cukup diterapkan di frontend agar pengguna tidak dapat menekan tombol terlarang."
    why: "Menyembunyikan tombol hanya mengatur tampilan. Request tetap dapat dikirim langsung ke API."
  - text: "API yang tidak didokumentasikan secara publik tidak perlu dilindungi."
    why: "Keamanan tidak boleh bergantung pada kerahasiaan alamat endpoint. Alamat itu dapat ditemukan dari lalu lintas atau kode client."
explanation: "Semua kontrol keamanan yang penting ditegakkan di server, karena hanya server yang berada dalam kendali tim."
```

```quiz
id: api-m01-q02
type: truefalse
level: dasar
statement: "Bila koneksi memakai HTTPS dengan sertifikat yang valid, data pengguna pasti aman karena server tidak mungkin menyalahgunakannya."
answer: false
explanation: "TLS melindungi kerahasiaan dan integritas data selama perjalanan serta membuktikan identitas server. TLS tidak menjamin apa yang dilakukan server terhadap data setelah diterima, dan tidak menggantikan autentikasi, otorisasi, maupun validasi di aplikasi."
```

```quiz
id: api-m01-q03
type: matching
level: dasar
question: "Cocokkan komponen infrastruktur dengan fungsi utamanya."
pairs:
  - left: "CDN"
    right: "Menyajikan konten dari lokasi yang dekat dengan pengguna"
  - left: "WAF"
    right: "Menyaring request HTTP berdasarkan aturan"
  - left: "Load balancer"
    right: "Membagi lalu lintas ke beberapa instance server"
  - left: "API gateway"
    right: "Titik masuk terpusat untuk routing, autentikasi, dan batas laju API"
  - left: "Identity provider"
    right: "Mengautentikasi pengguna dan menerbitkan token"
explanation: "Setiap komponen memiliki peran berbeda. WAF dan gateway membantu, tetapi otorisasi tingkat objek tetap harus dilakukan oleh aplikasi."
```

```quiz
id: api-m01-q04
type: http
level: menengah
question: "Halaman di `https://perpustakaan.example` mengirim request berikut. Pernyataan mana yang benar tentang origin?"
code: |
  GET /v1/catalog/books?query=rempah HTTP/1.1
  Host: api.perpustakaan.example
  Origin: https://perpustakaan.example
  Accept: application/json
lang: http
options:
  - text: "Origin halaman berbeda dari origin API karena host-nya berbeda, sehingga browser menerapkan aturan CORS."
    correct: true
    why: "Origin terdiri atas skema, host, dan port. `perpustakaan.example` dan `api.perpustakaan.example` adalah host berbeda."
  - text: "Origin keduanya sama karena berada di domain induk yang sama."
    why: "Kesamaan domain induk membuat keduanya *same-site*, tetapi tidak *same-origin*."
  - text: "Origin hanya ditentukan oleh skema, sehingga semua alamat `https` memiliki origin yang sama."
    why: "Skema hanyalah satu dari tiga komponen origin."
  - text: "Header `Origin` membuktikan bahwa request berasal dari aplikasi resmi."
    why: "Header `Origin` hanya bermakna sebagai jaminan di dalam browser. Client lain dapat mengisinya dengan nilai apa pun."
explanation: "Pemahaman origin adalah dasar untuk Same-Origin Policy dan CORS yang dibahas di HTTP Reference Center."
```

```quiz
id: api-m01-q05
type: http
level: menengah
question: "Apa fungsi header `Idempotency-Key` pada request berikut?"
code: |
  POST /v1/loans HTTP/1.1
  Host: api.perpustakaan.example
  Authorization: Bearer <access-token-fiktif>
  Content-Type: application/json
  Idempotency-Key: "5b1d2c9e-6f0a-4a57-9d2e-7c1b3a4f8e21"

  {"bookId": "B-1024", "durationDays": 14}
lang: http
options:
  - text: "Memungkinkan server mengenali pengulangan request yang sama sehingga pinjaman tidak dibuat dua kali."
    correct: true
    why: "`POST` tidak idempotent. Kunci yang sama memberi tahu server bahwa request ini adalah pengulangan, misalnya setelah timeout."
  - text: "Menggantikan access token sebagai bukti identitas."
    why: "Kunci idempotensi bukan kredensial. Identitas tetap berasal dari token yang diverifikasi."
  - text: "Membuat request dienkripsi tanpa TLS."
    why: "Header ini tidak memiliki fungsi kriptografi."
  - text: "Meminta server menyimpan response di cache bersama."
    why: "Caching diatur oleh header seperti `Cache-Control`, bukan oleh kunci idempotensi."
explanation: "Header `Idempotency-Key` masih berstatus Internet-Draft IETF. Kunci harus diikat ke identitas pemanggil agar tidak dapat dipakai pengguna lain."
```

```quiz
id: api-m01-q06
type: truefalse
level: dasar
statement: "HTTP bersifat stateless berarti server sama sekali tidak boleh menyimpan informasi apa pun tentang pengguna."
answer: false
explanation: "Stateless berarti setiap request membawa informasi yang dibutuhkan untuk memprosesnya. Server tetap dapat menyimpan data sesi atau memakai token mandiri. Status login dipertahankan melalui pengenal sesi atau token yang dikirim pada setiap request."
```

```quiz
id: api-m01-q07
type: single
level: menengah
question: "Mengapa correlation ID penting pada API yang terdiri atas beberapa layanan?"
options:
  - text: "Menghubungkan catatan log dari semua layanan yang dilalui satu request, sehingga masalah dapat ditelusuri."
    correct: true
    why: "Tanpa pengenal bersama, log dari gateway, layanan, dan basis data tidak dapat dihubungkan satu sama lain."
  - text: "Mengautentikasi pengguna tanpa kata sandi."
    why: "Correlation ID bukan kredensial dan tidak boleh dipakai untuk keputusan akses."
  - text: "Menggantikan kebutuhan akan logging di setiap layanan."
    why: "Correlation ID justru hanya berguna bila setiap layanan mencatatnya di log."
  - text: "Mempercepat response karena server dapat melewati validasi."
    why: "Correlation ID tidak memengaruhi validasi atau kecepatan pemrosesan."
explanation: "Correlation ID juga dapat dikirim ke client, misalnya di field `instance` problem details, untuk membantu penelusuran laporan pengguna."
```

```quiz
id: api-m01-q08
type: case
level: lanjut
question: "Desain mana yang paling tepat?"
scenario: "Aplikasi Android Perpustakaan Nusantara mengirim permintaan pinjaman di jaringan seluler yang tidak stabil. Request mengalami timeout sebelum response diterima. Pengguna menekan tombol 'Pinjam' sekali lagi."
options:
  - text: "Aplikasi mengulang request dengan Idempotency-Key yang sama, dan server menyimpan kunci itu bersama identitas anggota serta hasil pemrosesan pertama."
    correct: true
    why: "Server dapat mengenali pengulangan dan mengembalikan hasil yang sama tanpa membuat pinjaman ganda. Pengikatan ke identitas mencegah kunci dipakai anggota lain."
  - text: "Aplikasi membuat Idempotency-Key baru setiap kali tombol ditekan."
    why: "Kunci baru membuat server menganggapnya permintaan berbeda, sehingga pinjaman dapat tercatat dua kali."
  - text: "Aplikasi mengulang request terus-menerus tanpa jeda sampai berhasil."
    why: "Pengulangan tanpa jeda membebani server dan tetap berisiko membuat pinjaman ganda."
  - text: "Server menolak semua request yang datang dari jaringan seluler."
    why: "Jenis jaringan bukan dasar yang masuk akal untuk menolak request dan merugikan pengguna sah."
explanation: "Kombinasi kunci idempotensi, retry dengan jeda, dan pengikatan kunci ke identitas adalah pola standar untuk operasi yang tidak idempotent."
```

Terakhir diverifikasi: 2026-12-24.
