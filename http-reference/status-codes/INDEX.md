---
description: "Ensiklopedia status code HTTP berdasarkan registry IANA: lima kelas status, 33 kode fokus dengan 12 poin penjelasan, dan perbandingan kode yang sering tertukar."
related:
  - api-security/04-http-response/04-galeri-response-per-kondisi.md
---

# Ensiklopedia Status Code HTTP

Status code adalah angka tiga digit di response yang merangkum **hasil pemrosesan
request menurut server**. Ensiklopedia ini disusun mengikuti **IANA HTTP Status Code
Registry** (diperbarui 2026-12-08) dan definisi di RFC 9110 serta RFC terkait.

> **Penting:** Status code saja **tidak dapat** dipakai untuk menyimpulkan keberadaan
> suatu kerentanan. Kode yang sama dapat muncul dari sistem yang aman maupun yang tidak
> aman; penilaian keamanan membutuhkan pemahaman logika otorisasi, data yang dikembalikan,
> dan konteks bisnisnya.

Untuk pencarian cepat berdasarkan nomor atau nama, gunakan
[Status Code Dictionary](/http-reference/status-codes).

## Cara membaca setiap entri

Setiap kode fokus dijelaskan dalam dua belas poin yang sama:

1. Nama resmi · 2. Definisi · 3. Makna sederhana · 4. Kondisi penggunaan ·
5. Komponen yang biasanya menghasilkan · 6. Contoh response standar ·
7. Header yang relevan · 8. Cara client menangani · 9. Penerapan pada website ·
10. Penerapan pada aplikasi Android · 11. Kesalahan pemahaman umum · 12. Referensi RFC.

Kode lain yang terdaftar di registry dirangkum di halaman kelasnya masing-masing.

## Aturan umum yang berlaku untuk semua status code

- **Digit pertama menentukan kelas.** Client yang tidak mengenali kode tertentu wajib
  memperlakukannya seperti kode `x00` di kelas yang sama (RFC 9110 §15).
- **Reason phrase hanya untuk manusia.** Client memutuskan berdasarkan angka.
- **Beberapa kode heuristically cacheable** — `200`, `203`, `204`, `206`, `300`, `301`,
  `308`, `404`, `405`, `410`, `414`, dan `501` — sehingga cache boleh menyimpannya walaupun
  tidak ada `Cache-Control`. API sebaiknya selalu menyatakan kebijakan cache secara
  eksplisit.
- **Status code tidak menggantikan body error.** Untuk error, sertakan Problem Details
  (RFC 9457) agar client tahu jenis masalahnya.

## 1xx — Informational

[Ikhtisar kelas 1xx](1xx-informational.md) ·
[100 Continue](100-continue.md) ·
[101 Switching Protocols](101-switching-protocols.md) ·
[103 Early Hints](103-early-hints.md)

## 2xx — Successful

[Ikhtisar kelas 2xx](2xx-successful.md) ·
[200 OK](200-ok.md) ·
[201 Created](201-created.md) ·
[202 Accepted](202-accepted.md) ·
[204 No Content](204-no-content.md) ·
[206 Partial Content](206-partial-content.md)

## 3xx — Redirection

[Ikhtisar kelas 3xx](3xx-redirection.md) ·
[301 Moved Permanently](301-moved-permanently.md) ·
[302 Found](302-found.md) ·
[303 See Other](303-see-other.md) ·
[304 Not Modified](304-not-modified.md) ·
[307 Temporary Redirect](307-temporary-redirect.md) ·
[308 Permanent Redirect](308-permanent-redirect.md)

## 4xx — Client Error

[Ikhtisar kelas 4xx](4xx-client-error.md) ·
[400 Bad Request](400-bad-request.md) ·
[401 Unauthorized](401-unauthorized.md) ·
[403 Forbidden](403-forbidden.md) ·
[404 Not Found](404-not-found.md) ·
[405 Method Not Allowed](405-method-not-allowed.md) ·
[406 Not Acceptable](406-not-acceptable.md) ·
[408 Request Timeout](408-request-timeout.md) ·
[409 Conflict](409-conflict.md) ·
[410 Gone](410-gone.md) ·
[412 Precondition Failed](412-precondition-failed.md) ·
[413 Content Too Large](413-content-too-large.md) ·
[415 Unsupported Media Type](415-unsupported-media-type.md) ·
[422 Unprocessable Content](422-unprocessable-content.md) ·
[429 Too Many Requests](429-too-many-requests.md)

## 5xx — Server Error

[Ikhtisar kelas 5xx](5xx-server-error.md) ·
[500 Internal Server Error](500-internal-server-error.md) ·
[501 Not Implemented](501-not-implemented.md) ·
[502 Bad Gateway](502-bad-gateway.md) ·
[503 Service Unavailable](503-service-unavailable.md) ·
[504 Gateway Timeout](504-gateway-timeout.md)

## Perbandingan

Kode-kode yang sering tertukar — 200/201/204, 301/302/307/308, 400/422, 401/403, 403/404,
409/412, dan 500/502/503/504 — dibandingkan berdampingan di
[Perbandingan status code](perbandingan-status-code.md).

## Referensi

- IANA HTTP Status Code Registry: https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml
- RFC 9110 — HTTP Semantics, §15 *Status Codes*: https://www.rfc-editor.org/rfc/rfc9110.html#section-15
- RFC 9111 — HTTP Caching, §4.2.2 *Calculating Heuristic Freshness*: https://www.rfc-editor.org/rfc/rfc9111.html#section-4.2.2
- MDN Web Docs — HTTP response status codes: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status

Terakhir diverifikasi: 2026-12-23.
