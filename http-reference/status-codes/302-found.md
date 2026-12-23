---
status: 302
name: Found
description: "Resource target untuk sementara berada di URI lain yang dinyatakan `Location`; client tetap memakai URI asli untuk request berikutnya. Secara historis client boleh mengubah POST menjadi GET."
analogy: "Seperti catatan 'Petugas sedang di ruang sebelah, silakan ke sana dulu' — besok Anda tetap datang ke loket semula."
client: "Ikuti `Location` untuk request ini saja dan jangan memperbarui tautan yang tersimpan. Bila method harus dipertahankan, server sebaiknya memakai `307`."
compare:
  - code: 307
    note: "`307 Temporary Redirect` sama-sama sementara tetapi melarang perubahan method dan body."
  - code: 303
    note: "`303 See Other` secara eksplisit meminta client memakai GET ke `Location`, misalnya setelah POST."
  - code: 301
    note: "`301 Moved Permanently` menyatakan pemindahan permanen; `302` sementara."
spec:
  - label: "RFC 9110 §15.4.3 — 302 Found"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.3"
  - label: "MDN: 302 Found"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/302"
---

# 302 Found

| Atribut | Nilai |
|---|---|
| Nama resmi | 302 Found |
| Kelas | 3xx Redirection |
| Didefinisikan di | RFC 9110 §15.4.3 |
| Heuristically cacheable | Tidak |
| Header kunci | `Location` (SHOULD) |

## Definisi

Resource target **untuk sementara** berada di URI lain. Karena pengalihan dapat berubah
sewaktu-waktu, client tetap memakai target URI asli untuk request berikutnya. Server
sebaiknya menyertakan `Location`. Seperti `301`, user agent boleh — karena alasan historis —
mengubah `POST` menjadi `GET`; bila tidak diinginkan, gunakan `307`.

## Makna sederhana

"Untuk saat ini, ambil dari alamat lain dulu."

## Kondisi penggunaan

Paling sering di website: mengarahkan pengguna ke halaman login lalu kembali, atau ke
halaman sementara. Banyak framework memakai `302` sebagai redirect default.

## Komponen yang biasanya menghasilkan

Aplikasi web (setelah login/logout), web server, atau reverse proxy.

## Contoh response standar

```http
HTTP/1.1 302 Found
Location: /masuk?lanjut=riwayat
Cache-Control: no-store
Content-Length: 0
```

## Header yang relevan

- **`Location`** — tujuan sementara.
- **`Cache-Control: no-store`** — mencegah redirect yang bergantung pada sesi ter-cache.

## Cara client menangani

Ikuti untuk request ini; jangan menyimpan tujuan sebagai alamat permanen.

## Penerapan pada website

Pola umum "arahkan ke login bila belum masuk". Perhatikan parameter tujuan kembali (seperti
`lanjut=riwayat` di contoh): gunakan **ID tujuan yang dipetakan server**, bukan URL bebas,
untuk mencegah open redirect.

## Penerapan pada aplikasi Android

API untuk aplikasi native sebaiknya tidak mengandalkan `302` ke halaman login HTML; lebih
jelas mengembalikan `401` dengan `WWW-Authenticate` agar aplikasi dapat menampilkan layar
login native atau memperbarui token.

## Kesalahan pemahaman umum

- **"API boleh menjawab `302` ke halaman login bila token kedaluwarsa."** Client program
  akan menerima HTML halaman login sebagai "data"; gunakan `401`.
- **"`302` mempertahankan method."** Tidak dijamin; gunakan `307`.
- **"URL tujuan dari parameter aman bila berawalan `/`."** Bentuk seperti `//domain-lain`
  dapat ditafsirkan sebagai URL absolut; validasi dengan allowlist.

## Referensi RFC

- RFC 9110 §15.4.3 — 302 Found: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.3
- OWASP Unvalidated Redirects and Forwards Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html
- MDN Web Docs — 302 Found: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/302

Terakhir diverifikasi: 2026-12-23.
