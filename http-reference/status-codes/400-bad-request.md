---
status: 400
name: Bad Request
description: "Server tidak dapat atau tidak mau memproses request karena sesuatu yang dianggap sebagai kesalahan client, misalnya sintaks request rusak, framing pesan tidak valid, atau routing request yang menyesatkan."
analogy: "Seperti formulir yang diserahkan dengan kolom tanggal berisi 'besok sore' dan tulisan yang tidak terbaca — petugas tidak bisa memprosesnya sama sekali dan mengembalikannya."
client: "Jangan mengulang request yang sama tanpa perubahan. Tampilkan pesan yang dapat ditindaklanjuti pengguna (misalnya kolom mana yang salah), dan catat kasusnya karena 400 sering menandakan bug di client."
compare:
  - code: 422
    note: "`422 Unprocessable Content` dipakai bila sintaks dan media type benar tetapi isinya tidak dapat diproses (misalnya melanggar aturan validasi); `400` lebih umum, termasuk sintaks yang rusak."
  - code: 415
    note: "`415 Unsupported Media Type` lebih spesifik bila masalahnya format body (`Content-Type`/`Content-Encoding`) yang tidak didukung."
  - code: 401
    note: "Kredensial yang hilang atau tidak valid dijawab dengan `401`, bukan `400`."
spec:
  - label: "RFC 9110 §15.5.1 — 400 Bad Request"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.1"
  - label: "RFC 9457 — Problem Details for HTTP APIs"
    url: "https://www.rfc-editor.org/rfc/rfc9457.html"
  - label: "MDN: 400 Bad Request"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/400"
related:
  - api-security/10-error-handling/01-desain-penanganan-error-api.md
---

# 400 Bad Request

| Atribut | Nilai |
|---|---|
| Nama resmi | 400 Bad Request |
| Kelas | 4xx Client Error |
| Didefinisikan di | RFC 9110 §15.5.1 |
| Heuristically cacheable | Tidak |
| Format error yang disarankan | `application/problem+json` (RFC 9457) |

## Definisi

Server **tidak dapat atau tidak mau** memproses request karena sesuatu yang dianggap sebagai
**kesalahan client** — RFC 9110 memberi contoh sintaks request yang rusak, framing pesan
request yang tidak valid, atau routing request yang menyesatkan.

## Makna sederhana

"Permintaan Anda tidak bisa saya pahami atau tidak sah bentuknya. Perbaiki dulu."

## Kondisi penggunaan

- JSON tidak valid (kurung kurawal tidak tertutup, tanda kutip salah).
- Parameter wajib tidak ada atau bertipe salah (`limit=abc`).
- Header yang rusak atau bertentangan.
- Kegagalan validasi umum, bila API memilih tidak membedakannya dengan `422`.

Untuk masalah yang lebih spesifik ada kode yang lebih tepat: `401` (kredensial), `413`
(ukuran), `415` (format body), `422` (isi tidak dapat diproses), `431` (header terlalu besar).

## Komponen yang biasanya menghasilkan

- **Web server atau reverse proxy** — untuk request yang rusak di tingkat protokol
  (sering sebelum aplikasi menerima request).
- **Framework aplikasi** — saat parsing body atau binding parameter gagal.
- **Kode validasi aplikasi** — untuk aturan input.

## Contoh response standar

```http
HTTP/1.1 400 Bad Request
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/input-tidak-valid", "title": "Format permintaan tidak valid", "status": 400, "detail": "Parameter 'limit' harus berupa bilangan bulat 1 sampai 50."}
```

## Header yang relevan

- **`Content-Type: application/problem+json`** — format error standar.
- **`Cache-Control: no-store`** — error untuk request tertentu tidak perlu di-cache.

## Cara client menangani

- Jangan melakukan retry otomatis; request yang sama akan gagal lagi.
- Petakan detail error ke kolom form bila tersedia.
- Catat (tanpa data sensitif) agar bug client dapat diperbaiki.

## Penerapan pada website

Validasi di browser membantu pengguna, tetapi **server tetap menjadi penentu**: request
dapat dibuat tanpa melalui form. Tampilkan pesan yang ramah, bukan isi mentah response.

## Penerapan pada aplikasi Android

Sama seperti website: validasi di aplikasi meningkatkan pengalaman pengguna, tetapi server
tetap memvalidasi. Lonjakan `400` setelah rilis aplikasi baru sering menandakan
ketidakcocokan versi client dengan kontrak API.

## Kesalahan pemahaman umum

- **"Pesan error yang rinci selalu lebih baik."** Rinci untuk *input pengguna* itu baik;
  rinci tentang *internal server* (nama kelas, query, stack trace) justru berbahaya.
- **"Validasi di client cukup, server tidak perlu."** Client dapat dilewati; server wajib
  memvalidasi.
- **"Banyak `400` berarti ada serangan."** Bisa jadi, tetapi lebih sering bug client atau
  perubahan kontrak. Status code saja tidak cukup untuk menyimpulkan.

## Referensi RFC

- RFC 9110 §15.5.1 — 400 Bad Request: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.1
- RFC 9457 — Problem Details for HTTP APIs: https://www.rfc-editor.org/rfc/rfc9457.html
- MDN Web Docs — 400 Bad Request: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/400

Terakhir diverifikasi: 2026-12-23.
