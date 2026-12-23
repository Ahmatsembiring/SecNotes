---
header: Accept
description: "Request header yang menyatakan media type yang dapat diterima client untuk response, lengkap dengan bobot preferensi `q`. Server memakainya untuk negosiasi konten proaktif."
kinds: [request]
example: "Accept: application/json"
relevance:
  web: sedang
  android: sedang
  webview: rendah
lifecycle: standard
spec:
  - label: "RFC 9110 §12.5.1 — Accept"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-12.5.1"
  - label: "RFC 9110 §12.4.2 — Quality Values"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-12.4.2"
  - label: "MDN: Accept"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept"
related:
  - api-security/03-http-request/03-parameter-body-dan-content-negotiation.md
---

# Accept

| Atribut | Nilai |
|---|---|
| Nama header | `Accept` |
| Jenis | Request header (negosiasi konten) |
| Pengirim | Browser/WebView (otomatis), JavaScript, aplikasi native |
| Pemroses | Server asal atau framework yang melakukan negosiasi konten |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §12.5.1: `Accept` dipakai user agent untuk menyatakan **media type response** yang
dapat diterimanya, dengan bobot preferensi.

## Fungsi utama

Memungkinkan satu URL menyajikan beberapa format — misalnya laporan peminjaman dalam JSON
atau CSV — dan membiarkan server memilih format terbaik untuk client.

## Mengapa header ini ada

Client memiliki kemampuan berbeda. Browser menampilkan HTML; aplikasi Android mem-parse JSON.
Tanpa negosiasi, server harus menyediakan URL terpisah untuk setiap format.

## Sintaks

```text
Accept: <media-range>[;q=<bobot>], <media-range>[;q=<bobot>], ...
```

`<media-range>` dapat berupa `type/subtype`, `type/*`, atau `*/*`.

## Contoh nilai yang valid

```http
Accept: application/json
Accept: application/json, text/csv;q=0.5
Accept: application/problem+json, application/json;q=0.9
Accept: */*
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `application/json` | Hanya JSON |
| `text/csv;q=0.5` | CSV diterima dengan preferensi lebih rendah |
| `q=<0–1>` | Bobot preferensi; tanpa `q` berarti 1; `q=0` berarti **tidak** dapat diterima |
| `*/*` | Format apa pun dapat diterima |

## Mekanisme internal

1. Server membaca daftar media range dan bobotnya.
2. Server memilih representation tersedia dengan bobot tertinggi.
3. Bila tidak ada yang cocok, RFC 9110 mengizinkan dua pilihan: menjawab `406 Not Acceptable`
   atau **mengabaikan** `Accept` dan mengirim format bawaan.
4. Bila representation dipilih berdasarkan `Accept`, response sebaiknya menyertakan
   `Vary: Accept` agar cache tidak menyajikan format yang salah.

## Hubungan dengan header lain

- **`Content-Type`** (response) — format yang **benar-benar** dikirim server.
- **`Vary`** — memberi tahu cache bahwa response bergantung pada `Accept`.
- **`406 Not Acceptable`** — hasil bila tidak ada format yang cocok.
- **CORS** — `Accept` termasuk *CORS-safelisted request-header* selama nilainya memenuhi
  batasan Fetch Standard, sehingga tidak memicu preflight dengan sendirinya.

## Relevansi keamanan

`Accept` tidak boleh menentukan `Content-Type` secara mentah. Server yang "memantulkan" nilai
`Accept` ke `Content-Type` dapat membuat data JSON berisi input pengguna dikirim sebagai
`text/html` dan ditafsirkan browser sebagai halaman.

## Konsekuensi salah konfigurasi

- Cache menyajikan CSV kepada client yang meminta JSON karena `Vary: Accept` tidak ada.
- Endpoint JSON dapat diminta sebagai HTML, membuka peluang XSS bila data berisi input pengguna.

## Rekomendasi konfigurasi defensif

- Pilih format dari **daftar yang didukung** saja; tetapkan `Content-Type` dari pilihan server.
- Tambahkan `Vary: Accept` bila melakukan negosiasi.
- Sertakan `X-Content-Type-Options: nosniff` agar browser tidak menebak tipe konten.

## Relevansi untuk website

Browser mengirim `Accept` yang luas untuk navigasi. Untuk `fetch()` ke API, tetapkan
`Accept: application/json` secara eksplisit.

## Relevansi untuk Android native

Tetapkan `Accept` sesuai format yang dapat di-parse aplikasi, lalu periksa `Content-Type`
response sebelum mem-parse.

## Relevansi untuk WebView

Mesin WebView mengatur `Accept` untuk navigasi dan sub-resource; aplikasi jarang perlu mengubahnya.

## Referensi resmi

- RFC 9110 §12.5.1 — Accept: https://www.rfc-editor.org/rfc/rfc9110.html#section-12.5.1
- RFC 9110 §12.5.5 — Vary: https://www.rfc-editor.org/rfc/rfc9110.html#section-12.5.5
- Fetch Standard — CORS-safelisted request-header: https://fetch.spec.whatwg.org/#cors-safelisted-request-header
- MDN Web Docs — Accept: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept

Terakhir diverifikasi: 2026-12-23.
