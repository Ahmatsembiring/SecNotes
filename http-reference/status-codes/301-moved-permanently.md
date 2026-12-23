---
status: 301
name: Moved Permanently
description: "Resource target dipindahkan secara permanen ke URI baru yang dinyatakan `Location`; rujukan selanjutnya sebaiknya memakai URI baru. Secara historis client boleh mengubah POST menjadi GET saat mengikutinya."
analogy: "Seperti papan di pintu toko lama: 'Kami pindah permanen ke Jalan Merdeka 10' — pelanggan sebaiknya mencatat alamat baru dan tidak kembali ke alamat lama."
client: "Ikuti `Location` dan perbarui tautan yang tersimpan. Untuk request selain GET/HEAD, ingat bahwa client lama dapat mengubah method menjadi GET; untuk API gunakan `308` bila method harus dipertahankan."
compare:
  - code: 308
    note: "`308 Permanent Redirect` juga permanen, tetapi melarang perubahan method dan body — lebih tepat untuk API."
  - code: 302
    note: "`302 Found` bersifat sementara; client tetap memakai URI lama untuk request berikutnya."
spec:
  - label: "RFC 9110 §15.4.2 — 301 Moved Permanently"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.2"
  - label: "MDN: 301 Moved Permanently"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/301"
---

# 301 Moved Permanently

| Atribut | Nilai |
|---|---|
| Nama resmi | 301 Moved Permanently |
| Kelas | 3xx Redirection |
| Didefinisikan di | RFC 9110 §15.4.2 |
| Heuristically cacheable | Ya |
| Header kunci | `Location` (SHOULD) |

## Definisi

Resource target telah diberi **URI permanen yang baru**, dan rujukan di masa depan sebaiknya
memakai salah satu URI yang dilampirkan. Server sebaiknya menyertakan `Location` berisi URI
baru. RFC 9110 mencatat bahwa, karena alasan historis, user agent boleh mengubah method
`POST` menjadi `GET` untuk request berikutnya; bila perilaku itu tidak diinginkan, gunakan `308`.

## Makna sederhana

"Alamat ini sudah pindah selamanya. Pakai alamat baru."

## Kondisi penggunaan

- Pemindahan permanen halaman web atau domain (misalnya HTTP ke HTTPS, domain lama ke baru).
- Penggantian struktur URL website.

Untuk API yang menerima `POST`, `PUT`, atau `PATCH`, `308` lebih aman maknanya.

## Komponen yang biasanya menghasilkan

Web server, reverse proxy, atau CDN berdasarkan aturan redirect; kadang aplikasi backend.

## Contoh response standar

```http
HTTP/1.1 301 Moved Permanently
Location: https://perpustakaan.example/katalog
Content-Type: text/html; charset=utf-8
Content-Length: 0
```

## Header yang relevan

- **`Location`** — URI baru.
- **`Cache-Control`** — dapat membatasi berapa lama redirect diingat; tanpa header ini
  `301` dapat di-cache secara heuristik.

## Cara client menangani

Browser mengikuti otomatis dan mengingat redirect di cache. Client program sebaiknya
memperbarui konfigurasi URI yang tersimpan setelah mengetahui pemindahan permanen.

## Penerapan pada website

Cocok untuk SEO dan pemindahan permanen halaman. Karena dapat ter-cache lama, uji aturan
redirect sebelum dirilis; kesalahan `301` sulit "ditarik" dari cache browser pengguna.

## Penerapan pada aplikasi Android

`HttpURLConnection` mengikuti redirect secara default (tidak lintas HTTPS↔HTTP). Untuk
endpoint API, redirect permanen sebaiknya diikuti dengan pembaruan konfigurasi aplikasi,
bukan dibiarkan terjadi pada setiap request.

## Kesalahan pemahaman umum

- **"`301` mempertahankan method POST."** Client historis boleh mengubahnya menjadi GET;
  gunakan `308` bila method harus dipertahankan.
- **"Redirect permanen mudah dibatalkan."** Browser dapat menyimpannya di cache.
- **"Tujuan redirect boleh diambil dari parameter request."** Itu membuka risiko open
  redirect; gunakan allowlist.

## Referensi RFC

- RFC 9110 §15.4.2 — 301 Moved Permanently: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.2
- RFC 9110 §15.4 — Redirection 3xx (aturan umum): https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4
- MDN Web Docs — 301 Moved Permanently: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/301

Terakhir diverifikasi: 2026-12-23.
