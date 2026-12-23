---
description: "Membedah HTTP response baris demi baris: status line, lima kelas status code, response header, representation header, dan body — serta perbedaan cara browser dan aplikasi Android memproses response."
related:
  - http-reference/status-codes/INDEX.md
  - http-reference/response-headers/INDEX.md
---

# Anatomi HTTP Response

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menguraikan
> bagian-bagian HTTP response, (2) menjelaskan makna lima kelas status code, (3)
> membedakan response header, representation header, dan security header, serta (4)
> menjelaskan mengapa status code saja tidak cukup untuk menilai keamanan sebuah API.

> **Prasyarat:** [Modul 03 — HTTP Request](../03-http-request/01-anatomi-http-request.md).

## Struktur response

Response HTTP/1.1 memiliki struktur yang sejajar dengan request:

1. **Status line** — versi protokol, **status code** tiga digit, dan *reason phrase* opsional.
2. **Header fields** — metadata response dan representation.
3. **Baris kosong** — akhir bagian header.
4. **Body** (opsional) — representation yang dikirim, misalnya JSON.

## Contoh response, baris demi baris

Response untuk request peminjaman dari artikel sebelumnya (`POST /v1/loans`):

```http
HTTP/1.1 201 Created
Date: Wed, 23 Dec 2026 03:15:42 GMT
Content-Type: application/json; charset=utf-8
Content-Length: 104
Location: /v1/loans/L-7f3c
Cache-Control: no-store
X-Content-Type-Options: nosniff
Strict-Transport-Security: max-age=63072000; includeSubDomains

{"loanId":"L-7f3c","bookId":"B-2041","borrowedAt":"2026-12-23","dueDate":"2027-01-06","status":"active"}
```

| Baris | Bagian | Arti | Catatan keamanan / desain |
|---|---|---|---|
| `HTTP/1.1 201 Created` | Status line | Request berhasil dan resource baru dibuat | Kode yang tepat membantu client bertindak benar; `200` juga sah tetapi kurang spesifik. |
| `Date` | Header | Waktu response dibuat (format HTTP-date, selalu GMT) | Dipakai cache untuk menghitung umur response. |
| `Content-Type` | Representation header | Format body | Wajib akurat; mencegah browser menebak tipe konten. |
| `Content-Length` | Header | Panjang body dalam byte | Dihitung otomatis oleh server. |
| `Location` | Header | URI resource yang baru dibuat | RFC 9110: response `201` biasanya menunjuk resource utama yang dibuat melalui `Location`. |
| `Cache-Control: no-store` | Header | Response tidak boleh disimpan cache mana pun | Tepat untuk data pribadi pinjaman. |
| `X-Content-Type-Options: nosniff` | Security header | Melarang browser menebak tipe konten | Relevan bila response mungkin dibuka di browser. |
| `Strict-Transport-Security` | Security header | Browser wajib memakai HTTPS ke domain ini | Hanya berlaku di browser dan hanya bila diterima melalui HTTPS. |
| *(baris kosong)* | Pemisah | Akhir header | — |
| Body JSON | Body | Representation pinjaman baru | Hanya properti yang boleh dilihat anggota. |

## Status code: lima kelas

Digit pertama status code menentukan **kelas**. Client yang tidak mengenali sebuah kode
spesifik wajib memperlakukannya seperti kode `x00` di kelasnya (RFC 9110 §15) —
misalnya kode `4xx` yang tidak dikenal diperlakukan seperti `400`.

| Kelas | Nama | Makna umum | Contoh |
|---|---|---|---|
| `1xx` | Informational | Response sementara; request masih diproses | `100 Continue`, `101 Switching Protocols`, `103 Early Hints` |
| `2xx` | Successful | Request diterima dan diproses berhasil | `200 OK`, `201 Created`, `202 Accepted`, `204 No Content` |
| `3xx` | Redirection | Client perlu langkah lanjutan, umumnya ke URI lain | `301`, `302`, `303`, `304`, `307`, `308` |
| `4xx` | Client Error | Request bermasalah menurut server | `400`, `401`, `403`, `404`, `409`, `422`, `429` |
| `5xx` | Server Error | Server gagal memproses request yang tampaknya sah | `500`, `502`, `503`, `504` |

> **Analogi:** Status code seperti stempel pada formulir yang dikembalikan loket:
> "DITERIMA", "PINDAH KE LOKET 5", "FORMULIR TIDAK LENGKAP", "LOKET SEDANG GANGGUAN".
> Stempel menyatakan **hasil menurut petugas**, bukan bukti bahwa petugas sudah
> memeriksa semua hal yang seharusnya diperiksa.

### Reason phrase

Teks setelah angka (`Created`, `Not Found`) hanya untuk pembaca manusia. Client tidak
boleh mengambil keputusan berdasarkan teks ini, dan HTTP/2 serta HTTP/3 tidak
mengirimkannya sama sekali. Yang dipakai program adalah **angkanya**.

### Status code saja tidak dapat menyimpulkan kerentanan

Ini prinsip yang dipegang di seluruh materi: **status code adalah ringkasan hasil menurut
server, bukan bukti keamanan atau kerentanan.**

- `200 OK` tidak berarti otorisasi sudah benar. API yang keliru dapat mengembalikan `200`
  dengan data milik orang lain.
- `403 Forbidden` tidak berarti sistem aman. Bisa saja pemeriksaan hanya ada di satu
  endpoint, sementara endpoint lain yang mengakses data yang sama tidak memeriksa.
- `500 Internal Server Error` tidak otomatis berarti ada celah. Bisa jadi bug biasa —
  walaupun tetap perlu diselidiki karena error tak tertangani sering membocorkan detail
  atau menandakan validasi yang lemah.
- Server dapat sengaja menjawab `404` alih-alih `403` untuk menyembunyikan keberadaan
  resource; RFC 9110 mengizinkan hal ini.

Penilaian keamanan selalu memerlukan pemahaman logika otorisasi, data yang dikembalikan,
dan konteks bisnisnya.

## Jenis header dalam response

| Jenis | Fungsi | Contoh |
|---|---|---|
| **Response control / context** | Informasi tentang response atau langkah berikutnya | `Location`, `Retry-After`, `Allow`, `Server`, `Date` |
| **Representation metadata** | Menjelaskan body | `Content-Type`, `Content-Length`, `Content-Encoding`, `Content-Language` |
| **Validator** | Identitas versi representation untuk cache & konkurensi | `ETag`, `Last-Modified` |
| **Caching** | Aturan penyimpanan oleh cache | `Cache-Control`, `Expires`, `Vary` |
| **Authentication challenge** | Meminta client mengautentikasi | `WWW-Authenticate` |
| **State management** | Menyimpan state di client | `Set-Cookie` |
| **Security policy (browser)** | Instruksi keamanan untuk browser | `Strict-Transport-Security`, `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` |
| **CORS** | Izin baca lintas origin bagi browser | `Access-Control-Allow-Origin`, dll. |

Daftar lengkap ada di [HTTP Reference — Response Headers](../../http-reference/response-headers/INDEX.md)
dan [Security Headers](../../http-reference/security-headers/INDEX.md).

### Security header pada response API

Security header kebanyakan adalah **instruksi untuk browser**. Untuk API, relevansinya
bergantung pada siapa client-nya:

| Header | API untuk browser (website) | API hanya untuk Android native |
|---|---|---|
| `Cache-Control: no-store` (data sensitif) | Penting | Penting (HTTP library dan perantara juga menghormatinya) |
| `Content-Type` yang akurat | Penting | Penting |
| `X-Content-Type-Options: nosniff` | Dianjurkan | Tidak berpengaruh pada HTTP library, tetapi tidak merugikan |
| `Strict-Transport-Security` | Dianjurkan | Tidak dipakai HTTP library native; kebijakan HTTPS diatur Network Security Configuration |
| `Content-Security-Policy: frame-ancestors 'none'` | Dianjurkan oleh OWASP REST Security CS untuk response API | Tidak berpengaruh |
| Header CORS | Hanya bila memang dipanggil lintas origin | Tidak berpengaruh |

Jangan menganggap semua security header wajib dipasang di semua API dan semua client.
Pasang header yang memang punya efek pada client Anda, dan pahami alasannya — sambil
ingat bahwa satu API sering dipakai keduanya, sehingga header untuk browser tetap
dibutuhkan.

## Body response

Body membawa representation. Beberapa kondisi tidak boleh punya body: response `204 No
Content`, `304 Not Modified`, dan response untuk request `HEAD`. Untuk error, gunakan format
terstruktur dan konsisten — standar yang dianjurkan adalah **Problem Details (RFC 9457)**,
dibahas di [artikel ketiga modul ini](03-standard-error-response-rfc-9457.md).

Desain body yang aman:

- Bentuk response secara eksplisit (DTO/serializer), jangan mengirim objek database mentah.
- Batasi koleksi dengan paginasi.
- Jangan menyertakan detail internal (nama tabel, *stack trace*, versi pustaka).

## Bagaimana client memproses response

| Perilaku | Browser (fetch/XHR) | Android native (mis. `HttpURLConnection`) | Android WebView |
|---|---|---|---|
| Redirect | Diikuti otomatis secara default (`redirect: "follow"`) | `HttpURLConnection` mengikuti hingga lima redirect dan tidak mengikuti redirect lintas protokol (HTTPS↔HTTP) | Seperti browser untuk navigasi halaman |
| Cookie dari `Set-Cookie` | Disimpan otomatis oleh browser | Tidak disimpan kecuali aplikasi memasang pengelola cookie | Disimpan di cookie store WebView |
| CORS | Browser memblokir JavaScript membaca response lintas origin tanpa izin | Tidak berlaku | Berlaku untuk konten web di dalam WebView |
| Error HTTP (`4xx`/`5xx`) | `fetch()` **tidak** melempar error; periksa `response.ok` | Status dibaca dari kode response; body error dibaca dari error stream | Halaman error ditampilkan seperti browser |
| Cache HTTP | Cache browser menghormati `Cache-Control` | Hanya bila cache HTTP diaktifkan di library | Cache WebView |

Konsekuensi praktisnya: kode client harus **secara eksplisit** memeriksa status code dan
membaca body error, baik di JavaScript maupun di Android.

## Kesalahan pemahaman umum

- **"Selama response `200`, berarti semuanya benar."** `200` dapat menyertai data yang
  seharusnya tidak dikirim.
- **"Reason phrase boleh dipakai untuk logika client."** Gunakan angka status code.
- **"Semua security header wajib di semua API."** Banyak header hanya berefek di browser;
  pilih sesuai client.
- **"`fetch()` gagal bila server mengembalikan `404`."** `fetch()` hanya menolak promise
  untuk kegagalan jaringan; status `4xx`/`5xx` harus diperiksa manual.

## Poin kunci

> **Poin kunci:** Response terdiri dari status line, header, baris kosong, dan body.
> Digit pertama status code menentukan kelas; client yang tidak mengenal kode tertentu
> memakai perilaku `x00`. Status code merangkum hasil menurut server — tidak cukup untuk
> menyimpulkan kerentanan. Security header sebagian besar adalah instruksi bagi browser,
> sehingga relevansinya bergantung pada jenis client.

## Pertanyaan evaluasi

1. Uraikan response contoh di atas: header mana yang representation metadata, mana yang
   kebijakan caching, dan mana yang instruksi keamanan untuk browser?
2. Client menerima status `499` yang tidak dikenalnya. Bagaimana seharusnya client
   memperlakukannya menurut RFC 9110?
3. Berikan dua contoh situasi di mana `200 OK` menyertai masalah keamanan, dan satu contoh
   di mana `403` tidak berarti sistem aman.
4. Mengapa HSTS tidak berpengaruh pada aplikasi Android native yang memakai
   `HttpURLConnection`? Mekanisme apa yang berperan serupa di Android?
5. Mengapa kode JavaScript yang memakai `fetch()` harus memeriksa `response.ok`?

## Referensi

- RFC 9110 — HTTP Semantics, §15 *Status Codes* (termasuk aturan kode tak dikenal) dan §15.3.2 *201 Created*: https://www.rfc-editor.org/rfc/rfc9110.html#section-15
- RFC 9112 — HTTP/1.1, §4 *Status Line*: https://www.rfc-editor.org/rfc/rfc9112.html#section-4
- IANA HTTP Status Code Registry: https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml
- OWASP REST Security Cheat Sheet — *Security Headers* dan *HTTP Return Codes*: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
- Android Developers — `HttpURLConnection`: https://developer.android.com/reference/java/net/HttpURLConnection
- MDN Web Docs — HTTP response status codes: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status

Terakhir diverifikasi: 2026-12-23.
