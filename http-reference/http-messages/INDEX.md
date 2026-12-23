---
description: "Referensi struktur pesan HTTP: start line, field section, content, framing dengan Content-Length dan chunked, trailer, serta perbedaan representasi pesan di HTTP/1.1, HTTP/2, dan HTTP/3."
related:
  - api-security/03-http-request/01-anatomi-http-request.md
  - api-security/04-http-response/01-anatomi-http-response.md
---

# Pesan HTTP

> **Tujuan pembelajaran:** Memahami struktur umum pesan HTTP yang berlaku untuk request
> dan response, istilah resmi yang dipakai RFC 9110, serta bagaimana struktur yang sama
> dikemas berbeda di HTTP/1.1, HTTP/2, dan HTTP/3.

Halaman ini adalah ringkasan referensi. Penjelasan bertahap dengan contoh aplikasi
fiktif ada di [Anatomi HTTP request](../../api-security/03-http-request/01-anatomi-http-request.md)
dan [Anatomi HTTP response](../../api-security/04-http-response/01-anatomi-http-response.md).
Untuk latihan membaca pesan, buka [galeri contoh pesan HTTP](galeri-contoh-pesan-http.md)
atau alat [HTTP Message Explorer](/http-reference/explorer).

## Unsur pesan menurut RFC 9110

RFC 9110 §6 mendeskripsikan pesan HTTP secara abstrak, terlepas dari versi protokolnya:

| Unsur | Isi | Contoh |
|---|---|---|
| **Control data** | Untuk request: method, target, versi. Untuk response: status code (dan reason phrase di HTTP/1.1). | `GET /v1/books HTTP/1.1` · `HTTP/1.1 200 OK` |
| **Header section** | Daftar *field* (nama + nilai) berisi metadata | `Content-Type: application/json` |
| **Content** | Data utama pesan (dulu disebut *payload body*) | JSON, gambar, form |
| **Trailer section** | Field opsional yang dikirim **setelah** content | Checksum yang baru diketahui setelah seluruh data dikirim |

## Format HTTP/1.1 (RFC 9112)

```text
start-line CRLF
*( field-line CRLF )
CRLF
[ message-body ]
```

- **start-line** adalah *request-line* (`method SP request-target SP HTTP-version`) atau
  *status-line* (`HTTP-version SP status-code SP [reason-phrase]`).
- **field-line** berbentuk `field-name ":" OWS field-value OWS`. Nama field tidak peka huruf
  besar-kecil dan tidak boleh ada spasi sebelum titik dua.
- **CRLF kosong** memisahkan header dari body.

### Menentukan panjang body (framing)

Penerima harus tahu di mana body berakhir. Aturannya (RFC 9112 §6.3), disederhanakan:

1. Response untuk `HEAD`, serta response `1xx`, `204`, dan `304`, tidak pernah punya body.
2. Bila ada `Transfer-Encoding` dengan *chunked* sebagai coding terakhir, body dikirim dalam
   potongan (*chunk*) yang masing-masing diawali ukurannya, diakhiri chunk berukuran nol.
3. Bila tidak, `Content-Length` menyatakan panjang body dalam byte.
4. Pesan yang memiliki `Transfer-Encoding` **dan** `Content-Length` sekaligus dianggap
   berpotensi berbahaya: RFC 9112 menetapkan `Transfer-Encoding` yang berlaku dan
   mengizinkan penerima menolak pesan seperti itu. Perbedaan tafsir antara proxy dan
   backend pada kondisi ini adalah akar *request smuggling*; pencegahannya adalah
   konsistensi dan penolakan pesan yang ambigu.

## Format HTTP/2 dan HTTP/3

HTTP/2 (RFC 9113) dan HTTP/3 (RFC 9114) mengirim pesan sebagai **frame biner**. Control
data dipindahkan ke *pseudo-header field* yang diawali titik dua:

| Pseudo-header | Padanan HTTP/1.1 |
|---|---|
| `:method` | Method di request line |
| `:scheme` | Scheme dari URI target |
| `:authority` | Bagian authority (umumnya setara `Host`) |
| `:path` | Path dan query |
| `:status` | Status code (tanpa reason phrase) |

Nama field wajib huruf kecil, header dikompresi (HPACK di HTTP/2, QPACK di HTTP/3), dan
batas pesan ditentukan oleh frame — bukan oleh `Content-Length` atau chunked. Header
khusus koneksi seperti `Connection` dan `Transfer-Encoding` tidak dipakai.

Bila Anda melihat pesan HTTP/2 di alat pengembang browser dalam bentuk teks, itu adalah
**tampilan** agar mudah dibaca; bentuk aslinya di jaringan berupa frame.

## Perantara dan pesan

Proxy, gateway, dan CDN dapat menambah atau mengubah field tertentu (misalnya `Via`,
`Forwarded`, `Age`) sesuai aturan RFC 9110. Karena itu, server tidak boleh menganggap
semua header yang diterimanya berasal dari client asli — dan juga tidak boleh menganggap
header yang "seharusnya ditambahkan proxy" pasti dibuat oleh proxy miliknya.

## Mengamati pesan milik sendiri

Saat mengembangkan aplikasi, Anda dapat mengamati request dan response **aplikasi Anda
sendiri** melalui panel jaringan alat pengembang browser, atau melalui log di lingkungan
pengembangan aplikasi Android. Pastikan log semacam itu tidak aktif di build rilis dan
tidak mencatat token, cookie, atau data pribadi.

## Referensi

- RFC 9110 — HTTP Semantics, §6 *Message Abstraction*: https://www.rfc-editor.org/rfc/rfc9110.html#section-6
- RFC 9112 — HTTP/1.1, §2 *Message*, §6 *Message Body*: https://www.rfc-editor.org/rfc/rfc9112.html#section-2
- RFC 9113 — HTTP/2, §8 *Expressing HTTP Semantics in HTTP/2*: https://www.rfc-editor.org/rfc/rfc9113.html#section-8
- RFC 9114 — HTTP/3: https://www.rfc-editor.org/rfc/rfc9114.html
- MDN Web Docs — HTTP messages: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Messages

Terakhir diverifikasi: 2026-12-23.
