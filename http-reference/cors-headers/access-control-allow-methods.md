---
header: Access-Control-Allow-Methods
description: "Response header CORS pada response preflight yang menyatakan method mana yang boleh dipakai request lintas origin sebenarnya."
kinds: [cors, response]
example: "Access-Control-Allow-Methods: GET, POST, PATCH"
relevance:
  web: sedang
  android: tidak relevan
  webview: sedang
lifecycle: standard
spec:
  - label: "Fetch Standard — Access-Control-Allow-Methods"
    url: "https://fetch.spec.whatwg.org/#http-access-control-allow-methods"
  - label: "MDN: Access-Control-Allow-Methods"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Methods"
---

# Access-Control-Allow-Methods

| Atribut | Nilai |
|---|---|
| Nama header | `Access-Control-Allow-Methods` (ACAM) |
| Jenis | CORS — response header (preflight) |
| Pengirim | Server API, middleware CORS |
| Pemroses | Browser dan WebView |
| Status | Standar aktif (Fetch Standard) |

## Definisi

ACAM menyatakan **method** yang didukung untuk request lintas origin, sebagai jawaban atas preflight.

## Fungsi utama

Mengizinkan method di luar `GET`, `HEAD`, dan `POST` (misalnya `PATCH`, `DELETE`) untuk dipanggil dari
origin lain.

## Mengapa header ini ada

Method seperti `DELETE` dapat mengubah data. Browser bertanya dulu (preflight) sebelum mengirimnya
lintas origin, dan server menjawab melalui header ini.

## Sintaks

```text
Access-Control-Allow-Methods: <method>, <method>, ...
Access-Control-Allow-Methods: *
```

## Contoh nilai yang valid

```http
Access-Control-Allow-Methods: GET, POST, PATCH
Access-Control-Allow-Methods: *
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| Daftar method | Method yang diizinkan untuk request sebenarnya |
| `*` | Semua method — hanya untuk request **tanpa** kredensial |

## Mekanisme internal

Browser mengirim preflight dengan `Access-Control-Request-Method`; bila method yang diminta tidak
tercantum di ACAM (dan bukan method *CORS-safelisted*), request sebenarnya tidak dikirim.

## Hubungan dengan header lain

- **`Access-Control-Request-Method`** — pertanyaan dari browser.
- **`Allow`** — header berbeda: menyatakan kemampuan resource secara umum, bukan izin CORS.
- **`Access-Control-Max-Age`** — lama jawaban preflight disimpan.

## Relevansi keamanan

ACAM hanya mengatur apa yang boleh dikirim **browser** dari origin lain. Otorisasi method tetap harus
ditegakkan di server untuk setiap request.

## Konsekuensi salah konfigurasi

Mengizinkan method yang tidak dibutuhkan memperluas apa yang dapat dipicu skrip lintas origin bila
konfigurasi ACAO juga longgar.

## Rekomendasi konfigurasi defensif

Cantumkan hanya method yang benar-benar dipakai frontend lintas origin.

## Relevansi untuk website

Sedang.

## Relevansi untuk Android native

Tidak relevan.

## Relevansi untuk WebView

Sedang — berlaku untuk JavaScript di halaman WebView.

## Referensi resmi

- Fetch Standard — Access-Control-Allow-Methods: https://fetch.spec.whatwg.org/#http-access-control-allow-methods
- MDN Web Docs — Access-Control-Allow-Methods: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Methods

Terakhir diverifikasi: 2026-12-23.
