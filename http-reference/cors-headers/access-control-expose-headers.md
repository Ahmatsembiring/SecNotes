---
header: Access-Control-Expose-Headers
description: "Response header CORS yang menyatakan header response mana — selain header CORS-safelisted — yang boleh dibaca JavaScript di origin pemanggil, misalnya ETag atau Location."
kinds: [cors, response]
example: "Access-Control-Expose-Headers: ETag, Location, Retry-After"
relevance:
  web: sedang
  android: tidak relevan
  webview: sedang
lifecycle: standard
spec:
  - label: "Fetch Standard — Access-Control-Expose-Headers"
    url: "https://fetch.spec.whatwg.org/#http-access-control-expose-headers"
  - label: "MDN: Access-Control-Expose-Headers"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Expose-Headers"
related:
  - http-reference/caching-headers/etag.md
---

# Access-Control-Expose-Headers

| Atribut | Nilai |
|---|---|
| Nama header | `Access-Control-Expose-Headers` (ACEH) |
| Jenis | CORS — response header (response sebenarnya) |
| Pengirim | Server API, middleware CORS |
| Pemroses | Browser dan WebView |
| Status | Standar aktif (Fetch Standard) |

## Definisi

ACEH menyatakan header response mana yang boleh **dibaca** kode dari origin pemanggil, di luar daftar
*CORS-safelisted response-header name*.

## Fungsi utama

Membuat header seperti `ETag`, `Location`, atau `Retry-After` dapat dibaca `fetch()` lintas origin.

## Mengapa header ini ada

Header response dapat berisi informasi internal. Secara bawaan, Fetch Standard hanya membuka
header yang dianggap aman: `Cache-Control`, `Content-Language`, `Content-Length`, `Content-Type`,
`Expires`, `Last-Modified`, dan `Pragma`. Header lain harus diekspos secara eksplisit.

## Sintaks

```text
Access-Control-Expose-Headers: <nama-header>, <nama-header>, ...
Access-Control-Expose-Headers: *
```

## Contoh nilai yang valid

```http
Access-Control-Expose-Headers: ETag, Location, Retry-After
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| Daftar nama header | Header yang boleh dibaca JavaScript |
| `*` | Semua header — hanya untuk request tanpa kredensial |

`Set-Cookie` tidak pernah dapat dibaca JavaScript, karena termasuk *forbidden response-header name*.

## Mekanisme internal

Browser menyaring header response sebelum menyerahkannya ke JavaScript: hanya header safelisted dan
header di ACEH yang terlihat melalui `response.headers`.

## Hubungan dengan header lain

- **`ETag`** — perlu diekspos agar frontend lintas origin dapat memakai `If-Match`.
- **`Location`** — perlu diekspos agar frontend membaca URI resource baru setelah `201`.
- **`Retry-After`** — perlu diekspos agar frontend dapat menghormati jeda setelah `429`/`503`.

## Relevansi keamanan

Ekspos hanya header yang dibutuhkan frontend; header yang memuat detail infrastruktur tidak perlu dibuka.

## Konsekuensi salah konfigurasi

- Header yang dibutuhkan tidak diekspos → frontend "tidak melihat" `ETag` atau `Location` dan logika gagal.
- `*` pada API yang juga memuat header internal → informasi terbuka bagi origin lain yang diizinkan.

## Rekomendasi konfigurasi defensif

Daftar eksplisit dan minimal, ditinjau bersama kontrak API.

## Relevansi untuk website

Sedang.

## Relevansi untuk Android native

Tidak relevan: aplikasi native dapat membaca semua header response.

## Relevansi untuk WebView

Sedang — berlaku untuk JavaScript di halaman WebView.

## Referensi resmi

- Fetch Standard — Access-Control-Expose-Headers: https://fetch.spec.whatwg.org/#http-access-control-expose-headers
- MDN Web Docs — Access-Control-Expose-Headers: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Expose-Headers

Terakhir diverifikasi: 2026-12-23.
