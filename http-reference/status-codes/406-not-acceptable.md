---
status: 406
name: Not Acceptable
description: "Resource target tidak memiliki representation yang dapat diterima client menurut header negosiasi proaktif (seperti `Accept`), dan server tidak bersedia mengirim representation default."
analogy: "Seperti memesan buku dalam huruf Braille di perpustakaan yang hanya punya versi cetak dan audio — petugas menjelaskan format apa saja yang tersedia."
client: "Periksa header `Accept` yang dikirim. Bila client dapat menerima beberapa format, cantumkan semuanya (dengan bobot `q`) agar server dapat memilih."
compare:
  - code: 415
    note: "`415 Unsupported Media Type` menyangkut format **body request** yang dikirim client; `406` menyangkut format **response** yang diminta client."
  - code: 200
    note: "Server juga boleh mengabaikan `Accept` dan mengirim representation default dengan `200`, alih-alih `406`."
spec:
  - label: "RFC 9110 §15.5.7 — 406 Not Acceptable"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.7"
  - label: "RFC 9110 §12 — Content Negotiation"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-12"
  - label: "MDN: 406 Not Acceptable"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/406"
related:
  - http-reference/request-headers/accept.md
---

# 406 Not Acceptable

| Atribut | Nilai |
|---|---|
| Nama resmi | 406 Not Acceptable |
| Kelas | 4xx Client Error |
| Didefinisikan di | RFC 9110 §15.5.7 |
| Heuristically cacheable | Tidak |
| Header pemicu | `Accept`, `Accept-Encoding`, `Accept-Language` (negosiasi proaktif) |

## Definisi

Resource target tidak memiliki representation saat ini yang **dapat diterima** user agent
menurut header negosiasi proaktif di request, dan server **tidak bersedia** memberikan
representation default. Server sebaiknya mengirim content berisi daftar karakteristik
representation yang tersedia agar pengguna atau user agent dapat memilih.

## Makna sederhana

"Saya tidak punya versi dalam format yang Anda minta."

## Kondisi penggunaan

API ekspor laporan yang hanya mendukung `application/json` dan `text/csv`, sementara client
meminta `Accept: application/xml` saja.

Dalam praktik, banyak server memilih **mengabaikan** `Accept` dan mengirim format default —
RFC 9110 §12.5.1 mengizinkan kedua pilihan.

## Komponen yang biasanya menghasilkan

Framework yang melakukan negosiasi konten berdasarkan `Accept`.

## Contoh response standar

```http
HTTP/1.1 406 Not Acceptable
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "about:blank", "title": "Not Acceptable", "status": 406, "detail": "Format yang tersedia: application/json, text/csv."}
```

## Header yang relevan

- **`Accept`** (request) — media type yang dapat diterima, dengan bobot `q`.
- **`Vary: Accept`** — wajib dipertimbangkan bila representation dipilih berdasarkan `Accept`,
  agar cache tidak tertukar.

## Cara client menangani

Sesuaikan `Accept` dengan format yang benar-benar dapat diproses. Untuk client API,
`Accept: application/json` biasanya cukup.

## Penerapan pada website

Browser mengirim `Accept` yang luas untuk navigasi, sehingga `406` jarang muncul pada
halaman biasa. Lebih mungkin pada `fetch()` yang menetapkan `Accept` sempit.

## Penerapan pada aplikasi Android

Pastikan konfigurasi HTTP client tidak mengirim `Accept` yang tidak sesuai dengan converter
yang dipakai aplikasi.

## Kesalahan pemahaman umum

- **"`406` dan `415` sama."** `406` = format response yang diminta; `415` = format body yang
  dikirim.
- **"Server wajib mengirim `406` bila `Accept` tidak cocok."** Server boleh mengirim default.

## Referensi RFC

- RFC 9110 §15.5.7 — 406 Not Acceptable: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.7
- RFC 9110 §12.5.1 — Accept: https://www.rfc-editor.org/rfc/rfc9110.html#section-12.5.1
- MDN Web Docs — 406 Not Acceptable: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/406

Terakhir diverifikasi: 2026-12-23.
