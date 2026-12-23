---
header: Authorization
description: "Request header yang membawa kredensial client untuk resource yang diminta, dalam format `<skema> <kredensial>` — misalnya `Bearer` untuk access token OAuth 2.0 atau `Basic` untuk username dan password."
kinds: [auth, request]
example: "Authorization: Bearer mF_9.B5f-4.1JqM"
relevance:
  web: tinggi
  android: tinggi
  webview: sedang
lifecycle: standard
spec:
  - label: "RFC 9110 §11.6.2 — Authorization"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-11.6.2"
  - label: "RFC 6750 §2.1 — Authorization Request Header Field (Bearer)"
    url: "https://www.rfc-editor.org/rfc/rfc6750.html#section-2.1"
  - label: "RFC 7617 — The 'Basic' HTTP Authentication Scheme"
    url: "https://www.rfc-editor.org/rfc/rfc7617.html"
  - label: "Fetch Standard — CORS non-wildcard request-header name"
    url: "https://fetch.spec.whatwg.org/#cors-non-wildcard-request-header-name"
  - label: "MDN: Authorization"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Authorization"
related:
  - api-security/05-authentication/02-cookie-api-key-basic-bearer.md
---

# Authorization

| Atribut | Nilai |
|---|---|
| Nama header | `Authorization` |
| Jenis | Request header — autentikasi |
| Pengirim | Kode JavaScript, aplikasi native, atau browser (untuk skema seperti `Basic` setelah pengguna login) |
| Pemroses | API gateway, middleware autentikasi, resource server |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §11.6.2: `Authorization` memungkinkan user agent **mengautentikasi diri** ke server asal
— biasanya, tetapi tidak harus, setelah menerima `401`. Nilainya berisi **kredensial** untuk
*realm* resource yang diminta.

## Fungsi utama

Membawa bukti identitas pada setiap request ke API: access token, kredensial `Basic`, atau
kredensial skema lain.

## Mengapa header ini ada

HTTP stateless; setiap request ke resource terlindungi perlu membawa kredensial, dengan cara yang
seragam untuk berbagai skema.

## Sintaks

```text
Authorization: <auth-scheme> <credentials>
```

## Contoh nilai yang valid

```http
Authorization: Bearer mF_9.B5f-4.1JqM
Authorization: Basic QWxhZGRpbjpvcGVuIHNlc2FtZQ==
Authorization: DPoP <access-token>
```

(Nilai `Bearer` dan `Basic` di atas adalah contoh dari RFC 6750 dan RFC 7617; `<access-token>`
adalah placeholder.)

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `Bearer <token>` | Access token OAuth 2.0; pemegang token dianggap berhak memakainya |
| `Basic <base64>` | `username:password` yang di-encode Base64 — mudah di-decode siapa pun |
| `DPoP <token>` | Access token yang terikat kunci client; disertai header `DPoP` berisi bukti (RFC 9449) |

## Mekanisme internal

1. Client menambahkan header pada request.
2. Server memvalidasi kredensial: untuk token, memeriksa tanda tangan atau melakukan introspeksi,
   lalu memeriksa masa berlaku, penerbit, audience, dan scope.
3. Bila gagal → `401` dengan `WWW-Authenticate`; bila valid tetapi tidak berhak → `403`.

Autentikasi **bukan** otorisasi: token yang valid hanya menjawab "siapa", sedangkan "boleh atau
tidak mengakses objek ini" tetap diputuskan per request di server.

## Hubungan dengan header lain

- **`WWW-Authenticate`** — challenge yang memicu atau menjelaskan penolakan.
- **CORS** — `Authorization` bukan *CORS-safelisted request-header*, sehingga memicu preflight.
  Menurut Fetch Standard, `Authorization` adalah satu-satunya *CORS non-wildcard request-header
  name*: nilai `*` di `Access-Control-Allow-Headers` **tidak** mencakupnya, sehingga harus
  disebut eksplisit.
- **Redirect di browser** — Fetch Standard menghapus `Authorization` dari request ketika redirect
  berpindah ke origin lain.
- **Cache** — cache bersama tidak boleh memakai ulang response untuk request ber-`Authorization`
  kecuali diizinkan eksplisit (RFC 9111 §3.5).

## Relevansi keamanan

- Token `Bearer` dapat dipakai **siapa pun** yang memegangnya: kebocoran melalui log, URL, atau
  penyimpanan yang tidak aman setara dengan kebocoran sesi.
- RFC 6750 §2.3 menyatakan pengiriman token melalui parameter query URI tidak boleh dipakai
  (SHOULD NOT) kecuali tidak ada alternatif, karena URL mudah tercatat dan bocor.
- `Basic` tanpa TLS membuka password dalam bentuk yang mudah di-decode.

## Konsekuensi salah konfigurasi

- Header `Authorization` tercatat utuh di log akses atau alat monitoring.
- Validasi token tidak memeriksa audience sehingga token untuk layanan lain diterima.
- `Access-Control-Allow-Headers: *` diharapkan mencakup `Authorization`, lalu preflight gagal —
  dan pengembang "memperbaikinya" dengan konfigurasi CORS yang terlalu longgar.

## Rekomendasi konfigurasi defensif

- Kirim hanya melalui HTTPS; jangan pernah di URL.
- Masking header ini di log, proxy, dan alat APM.
- Validasi token lengkap: tanda tangan, `exp`, `iss`, `aud`, scope.
- Gunakan access token berumur pendek; pertimbangkan token terikat pengirim (DPoP/mTLS) untuk
  risiko tinggi.

## Relevansi untuk website

Aplikasi web yang memakai token harus menyimpannya dengan cara yang membatasi dampak XSS; banyak
arsitektur web memilih sesi cookie `HttpOnly` atau pola *backend-for-frontend* agar token tidak
tersedia bagi JavaScript.

## Relevansi untuk Android native

Pola paling umum: interceptor HTTP menambahkan `Authorization: Bearer ...` hanya untuk host API
milik sendiri. Simpan refresh token dengan perlindungan berbasis Android Keystore. Karena
`HttpURLConnection` dapat mengikuti redirect ke origin lain, pertimbangkan menonaktifkan pengikutan
otomatis untuk request berkredensial atau memverifikasi host tujuan.

## Relevansi untuk WebView

Dokumentasi `WebView.loadUrl(url, additionalHttpHeaders)` tidak menyatakan bahwa header tambahan
ikut pada sub-resource atau navigasi berikutnya, dan WebView dapat menimpa sebagian header. Menyuntik
token `Bearer` lewat cara ini rapuh dan berisiko mengirim token ke URL yang tidak diharapkan; lebih
aman memakai sesi khusus web untuk konten WebView. Challenge autentikasi HTTP di WebView ditangani
`WebViewClient.onReceivedHttpAuthRequest`, yang secara bawaan **membatalkan** request.

## Referensi resmi

- RFC 9110 §11.6.2 — Authorization: https://www.rfc-editor.org/rfc/rfc9110.html#section-11.6.2
- RFC 6750 — Bearer Token Usage (§2.1, §2.3): https://www.rfc-editor.org/rfc/rfc6750.html
- RFC 7617 — Basic Authentication: https://www.rfc-editor.org/rfc/rfc7617.html
- RFC 9449 — DPoP: https://www.rfc-editor.org/rfc/rfc9449.html
- RFC 9111 §3.5 — Storing Responses to Authenticated Requests: https://www.rfc-editor.org/rfc/rfc9111.html#section-3.5
- Fetch Standard — CORS non-wildcard request-header name: https://fetch.spec.whatwg.org/#cors-non-wildcard-request-header-name
- Android Developers — WebView: https://developer.android.com/reference/android/webkit/WebView
- MDN Web Docs — Authorization: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Authorization

Terakhir diverifikasi: 2026-12-23.
