---
status: 405
name: Method Not Allowed
description: "Method pada request line dikenal server asal tetapi tidak didukung oleh resource target. Server wajib menyertakan header `Allow` berisi method yang saat ini didukung resource tersebut."
analogy: "Seperti loket informasi yang hanya melayani pertanyaan: Anda datang untuk membayar denda, dan petugas menunjuk papan 'Loket ini hanya untuk: bertanya, melihat jadwal'."
client: "Periksa header `Allow` untuk mengetahui method yang didukung. `405` biasanya menandakan bug client atau dokumentasi yang tidak sinkron; jangan retry dengan method yang sama."
compare:
  - code: 501
    note: "`501 Not Implemented` dipakai bila server tidak mengenali method sama sekali untuk resource mana pun; `405` berarti method dikenal tetapi tidak didukung resource ini."
  - code: 404
    note: "`404` berarti resource tidak ditemukan; `405` berarti resource ada tetapi tidak menerima method tersebut."
  - code: 403
    note: "Bila method didukung tetapi pengguna tidak berhak memakainya, `403 Forbidden` lebih jujur daripada `405`."
spec:
  - label: "RFC 9110 §15.5.6 — 405 Method Not Allowed"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.6"
  - label: "RFC 9110 §10.2.1 — Allow"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.1"
  - label: "MDN: 405 Method Not Allowed"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/405"
related:
  - http-reference/response-headers/allow.md
---

# 405 Method Not Allowed

| Atribut | Nilai |
|---|---|
| Nama resmi | 405 Method Not Allowed |
| Kelas | 4xx Client Error |
| Didefinisikan di | RFC 9110 §15.5.6 |
| Heuristically cacheable | Ya |
| Header wajib | `Allow` |

## Definisi

Method yang diterima di request line **dikenal** oleh server asal tetapi **tidak didukung**
oleh resource target. Server **wajib** membuat header `Allow` yang berisi daftar method yang
saat ini didukung resource tersebut.

## Makna sederhana

"Alamat ini benar, tetapi tidak menerima jenis permintaan itu."

## Kondisi penggunaan

- `DELETE /v1/books` (koleksi) padahal penghapusan hanya per item.
- `POST` ke resource yang hanya-baca.
- `PUT` ke endpoint yang hanya mendukung `PATCH`.

## Komponen yang biasanya menghasilkan

Router framework (rute cocok untuk path tetapi tidak untuk method), atau API gateway yang
mengonfigurasi method per rute.

## Contoh response standar

```http
HTTP/1.1 405 Method Not Allowed
Allow: GET, HEAD
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "about:blank", "title": "Method Not Allowed", "status": 405, "detail": "Katalog hanya dapat dibaca melalui endpoint ini."}
```

## Header yang relevan

- **`Allow`** — wajib; daftar method yang didukung.
- **`Access-Control-Allow-Methods`** — header CORS yang berbeda: menjawab preflight, bukan
  menyatakan kemampuan resource secara umum.

## Cara client menangani

Perbaiki kode client atau sesuaikan dengan dokumentasi. Tidak ada gunanya retry.

## Penerapan pada website

Form HTML hanya dapat mengirim `GET` dan `POST`; framework yang mensimulasikan method lain
(misalnya lewat field tersembunyi) perlu dikonfigurasi konsisten dengan router server.

## Penerapan pada aplikasi Android

Lonjakan `405` setelah pembaruan API biasanya menandakan aplikasi versi lama memakai kontrak
yang sudah berubah — sinyal untuk strategi versioning (lihat API9:2023).

## Kesalahan pemahaman umum

- **"`405` boleh tanpa `Allow`."** RFC 9110 mewajibkan `Allow`.
- **"`Allow` adalah kontrol keamanan."** `Allow` hanya informasi; server tetap menolak method
  yang tidak didukung dan memeriksa izin pada method yang didukung.
- **"Endpoint yang menjawab `405` untuk `DELETE` tentu tidak bisa dihapus."** Bisa jadi
  endpoint lain menerima operasi serupa; status code satu endpoint tidak menyimpulkan
  keamanan seluruh API.

## Referensi RFC

- RFC 9110 §15.5.6 — 405 Method Not Allowed: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.6
- RFC 9110 §10.2.1 — Allow: https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.1
- MDN Web Docs — 405 Method Not Allowed: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/405

Terakhir diverifikasi: 2026-12-23.
