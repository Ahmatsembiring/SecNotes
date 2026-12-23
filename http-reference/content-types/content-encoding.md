---
header: Content-Encoding
description: "Header yang menyatakan content coding (umumnya kompresi seperti gzip atau br) yang telah diterapkan pada representation, sehingga penerima tahu cara mendekode data sebelum menafsirkannya sesuai Content-Type."
kinds: [representation, response]
example: "Content-Encoding: gzip"
relevance:
  web: rendah
  android: sedang
  webview: rendah
lifecycle: standard
spec:
  - label: "RFC 9110 §8.4 — Content-Encoding"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-8.4"
  - label: "IANA HTTP Content Coding Registry"
    url: "https://www.iana.org/assignments/http-parameters/http-parameters.xhtml#content-coding"
  - label: "MDN: Content-Encoding"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Encoding"
related:
  - http-reference/request-headers/accept-encoding.md
---

# Content-Encoding

| Atribut | Nilai |
|---|---|
| Nama header | `Content-Encoding` |
| Jenis | Representation header — terutama response, dapat juga request |
| Pengirim | Server, reverse proxy, atau CDN yang mengompres; client bila mengirim body terkompres |
| Pemroses | Client/library yang mendekompresi; server bila menerima body terkompres |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §8.4: `Content-Encoding` menyatakan **content coding** yang telah diterapkan pada
representation di luar yang melekat pada media type-nya — sehingga penerima tahu mekanisme dekode
yang harus dipakai untuk memperoleh data sesuai `Content-Type`.

## Fungsi utama

Memungkinkan kompresi tanpa mengubah media type: response tetap `application/json`, hanya
dikirim dalam bentuk terkompres.

## Mengapa header ini ada

Untuk menghemat bandwidth sambil mempertahankan informasi tipe data asli.

## Sintaks

```text
Content-Encoding: <coding>[, <coding>]
```

Bila lebih dari satu coding, nilai dicantumkan **sesuai urutan penerapan**.

## Contoh nilai yang valid

```http
Content-Encoding: gzip
Content-Encoding: br
Content-Encoding: zstd
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `gzip` | Kompresi gzip |
| `br` | Brotli (RFC 7932) |
| `zstd` | Zstandard (RFC 8878) |
| `deflate` | Format zlib/deflate |

## Mekanisme internal

1. Server memilih coding dari `Accept-Encoding` client.
2. Representation dikompres; `Content-Length` menyatakan panjang data terkompres.
3. Client mendekompresi lalu menafsirkan hasilnya sesuai `Content-Type`.

`Content-Encoding` berbeda dari `Transfer-Encoding` (khusus HTTP/1.1, misalnya `chunked`), yang
hanya berlaku pada satu lompatan koneksi.

## Hubungan dengan header lain

- **`Accept-Encoding`** — kemampuan client.
- **`Vary: Accept-Encoding`** — agar cache memisahkan versi terkompres dan tidak.
- **`Content-Length`**, **`ETag`** — mengacu pada data setelah coding.
- **`415 Unsupported Media Type`** — bila server tidak mendukung coding pada body request.

## Relevansi keamanan

- **Bom dekompresi**: body request terkompres kecil dapat mengembang menjadi sangat besar. Server
  yang menerima body terkompres wajib membatasi ukuran hasil dekompresi.
- **Kompresi dan rahasia**: lihat penjelasan BREACH pada [Accept-Encoding](../request-headers/accept-encoding.md).

## Konsekuensi salah konfigurasi

- Memori server habis saat mendekompresi body tanpa batas.
- Cache menyajikan versi terkompres ke client yang tidak mendukungnya karena `Vary` tidak ada.

## Rekomendasi konfigurasi defensif

- Terima body request terkompres hanya bila dibutuhkan, dengan batas ukuran hasil dekompresi.
- Sertakan `Vary: Accept-Encoding` saat menyajikan versi berbeda.
- Pertimbangkan menonaktifkan kompresi untuk response yang memadukan rahasia dan input yang dipantulkan.

## Relevansi untuk website

Ditangani otomatis oleh browser.

## Relevansi untuk Android native

Dokumentasi Android menyatakan `HttpURLConnection` meminta gzip secara bawaan, mendekompresi
otomatis, dan mengosongkan header `Content-Encoding` dan `Content-Length` response dalam kondisi itu.
Kode aplikasi karenanya tidak boleh bergantung pada keberadaan header ini untuk mendeteksi kompresi.

## Relevansi untuk WebView

Ditangani otomatis oleh mesin WebView.

## Referensi resmi

- RFC 9110 §8.4 — Content-Encoding: https://www.rfc-editor.org/rfc/rfc9110.html#section-8.4
- IANA HTTP Content Coding Registry: https://www.iana.org/assignments/http-parameters/http-parameters.xhtml#content-coding
- Android Developers — HttpURLConnection: https://developer.android.com/reference/java/net/HttpURLConnection
- MDN Web Docs — Content-Encoding: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Encoding

Terakhir diverifikasi: 2026-12-23.
