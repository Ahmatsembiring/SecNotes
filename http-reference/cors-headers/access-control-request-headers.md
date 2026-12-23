---
header: Access-Control-Request-Headers
description: "Request header yang dikirim browser pada preflight CORS berisi daftar header non-safelisted yang akan dipakai request lintas origin sebenarnya, misalnya authorization dan content-type."
kinds: [cors, request]
example: "Access-Control-Request-Headers: authorization, content-type"
relevance:
  web: sedang
  android: tidak relevan
  webview: sedang
lifecycle: standard
spec:
  - label: "Fetch Standard — Access-Control-Request-Headers"
    url: "https://fetch.spec.whatwg.org/#http-access-control-request-headers"
  - label: "MDN: Access-Control-Request-Headers"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Request-Headers"
---

# Access-Control-Request-Headers

| Atribut | Nilai |
|---|---|
| Nama header | `Access-Control-Request-Headers` (ACRH) |
| Jenis | CORS — request header (preflight `OPTIONS`) |
| Pengirim | Browser dan WebView (otomatis; *forbidden request-header*) |
| Pemroses | Server API, middleware CORS |
| Status | Standar aktif (Fetch Standard) |

## Definisi

ACRH menyatakan **header request** yang akan dipakai request CORS sebenarnya dan tidak termasuk
*CORS-safelisted request-header*.

## Fungsi utama

Memungkinkan server menyetujui atau menolak header khusus (misalnya `Authorization`) sebelum request
sebenarnya dikirim.

## Mengapa header ini ada

Header khusus dapat memicu perilaku server yang tidak dapat dipicu form HTML biasa, sehingga browser
meminta persetujuan terlebih dahulu.

## Sintaks

```text
Access-Control-Request-Headers: <nama-header>, <nama-header>, ...
```

## Contoh nilai yang valid

```http
Access-Control-Request-Headers: authorization, content-type
Access-Control-Request-Headers: content-type, idempotency-key
```

## Penjelasan setiap nilai

Daftar nama header (umumnya ditulis huruf kecil) yang akan dikirim request sebenarnya. `Content-Type`
muncul di sini bila nilainya bukan salah satu dari tiga nilai safelisted (misalnya `application/json`).

## Mekanisme internal

Setiap nama di ACRH harus tercantum di `Access-Control-Allow-Headers` response preflight; bila tidak,
browser membatalkan request sebenarnya.

## Hubungan dengan header lain

- **`Access-Control-Allow-Headers`** — jawaban server.
- **`Access-Control-Request-Method`** — pertanyaan pendamping tentang method.

## Relevansi keamanan

Daftar ini adalah petunjuk header apa yang akan dikirim; server tidak boleh menganggap header yang
disetujui sebagai tepercaya — nilainya tetap input client.

## Konsekuensi salah konfigurasi

Server yang menyetujui semua header yang diminta (memantulkan ACRH ke ACAH) melemahkan tujuan preflight.

## Rekomendasi konfigurasi defensif

Bandingkan dengan allowlist header yang didukung; jangan memantulkan daftar yang diminta.

## Relevansi untuk website

Sedang.

## Relevansi untuk Android native

Tidak relevan.

## Relevansi untuk WebView

Sedang — dikirim otomatis untuk request lintas origin dari halaman di WebView.

## Referensi resmi

- Fetch Standard — Access-Control-Request-Headers: https://fetch.spec.whatwg.org/#http-access-control-request-headers
- MDN Web Docs — Access-Control-Request-Headers: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Request-Headers

Terakhir diverifikasi: 2026-12-23.
