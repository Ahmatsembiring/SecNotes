---
header: Access-Control-Allow-Headers
description: "Response header CORS pada response preflight yang menyatakan header request mana yang boleh dipakai request lintas origin sebenarnya. Wildcard `*` tidak pernah mencakup Authorization."
kinds: [cors, response]
example: "Access-Control-Allow-Headers: Authorization, Content-Type"
relevance:
  web: sedang
  android: tidak relevan
  webview: sedang
lifecycle: standard
spec:
  - label: "Fetch Standard — Access-Control-Allow-Headers"
    url: "https://fetch.spec.whatwg.org/#http-access-control-allow-headers"
  - label: "Fetch Standard — CORS non-wildcard request-header name"
    url: "https://fetch.spec.whatwg.org/#cors-non-wildcard-request-header-name"
  - label: "MDN: Access-Control-Allow-Headers"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Headers"
related:
  - http-reference/authentication-headers/authorization.md
---

# Access-Control-Allow-Headers

| Atribut | Nilai |
|---|---|
| Nama header | `Access-Control-Allow-Headers` (ACAH) |
| Jenis | CORS — response header (preflight) |
| Pengirim | Server API, middleware CORS |
| Pemroses | Browser dan WebView |
| Status | Standar aktif (Fetch Standard) |

## Definisi

ACAH menyatakan **header request** yang didukung untuk request lintas origin, sebagai jawaban atas preflight.

## Fungsi utama

Mengizinkan header di luar daftar *CORS-safelisted* — misalnya `Authorization` atau
`Content-Type: application/json` — pada request lintas origin.

## Mengapa header ini ada

Header khusus dapat memicu perilaku server yang tidak dapat dipicu form HTML biasa. Browser meminta
persetujuan server terlebih dahulu.

## Sintaks

```text
Access-Control-Allow-Headers: <nama-header>, <nama-header>, ...
Access-Control-Allow-Headers: *
```

## Contoh nilai yang valid

```http
Access-Control-Allow-Headers: Authorization, Content-Type
Access-Control-Allow-Headers: Authorization, Content-Type, Idempotency-Key
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| Daftar nama header | Header yang boleh dipakai request sebenarnya |
| `*` | Semua header **kecuali** `Authorization`, dan hanya untuk request tanpa kredensial |

Fetch Standard mendefinisikan `Authorization` sebagai *CORS non-wildcard request-header name*: ia harus
selalu disebut eksplisit.

## Mekanisme internal

Browser mengirim `Access-Control-Request-Headers` berisi header non-safelisted yang akan dipakai;
setiap header itu harus tercantum di ACAH agar request sebenarnya dikirim.

## Hubungan dengan header lain

- **`Access-Control-Request-Headers`** — pertanyaan dari browser.
- **`Authorization`**, **`Content-Type`** — header yang paling sering perlu diizinkan.

## Relevansi keamanan

Daftar yang sempit mengurangi permukaan request lintas origin. Kesalahpahaman bahwa `*` mencakup
`Authorization` sering berujung pada "perbaikan" CORS yang terlalu longgar di tempat lain.

## Konsekuensi salah konfigurasi

- Preflight gagal untuk request ber-`Authorization` karena hanya memakai `*`.
- Mengizinkan header yang dipakai server untuk keputusan internal (misalnya header yang dipercaya dari
  proxy) membuka peluang manipulasi.

## Rekomendasi konfigurasi defensif

Sebutkan header yang dibutuhkan secara eksplisit; jangan izinkan header yang hanya boleh ditetapkan
oleh infrastruktur internal.

## Relevansi untuk website

Sedang.

## Relevansi untuk Android native

Tidak relevan.

## Relevansi untuk WebView

Sedang — berlaku untuk JavaScript di halaman WebView.

## Referensi resmi

- Fetch Standard — Access-Control-Allow-Headers: https://fetch.spec.whatwg.org/#http-access-control-allow-headers
- Fetch Standard — CORS non-wildcard request-header name: https://fetch.spec.whatwg.org/#cors-non-wildcard-request-header-name
- MDN Web Docs — Access-Control-Allow-Headers: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Headers

Terakhir diverifikasi: 2026-12-23.
