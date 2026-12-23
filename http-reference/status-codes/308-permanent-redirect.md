---
status: 308
name: Permanent Redirect
description: "Resource target dipindahkan permanen ke URI baru; saat mengikuti redirect secara otomatis, client tidak boleh mengubah method maupun body request."
analogy: "Seperti pengumuman 'loket pendaftaran pindah permanen ke gedung B; bawa formulir yang sama ke sana mulai sekarang'."
client: "Kirim ulang request yang sama ke `Location` dan perbarui URI yang tersimpan untuk request berikutnya."
compare:
  - code: 301
    note: "`301 Moved Permanently` juga permanen, tetapi client historis boleh mengubah POST menjadi GET; `308` melarangnya."
  - code: 307
    note: "`307 Temporary Redirect` adalah padanan sementara dari `308`."
spec:
  - label: "RFC 9110 §15.4.9 — 308 Permanent Redirect"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.9"
  - label: "MDN: 308 Permanent Redirect"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/308"
---

# 308 Permanent Redirect

| Atribut | Nilai |
|---|---|
| Nama resmi | 308 Permanent Redirect |
| Kelas | 3xx Redirection |
| Didefinisikan di | RFC 9110 §15.4.9 (sebelumnya RFC 7538) |
| Heuristically cacheable | Ya |
| Header kunci | `Location` (SHOULD) |

## Definisi

Resource target telah diberi **URI permanen yang baru**, dan rujukan selanjutnya sebaiknya
memakai URI tersebut. User agent **tidak boleh mengubah method** request bila mengikuti
redirect secara otomatis.

## Makna sederhana

"Alamat ini pindah selamanya. Kirim permintaan yang sama persis ke alamat baru."

## Kondisi penggunaan

- Migrasi permanen endpoint API (misalnya `/v1/...` ke `/v2/...` selama masa transisi yang
  kompatibel).
- Pengalihan permanen yang juga harus mempertahankan `POST`/`PUT`.

## Komponen yang biasanya menghasilkan

Reverse proxy, API gateway, atau web server berdasarkan aturan routing.

## Contoh response standar

```http
HTTP/1.1 308 Permanent Redirect
Location: https://api.perpustakaan.example/v2/books
Content-Length: 0
```

## Header yang relevan

- **`Location`** — URI baru.
- **`Cache-Control`** — membatasi berapa lama redirect diingat; tanpa header ini `308` dapat
  di-cache secara heuristik.
- **`Deprecation`** / **`Sunset`** — dapat dipakai di endpoint lama sebelum redirect
  diberlakukan untuk mengumumkan rencana penghentian.

## Cara client menangani

Ikuti dengan method dan body yang sama, lalu perbarui konfigurasi URI.

## Penerapan pada website

Untuk halaman yang diakses lewat navigasi biasa, `301` dan `308` berperilaku mirip; `308`
lebih aman bila ada form `POST` yang mengarah ke URL lama.

## Penerapan pada aplikasi Android

Aplikasi versi lama yang masih memanggil endpoint lama dapat terus berfungsi selama
redirect berlaku — tetapi rencanakan penghentian endpoint lama (lihat API9:2023) dan
dorong pembaruan aplikasi.

## Kesalahan pemahaman umum

- **"`308` sama saja dengan `301`."** Perbedaannya pada larangan perubahan method.
- **"Redirect membuat endpoint lama otomatis aman."** Endpoint lama yang masih memproses
  request (bukan hanya me-redirect) tetap harus dipelihara keamanannya.

## Referensi RFC

- RFC 9110 §15.4.9 — 308 Permanent Redirect: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.9
- RFC 9745 — Deprecation header: https://www.rfc-editor.org/rfc/rfc9745.html
- MDN Web Docs — 308 Permanent Redirect: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/308

Terakhir diverifikasi: 2026-12-23.
