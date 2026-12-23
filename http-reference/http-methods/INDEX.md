---
description: "Referensi HTTP methods: GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS, CONNECT, TRACE — definisi, sifat safe/idempotent/cacheable, status sukses yang umum, dan catatan keamanan."
related:
  - api-security/03-http-request/02-http-methods-dan-sifatnya.md
---

# HTTP Methods

Halaman referensi ini merangkum setiap method HTTP standar dalam format yang seragam.
Penjelasan konseptual bertahap — termasuk perbandingan PUT vs PATCH dan GET vs POST — ada
di [HTTP methods dan sifatnya](../../api-security/03-http-request/02-http-methods-dan-sifatnya.md).
Data di halaman ini juga dipakai [HTTP Message Explorer](/http-reference/explorer) ketika
Anda mengklik method sebuah request.

## Ringkasan sifat method

| Method | Safe | Idempotent | Cacheable | Spesifikasi |
|---|:---:|:---:|:---:|---|
| GET | ✓ | ✓ | ✓ | RFC 9110 §9.3.1 |
| HEAD | ✓ | ✓ | ✓ | RFC 9110 §9.3.2 |
| POST | — | — | Hanya dengan syarat khusus | RFC 9110 §9.3.3 |
| PUT | — | ✓ | — | RFC 9110 §9.3.4 |
| DELETE | — | ✓ | — | RFC 9110 §9.3.5 |
| CONNECT | — | — | — | RFC 9110 §9.3.6 |
| OPTIONS | ✓ | ✓ | — | RFC 9110 §9.3.7 |
| TRACE | ✓ | ✓ | — | RFC 9110 §9.3.8 |
| PATCH | — | Tidak dijamin | — | RFC 5789 |

**Safe** berarti maksud request hanya membaca. **Idempotent** berarti efek yang dimaksud
sama walaupun request diulang. **Cacheable** berarti response-nya boleh disimpan cache
sesuai aturan RFC 9111.

## GET

**Definisi:** Meminta representation terkini dari resource target.

**Safe:** Ya — tidak boleh dipakai untuk mengubah state, karena dapat dipicu prefetch, crawler, atau pratinjau tautan tanpa niat pengguna.

**Idempotent:** Ya — aman diulang otomatis.

**Cacheable:** Ya — response boleh disimpan cache sesuai `Cache-Control`; data pribadi harus diberi `no-store` atau `private`.

**Body request:** Tidak memiliki semantik yang didefinisikan; perantara dapat menolaknya, jadi jangan dirancang untuk membawa body.

**Status sukses umum:** `200 OK`, `206 Partial Content` (dengan `Range`), `304 Not Modified` (request bersyarat).

**Catatan keamanan:** Parameter berada di URL sehingga tercatat di log, riwayat, dan dapat bocor lewat `Referer`; jangan menaruh token atau data pribadi di query. Setiap akses objek tetap diotorisasi.

## HEAD

**Definisi:** Identik dengan GET, tetapi server tidak mengirim body; hanya status dan header.

**Safe:** Ya.

**Idempotent:** Ya.

**Cacheable:** Ya.

**Body request:** Tidak memiliki semantik yang didefinisikan.

**Status sukses umum:** `200 OK`, `304 Not Modified`.

**Catatan keamanan:** Harus melewati autentikasi dan otorisasi yang sama dengan GET; header seperti `Content-Length` dan status code sudah dapat mengungkap keberadaan atau ukuran resource.

## POST

**Definisi:** Meminta resource target memproses representation yang dikirim sesuai semantik resource tersebut — umumnya membuat resource baru di dalam koleksi atau memicu pemrosesan.

**Safe:** Tidak.

**Idempotent:** Tidak — mengulang request dapat menggandakan aksi; gunakan idempotency key untuk operasi penting.

**Cacheable:** Hanya bila response memuat informasi kesegaran eksplisit dan `Content-Location` yang sama dengan target; jarang dipakai di API.

**Body request:** Ya, formatnya dinyatakan `Content-Type`.

**Status sukses umum:** `201 Created` (dengan `Location`), `200 OK`, `202 Accepted`, `204 No Content`.

**Catatan keamanan:** Server — bukan client — menentukan ID dan field turunan seperti status atau harga. Terapkan allowlist properti yang boleh diisi untuk mencegah mass assignment.

## PUT

**Definisi:** Membuat atau mengganti seluruh state resource target dengan representation yang dikirim.

**Safe:** Tidak.

**Idempotent:** Ya — mengirim representation yang sama berkali-kali menghasilkan state yang sama.

**Cacheable:** Tidak.

**Body request:** Ya, berisi representation lengkap.

**Status sukses umum:** `200 OK`, `204 No Content`, `201 Created` (bila resource baru dibuat).

**Catatan keamanan:** Karena mengganti seluruh resource, batasi properti yang boleh ditulis per peran. Bila PUT dapat membuat resource di URI pilihan client, periksa hak membuat di lokasi tersebut.

## PATCH

**Definisi:** Menerapkan sekumpulan perubahan sebagian pada resource target, dalam format dokumen perubahan seperti JSON Merge Patch (`application/merge-patch+json`) atau JSON Patch (`application/json-patch+json`).

**Safe:** Tidak.

**Idempotent:** Tidak dijamin — bergantung pada isi dokumen perubahan.

**Cacheable:** Tidak dalam praktik API.

**Body request:** Ya, berisi dokumen perubahan.

**Status sukses umum:** `200 OK`, `204 No Content`.

**Catatan keamanan:** Allowlist field yang boleh diubah, validasi objek hasil akhir setelah patch diterapkan, dan gunakan `If-Match` untuk mencegah perubahan saling menimpa (`412` bila versi berubah).

## DELETE

**Definisi:** Meminta server menghapus hubungan antara resource target dan fungsinya saat ini — dalam praktik, menghapus resource.

**Safe:** Tidak.

**Idempotent:** Ya — menghapus sesuatu yang sudah terhapus tidak mengubah state lagi, walaupun response kedua boleh `404`.

**Cacheable:** Tidak.

**Body request:** Tidak memiliki semantik yang didefinisikan; hindari.

**Status sukses umum:** `204 No Content`, `200 OK`, `202 Accepted`.

**Catatan keamanan:** Operasi destruktif butuh otorisasi yang ketat dan audit log; pertimbangkan soft delete agar dapat dipulihkan.

## OPTIONS

**Definisi:** Menanyakan opsi komunikasi yang tersedia untuk resource target, atau untuk server secara umum bila target berupa `*`.

**Safe:** Ya.

**Idempotent:** Ya.

**Cacheable:** Tidak.

**Body request:** Opsional dan jarang dipakai.

**Status sukses umum:** `200 OK`, `204 No Content`.

**Catatan keamanan:** Dipakai browser untuk CORS preflight tanpa kredensial. Endpoint preflight tidak boleh mensyaratkan autentikasi, tetapi juga tidak boleh menjalankan aksi; jawab hanya dengan izin CORS yang memang dimaksudkan.

## CONNECT

**Definisi:** Meminta perantara (proxy) membuka terowongan ke tujuan yang disebut dalam bentuk `host:port`, umumnya untuk meneruskan koneksi TLS.

**Safe:** Tidak.

**Idempotent:** Tidak.

**Cacheable:** Tidak.

**Body request:** Tidak memiliki semantik yang didefinisikan.

**Status sukses umum:** `2xx` — setelahnya koneksi menjadi terowongan.

**Catatan keamanan:** Hanya relevan untuk proxy. Server aplikasi tidak perlu mendukungnya; proxy harus membatasi tujuan dan port yang boleh dihubungkan.

## TRACE

**Definisi:** Meminta penerima memantulkan kembali pesan request yang diterimanya, untuk diagnostik jalur perantara.

**Safe:** Ya.

**Idempotent:** Ya.

**Cacheable:** Tidak.

**Body request:** Tidak boleh dikirim.

**Status sukses umum:** `200 OK` dengan `Content-Type: message/http`.

**Catatan keamanan:** Memantulkan request dapat mengekspos header sensitif; RFC 9110 menyebut client tidak boleh mengirim field sensitif dalam TRACE. Nonaktifkan TRACE di server aplikasi bila tidak dibutuhkan.

## Referensi

- RFC 9110 — HTTP Semantics, §9 *Methods*: https://www.rfc-editor.org/rfc/rfc9110.html#section-9
- RFC 5789 — PATCH Method for HTTP: https://www.rfc-editor.org/rfc/rfc5789.html
- RFC 7396 — JSON Merge Patch: https://www.rfc-editor.org/rfc/rfc7396.html
- RFC 6902 — JSON Patch: https://www.rfc-editor.org/rfc/rfc6902.html
- IANA HTTP Method Registry (diperbarui 2026-06-17): https://www.iana.org/assignments/http-methods/http-methods.xhtml
- MDN Web Docs — HTTP request methods: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods

Terakhir diverifikasi: 2026-12-23.
