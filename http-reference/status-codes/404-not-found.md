---
status: 404
name: Not Found
description: "Server asal tidak menemukan representation untuk resource target, atau tidak bersedia mengungkapkan bahwa resource itu ada. Tidak menyatakan apakah kondisinya sementara atau permanen."
analogy: "Seperti petugas arsip yang berkata 'berkas dengan nomor itu tidak ada pada kami' — entah memang tidak ada, entah Anda tidak boleh tahu berkas itu ada."
client: "Tampilkan keadaan 'tidak ditemukan' yang jelas. Hapus item dari cache lokal bila memang sudah tidak ada, dan jangan retry otomatis kecuali resource diharapkan segera tersedia."
compare:
  - code: 410
    note: "`410 Gone` lebih tepat bila server tahu resource dihapus secara permanen dan sengaja."
  - code: 403
    note: "`403 Forbidden` mengakui resource ada tetapi akses ditolak; `404` dapat dipakai untuk menyembunyikan keberadaannya."
  - code: 405
    note: "Bila path ada tetapi method tidak didukung, `405 Method Not Allowed` (dengan `Allow`) lebih informatif."
spec:
  - label: "RFC 9110 §15.5.5 — 404 Not Found"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.5"
  - label: "MDN: 404 Not Found"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/404"
related:
  - api-security/07-owasp-api-security/API1-broken-object-level-authorization.md
---

# 404 Not Found

| Atribut | Nilai |
|---|---|
| Nama resmi | 404 Not Found |
| Kelas | 4xx Client Error |
| Didefinisikan di | RFC 9110 §15.5.5 |
| Heuristically cacheable | Ya |
| Sifat | Tidak membedakan sementara/permanen |

## Definisi

Server asal **tidak menemukan representation** untuk resource target **atau tidak bersedia
mengungkapkan** bahwa representation itu ada. `404` tidak menyatakan apakah kondisinya
sementara atau permanen; `410 Gone` lebih disukai bila server tahu kondisinya kemungkinan
permanen.

## Makna sederhana

"Saya tidak punya apa pun untuk alamat ini — atau saya tidak akan memberitahu Anda."

## Kondisi penggunaan

- URL salah ketik atau endpoint tidak ada.
- ID objek tidak ada (`GET /v1/loans/L-999999`).
- **Menyembunyikan keberadaan resource** dari pengguna yang tidak berhak — misalnya
  pinjaman milik anggota lain dijawab `404`, bukan `403`.

## Komponen yang biasanya menghasilkan

- **Router aplikasi** — tidak ada rute yang cocok.
- **Handler** — objek tidak ditemukan di database (atau sengaja disamarkan).
- **Web server, CDN, atau API gateway** — path tidak dikenal.

## Contoh response standar

```http
HTTP/1.1 404 Not Found
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "about:blank", "title": "Not Found", "status": 404}
```

Dengan `type` bernilai `about:blank`, RFC 9457 menyarankan `title` sama dengan frasa status
HTTP yang direkomendasikan — di sini `Not Found`.

## Header yang relevan

- **`Cache-Control`** — karena `404` heuristically cacheable, nyatakan kebijakan cache dengan
  jelas, terutama untuk resource yang bisa segera dibuat.
- **`Content-Type`** — format body error.

## Cara client menangani

Tampilkan keadaan kosong yang jelas ("Pinjaman tidak ditemukan"), tawarkan navigasi kembali,
dan bersihkan cache lokal yang usang.

## Penerapan pada website

Halaman `404` untuk navigasi sebaiknya ramah dan tidak mengungkap informasi teknis (versi
server, path internal). Untuk API yang dipanggil `fetch()`, kembalikan body yang konsisten
dengan format error API.

## Penerapan pada aplikasi Android

Bedakan `404` dari kegagalan jaringan (tidak ada response sama sekali): `404` berarti server
menjawab. Hapus data lokal yang merujuk resource yang sudah tidak ada.

## Kesalahan pemahaman umum

- **"Menjawab `404` untuk objek milik orang lain sudah merupakan otorisasi."** Penyamaran
  hanya berguna bila server **benar-benar memeriksa** kepemilikan di setiap request; response
  untuk "tidak ada" dan "bukan milik Anda" juga harus tidak dapat dibedakan.
- **"`404` membuktikan endpoint tidak ada."** Server boleh memakai `404` untuk alasan
  kerahasiaan; status code saja tidak cukup untuk menyimpulkan.
- **"`404` dan `410` sama saja."** `410` menyatakan penghapusan permanen yang disengaja.

## Referensi RFC

- RFC 9110 §15.5.5 — 404 Not Found: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.5
- RFC 9457 §4.2.1 — about:blank: https://www.rfc-editor.org/rfc/rfc9457.html#section-4.2.1
- MDN Web Docs — 404 Not Found: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/404

Terakhir diverifikasi: 2026-12-23.
