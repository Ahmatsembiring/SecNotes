---
header: Accept-Encoding
description: "Request header yang menyatakan content coding (kompresi) yang dapat diterima client, seperti `gzip` atau `br`. Server memakainya untuk memutuskan apakah dan bagaimana mengompres response."
kinds: [request]
example: "Accept-Encoding: gzip, br"
relevance:
  web: rendah
  android: sedang
  webview: rendah
lifecycle: standard
spec:
  - label: "RFC 9110 §12.5.3 — Accept-Encoding"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-12.5.3"
  - label: "IANA HTTP Content Coding Registry"
    url: "https://www.iana.org/assignments/http-parameters/http-parameters.xhtml#content-coding"
  - label: "Android: HttpURLConnection (kompresi gzip bawaan)"
    url: "https://developer.android.com/reference/java/net/HttpURLConnection"
  - label: "MDN: Accept-Encoding"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept-Encoding"
related:
  - http-reference/content-types/content-encoding.md
---

# Accept-Encoding

| Atribut | Nilai |
|---|---|
| Nama header | `Accept-Encoding` |
| Jenis | Request header (negosiasi konten) |
| Pengirim | Browser/WebView (otomatis), HTTP library |
| Pemroses | Server asal, reverse proxy, CDN yang mengompres response |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §12.5.3: `Accept-Encoding` dipakai user agent untuk menyatakan **content coding**
yang dapat diterimanya dalam response — umumnya algoritme kompresi.

## Fungsi utama

Menghemat bandwidth: response JSON atau HTML dapat dikompres beberapa kali lebih kecil.

## Mengapa header ini ada

Server tidak boleh mengirim data terkompres kepada client yang tidak mampu
mendekompresinya. Header ini memberi tahu kemampuan client.

## Sintaks

```text
Accept-Encoding: <coding>[;q=<bobot>], ...
```

## Contoh nilai yang valid

```http
Accept-Encoding: gzip, br
Accept-Encoding: gzip, deflate, br, zstd
Accept-Encoding: identity
Accept-Encoding: *;q=0.1
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `gzip` | Kompresi gzip (paling umum didukung) |
| `deflate` | Format zlib/deflate |
| `br` | Brotli (RFC 7932) |
| `zstd` | Zstandard (RFC 8878) |
| `identity` | Tanpa kompresi |
| `*` | Coding apa pun yang tidak disebut eksplisit |
| `q=0` | Coding tersebut **tidak** dapat diterima |

Daftar coding resmi ada di IANA HTTP Content Coding Registry.

## Mekanisme internal

1. Client mengirim daftar coding yang didukung.
2. Server memilih salah satu, mengompres representation, lalu menandainya dengan
   `Content-Encoding` dan `Vary: Accept-Encoding`.
3. Client mendekompresi sebelum menyerahkan data ke aplikasi.

## Hubungan dengan header lain

- **`Content-Encoding`** (response) — coding yang benar-benar dipakai.
- **`Vary: Accept-Encoding`** — agar cache menyimpan versi terkompres dan tidak terkompres terpisah.
- **`Content-Length`** — panjang data **terkompres** yang dikirim.
- **`415 Unsupported Media Type`** — bila server tidak mendukung coding pada **body request**,
  `Accept-Encoding` di response dapat menyatakan coding yang diterima.

## Relevansi keamanan

- **Kompresi dan rahasia.** Bila response terkompres berisi rahasia (misalnya token CSRF) dan
  juga memantulkan input yang dipengaruhi pihak lain, panjang response terkompres dapat
  membocorkan informasi tentang rahasia tersebut. Kelas serangan ini (BREACH dan sejenisnya)
  dirangkum di RFC 7457.
- **Body request terkompres.** Server yang menerima body request terkompres perlu membatasi
  ukuran **setelah dekompresi**, karena data kecil dapat mengembang sangat besar.

## Konsekuensi salah konfigurasi

- Kebocoran informasi rahasia melalui panjang response pada halaman yang memantulkan input.
- Kehabisan memori saat mendekompresi body request tanpa batas.

## Rekomendasi konfigurasi defensif

- Jangan menempatkan input yang dipantulkan berdampingan dengan rahasia dalam response terkompres;
  pertimbangkan menonaktifkan kompresi untuk response sensitif tersebut.
- Gunakan token CSRF yang berbeda per request bila halaman memantulkan input.
- Terapkan batas ukuran hasil dekompresi untuk body request.

## Relevansi untuk website

`Accept-Encoding` adalah *forbidden request-header*: browser menetapkannya, JavaScript tidak
dapat mengubahnya. Browser mendekompresi otomatis.

## Relevansi untuk Android native

Dokumentasi Android menyatakan bahwa `HttpURLConnection` secara bawaan **meminta kompresi
gzip** dan mendekompresi otomatis data yang dibaca aplikasi; dalam kondisi itu header response
`Content-Encoding` dan `Content-Length` dikosongkan. Kompresi dapat dinonaktifkan dengan
menetapkan `Accept-Encoding: identity`. Akibat praktisnya: jangan mengandalkan `Content-Length`
untuk indikator progres bila kompresi aktif.

## Relevansi untuk WebView

Mesin WebView menangani negosiasi dan dekompresi seperti browser.

## Referensi resmi

- RFC 9110 §12.5.3 — Accept-Encoding: https://www.rfc-editor.org/rfc/rfc9110.html#section-12.5.3
- RFC 9110 §8.4 — Content-Encoding: https://www.rfc-editor.org/rfc/rfc9110.html#section-8.4
- RFC 7457 — Summarizing Known Attacks on TLS and DTLS: https://www.rfc-editor.org/rfc/rfc7457.html
- IANA HTTP Content Coding Registry: https://www.iana.org/assignments/http-parameters/http-parameters.xhtml#content-coding
- Android Developers — HttpURLConnection: https://developer.android.com/reference/java/net/HttpURLConnection
- MDN Web Docs — Accept-Encoding: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept-Encoding

Terakhir diverifikasi: 2026-12-23.
