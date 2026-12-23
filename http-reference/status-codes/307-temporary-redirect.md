---
status: 307
name: Temporary Redirect
description: "Resource target untuk sementara berada di URI lain; saat mengikuti redirect secara otomatis, client tidak boleh mengubah method maupun body request."
analogy: "Seperti petugas yang berkata 'loket ini sementara tutup, bawa formulir yang sama persis ke loket 5' — formulirnya tidak boleh diganti."
client: "Ulangi request yang sama (method dan body) ke `Location`. Untuk request berbody, pastikan body dapat dikirim ulang; untuk request berkredensial, periksa apakah tujuan memang tepercaya."
compare:
  - code: 302
    note: "`302 Found` sementara juga, tetapi client historis boleh mengubah POST menjadi GET; `307` melarangnya."
  - code: 308
    note: "`308 Permanent Redirect` adalah padanan permanen dari `307`."
spec:
  - label: "RFC 9110 §15.4.8 — 307 Temporary Redirect"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.8"
  - label: "MDN: 307 Temporary Redirect"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/307"
---

# 307 Temporary Redirect

| Atribut | Nilai |
|---|---|
| Nama resmi | 307 Temporary Redirect |
| Kelas | 3xx Redirection |
| Didefinisikan di | RFC 9110 §15.4.8 |
| Heuristically cacheable | Tidak |
| Header kunci | `Location` (SHOULD) |

## Definisi

Resource target untuk sementara berada di URI lain, dan user agent **tidak boleh mengubah
method request** bila mengikuti redirect ini secara otomatis. Karena pengalihan dapat
berubah, client tetap memakai URI asli untuk request berikutnya.

## Makna sederhana

"Kirim permintaan yang sama persis ke alamat lain, untuk sementara."

## Kondisi penggunaan

- Pemindahan sementara endpoint API yang menerima `POST`/`PUT`/`PATCH`.
- Pengalihan HTTP ke HTTPS di beberapa konfigurasi (browser juga memakai `307` internal saat
  menerapkan HSTS).

## Komponen yang biasanya menghasilkan

Reverse proxy, load balancer, atau aplikasi backend.

## Contoh response standar

```http
HTTP/1.1 307 Temporary Redirect
Location: https://api-cadangan.perpustakaan.example/v1/loans
Content-Length: 0
```

## Header yang relevan

- **`Location`** — tujuan sementara.
- **`Retry-After`** — dapat menyertai redirect untuk menyatakan kapan perlu dicoba lagi.

## Cara client menangani

Kirim ulang request yang sama ke `Location`. Body request yang berupa aliran (stream) harus
dapat diulang; bila tidak, client perlu menyusun ulang request.

## Penerapan pada website

`fetch()` mengikuti `307` dengan method dan body yang sama. Pengikutan redirect lintas origin
tunduk pada aturan CORS di tujuan.

## Penerapan pada aplikasi Android

Pastikan library yang dipakai mempertahankan method dan body pada `307`. Untuk API milik
sendiri, pertimbangkan memperbarui konfigurasi endpoint alih-alih bergantung pada redirect.

## Kesalahan pemahaman umum

- **"`307` hanya untuk GET."** Justru gunanya untuk mempertahankan method apa pun.
- **"Mengikuti redirect selalu aman untuk request berkredensial."** Tujuan redirect harus
  tepercaya; jangan mengirim kredensial ke host yang tidak diharapkan.

## Referensi RFC

- RFC 9110 §15.4.8 — 307 Temporary Redirect: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.8
- MDN Web Docs — 307 Temporary Redirect: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/307

Terakhir diverifikasi: 2026-12-23.
