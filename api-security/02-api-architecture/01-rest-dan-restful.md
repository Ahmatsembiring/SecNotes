---
description: "Gaya arsitektur REST menurut Roy Fielding, perbedaan REST dan 'RESTful' dalam praktik, perancangan resource dan URL, versioning, serta implikasi keamanan setiap prinsip REST."
related:
  - http-reference/http-methods/INDEX.md
---

# REST dan RESTful API

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menjelaskan
> constraint arsitektur REST dan alasannya, (2) membedakan REST sebagai gaya arsitektur
> dari "JSON melalui HTTP" yang umum disebut RESTful, (3) merancang struktur resource dan
> URL yang konsisten, dan (4) mengaitkan setiap prinsip REST dengan konsekuensi
> keamanannya.

> **Prasyarat:** [Modul 01 — API Fundamentals](../01-fundamentals/01-api-client-server-dan-resource.md).

## Asal-usul REST

**REST (Representational State Transfer)** diperkenalkan oleh Roy T. Fielding dalam
disertasinya pada tahun 2000 sebagai deskripsi gaya arsitektur yang membuat Web dapat
tumbuh sebesar sekarang. REST **bukan** protokol, bukan format data, dan bukan standar
yang diterbitkan lembaga standardisasi. REST adalah sekumpulan **constraint** (batasan
desain). Sistem yang mematuhi constraint tersebut memperoleh sifat-sifat tertentu:
skalabilitas, kesederhanaan antarmuka, dan kemampuan berkembang secara independen.

## Constraint REST dan maknanya bagi keamanan

| Constraint | Arti | Manfaat | Implikasi keamanan |
|---|---|---|---|
| **Client–server** | Antarmuka pengguna dipisahkan dari penyimpanan dan logika data. | Client dan server dapat berkembang terpisah. | Server tidak dapat mengandalkan client resmi; semua kontrol di server. |
| **Stateless** | Setiap request membawa semua informasi yang diperlukan; server tidak menyimpan konteks sesi interaksi di antara request. | Mudah diskalakan, mudah di-load-balance. | **Setiap** request harus diautentikasi dan diotorisasi, bukan hanya request pertama. |
| **Cacheable** | Response harus menyatakan apakah boleh di-cache. | Efisiensi jaringan. | Response berisi data pribadi harus ditandai tidak boleh di-cache bersama. |
| **Uniform interface** | Antarmuka seragam: resource diidentifikasi URI, dimanipulasi lewat representation, pesan menjelaskan dirinya sendiri, dan *hypermedia* menuntun transisi state. | Client generik dapat bekerja dengan banyak layanan. | Semantik method harus dihormati: `GET` tidak boleh mengubah data. |
| **Layered system** | Client tidak tahu apakah ia terhubung langsung ke server atau melalui perantara. | Proxy, gateway, dan cache dapat disisipkan. | Kepercayaan antarlapisan harus eksplisit (header penerusan, terminasi TLS). |
| **Code on demand** (opsional) | Server dapat mengirim kode untuk dijalankan client (misalnya JavaScript). | Fleksibilitas client. | Konten aktif membutuhkan kontrol seperti CSP di browser. |

Constraint **uniform interface** layak dibahas lebih dalam karena paling sering
disalahpahami. Fielding merincinya menjadi empat bagian:

1. **Identifikasi resource** — setiap resource punya identitas (URI).
2. **Manipulasi resource melalui representation** — client mengubah resource dengan
   mengirim representation (misalnya JSON), bukan memanggil prosedur jarak jauh.
3. **Pesan yang mendeskripsikan diri sendiri** — method, status code, dan header
   (`Content-Type`, `Cache-Control`) cukup untuk memahami cara memproses pesan.
4. **Hypermedia sebagai mesin state aplikasi (HATEOAS)** — response memuat tautan ke
   aksi berikutnya yang tersedia.

## REST versus "RESTful" dalam praktik

Dalam percakapan sehari-hari, "REST API" biasanya berarti API yang:

- memakai URL berbasis resource (`/v1/books/B-2041`),
- memakai method HTTP sesuai maknanya,
- bertukar data dalam JSON,
- memakai status code HTTP untuk menyatakan hasil.

API seperti ini sering tidak menerapkan HATEOAS sepenuhnya, sehingga secara akademis
belum memenuhi semua constraint REST. Tidak apa-apa — yang penting adalah konsistensi dan
kejelasan kontrak. Namun berhati-hatilah dengan API yang hanya memakai satu method untuk
semua operasi (`POST /api` dengan field `"action": "deleteBook"`). Desain seperti itu
menghilangkan manfaat semantik HTTP: cache, log, gateway, dan aturan otorisasi berbasis
method tidak lagi bisa memahami apa yang sebenarnya terjadi.

## Merancang resource dan URL

### Prinsip penamaan

| Prinsip | Contoh baik | Contoh yang sebaiknya dihindari |
|---|---|---|
| Gunakan kata benda untuk resource | `GET /v1/books` | `GET /v1/getBooks` |
| Koleksi memakai bentuk jamak | `/v1/loans`, `/v1/loans/{loanId}` | `/v1/loan/list` |
| Hierarki menggambarkan kepemilikan yang memang ada | `/v1/books/{bookId}/reviews` | Nesting lebih dari dua–tiga tingkat |
| Method menyatakan aksi | `DELETE /v1/reservations/{id}` | `POST /v1/reservations/{id}/delete` |
| Aksi yang bukan CRUD dimodelkan sebagai resource | `POST /v1/loans/{loanId}/returns` (membuat "pengembalian") | `GET /v1/returnBook?id=...` |
| Filter, urutan, dan paginasi di query | `GET /v1/books?author=...&sort=-year&page=2` | Filter di path yang ambigu |

### Identitas resource dan keamanan

Banyak API memakai ID berurutan (`/v1/loans/1001`, `/v1/loans/1002`). ID berurutan
membuat jumlah data dan pola penambahan mudah ditebak. Mengganti ke ID acak (misalnya
UUID) memang mengurangi kemudahan menebak, tetapi **bukan kontrol akses**. Seorang
anggota tetap bisa memperoleh ID milik orang lain dari tautan yang dibagikan, log, atau
response lain. Satu-satunya perlindungan yang benar adalah **pemeriksaan kepemilikan di
server** untuk setiap akses objek — topik
[API1:2023](../07-owasp-api-security/API1-broken-object-level-authorization.md).

### Endpoint "me"

Untuk data milik pemanggil sendiri, pola `GET /v1/members/me` atau `GET /v1/me/loans`
sangat membantu: identitas diambil dari kredensial yang terverifikasi, bukan dari ID yang
dikirim client. Pola ini mengurangi peluang kesalahan otorisasi, walaupun endpoint
berbasis ID (untuk pustakawan atau admin) tetap butuh pemeriksaan sendiri.

## Versioning

API berubah, sementara aplikasi Android versi lama masih terpasang di ponsel pengguna
selama berbulan-bulan. Karena itu API perlu strategi versi.

| Strategi | Contoh | Kelebihan | Kekurangan |
|---|---|---|---|
| Versi di path | `/v1/books`, `/v2/books` | Mudah terlihat, mudah di-routing | URL berubah antarversi |
| Versi di header | `Api-Version: 2` | URL stabil | Kurang terlihat, perlu dokumentasi baik |
| Versi di media type | `Accept: application/vnd.perpustakaan.v2+json` | Sesuai semantik negosiasi konten | Lebih rumit bagi pengembang client |

**Implikasi keamanan:** setiap versi yang masih hidup adalah permukaan serangan. Versi
lama sering tertinggal perbaikannya atau tidak lagi terdaftar di gateway dengan kebijakan
yang sama. Rencanakan siklus hidup versi: umumkan penghentian dengan header
`Deprecation` (RFC 9745) dan `Sunset` (RFC 8594), pantau pemakaiannya, lalu matikan
benar-benar. Bila tidak, Anda berhadapan dengan
[API9:2023 Improper Inventory Management](../07-owasp-api-security/API9-improper-inventory-management.md).

## Response yang baik dalam REST

Contoh response untuk `GET /v1/books/B-2041`:

```http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: public, max-age=300
ETag: "b2041-v7"

{
  "bookId": "B-2041",
  "title": "Laut Bercerita di Ujung Pena",
  "authors": ["Nara Wicaksana"],
  "year": 2019,
  "availableCopies": 2,
  "links": {
    "self": "/v1/books/B-2041",
    "reviews": "/v1/books/B-2041/reviews"
  }
}
```

Hal yang patut dicatat: data katalog bersifat publik sehingga boleh di-cache
(`public, max-age=300`); `ETag` memungkinkan validasi cache dan kontrol konkurensi;
properti `links` adalah bentuk sederhana hypermedia. Response untuk data pinjaman milik
anggota akan berbeda — tidak boleh `public`.

## Rekomendasi keamanan REST dari OWASP

Cheat sheet REST Security dari OWASP merangkum praktik yang relevan. Beberapa di
antaranya:

- Hanya layani API melalui **HTTPS**.
- Terapkan **allowlist method** per endpoint; method yang tidak diizinkan dijawab
  **`405 Method Not Allowed`**.
- Validasi `Content-Type` request; tolak yang tidak didukung dengan **`415`**. Bila client
  meminta format yang tidak dapat disediakan lewat `Accept`, jawab **`406`**.
- Jangan menaruh data sensitif di URL.
- Kirim header keamanan yang sesuai untuk response API (misalnya `Cache-Control:
  no-store` untuk data sensitif dan `X-Content-Type-Options: nosniff`); jangan
  mengirim header CORS bila API tidak dimaksudkan untuk dipanggil lintas origin dari browser.
- Kembalikan **pesan error generik** dan catat detailnya di log server.
- Jangan mengekspos endpoint manajemen ke internet.

## Kesalahan pemahaman umum

- **"REST adalah protokol."** REST adalah gaya arsitektur; protokol yang dipakai biasanya HTTP.
- **"REST harus memakai JSON."** REST tidak menetapkan format; JSON hanyalah pilihan
  paling populer saat ini.
- **"Memakai UUID membuat API aman dari akses data orang lain."** UUID mengurangi tebakan,
  bukan menggantikan pemeriksaan kepemilikan.
- **"`GET` boleh dipakai untuk aksi sederhana seperti 'tandai sudah dibaca'."** Tidak.
  `GET` harus *safe*; perantara, prefetch browser, atau crawler dapat memicunya tanpa
  niat pengguna.
- **"Versi lama tidak dipakai lagi, jadi tidak berbahaya."** Selama masih dapat
  dijangkau, versi lama tetap dapat dipanggil.

## Poin kunci

> **Poin kunci:** REST adalah gaya arsitektur berbasis constraint (client–server,
> stateless, cacheable, uniform interface, layered system, code on demand opsional).
> Constraint stateless berarti autentikasi dan otorisasi terjadi di **setiap** request.
> Rancang resource dengan kata benda dan method yang tepat, hormati semantik method,
> perlakukan ID dari client sebagai input yang harus diotorisasi, dan kelola siklus hidup
> versi API secara aktif.

## Pertanyaan evaluasi

1. Sebutkan constraint REST yang paling berkaitan langsung dengan keharusan
   mengautentikasi setiap request, dan jelaskan alasannya.
2. Rancang URL dan method untuk operasi: melihat daftar ulasan sebuah buku, menulis
   ulasan, menghapus ulasan sendiri, dan mengembalikan buku yang dipinjam.
3. Mengapa API dengan satu endpoint `POST /api` untuk semua aksi menyulitkan pengamanan
   dan pemantauan?
4. Tim Anda mengganti ID berurutan menjadi UUID dan menganggap masalah akses data orang
   lain sudah selesai. Bagaimana tanggapan Anda?
5. Rancang rencana penghentian `/v1` setelah `/v2` dirilis, termasuk header yang dipakai
   dan cara memastikan `/v1` benar-benar mati.

## Referensi

- Roy T. Fielding (2000), *Architectural Styles and the Design of Network-based Software
  Architectures*, Bab 5 — Representational State Transfer: https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm
- RFC 9110 — HTTP Semantics, §9 *Methods*: https://www.rfc-editor.org/rfc/rfc9110.html#section-9
- RFC 9745 — The Deprecation HTTP Response Header Field: https://www.rfc-editor.org/rfc/rfc9745.html
- RFC 8594 — The Sunset HTTP Header Field: https://www.rfc-editor.org/rfc/rfc8594.html
- OWASP REST Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
- OWASP API Security Top 10 (2023) — API9 Improper Inventory Management: https://api-security.owasp.org/editions/2023/en/0xa9-improper-inventory-management

Terakhir diverifikasi: 2026-12-23.
