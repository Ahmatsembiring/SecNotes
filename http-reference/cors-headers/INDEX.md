---
description: "Same-Origin Policy, CORS, simple request vs preflight, request berkredensial, delapan header CORS, serta perbedaan perilaku di browser, aplikasi Android native, dan WebView — termasuk mengapa CORS bukan mekanisme otorisasi API."
related:
  - http-reference/request-headers/sec-fetch-site.md
  - http-reference/caching-headers/vary.md
---

# CORS Headers — Same-Origin Policy, CORS, dan Preflight

Hampir setiap pengembang frontend pernah melihat pesan "blocked by CORS policy". Pesan itu sering
"diperbaiki" dengan menyalin konfigurasi dari internet — dan di situlah banyak salah konfigurasi
keamanan berawal. Bagian ini menjelaskan **dari mana aturan itu berasal**, **apa yang sebenarnya
dilindunginya**, dan **apa yang tidak**.

> **Analogi:** Bayangkan gedung perpustakaan (browser) dengan aturan: pengunjung yang datang lewat
> ruang A tidak boleh membaca arsip milik ruang B. Petugas ruang B dapat menempelkan daftar "ruang
> yang boleh membaca arsip ini" (header CORS), dan penjaga gedung memeriksa daftar itu sebelum
> menyerahkan arsip. Namun aturan ini **hanya berlaku di dalam gedung**. Orang yang datang langsung
> ke loket ruang B dari luar gedung (aplikasi Android native, skrip, alat baris perintah) tidak
> diperiksa penjaga — loket itu sendiri yang wajib memeriksa identitas dan hak akses.

> **Tujuan pembelajaran:** Setelah mempelajari bagian ini Anda dapat (1) menentukan apakah dua URL
> memiliki origin yang sama, (2) menjelaskan apa yang dibatasi Same-Origin Policy, (3) membedakan
> simple request dan preflight, (4) menjelaskan fungsi delapan header CORS, (5) merancang kebijakan
> CORS yang aman, dan (6) menjelaskan mengapa CORS tidak berlaku pada aplikasi Android native
> tetapi berlaku pada JavaScript di WebView.

> **Prasyarat:** [Anatomi HTTP request](../../api-security/03-http-request/01-anatomi-http-request.md),
> [HTTP methods](../../api-security/03-http-request/02-http-methods-dan-sifatnya.md), header
> [Origin](../request-headers/origin.md), [Cookie](../request-headers/cookie.md), dan
> [Authorization](../authentication-headers/authorization.md).

## Origin: identitas asal sebuah halaman

**Origin** adalah kombinasi tiga komponen URL: **scheme**, **host**, dan **port**. Path, query, dan
fragment tidak ikut menentukan origin. Dua URL disebut *same-origin* hanya bila ketiga komponen
tersebut identik.

| URL | Same-origin dengan `https://perpustakaan.example`? | Alasan |
|---|---|---|
| `https://perpustakaan.example/katalog?hal=2` | Ya | Path dan query tidak berpengaruh |
| `http://perpustakaan.example` | Tidak | Scheme berbeda (`http` vs `https`) |
| `https://api.perpustakaan.example` | Tidak | Host berbeda (subdomain) — tetapi masih **same-site** |
| `https://perpustakaan.example:8443` | Tidak | Port berbeda (bawaan `https` adalah 443) |
| `https://perpustakaan-nusantara.example` | Tidak | Host berbeda dan juga **cross-site** |

Bedakan **same-origin** dari **same-site**. *Site* ditentukan oleh scheme dan *registrable domain*
(misalnya `perpustakaan.example`), sehingga `https://perpustakaan.example` dan
`https://api.perpustakaan.example` adalah *same-site* tetapi *cross-origin*. Konsep *site* dipakai
oleh atribut cookie `SameSite` dan header [Sec-Fetch-Site](../request-headers/sec-fetch-site.md);
konsep *origin* dipakai oleh Same-Origin Policy dan CORS.

Origin juga dapat bersifat **opaque** — origin "tanpa identitas" yang diserialisasi sebagai teks
`null`. Contohnya dokumen di dalam iframe ber-`sandbox` dan dokumen dengan skema seperti `data:`.
Untuk skema `file:`, URL Standard menyerahkan origin kepada implementasi: *"Unfortunate as it is, this is
left as an exercise to the reader. When in doubt, return a new opaque origin."*
Dalam praktik, konten `file:` umumnya mengirim `Origin: null`.

## Same-Origin Policy: yang dibatasi adalah membaca

**Same-Origin Policy (SOP)** adalah aturan dasar keamanan browser: kode dari satu origin tidak boleh
sembarangan berinteraksi dengan resource dari origin lain. MDN merangkum interaksi lintas origin
menjadi tiga kelompok:

| Jenis interaksi | Contoh | Umumnya |
|---|---|---|
| *Cross-origin writes* | Tautan, redirect, pengiriman form | **Diizinkan** |
| *Cross-origin embedding* | `<img>`, `<script>`, `<link rel="stylesheet">`, `<iframe>` | **Diizinkan** (dapat dibatasi header lain) |
| *Cross-origin reads* | Membaca body response `fetch()` dari origin lain | **Dilarang** kecuali diizinkan CORS |

> **Penting:** SOP terutama mencegah **pembacaan** response lintas origin, bukan **pengiriman**
> request. Sebuah form di situs lain tetap dapat mengirim `POST` ke API Anda, dan browser dapat ikut
> menyertakan cookie sesuai aturan `SameSite`. Ancaman itu — *Cross-Site Request Forgery* (CSRF) —
> ditangani dengan `SameSite`, token anti-CSRF, dan pemeriksaan [Fetch Metadata](../request-headers/sec-fetch-site.md),
> bukan dengan CORS.

## CORS: izin membaca yang diberikan server

**Cross-Origin Resource Sharing (CORS)** adalah protokol berbasis HTTP header — didefinisikan dalam
**Fetch Standard (WHATWG, Living Standard)** — yang memungkinkan server menyatakan origin mana yang
boleh membaca response-nya. CORS **melonggarkan** SOP secara terkendali; ia tidak menambah
perlindungan baru di sisi server.

| Pihak | Peran dalam CORS |
|---|---|
| Browser / WebView | Menambahkan `Origin`, mengirim preflight bila perlu, membandingkan jawaban server, dan menahan response bila tidak diizinkan |
| Server API / middleware CORS | Menyatakan kebijakan melalui header `Access-Control-Allow-*` |
| Pengembang backend | Menentukan allowlist origin, method, dan header berdasarkan kebutuhan frontend |
| Pengembang frontend | Memilih mode kredensial (`credentials`) dan header yang dikirim |
| Aplikasi Android native | **Tidak terlibat** — HTTP library native tidak menerapkan SOP maupun CORS |

## Dua jalur: simple request dan preflight

### Simple request

MDN memakai istilah **simple request** untuk request lintas origin yang langsung dikirim tanpa
pertanyaan pendahuluan. Fetch Standard tidak memakai istilah tersebut; ia mendefinisikan
*CORS-safelisted method* dan *CORS-safelisted request-header*. Menurut MDN, sebuah request termasuk
simple request bila memenuhi **semua** syarat berikut:

| Aspek | Syarat |
|---|---|
| Method | `GET`, `HEAD`, atau `POST` |
| Header yang ditambahkan aplikasi | Hanya `Accept`, `Accept-Language`, `Content-Language`, `Content-Type`, dan `Range` (satu rentang saja) |
| Nilai `Content-Type` | Hanya `application/x-www-form-urlencoded`, `multipart/form-data`, atau `text/plain` |

Akibat penting: request dengan `Content-Type: application/json` atau header `Authorization`
**selalu** memicu preflight.

```mermaid
sequenceDiagram
  participant P as Halaman perpustakaan.example
  participant B as Browser
  participant A as api.perpustakaan.example
  P->>B: fetch GET /v1/books
  B->>A: GET /v1/books<br/>Origin: https://perpustakaan.example
  A-->>B: 200 OK<br/>Access-Control-Allow-Origin: https://perpustakaan.example
  B-->>P: Response dapat dibaca JavaScript
```

> **Catatan:** Pada simple request, request **sudah sampai dan diproses** server sebelum browser
> memeriksa header CORS. Bila izin tidak cocok, browser hanya menahan response dari JavaScript.
> Karena itu, operasi yang mengubah data tidak boleh mengandalkan CORS sebagai pelindung.

### Preflighted request

Untuk request di luar syarat di atas, browser terlebih dahulu mengirim **preflight**: request
`OPTIONS` yang menanyakan apakah method dan header yang akan dipakai diizinkan. Preflight tidak
membawa kredensial.

```mermaid
sequenceDiagram
  participant P as Halaman perpustakaan.example
  participant B as Browser
  participant A as api.perpustakaan.example
  P->>B: fetch PATCH /v1/loans/L-2041 (JSON + Authorization)
  B->>A: OPTIONS /v1/loans/L-2041<br/>Origin + Access-Control-Request-Method: PATCH<br/>Access-Control-Request-Headers: authorization, content-type
  A-->>B: 204 No Content<br/>Access-Control-Allow-Origin, -Methods, -Headers, -Max-Age
  alt Izin cocok
    B->>A: PATCH /v1/loans/L-2041<br/>Authorization + body JSON
    A-->>B: 200 OK<br/>Access-Control-Allow-Origin
    B-->>P: Response dapat dibaca JavaScript
  else Izin tidak cocok
    B-->>P: Network error tanpa detail (detail hanya di konsol pengembang)
  end
```

Contoh pesan preflight dan jawabannya (data fiktif):

```http
OPTIONS /v1/loans/L-2041 HTTP/1.1
Host: api.perpustakaan.example
Origin: https://perpustakaan.example
Access-Control-Request-Method: PATCH
Access-Control-Request-Headers: authorization, content-type
```

```http
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://perpustakaan.example
Access-Control-Allow-Methods: GET, POST, PATCH
Access-Control-Allow-Headers: Authorization, Content-Type
Access-Control-Max-Age: 600
Vary: Origin
```

Request sebenarnya dan response-nya:

```http
PATCH /v1/loans/L-2041 HTTP/1.1
Host: api.perpustakaan.example
Origin: https://perpustakaan.example
Authorization: Bearer mF_9.B5f-4.1JqM
Content-Type: application/json

{"dueDate":"2027-01-15"}
```

```http
HTTP/1.1 200 OK
Access-Control-Allow-Origin: https://perpustakaan.example
Access-Control-Expose-Headers: ETag
Vary: Origin
ETag: "v7"
Content-Type: application/json

{"id":"L-2041","dueDate":"2027-01-15"}
```

Response preflight harus berstatus *ok* (rentang 200–299) agar dianggap berhasil. Hasil preflight
dapat disimpan sementara sesuai [Access-Control-Max-Age](access-control-max-age.md).

## Request berkredensial

Fungsi `fetch()` memiliki tiga mode kredensial: `omit`, `same-origin` (bawaan), dan `include`.
MDN mencatat bahwa secara bawaan browser **tidak** mengirim kredensial pada `fetch()` atau XHR
lintas origin. Bila aplikasi meminta `credentials: "include"` (misalnya agar cookie sesi ikut), aturan
menjadi lebih ketat:

1. `Access-Control-Allow-Origin` **harus** berisi origin eksplisit, bukan `*`; bila `*`, browser
   memblokir akses ke response.
2. `Access-Control-Allow-Credentials: true` harus ada — pada response preflight dan response sebenarnya.
3. Nilai `*` pada `Access-Control-Allow-Methods`, `Access-Control-Allow-Headers`, dan
   `Access-Control-Expose-Headers` diperlakukan sebagai teks harfiah, bukan wildcard.
4. Cookie tetap tunduk pada atribut `SameSite` dan kebijakan cookie browser. CORS tidak membuat
   cookie terkirim bila browser memutuskan untuk tidak mengirimnya.

> **Catatan:** Kredensial yang dikirim **otomatis** (cookie, autentikasi HTTP) adalah alasan
> utama CORS berkredensial berbahaya bila salah dikonfigurasi: situs lain dapat memicu request atas
> nama pengguna. Token yang disimpan dan ditambahkan JavaScript ke header `Authorization` tidak
> dikirim otomatis, tetapi header itu tetap harus diizinkan eksplisit melalui
> [Access-Control-Allow-Headers](access-control-allow-headers.md).

## Delapan header CORS

| Header | Arah | Tahap | Fungsi singkat |
|---|---|---|---|
| [Access-Control-Request-Method](access-control-request-method.md) | Request (dikirim browser) | Preflight | Method yang akan dipakai request sebenarnya |
| [Access-Control-Request-Headers](access-control-request-headers.md) | Request (dikirim browser) | Preflight | Header non-safelisted yang akan dipakai |
| [Access-Control-Allow-Origin](access-control-allow-origin.md) | Response | Preflight dan sebenarnya | Origin yang boleh membaca response |
| [Access-Control-Allow-Credentials](access-control-allow-credentials.md) | Response | Preflight dan sebenarnya | Izin untuk request berkredensial |
| [Access-Control-Allow-Methods](access-control-allow-methods.md) | Response | Preflight | Method yang diizinkan |
| [Access-Control-Allow-Headers](access-control-allow-headers.md) | Response | Preflight | Header request yang diizinkan |
| [Access-Control-Max-Age](access-control-max-age.md) | Response | Preflight | Lama hasil preflight boleh disimpan |
| [Access-Control-Expose-Headers](access-control-expose-headers.md) | Response | Sebenarnya | Header response yang boleh dibaca JavaScript |

Dua header pendamping yang tidak berawalan `Access-Control-`: [Origin](../request-headers/origin.md)
(dibandingkan dengan allowlist) dan [Vary](../caching-headers/vary.md) (wajib dipertimbangkan bila
jawaban CORS berbeda per origin).

## Browser, Android native, dan WebView

| Aspek | Browser | Android native (`HttpURLConnection`, library HTTP) | Android WebView |
|---|---|---|---|
| Menerapkan SOP dan CORS | Ya | **Tidak** | Ya, untuk JavaScript di halaman web |
| Header `Origin` | Ditambahkan otomatis sesuai Fetch Standard | Tidak ada, kecuali kode aplikasi menambahkannya (nilainya bebas) | Ditambahkan otomatis untuk request dari JavaScript |
| Preflight `OPTIONS` | Dikirim otomatis | Tidak pernah | Dikirim otomatis |
| Membaca header response | Hanya yang safelisted dan yang diekspos | Semua header | Untuk JavaScript: hanya yang safelisted dan yang diekspos |
| Arti CORS bagi keamanan | Mencegah situs lain membaca data pengguna melalui browser | Tidak ada perlindungan; server wajib autentikasi dan otorisasi | Sama seperti browser bagi konten web, tetapi aplikasi host memiliki jalur lain (intersepsi request, jembatan JavaScript) |

```mermaid
flowchart LR
  subgraph BR["Browser atau WebView"]
    JS["JavaScript halaman"] --> CK["Fetch + pemeriksaan CORS"]
  end
  NA["Aplikasi Android native<br/>(HTTP client)"]
  SK["Skrip atau alat lain"]
  CK --> API["API perpustakaan"]
  NA --> API
  SK --> API
  API --> AZ["Autentikasi + otorisasi di server<br/>(berlaku untuk semua client)"]
```

Hal-hal yang perlu diperhatikan pada WebView:

- **Konten lokal dan origin `null`.** Halaman yang dimuat dari `file:` umumnya memiliki origin opaque,
  sehingga request ke API membawa `Origin: null`. Mengizinkan `null` di server bukan solusi yang aman
  (lihat bagian kesalahan konfigurasi). Android menganjurkan `WebViewAssetLoader` dari AndroidX Webkit
  agar konten lokal dilayani melalui URL HTTPS — contoh di dokumentasi Android memakai alamat
  `https://appassets.androidplatform.net/assets/index.html` — sehingga konten itu memiliki origin HTTPS
  yang dapat dimasukkan ke allowlist secara spesifik.
- **Pengaturan akses file.** `WebSettings.setAllowFileAccessFromFileURLs()` dan
  `setAllowUniversalAccessFromFileURLs()` sudah **deprecated sejak API level 30**. Dokumentasi
  `setAllowUniversalAccessFromFileURLs()` menyatakan pengaturan itu tidak aman dan mengarahkan ke
  `WebViewAssetLoader`.
- **Jembatan native tidak dilindungi CORS.** Menurut panduan risiko Android,
  `addJavascriptInterface` menyuntikkan objek Java ke **setiap frame** WebView, termasuk iframe,
  dan aplikasi tidak memiliki mekanisme untuk memverifikasi origin frame pemanggil. CORS mengatur
  pembacaan response HTTP, bukan akses ke objek yang disuntikkan aplikasi.

## Merancang kebijakan CORS yang aman

```mermaid
flowchart TD
  Q1{"Apakah API dipanggil JavaScript<br/>dari origin lain?"} -->|Tidak| N1["Jangan kirim header CORS<br/>(SOP tetap melindungi)"]
  Q1 -->|Ya| Q2{"Apakah response bergantung<br/>pada identitas pengguna?"}
  Q2 -->|Tidak, data publik| P1["Access-Control-Allow-Origin: *<br/>tanpa kredensial"]
  Q2 -->|Ya| Q3{"Bagaimana kredensial dikirim?"}
  Q3 -->|Cookie, otomatis| C1["Allowlist origin persis<br/>+ Allow-Credentials: true + Vary: Origin<br/>+ SameSite + perlindungan CSRF"]
  Q3 -->|Header Authorization| C2["Allowlist origin persis<br/>+ Allow-Headers: Authorization<br/>+ Vary: Origin"]
```

Konfigurasi konseptual untuk `api.perpustakaan.example` (bukan sintaks produk tertentu):

```yaml
cors:
  allowed_origins:              # dibandingkan persis: scheme + host + port
    - https://perpustakaan.example
    - https://admin.perpustakaan.example
  allowed_methods: [GET, POST, PATCH, DELETE]
  allowed_headers: [Authorization, Content-Type, Idempotency-Key]
  exposed_headers: [ETag, Location, Retry-After]
  allow_credentials: false      # true hanya bila memakai cookie lintas origin
  max_age_seconds: 600
  vary_origin: true
```

Logika pemilihan header yang aman cukup sederhana — pencocokan persis terhadap himpunan origin, tanpa
pencocokan awalan, akhiran, atau regex:

```ts
const ALLOWED_ORIGINS = new Set([
  "https://perpustakaan.example",
  "https://admin.perpustakaan.example",
]);

function corsHeaders(origin: string | undefined): Record<string, string> {
  const headers: Record<string, string> = { Vary: "Origin" };
  if (origin !== undefined && ALLOWED_ORIGINS.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}
```

## Kesalahan konfigurasi yang umum

| Pola konfigurasi | Mengapa berisiko | Perbaikan |
|---|---|---|
| Memantulkan nilai `Origin` apa pun ke `Access-Control-Allow-Origin` | Setara mengizinkan semua origin; sangat berbahaya bila disertai `Allow-Credentials: true` | Allowlist origin yang dibandingkan persis |
| Mengizinkan origin `null` | MDN menganjurkan nilai ini dihindari: dokumen ber-sandbox dan skema seperti `data:`/`file:` diserialisasi `null`, sehingga pihak mana pun dapat membuat dokumen ber-origin `null` | Jangan izinkan; layani konten lokal WebView dengan `WebViewAssetLoader` |
| Pencocokan awalan, akhiran, atau regex tanpa jangkar | Domain yang mirip ikut lolos | Bandingkan string origin secara utuh |
| Mengizinkan origin `http://` untuk API berkredensial | Konten dari origin tak terenkripsi dapat dimodifikasi di jaringan | Hanya origin HTTPS |
| Mengizinkan semua subdomain | Satu subdomain yang lemah (misalnya menampung konten pengguna) membuka akses | Sebutkan subdomain yang dibutuhkan |
| Tidak mengirim `Vary: Origin` saat jawaban dinamis | Cache dapat menyajikan header CORS milik origin lain | Kirim `Vary: Origin` |
| Menangani `OPTIONS` di handler yang menjalankan logika bisnis | Preflight dapat menimbulkan efek samping | Middleware preflight khusus tanpa efek samping |
| Menganggap CORS sebagai kontrol akses | Client non-browser tidak terikat CORS | Autentikasi dan otorisasi di server untuk setiap request |

## Hubungan dengan OWASP API Security Top 10

OWASP API Security Top 10 (2023) memasukkan kebijakan CORS yang tidak ada atau salah diatur sebagai
salah satu bentuk [API8:2023 — Security Misconfiguration](../../api-security/07-owasp-api-security/API8-security-misconfiguration.md).
Dampaknya dirasakan **pengguna browser** (data mereka dapat dibaca situs lain). CORS yang benar tidak
memperbaiki masalah otorisasi seperti BOLA, dan CORS yang longgar tidak dengan sendirinya berarti API
memiliki masalah otorisasi.

## Pertimbangan keamanan

- CORS adalah **izin baca untuk browser**, bukan pagar di depan API.
- Kebijakan CORS sebaiknya ditulis eksplisit di satu tempat (gateway atau middleware) dan diuji sebagai
  bagian dari konfigurasi, bukan disalin per endpoint.
- API yang hanya dipakai aplikasi native atau antarlayanan tidak membutuhkan header CORS sama sekali.
- Kombinasi cookie lintas origin + CORS berkredensial membutuhkan perlindungan CSRF tambahan.

## Kesalahan pemahaman umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "CORS melindungi API dari akses tidak sah." | CORS melindungi pengguna browser dari situs lain; aplikasi native dan skrip tidak terikat CORS. |
| "Error CORS berarti request tidak sampai ke server." | Pada simple request, request sudah diproses; browser hanya menahan response dari JavaScript. |
| "`Access-Control-Allow-Origin: *` selalu berbahaya." | Wajar untuk data publik tanpa kredensial; browser menolak `*` untuk request berkredensial. |
| "Error CORS dapat diperbaiki dengan menambah header di request client." | Header `Access-Control-Allow-*` adalah response header; hanya server yang dapat memberikannya. |
| "Aplikasi Android perlu konfigurasi CORS." | Hanya bila konten web di WebView memanggil API lintas origin; HTTP client native tidak memeriksa CORS. |
| "Preflight adalah pemeriksaan keamanan oleh server." | Preflight adalah pertanyaan browser; server tetap wajib mengotorisasi request sebenarnya. |

## Poin kunci

> **Poin kunci:**
> - Origin = scheme + host + port; same-site ≠ same-origin.
> - SOP membatasi **pembacaan** lintas origin; CORS adalah cara server melonggarkannya secara terkendali.
> - `application/json` dan `Authorization` memicu preflight; preflight tidak membawa kredensial.
> - Request berkredensial menuntut origin eksplisit, `Allow-Credentials: true`, dan `Vary: Origin`.
> - CORS ditegakkan browser dan WebView, **bukan** oleh aplikasi Android native — otorisasi tetap di server.

## Pertanyaan evaluasi

1. Mengapa `https://perpustakaan.example` dan `https://api.perpustakaan.example` disebut same-site
   tetapi cross-origin? Konsep mana yang dipakai SOP dan mana yang dipakai cookie `SameSite`?
2. Sebuah form di situs lain mengirim `POST` ke API Anda. Apakah SOP mencegahnya? Mekanisme apa yang tepat?
3. Mengapa request `PATCH` dengan body JSON memicu preflight, sedangkan `GET` sederhana tidak?
4. Jelaskan empat syarat agar response request berkredensial dapat dibaca JavaScript lintas origin.
5. Tim Android memuat halaman bantuan dari `file:` di WebView dan meminta backend mengizinkan origin
   `null`. Apa jawaban dan alternatif Anda?
6. Mengapa kebijakan CORS yang benar tidak mencegah aplikasi lain memanggil API Anda?

```quiz
id: http-cors-q01
type: http
level: menengah
question: "Browser mengirim preflight untuk PATCH dengan header Authorization dan Content-Type: application/json dari https://perpustakaan.example. Server menjawab seperti di bawah. Apa yang terjadi selanjutnya?"
code: |
  HTTP/1.1 204 No Content
  Access-Control-Allow-Origin: https://perpustakaan.example
  Access-Control-Allow-Methods: GET, POST, PATCH
  Access-Control-Allow-Headers: *
  Vary: Origin
lang: http
options:
  - text: "Browser membatalkan request sebenarnya karena Authorization tidak disebut eksplisit."
    correct: true
    why: "Fetch Standard menetapkan Authorization sebagai CORS non-wildcard request-header name: wildcard `*` tidak mencakupnya, sehingga header itu harus disebut eksplisit."
  - text: "Request PATCH dikirim karena `*` mengizinkan semua header."
    why: "Wildcard mencakup header lain, tetapi tidak pernah mencakup Authorization."
  - text: "Request PATCH dikirim tanpa header Authorization."
    why: "Browser tidak membuang header secara diam-diam; preflight yang gagal membuat request sebenarnya tidak dikirim."
  - text: "Browser mengulang preflight dengan credentials: include."
    why: "Preflight tidak pernah membawa kredensial dan tidak diulang otomatis dengan mode berbeda."
explanation: "Sebutkan header yang dibutuhkan secara eksplisit, misalnya `Access-Control-Allow-Headers: Authorization, Content-Type`."
```

```quiz
id: http-cors-q02
type: truefalse
level: dasar
statement: "Bila kebijakan CORS API hanya mengizinkan https://perpustakaan.example, maka aplikasi Android buatan pihak lain tidak dapat memanggil API tersebut."
answer: false
explanation: "CORS ditegakkan oleh browser dan WebView. HTTP client native tidak memeriksa header CORS, dan nilai Origin dari client non-browser dapat diisi bebas. Pembatasan akses harus dilakukan dengan autentikasi dan otorisasi di server."
```

```quiz
id: http-cors-q03
type: matching
level: dasar
question: "Cocokkan header CORS dengan fungsinya."
pairs:
  - left: "Access-Control-Request-Method"
    right: "Dikirim browser pada preflight: method yang akan dipakai"
  - left: "Access-Control-Allow-Origin"
    right: "Origin yang boleh membaca response"
  - left: "Access-Control-Expose-Headers"
    right: "Header response yang boleh dibaca JavaScript"
  - left: "Access-Control-Max-Age"
    right: "Lama hasil preflight boleh disimpan"
explanation: "Header `Access-Control-Request-*` adalah pertanyaan browser pada preflight; header `Access-Control-Allow-*`, `Expose-Headers`, dan `Max-Age` adalah jawaban server."
```

```quiz
id: http-cors-q04
type: case
level: lanjut
question: "Solusi mana yang paling tepat?"
scenario: "Aplikasi Android Perpustakaan Nusantara menampilkan halaman bantuan HTML yang disimpan di dalam aplikasi dan dimuat ke WebView dari file:. Halaman itu memanggil https://api.perpustakaan.example/v1/faq dengan fetch(), tetapi gagal karena CORS. Seorang pengembang mengusulkan agar backend menambahkan Access-Control-Allow-Origin: null."
options:
  - text: "Memuat konten lokal melalui WebViewAssetLoader sehingga halaman memiliki origin HTTPS, lalu menambahkan origin itu ke allowlist secara persis."
    correct: true
    why: "Konten lokal mendapat origin yang spesifik dan dapat diverifikasi, dan server tidak perlu mengizinkan `null`."
  - text: "Menambahkan Access-Control-Allow-Origin: null di server."
    why: "Origin `null` dimiliki banyak konteks (dokumen ber-sandbox, `data:`, `file:`) yang dapat dibuat pihak lain; MDN menganjurkan nilai ini dihindari."
  - text: "Mengaktifkan setAllowUniversalAccessFromFileURLs(true)."
    why: "Pengaturan itu deprecated sejak API level 30 dan didokumentasikan tidak aman; dokumentasi mengarahkan ke WebViewAssetLoader."
  - text: "Memantulkan nilai Origin apa pun yang dikirim client."
    why: "Itu setara mengizinkan semua origin dan menghapus manfaat kebijakan CORS."
explanation: "Selesaikan masalah origin di sisi client (origin yang jelas) daripada melonggarkan kebijakan server."
```

## Referensi

- WHATWG Fetch Standard (Living Standard) — CORS protocol: https://fetch.spec.whatwg.org/#http-cors-protocol
- WHATWG Fetch Standard — CORS-safelisted request-header: https://fetch.spec.whatwg.org/#cors-safelisted-request-header
- WHATWG URL Standard — origin: https://url.spec.whatwg.org/#concept-url-origin
- MDN Web Docs — Cross-Origin Resource Sharing (CORS): https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS
- MDN Web Docs — Same-origin policy: https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy
- MDN Web Docs — Access-Control-Allow-Origin: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Origin
- Android Developers — Load in-app content (`WebViewAssetLoader`): https://developer.android.com/develop/ui/views/layout/webapps/load-local-content
- Android Developers — WebSettings: https://developer.android.com/reference/android/webkit/WebSettings
- Android Developers — Insecure WebView native bridges: https://developer.android.com/privacy-and-security/risks/insecure-webview-native-bridges
- OWASP API Security Top 10 (2023) — API8:2023 Security Misconfiguration: https://api-security.owasp.org/editions/2023/en/0xa8-security-misconfiguration/
- OWASP HTML5 Security Cheat Sheet (bagian Cross Origin Resource Sharing): https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html

Terakhir diverifikasi: 2026-12-24.
