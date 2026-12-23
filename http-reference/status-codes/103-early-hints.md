---
status: 103
name: Early Hints
description: "Response sementara berisi petunjuk awal — umumnya header `Link` — agar client dapat mulai memuat resource terkait sementara server masih menyiapkan response akhir."
analogy: "Seperti pelayan restoran yang langsung membawakan alat makan dan air minum saat pesanan Anda masih dimasak — bukan makanannya, tetapi persiapan yang mempercepat."
client: "Browser yang mendukung dapat memakai `Link` dari `103` untuk preload/preconnect; client yang tidak mendukung cukup mengabaikannya dan menunggu response akhir."
compare:
  - code: 100
    note: "`100 Continue` mengizinkan client melanjutkan mengirim body request; `103` memberi petunjuk resource yang kemungkinan dibutuhkan response akhir."
  - code: 200
    note: "Header di `103` hanyalah petunjuk; header yang benar-benar berlaku untuk representation ada di response akhir seperti `200 OK`."
spec:
  - label: "RFC 8297 — An HTTP Status Code for Indicating Hints"
    url: "https://www.rfc-editor.org/rfc/rfc8297.html"
  - label: "MDN: 103 Early Hints"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/103"
---

# 103 Early Hints

| Atribut | Nilai |
|---|---|
| Nama resmi | 103 Early Hints |
| Kelas | 1xx Informational |
| Didefinisikan di | RFC 8297 (Desember 2017, kategori **Experimental**) |
| Body | Tidak ada |
| Header terkait | `Link` (preload, preconnect) |

## Definisi

RFC 8297 mendefinisikan `103 Early Hints` sebagai response sementara untuk mengirim header
field yang **kemungkinan** akan muncul di response akhir, sehingga client dapat mulai
bertindak lebih awal — misalnya memuat stylesheet atau skrip yang pasti dibutuhkan halaman.

## Makna sederhana

"Response saya belum siap, tetapi Anda pasti akan membutuhkan berkas-berkas ini. Mulailah
memuatnya sekarang."

## Kondisi penggunaan

Terutama untuk **halaman HTML** yang butuh waktu untuk dibuat di server, sementara daftar
aset statisnya sudah diketahui. Untuk API JSON, `103` jarang memberi manfaat karena client
program tidak memuat sub-resource. MDN mencatat bahwa, demi kompatibilitas, `103` sebaiknya
hanya dikirim melalui HTTP/2 atau versi lebih baru.

## Komponen yang biasanya menghasilkan

Web server, CDN, atau framework yang mendukung pengiriman early hints sebelum aplikasi
selesai membuat response.

## Contoh response standar

```http
HTTP/1.1 103 Early Hints
Link: </assets/katalog.css>; rel=preload; as=style
Link: </assets/katalog.js>; rel=preload; as=script
```

Response akhir menyusul, misalnya:

```text
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Link: </assets/katalog.css>; rel=preload; as=style
```

## Header yang relevan

- **`Link`** (RFC 8288) dengan `rel=preload` atau `rel=preconnect`.
- Header di response akhir tetap menjadi sumber kebenaran; `103` hanya petunjuk.

## Cara client menangani

Client yang memahami `103` boleh memakai petunjuknya; client lain mengabaikannya. Petunjuk
tidak mengikat: response akhir dapat berbeda, termasuk bila response akhir ternyata error.

## Penerapan pada website

Dapat mempercepat waktu tampil halaman yang dibuat dinamis. Karena `103` dikirim
**sebelum** server menyelesaikan logikanya — termasuk keputusan autentikasi dan otorisasi —
jangan menyertakan petunjuk yang mengungkap resource khusus pengguna yang belum tentu
berhak. Batasi pada aset publik.

## Penerapan pada aplikasi Android

Aplikasi native umumnya tidak memanfaatkan `103`; HTTP library menangani 1xx secara
internal dan menyerahkan response akhir ke kode aplikasi. WebView menangani halaman web
sesuai kemampuan mesin browser di dalamnya.

## Kesalahan pemahaman umum

- **"Header di `103` berlaku untuk response akhir."** Tidak; hanya petunjuk.
- **"`103` berguna untuk semua API."** Manfaat utamanya untuk halaman web dengan banyak
  sub-resource.
- **"RFC 8297 adalah standar penuh."** Kategorinya Experimental.

## Referensi RFC

- RFC 8297 — An HTTP Status Code for Indicating Hints: https://www.rfc-editor.org/rfc/rfc8297.html
- RFC 8288 — Web Linking: https://www.rfc-editor.org/rfc/rfc8288.html
- MDN Web Docs — 103 Early Hints: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/103

Terakhir diverifikasi: 2026-12-23.
