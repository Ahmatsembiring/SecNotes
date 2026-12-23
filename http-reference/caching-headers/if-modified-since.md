---
header: If-Modified-Since
description: "Request header bersyarat berbasis waktu untuk GET dan HEAD: server mengirim representation hanya bila berubah setelah tanggal yang diberikan, dan menjawab 304 bila tidak. Diabaikan bila If-None-Match ada."
kinds: [caching, request]
example: "If-Modified-Since: Tue, 22 Dec 2026 14:05:00 GMT"
relevance:
  web: rendah
  android: rendah
  webview: rendah
lifecycle: standard
spec:
  - label: "RFC 9110 §13.1.3 — If-Modified-Since"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.3"
  - label: "MDN: If-Modified-Since"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-Modified-Since"
---

# If-Modified-Since

| Atribut | Nilai |
|---|---|
| Nama header | `If-Modified-Since` |
| Jenis | Request header bersyarat (caching) |
| Pengirim | Browser/WebView (revalidasi otomatis), client yang menyimpan `Last-Modified` |
| Pemroses | Server asal, web server untuk berkas statis, cache |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §13.1.3: `If-Modified-Since` membuat `GET` atau `HEAD` **bersyarat** — representation
hanya dikirim bila telah **diubah setelah** tanggal yang diberikan.

## Fungsi utama

Revalidasi cache berbasis waktu ketika server tidak menyediakan `ETag`.

## Mengapa header ini ada

Merupakan mekanisme validasi tertua di HTTP, cocok untuk berkas statis yang memiliki waktu modifikasi.

## Sintaks

```text
If-Modified-Since: <HTTP-date>
```

## Contoh nilai yang valid

```http
If-Modified-Since: Tue, 22 Dec 2026 14:05:00 GMT
```

## Penjelasan setiap nilai

Nilai biasanya disalin persis dari `Last-Modified` response sebelumnya.

## Mekanisme internal

Penerima **wajib mengabaikan** header ini bila:

- request juga membawa `If-None-Match`,
- nilainya bukan tanggal HTTP yang valid atau berisi lebih dari satu nilai,
- method request bukan `GET` atau `HEAD`.

Bila tidak diabaikan dan representation tidak berubah sejak tanggal tersebut → `304 Not Modified`.

## Hubungan dengan header lain

- **`Last-Modified`** — sumber nilai.
- **`If-None-Match`** — diutamakan bila keduanya ada.
- **`If-Unmodified-Since`** — padanan untuk mencegah *lost update* pada method pengubah.

## Relevansi keamanan

Rendah. Seperti request bersyarat lain, otorisasi tetap berlaku sebelum server menjawab `304`.

## Konsekuensi salah konfigurasi

Presisi per detik dapat membuat perubahan yang terjadi dalam detik yang sama tidak terdeteksi,
sehingga client memakai data basi.

## Rekomendasi konfigurasi defensif

Sediakan `ETag` untuk resource dinamis; gunakan `Last-Modified`/`If-Modified-Since` sebagai pelengkap.

## Relevansi untuk website

Ditambahkan otomatis oleh browser saat revalidasi bila salinan memiliki `Last-Modified`.

## Relevansi untuk Android native

Rendah; relevan bila aplikasi mengelola sinkronisasi bersyarat sendiri.

## Relevansi untuk WebView

Ditambahkan otomatis oleh cache WebView.

## Referensi resmi

- RFC 9110 §13.1.3 — If-Modified-Since: https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.3
- RFC 9110 §13.2.2 — Precedence of Preconditions: https://www.rfc-editor.org/rfc/rfc9110.html#section-13.2.2
- MDN Web Docs — If-Modified-Since: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-Modified-Since

Terakhir diverifikasi: 2026-12-23.
