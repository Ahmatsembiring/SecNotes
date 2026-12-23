---
status: 304
name: Not Modified
description: "Response untuk conditional GET atau HEAD: kondisi bernilai salah karena representation tidak berubah, sehingga client dapat memakai salinan yang tersimpan di cache. Tidak membawa body."
analogy: "Seperti bertanya ke pustakawan 'apakah ada edisi baru dari buku yang saya pegang?' dan dijawab 'belum, yang Anda pegang masih terbaru' — tanpa perlu meminjam buku lagi."
client: "Pakai representation dari cache dan perbarui metadata (umur/kesegaran) dari header `304`. Browser dan cache HTTP menanganinya otomatis."
compare:
  - code: 200
    note: "Bila representation berubah, server menjawab `200 OK` dengan representation baru; `304` berarti versi di client masih berlaku."
  - code: 412
    note: "`412 Precondition Failed` adalah hasil kondisi yang gagal pada request pengubah (mis. `If-Match`); `304` adalah hasil kondisi pada GET/HEAD (mis. `If-None-Match`)."
spec:
  - label: "RFC 9110 §15.4.5 — 304 Not Modified"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.5"
  - label: "RFC 9110 §13 — Conditional Requests"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-13"
  - label: "MDN: 304 Not Modified"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/304"
related:
  - http-reference/caching-headers/etag.md
  - http-reference/caching-headers/if-none-match.md
---

# 304 Not Modified

| Atribut | Nilai |
|---|---|
| Nama resmi | 304 Not Modified |
| Kelas | 3xx Redirection (bukan pengalihan URI) |
| Didefinisikan di | RFC 9110 §15.4.5 |
| Body | **Tidak boleh ada** |
| Header terkait | `ETag`, `Cache-Control`, `Date`, `Vary`, `Expires`, `Content-Location` |

## Definisi

Server menerima **conditional GET atau HEAD** yang akan menghasilkan `200 OK` seandainya
kondisinya tidak bernilai salah. Artinya, tidak perlu mengirim ulang representation karena
client sudah memiliki salinan yang berlaku. RFC 9110 mewajibkan server mengirim header yang
akan ada di response `200` yang setara, yaitu `Content-Location`, `Date`, `ETag`, dan `Vary`,
serta `Cache-Control` dan `Expires`, dan tidak boleh mengirim body.

## Makna sederhana

"Salinan yang Anda miliki masih terbaru. Pakai saja yang itu."

## Kondisi penggunaan

Validasi cache: client mengirim `If-None-Match` (berisi `ETag`) atau `If-Modified-Since`
(berisi `Last-Modified`). Bila tidak ada perubahan, server menjawab `304`.

## Komponen yang biasanya menghasilkan

Server asal, framework yang menghitung `ETag`, atau cache perantara (CDN) yang memvalidasi
salinannya.

## Contoh response standar

```http
HTTP/1.1 304 Not Modified
ETag: "b2041-v7"
Cache-Control: public, max-age=300
Vary: Accept-Language
```

## Header yang relevan

- **`ETag`** + **`If-None-Match`** — validasi berbasis versi (lebih disukai).
- **`Last-Modified`** + **`If-Modified-Since`** — validasi berbasis waktu.
- **`Cache-Control`** — kesegaran baru untuk salinan di cache.

## Cara client menangani

Browser dan cache HTTP memakai salinan tersimpan secara otomatis. Kode aplikasi yang
menangani cache sendiri harus memperlakukan `304` sebagai "pakai data lokal", bukan error.

## Penerapan pada website

Menghemat bandwidth untuk aset dan data publik. Untuk data pribadi, kombinasi `private` +
`ETag` memungkinkan validasi di cache browser tanpa menyimpan data di cache bersama.

## Penerapan pada aplikasi Android

Bila cache HTTP library diaktifkan, `304` ditangani otomatis dan aplikasi menerima data dari
cache. Bila aplikasi menyimpan data sendiri (misalnya di database lokal), ia dapat menyimpan
`ETag` dan mengirim `If-None-Match` untuk sinkronisasi hemat kuota.

## Kesalahan pemahaman umum

- **"`304` adalah redirect."** Walau berada di kelas 3xx, `304` tidak mengalihkan ke URI lain.
- **"`304` berarti error."** `304` adalah hasil sukses validasi cache.
- **"Validasi cache melewati otorisasi."** Request bersyarat tetap harus diautentikasi dan
  diotorisasi seperti request biasa.

## Referensi RFC

- RFC 9110 §15.4.5 — 304 Not Modified: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.5
- RFC 9110 §13 — Conditional Requests: https://www.rfc-editor.org/rfc/rfc9110.html#section-13
- RFC 9111 §4.3 — Validation: https://www.rfc-editor.org/rfc/rfc9111.html#section-4.3
- MDN Web Docs — 304 Not Modified: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/304

Terakhir diverifikasi: 2026-12-23.
