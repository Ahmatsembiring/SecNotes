---
description: "Pusat referensi HTTP yang dapat diakses dari semua learning path: pesan HTTP, method, status code, request/response header, caching, authentication, security header, CORS, dan glosarium — lengkap dengan relevansi untuk website, Android native, dan WebView."
---

# HTTP Reference Center

HTTP Reference Center adalah **kamus dan ensiklopedia HTTP** untuk seluruh learning path
di dokumentasi ini — Web Security, Android Security, dan API Security. Bila learning path
mengajarkan konsep secara berurutan, pusat referensi ini dipakai untuk **mencari detail**
ketika Anda membutuhkannya: "apa bedanya 401 dan 403?", "apa fungsi `Vary`?", "apakah
`Content-Security-Policy` berpengaruh pada aplikasi Android?".

> **Tujuan pembelajaran:** Setelah memakai pusat referensi ini Anda dapat (1) menafsirkan
> method, status code, dan header dengan benar menurut spesifikasi resmi, (2) menentukan
> komponen mana yang mengirim dan memproses setiap header, dan (3) membedakan kontrol
> yang ditegakkan browser dari kontrol yang harus ditegakkan server.

## Isi pusat referensi

| Bagian | Isi | Mulai dari |
|---|---|---|
| Pesan HTTP | Struktur request & response, galeri contoh pesan statis | [Pesan HTTP](http-messages/INDEX.md) |
| HTTP methods | GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS, CONNECT, TRACE | [HTTP methods](http-methods/INDEX.md) |
| Status codes | Ensiklopedia per kelas (1xx–5xx), 33 kode fokus, dan perbandingan kode yang sering tertukar | [Status codes](status-codes/INDEX.md) |
| Request headers | Header yang dikirim client | [Request headers](request-headers/INDEX.md) |
| Response headers | Header yang dikirim server | [Response headers](response-headers/INDEX.md) |
| Representation (content) | `Content-Type`, `Content-Length`, `Content-Encoding` | [Content types](content-types/INDEX.md) |
| Caching | `Cache-Control`, `ETag`, `Vary`, conditional request | [Caching headers](caching-headers/INDEX.md) |
| Authentication | `Authorization`, `WWW-Authenticate` | [Authentication headers](authentication-headers/INDEX.md) |
| Security headers | CSP, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, COOP, CORP, COEP | [Security headers](security-headers/INDEX.md) |
| CORS | Same-Origin Policy, preflight, delapan header CORS | [CORS headers](cors-headers/INDEX.md) |
| Glosarium | Istilah API & HTTP | [Glosarium](glossary/INDEX.md) |

## Alat interaktif

Selain artikel, pusat referensi ini punya alat yang datanya dibaca langsung dari file
Markdown di folder ini:

- [Status Code Dictionary](/http-reference/status-codes) — cari berdasarkan nomor atau nama.
- [Header Dictionary](/http-reference/headers) — filter berdasarkan kategori dan relevansi platform.
- [HTTP Message Explorer](/http-reference/explorer) — klik bagian pesan HTTP statis untuk
  melihat penjelasannya.
- [Glosarium interaktif](/http-reference/glossary) — klik istilah untuk penjelasan lengkap.

Semua contoh memakai domain fiktif `.example` dan bersifat statis; tidak ada alat yang
mengirim request ke sistem nyata.

## Tiga prinsip membaca referensi ini

**1. Status code saja tidak dapat dipakai untuk menyimpulkan kerentanan.** Status code
adalah ringkasan hasil pemrosesan menurut server. `200 OK` dapat menyertai data yang
seharusnya tidak dikirim; `403 Forbidden` di satu endpoint tidak menjamin endpoint lain
memeriksa hal yang sama. Penilaian keamanan selalu membutuhkan pemahaman logika
otorisasi, data, dan konteks bisnis.

**2. Tidak semua security header wajib di semua API dan semua client.** Sebagian besar
security header adalah **instruksi untuk browser**. Header seperti
`Content-Security-Policy` atau `Strict-Transport-Security` tidak berpengaruh pada aplikasi
Android native yang memakai HTTP library biasa. Setiap halaman header mencantumkan
relevansinya untuk website, Android native, dan WebView agar Anda dapat memilih dengan
sadar.

**3. Kebijakan browser tidak sama dengan kebijakan Android.** Same-Origin Policy, CORS,
cookie otomatis, dan Fetch Metadata adalah perilaku browser (dan WebView). Aplikasi
Android native tidak menerapkannya, sehingga keamanan untuk client native harus
ditegakkan di server dan di konfigurasi aplikasi (misalnya Network Security Configuration).

## Cara membaca tingkat relevansi

Setiap halaman header memuat penilaian relevansi berikut:

| Nilai | Arti |
|---|---|
| **tinggi** | Header diproses oleh platform tersebut dan berdampak langsung pada keamanan atau fungsinya. |
| **sedang** | Diproses dalam kondisi tertentu, atau dampaknya bergantung pada konfigurasi aplikasi. |
| **rendah** | Dikirim atau diterima, tetapi jarang memengaruhi keputusan keamanan di platform tersebut. |
| **tidak relevan** | Tidak diproses oleh platform tersebut. |

Penilaian ini adalah panduan belajar berdasarkan spesifikasi dan dokumentasi resmi, bukan
aturan mutlak — perilaku dapat berbeda sesuai library dan konfigurasi yang dipakai.

## Sumber utama

- RFC 9110 HTTP Semantics (Juni 2022), RFC 9111 HTTP Caching, RFC 9112 HTTP/1.1.
- IANA HTTP Status Code Registry (diperbarui 2026-12-08) dan HTTP Field Name Registry
  (diperbarui 2026-12-17).
- Fetch Standard dan HTML Standard (WHATWG), spesifikasi W3C (CSP Level 3, Permissions
  Policy, Fetch Metadata, Referrer Policy).
- MDN Web Docs sebagai dokumentasi pendukung, OWASP Cheat Sheet Series untuk rekomendasi
  keamanan, Android Developers untuk perilaku platform Android.

Daftar lengkap ada di [Referensi resmi](../api-security/REFERENCES.md).

Terakhir diverifikasi: 2026-12-23.
