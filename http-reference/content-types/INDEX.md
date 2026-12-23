---
description: "Content types dan metadata representation: struktur media type (MIME), media type yang umum dipakai API, perbedaan representation dan content, MIME sniffing, serta header Content-Type, Content-Length, dan Content-Encoding."
---

# Content Types & Representation

Sebuah response tidak hanya berisi byte; ia berisi **representation** dari resource beserta
**metadata** yang menjelaskan cara menafsirkannya. Tanpa metadata itu, `{"bookId":"B-2041"}`
hanyalah deretan karakter — bisa JSON, bisa teks biasa, bisa halaman HTML.

> **Tujuan pembelajaran:** Setelah mempelajari bagian ini Anda dapat (1) membaca struktur media
> type beserta parameternya, (2) memilih media type yang tepat untuk request dan response API,
> (3) menjelaskan bahaya *MIME sniffing* dan tipe konten yang salah, serta (4) membedakan
> `Content-Type`, `Content-Length`, dan `Content-Encoding`.

> **Prasyarat:** [Parameter, body, dan content negotiation](../../api-security/03-http-request/03-parameter-body-dan-content-negotiation.md).

## Struktur media type

```text
application/problem+json; charset=utf-8
└────┬────┘ └──┬──┘└─┬─┘  └─────┬─────┘
   type   subtype suffix   parameter
```

| Bagian | Arti |
|---|---|
| **type** | Kategori umum: `text`, `application`, `image`, `audio`, `video`, `multipart`, `font`, `model` |
| **subtype** | Format spesifik: `json`, `html`, `png`, `form-data` |
| **suffix** `+json` | *Structured syntax suffix* (RFC 6838): format ini dibangun di atas JSON sehingga dapat di-parse sebagai JSON |
| **parameter** | Informasi tambahan, misalnya `charset` atau `boundary` |

Media type resmi didaftarkan di **IANA Media Types Registry**. Nama type, subtype, dan parameter
bersifat *case-insensitive*.

## Media type yang umum di API

| Media type | Dipakai untuk | Spesifikasi |
|---|---|---|
| `application/json` | Body request/response JSON | RFC 8259 |
| `application/problem+json` | Detail error terstandar | RFC 9457 |
| `application/merge-patch+json` | Body `PATCH` gaya *merge* | RFC 7396 |
| `application/json-patch+json` | Body `PATCH` berupa daftar operasi | RFC 6902 |
| `application/x-www-form-urlencoded` | Form HTML biasa, request token OAuth | WHATWG URL Standard |
| `multipart/form-data` | Form dengan unggahan berkas | RFC 7578 |
| `text/html` | Halaman web | HTML Standard |
| `text/plain` | Teks tanpa format | RFC 2046 |
| `application/octet-stream` | Data biner tanpa tipe spesifik | RFC 2046 |

> **Catatan:** RFC 8259 mewajibkan teks JSON yang dipertukarkan antar-sistem memakai **UTF-8**,
> dan registrasi `application/json` tidak mendefinisikan parameter `charset`. Menuliskan
> `; charset=utf-8` lazim dan tidak berbahaya, tetapi tidak berpengaruh bagi penerima yang patuh.

## Representation, content, dan metadata

- **Representation**: informasi yang mencerminkan state resource pada suatu waktu, dalam format tertentu.
- **Content**: byte yang dibawa body pesan.
- **Metadata representation**: header seperti `Content-Type`, `Content-Encoding`, `Content-Language`,
  `Content-Length` yang menjelaskan cara menafsirkan content.

Satu resource (`/v1/reports/loans`) dapat memiliki beberapa representation (JSON dan CSV);
negosiasi konten (`Accept`) memilih salah satunya.

## MIME sniffing dan mengapa berbahaya

Sebagian browser secara historis **menebak** tipe konten dari isi byte bila `Content-Type` tidak
ada atau dianggap salah. Bila server menyajikan berkas unggahan pengguna, tebakan itu dapat membuat
berkas yang dimaksudkan sebagai gambar atau teks diperlakukan sebagai HTML atau skrip. Karena itu:

1. selalu kirim `Content-Type` yang **benar**;
2. tambahkan `X-Content-Type-Options: nosniff`;
3. sajikan konten pengguna dengan `Content-Disposition: attachment` dan, idealnya, dari domain terpisah.

## Content-Type pada request dan CORS

Untuk request lintas origin dari browser, hanya tiga nilai `Content-Type` yang termasuk
*CORS-safelisted*: `application/x-www-form-urlencoded`, `multipart/form-data`, dan `text/plain`.
Nilai lain — termasuk `application/json` — memicu **preflight** `OPTIONS`. Server API yang
**memeriksa** `Content-Type` dan hanya menerima `application/json` sekaligus mempersempit request
lintas situs yang dapat dikirim tanpa preflight; namun ini tetap bukan pengganti perlindungan CSRF.

## Header di bagian ini

| Header | Fungsi singkat |
|---|---|
| [Content-Type](content-type.md) | Media type content (request dan response) |
| [Content-Length](content-length.md) | Panjang content dalam byte; bagian dari framing HTTP/1.1 |
| [Content-Encoding](content-encoding.md) | Kompresi atau coding yang diterapkan pada representation |

Terkait: [Accept](../request-headers/accept.md), [Accept-Encoding](../request-headers/accept-encoding.md),
[Content-Disposition](../response-headers/content-disposition.md).

## Referensi

- RFC 9110 §8 — Representation Data and Metadata: https://www.rfc-editor.org/rfc/rfc9110.html#section-8
- RFC 6838 — Media Type Specifications and Registration Procedures: https://www.rfc-editor.org/rfc/rfc6838.html
- RFC 8259 — The JavaScript Object Notation (JSON) Data Interchange Format: https://www.rfc-editor.org/rfc/rfc8259.html
- RFC 7578 — Returning Values from Forms: multipart/form-data: https://www.rfc-editor.org/rfc/rfc7578.html
- IANA Media Types Registry: https://www.iana.org/assignments/media-types/media-types.xhtml
- Fetch Standard — CORS-safelisted request-header: https://fetch.spec.whatwg.org/#cors-safelisted-request-header
- MDN Web Docs — MIME types: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/MIME_types

Terakhir diverifikasi: 2026-12-23.
