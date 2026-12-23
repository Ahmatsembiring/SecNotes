---
status: 413
name: Content Too Large
description: "Server menolak memproses request karena content (body) request lebih besar dari yang bersedia atau mampu diproses server. Bila kondisinya sementara, server sebaiknya mengirim `Retry-After`."
analogy: "Seperti loket pos yang menolak paket melebihi 30 kg — bukan isinya yang salah, ukurannya melampaui batas yang ditetapkan."
client: "Beri tahu pengguna batas ukuran, kompres atau perkecil berkas, atau gunakan unggahan bertahap bila API menyediakannya. Periksa ukuran sebelum mengunggah agar tidak membuang kuota."
compare:
  - code: 414
    note: "`414 URI Too Long` menyangkut panjang target URI, bukan ukuran body."
  - code: 431
    note: "`431 Request Header Fields Too Large` (RFC 6585) menyangkut ukuran header, bukan body."
  - code: 400
    note: "`400` bersifat umum; `413` secara spesifik menyatakan masalah ukuran content."
spec:
  - label: "RFC 9110 §15.5.14 — 413 Content Too Large"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.14"
  - label: "MDN: 413 Content Too Large"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/413"
related:
  - api-security/07-owasp-api-security/API4-unrestricted-resource-consumption.md
---

# 413 Content Too Large

| Atribut | Nilai |
|---|---|
| Nama resmi | 413 Content Too Large |
| Nama sebelumnya | *Request Entity Too Large* (RFC 2616), *Payload Too Large* (RFC 7231) |
| Kelas | 4xx Client Error |
| Didefinisikan di | RFC 9110 §15.5.14 |
| Heuristically cacheable | Tidak |

## Definisi

Server **menolak memproses** request karena **content request lebih besar** daripada yang
bersedia atau mampu diproses server. Server boleh menghentikan request bila versi protokol
memungkinkan, atau menutup koneksi. Bila kondisinya sementara, server sebaiknya mengirim
`Retry-After` untuk menyatakan kapan client boleh mencoba lagi.

## Makna sederhana

"Kiriman Anda terlalu besar untuk saya terima."

## Kondisi penggunaan

- Unggahan sampul buku melebihi 5 MB.
- Body JSON berisi array sangat besar (misalnya ribuan item dalam satu request impor).

## Komponen yang biasanya menghasilkan

**Reverse proxy atau web server** (batas ukuran body di konfigurasi), **API gateway**, dan
**aplikasi** untuk batas yang lebih spesifik per endpoint. Batas di lapisan terdepan mencegah
body besar membebani aplikasi.

## Contoh response standar

```http
HTTP/1.1 413 Content Too Large
Content-Type: application/problem+json
Connection: close

{"type": "https://perpustakaan.example/problems/berkas-terlalu-besar", "title": "Ukuran berkas melebihi batas", "status": 413, "detail": "Ukuran maksimum sampul buku adalah 5 MB."}
```

## Header yang relevan

- **`Content-Length`** (request) — memungkinkan penolakan sebelum body dibaca.
- **`Expect: 100-continue`** (request) — client dapat menunggu persetujuan sebelum mengirim body besar.
- **`Retry-After`** — bila batasnya sementara.

## Cara client menangani

Periksa ukuran sebelum mengunggah, tampilkan batas ukuran di UI, kompres gambar, atau pakai
unggahan bertahap.

## Penerapan pada website

Validasi ukuran berkas di browser memberi umpan balik cepat, tetapi batas tetap harus
ditegakkan di server.

## Penerapan pada aplikasi Android

Kompres foto sebelum diunggah dan tampilkan progres. Jangan mengandalkan batas di aplikasi
sebagai satu-satunya kontrol.

## Kesalahan pemahaman umum

- **"Batas ukuran hanya perlu di aplikasi."** Batas di proxy/gateway mencegah body besar
  menghabiskan memori dan bandwidth sebelum mencapai aplikasi — relevan dengan API4:2023.
- **"Body terkompresi kecil berarti aman."** Ukuran setelah dekompresi juga perlu dibatasi.

## Referensi RFC

- RFC 9110 §15.5.14 — 413 Content Too Large: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.14
- RFC 6585 §5 — 431 Request Header Fields Too Large: https://www.rfc-editor.org/rfc/rfc6585.html#section-5
- MDN Web Docs — 413 Content Too Large: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/413

Terakhir diverifikasi: 2026-12-23.
