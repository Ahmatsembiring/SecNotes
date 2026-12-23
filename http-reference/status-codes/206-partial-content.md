---
status: 206
name: Partial Content
description: "Server memenuhi range request dengan mengirim satu atau lebih bagian dari representation terpilih, sebagaimana diminta header `Range`."
analogy: "Seperti meminta fotokopi halaman 101–200 dari sebuah buku tebal, bukan seluruh buku — berguna untuk melanjutkan pekerjaan yang terputus."
client: "Gabungkan bagian yang diterima dengan data yang sudah dimiliki berdasarkan `Content-Range`. Gunakan `If-Range` agar server mengirim berkas utuh bila berkas sudah berubah."
compare:
  - code: 200
    note: "Server yang tidak mendukung atau memilih mengabaikan `Range` menjawab `200 OK` dengan representation utuh."
  - code: 416
    note: "`416 Range Not Satisfiable` dikirim bila rentang yang diminta tidak dapat dipenuhi, misalnya melebihi ukuran berkas."
spec:
  - label: "RFC 9110 §15.3.7 — 206 Partial Content"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.7"
  - label: "RFC 9110 §14 — Range Requests"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-14"
  - label: "MDN: 206 Partial Content"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/206"
related:
  - http-reference/request-headers/range.md
---

# 206 Partial Content

| Atribut | Nilai |
|---|---|
| Nama resmi | 206 Partial Content |
| Kelas | 2xx Successful |
| Didefinisikan di | RFC 9110 §15.3.7 (range request: §14) |
| Heuristically cacheable | Ya |
| Header kunci | `Content-Range` (satu bagian) atau `multipart/byteranges` (banyak bagian) |

## Definisi

Server memenuhi **range request** untuk resource target dengan mengirim satu atau lebih
bagian dari representation terpilih. Untuk satu bagian, response menyertakan
`Content-Range`; untuk beberapa bagian, body berformat `multipart/byteranges`.

## Makna sederhana

"Ini bagian yang Anda minta, bukan seluruhnya."

## Kondisi penggunaan

- Melanjutkan unduhan yang terputus (e-book berukuran besar).
- Pemutaran audio/video yang melompat ke posisi tertentu.
- Mengunduh berkas besar secara paralel per bagian.

## Komponen yang biasanya menghasilkan

Web server atau layanan penyimpanan berkas, serta CDN yang menyimpan salinan berkas.

## Contoh response standar

```http
HTTP/1.1 206 Partial Content
Content-Type: application/pdf
Content-Range: bytes 1048576-2097151/2097152
Content-Length: 1048576
ETag: "ebook-b2041-v2"
Cache-Control: private, no-store
```

Request yang memicunya memuat `Range: bytes=1048576-` dan `If-Range: "ebook-b2041-v2"`.

## Header yang relevan

- **`Range`** (request) — rentang yang diminta.
- **`If-Range`** (request) — kirim bagian hanya bila versi belum berubah; bila berubah,
  kirim utuh dengan `200`.
- **`Content-Range`** — rentang yang dikirim beserta total ukuran.
- **`Accept-Ranges: bytes`** — server menyatakan mendukung range request.
- **`ETag`** — memastikan bagian-bagian berasal dari versi yang sama.

## Cara client menangani

Pastikan `Content-Range` sesuai dengan permintaan, lalu gabungkan dengan bagian yang
sudah diunduh. Bila menerima `200`, buang data parsial dan pakai berkas utuh.

## Penerapan pada website

Browser memakai range request otomatis untuk elemen media. Untuk unduhan berkas pribadi,
otorisasi berlaku pada **setiap** request range — bukan hanya pada request pertama.

## Penerapan pada aplikasi Android

Pengelola unduhan dapat melanjutkan unduhan yang terputus memakai `Range` + `If-Range`.
Simpan berkas parsial di penyimpanan internal aplikasi dan hapus bila unduhan dibatalkan.

## Kesalahan pemahaman umum

- **"Server wajib mendukung `Range`."** Server boleh mengabaikannya dan mengirim `200`.
- **"Request range kedua tidak perlu dicek aksesnya."** Setiap request diautentikasi dan
  diotorisasi ulang.
- **"Banyak range dalam satu request selalu aman dilayani."** RFC 9110 membahas risiko
  penyalahgunaan sumber daya melalui range yang banyak atau tumpang-tindih; server boleh
  mengabaikan atau menolak permintaan seperti itu.

## Referensi RFC

- RFC 9110 §15.3.7 — 206 Partial Content: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.7
- RFC 9110 §14 — Range Requests: https://www.rfc-editor.org/rfc/rfc9110.html#section-14
- MDN Web Docs — 206 Partial Content: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/206

Terakhir diverifikasi: 2026-12-23.
