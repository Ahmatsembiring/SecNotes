---
description: "Membedah HTTP request baris demi baris memakai aplikasi perpustakaan fiktif: request line, bentuk request target, header field, baris kosong, dan body — serta perbedaan request dari browser dan aplikasi Android."
related:
  - http-reference/http-messages/INDEX.md
  - http-reference/request-headers/INDEX.md
  - http-reference/request-headers/host.md
---

# Anatomi HTTP Request

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menyebutkan
> empat bagian HTTP request dan fungsinya, (2) menafsirkan setiap baris request yang
> dikirim browser maupun aplikasi Android, (3) membedakan header yang dikendalikan browser
> dari header yang dikendalikan aplikasi, dan (4) menilai bagian mana dari request yang
> dapat dipercaya server — jawabannya: tidak ada yang dapat dipercaya begitu saja.

> **Prasyarat:** [Modul 01](../01-fundamentals/04-siklus-request-response-dan-state.md) dan
> [Modul 02](../02-api-architecture/01-rest-dan-restful.md).

## Empat bagian sebuah request

Dalam format HTTP/1.1 (RFC 9112), sebuah request terdiri dari:

1. **Request line** — satu baris berisi method, request target, dan versi protokol.
2. **Header fields** — nol atau lebih baris `Nama: nilai` berisi metadata.
3. **Baris kosong** — penanda akhir bagian header (CRLF tanpa isi).
4. **Body** (opsional) — isi data, misalnya JSON.

Setiap baris diakhiri **CRLF** (carriage return + line feed). Pada HTTP/2 dan HTTP/3,
bagian yang sama dikirim sebagai frame biner dengan *pseudo-header* seperti `:method`
dan `:path`, tetapi maknanya tetap sama.

## Contoh 1 — request dari website

Seorang anggota Perpustakaan Nusantara membuka website, lalu menekan tombol **Pinjam**
pada halaman detail buku. JavaScript di halaman mengirim request berikut:

```http
POST /v1/loans HTTP/1.1
Host: api.perpustakaan.example
User-Agent: Mozilla/5.0 (X11; Linux x86_64) Contoh/1.0
Accept: application/json
Accept-Language: id-ID,id;q=0.9,en;q=0.7
Accept-Encoding: gzip, br
Content-Type: application/json
Content-Length: 37
Origin: https://perpustakaan.example
Referer: https://perpustakaan.example/buku/B-2041
Cookie: __Host-sesi=k7Qm2xPz9vR4tL8w
Sec-Fetch-Site: same-site
Sec-Fetch-Mode: cors
Sec-Fetch-Dest: empty

{"bookId":"B-2041","durationDays":14}
```

Mari baca baris demi baris.

| Baris | Bagian | Arti | Siapa yang menentukan | Catatan keamanan |
|---|---|---|---|---|
| `POST /v1/loans HTTP/1.1` | Request line | Method `POST` (membuat sesuatu) pada target `/v1/loans`, memakai HTTP/1.1 | Kode JavaScript aplikasi | Method dan path dapat diubah siapa pun yang membuat request sendiri; server menerapkan allowlist method per endpoint. |
| `Host` | Header | Nama host yang dituju; wajib di HTTP/1.1 | Browser (dari URL) | Server/proxy memakai nilai ini untuk routing; jangan memakai `Host` mentah untuk membuat tautan absolut tanpa allowlist. |
| `User-Agent` | Header | Identitas perangkat lunak client | Browser | Bebas diisi oleh client non-browser; **bukan** bukti identitas aplikasi. |
| `Accept` | Header | Format response yang diinginkan | Aplikasi | Bila server tidak dapat menyediakannya, ia boleh menjawab `406`. |
| `Accept-Language` | Header | Preferensi bahasa, dengan bobot `q` | Browser | Untuk pesan yang dilokalkan, bukan untuk keputusan keamanan. |
| `Accept-Encoding` | Header | Kompresi yang dipahami client | Browser | Response terkompresi harus menyertakan `Vary: Accept-Encoding` bila di-cache. |
| `Content-Type` | Header | Format body yang dikirim | Aplikasi | Server memvalidasinya; `Content-Type` yang tidak didukung dijawab `415`. |
| `Content-Length` | Header | Panjang body dalam byte | Browser (dihitung otomatis) | Server/proxy menerapkan batas ukuran body maksimum. |
| `Origin` | Header | Origin halaman yang memulai request | **Browser** (tidak dapat diubah JavaScript) | Berguna untuk CORS dan pertahanan CSRF; client non-browser dapat mengirim nilai apa pun. |
| `Referer` | Header | URL halaman sebelumnya (dapat dipangkas oleh `Referrer-Policy`) | Browser | Jangan dijadikan satu-satunya kontrol keamanan; bisa tidak ada. |
| `Cookie` | Header | Cookie yang tersimpan untuk host ini | **Browser** (otomatis) | Dikirim otomatis → inilah alasan perlindungan CSRF dibutuhkan pada autentikasi berbasis cookie. |
| `Sec-Fetch-Site` | Header | Hubungan origin pemicu dengan target (`same-origin`, `same-site`, `cross-site`, `none`) | **Browser** | Bagian dari Fetch Metadata; dapat dipakai server untuk menolak request lintas situs yang tidak diharapkan. |
| `Sec-Fetch-Mode` | Header | Mode request (`cors`, `navigate`, `no-cors`, `same-origin`, `websocket`) | **Browser** | Membedakan navigasi halaman dari request API. |
| `Sec-Fetch-Dest` | Header | Tujuan pemakaian response (`empty` untuk `fetch()`) | **Browser** | Membantu server mengenali konteks request. |
| *(baris kosong)* | Pemisah | Akhir bagian header | Protokol | Semua setelahnya adalah body. |
| `{"bookId":...}` | Body | Data peminjaman dalam JSON | Aplikasi (input pengguna) | Divalidasi terhadap skema; properti tak dikenal ditolak atau diabaikan secara eksplisit. |

Perhatikan kolom "Siapa yang menentukan". Header bertanda **Browser** termasuk
*forbidden request header*: JavaScript halaman tidak dapat mengubahnya. Itulah sebabnya
`Origin` dan `Sec-Fetch-*` bermanfaat sebagai sinyal **dari browser**. Namun sinyal ini
hanya bermakna untuk request yang benar-benar berasal dari browser — program lain dapat
mengirim nilai apa pun.

## Contoh 2 — request dari aplikasi Android

Aplikasi Android Perpustakaan Nusantara mengirim operasi yang sama:

```http
POST /v1/loans HTTP/1.1
Host: api.perpustakaan.example
User-Agent: PerpustakaanNusantara/3.4.0 (Android 15)
Accept: application/json
Authorization: Bearer eyJhbGciOiJFUzI1NiJ9.contoh-fiktif.tanda-tangan
Content-Type: application/json; charset=utf-8
Content-Length: 37
Idempotency-Key: "9d0f6e1a-3b7c-4c8e-a2f5-1e6d7b9c0a34"
Accept-Encoding: gzip

{"bookId":"B-2041","durationDays":14}
```

Perbedaan yang penting:

- **Tidak ada `Origin`, `Referer`, `Cookie`, dan `Sec-Fetch-*`.** HTTP library aplikasi
  native tidak menambahkannya secara otomatis karena tidak ada konsep halaman dan origin.
  Akibatnya, kontrol yang mengandalkan header tersebut (CORS, pemeriksaan `Sec-Fetch-Site`)
  tidak relevan untuk client ini — kontrol utama tetaplah autentikasi dan otorisasi.
- **`Authorization: Bearer …`** dikirim secara eksplisit oleh kode aplikasi. Karena tidak
  dikirim otomatis seperti cookie, request lintas situs dari halaman web lain tidak dapat
  "menumpang" kredensial ini.
- **`User-Agent` buatan aplikasi.** Berguna untuk statistik dan dukungan, tetapi siapa pun
  dapat meniru string ini. Jangan dipakai untuk membedakan client tepercaya.
- **`Idempotency-Key`** ditambahkan agar retry di jaringan seluler tidak membuat pinjaman
  ganda (lihat [Siklus request–response](../01-fundamentals/04-siklus-request-response-dan-state.md#idempotency-retry-dan-timeout)).

Token pada contoh di atas sengaja dibuat fiktif dan tidak valid.

## Request line secara rinci

### Method

Method menyatakan **maksud** request. Nilainya peka huruf besar-kecil dan secara konvensi
ditulis kapital. Sifat setiap method (safe, idempotent, cacheable) dibahas di
[HTTP methods dan sifatnya](02-http-methods-dan-sifatnya.md).

### Request target

RFC 9112 mengenal empat bentuk *request target*:

| Bentuk | Contoh | Kapan dipakai |
|---|---|---|
| **origin-form** | `/v1/books?q=laut` | Bentuk paling umum: request ke server asal. |
| **absolute-form** | `http://api.perpustakaan.example/v1/books` | Request ke proxy (proxy perlu tahu URL lengkap). |
| **authority-form** | `api.perpustakaan.example:443` | Hanya untuk `CONNECT` (membuka terowongan melalui proxy). |
| **asterisk-form** | `*` | Hanya untuk `OPTIONS` yang menanyakan kemampuan server secara umum. |

Server tidak boleh berasumsi path selalu rapi. Path dapat mengandung encoding (`%2F`),
segmen titik (`/../`), atau huruf besar-kecil yang berbeda. Normalisasi path sebelum
pemeriksaan akses dan pastikan proxy serta backend menormalisasi dengan cara yang sama;
perbedaan tafsir path antarlapisan dapat membuat aturan akses di satu lapisan terlewati.

### Versi protokol

`HTTP/1.1` menyatakan versi format pesan. Pada HTTP/2 dan HTTP/3, versi ditentukan saat
koneksi dibangun, bukan di request line.

## Header field secara umum

- **Nama header tidak peka huruf besar-kecil.** `content-type` sama dengan `Content-Type`.
  HTTP/2 dan HTTP/3 bahkan mewajibkan huruf kecil.
- **Nilai dapat berupa daftar** yang dipisahkan koma (misalnya `Accept-Encoding: gzip, br`).
  Mengirim header yang sama beberapa kali umumnya setara dengan menggabungkan nilainya
  dengan koma — kecuali header tertentu seperti `Set-Cookie` di response.
- **Urutan umumnya tidak bermakna**, kecuali antar-baris dari header yang sama.
- **Ukuran header dibatasi** oleh server. Header yang terlalu besar dapat ditolak dengan
  `431 Request Header Fields Too Large` (RFC 6585).
- **Header dengan awalan `X-`** adalah konvensi lama untuk header non-standar. RFC 6648
  (BCP 178) menyarankan tidak lagi memakai awalan ini untuk parameter baru.

Daftar lengkap request header beserta relevansinya untuk website, Android native, dan
WebView ada di [HTTP Reference — Request Headers](../../http-reference/request-headers/INDEX.md).

## Baris kosong dan body

Baris kosong menandai akhir header. Panjang body ditentukan oleh `Content-Length` atau
oleh *chunked transfer coding* (`Transfer-Encoding: chunked`) di HTTP/1.1. Bila sebuah
pesan memiliki keduanya, RFC 9112 menetapkan aturan khusus karena kondisi itu ambigu dan
dapat dimanfaatkan untuk *request smuggling*; komponen yang patuh akan menolak atau
menangani pesan seperti itu secara ketat.

`GET` dan `HEAD` secara praktik tidak membawa body. RFC 9110 menyatakan body pada `GET`
tidak memiliki semantik yang didefinisikan, sehingga perantara dapat menolaknya atau
mengabaikannya. Jangan merancang API yang mengandalkan body pada `GET`.

## Apa yang dapat dipercaya server dari sebuah request?

Jawaban singkatnya: **tidak ada yang dapat dipercaya tanpa verifikasi.** Yang berbeda
adalah **cara memverifikasinya**:

| Bagian request | Cara server memperlakukannya |
|---|---|
| Method, path, query | Dicocokkan dengan kontrak (allowlist), divalidasi tipe dan rentangnya, lalu diotorisasi |
| `Authorization` / `Cookie` | Diverifikasi secara kriptografis atau dicocokkan dengan penyimpanan sesi |
| `Origin`, `Sec-Fetch-*` | Dipakai sebagai **sinyal tambahan** untuk request dari browser, bukan sebagai autentikasi |
| `User-Agent`, `Referer` | Informasi untuk log/statistik; tidak untuk keputusan akses |
| `X-Forwarded-For` / `Forwarded` | Hanya dipercaya bila ditambahkan proxy milik sendiri |
| Body | Dibatasi ukurannya, diparse, divalidasi skemanya, dan setiap properti diotorisasi |

## Kesalahan pemahaman umum

- **"Header `Origin` membuktikan request berasal dari website kami."** Hanya untuk request
  dari browser yang jujur; program lain dapat mengirim `Origin` apa pun.
- **"Aplikasi Android kami mengirim `User-Agent` khusus, jadi server tahu itu aplikasi
  resmi."** `User-Agent` dapat ditiru dengan mudah.
- **"Body hanya dikirim pada `POST`."** `PUT` dan `PATCH` juga membawa body; `DELETE`
  boleh membawa body tetapi semantiknya tidak didefinisikan sehingga sebaiknya dihindari.
- **"Nama header harus ditulis persis sama."** Nama header tidak peka huruf besar-kecil.

## Poin kunci

> **Poin kunci:** HTTP request terdiri dari request line, header, baris kosong, dan body.
> Sebagian header dikendalikan browser (`Origin`, `Cookie`, `Sec-Fetch-*`) dan berguna
> sebagai sinyal, tetapi aplikasi Android native tidak mengirimnya dan program lain dapat
> memalsukannya. Server memvalidasi dan mengotorisasi setiap bagian request; kredensial
> diverifikasi, bukan dipercaya.

## Pertanyaan evaluasi

1. Sebutkan empat bagian HTTP/1.1 request dan fungsi masing-masing.
2. Mengapa request dari aplikasi Android tidak membawa `Origin` dan `Sec-Fetch-Site`? Apa
   konsekuensinya bagi kontrol keamanan di server?
3. Jelaskan mengapa cookie yang dikirim otomatis oleh browser menimbulkan kebutuhan
   perlindungan CSRF, sementara header `Authorization` yang ditambahkan aplikasi tidak.
4. Kapan request target berbentuk absolute-form dan asterisk-form dipakai?
5. Seorang rekan ingin memakai `User-Agent` untuk memblokir semua client selain aplikasi
   resmi. Apa kelemahan pendekatan ini?

## Referensi

- RFC 9112 — HTTP/1.1, §2 *Message* dan §3 *Request Line* (termasuk §3.2 *Request Target*): https://www.rfc-editor.org/rfc/rfc9112.html#section-3
- RFC 9110 — HTTP Semantics, §5 *Fields* dan §9.3.1 *GET*: https://www.rfc-editor.org/rfc/rfc9110.html#section-5
- RFC 6585 — Additional HTTP Status Codes (431): https://www.rfc-editor.org/rfc/rfc6585.html
- RFC 6648 — Deprecating the "X-" Prefix (BCP 178): https://www.rfc-editor.org/rfc/rfc6648.html
- Fetch Standard — forbidden request header & CORS protocol: https://fetch.spec.whatwg.org/
- W3C Fetch Metadata Request Headers (Working Draft, 21 September 2026): https://www.w3.org/TR/fetch-metadata/
- MDN Web Docs — HTTP headers: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers

Terakhir diverifikasi: 2026-12-23.
