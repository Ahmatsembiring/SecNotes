---
description: "Response header: metadata yang dikirim server bersama response — komponen mana yang menambahkannya (aplikasi, framework, proxy, CDN), header mana yang diproses browser tetapi diabaikan aplikasi native, dan daftar response header umum."
---

# Response Headers

Response header membawa **metadata** tentang response: lokasi resource baru, method yang
didukung, cara menyimpan cookie, kapan boleh mencoba lagi, dan perangkat lunak server. Bagian
ini membahas response header umum; header untuk representation, caching, autentikasi, keamanan
browser, dan CORS dibahas di kategori masing-masing.

> **Tujuan pembelajaran:** Setelah mempelajari bagian ini Anda dapat (1) menjelaskan komponen
> yang menambahkan atau mengubah response header di sepanjang jalur response, (2) membedakan
> header yang **ditegakkan browser** dari header yang hanya informatif, dan (3) mengonfigurasi
> response header umum secara defensif.

> **Prasyarat:** [Anatomi HTTP response](../../api-security/04-http-response/01-anatomi-http-response.md).

## Siapa yang menambahkan response header?

```mermaid
flowchart RL
  APP["Aplikasi<br/>(Location, Set-Cookie, Allow)"] --> FW["Framework / server aplikasi<br/>(Date, Content-Length)"]
  FW --> RP["Reverse proxy / API gateway<br/>(Server, Retry-After, header keamanan)"]
  RP --> CDN["CDN<br/>(Age, header cache)"]
  CDN --> CL["Client<br/>browser · WebView · aplikasi native"]
```

Setiap lapisan dapat **menambah, mengubah, atau menghapus** header. Akibatnya:

- header yang sama dapat muncul **dua kali** bila aplikasi dan proxy sama-sama menambahkannya —
  misalnya dua `Content-Security-Policy` yang saling memperketat, atau dua `Access-Control-Allow-Origin`
  yang membuat browser menolak response;
- konfigurasi keamanan sebaiknya ditetapkan di **satu tempat yang jelas** dan diverifikasi pada
  response akhir yang diterima client.

## Siapa yang memproses?

| Jenis header | Browser & WebView | Aplikasi Android native |
|---|---|---|
| Header protokol (`Location`, `Retry-After`, `Date`) | Diproses mesin browser | Diproses HTTP library atau kode aplikasi |
| `Set-Cookie` | Disimpan otomatis di cookie store | Hanya bila aplikasi mengaktifkan cookie manager |
| Header keamanan browser (CSP, HSTS, X-Frame-Options, …) | Ditegakkan | **Diabaikan** — tidak ada mesin browser |
| Header CORS | Ditegakkan untuk request lintas origin | Diabaikan — tidak ada Same-Origin Policy |

## Daftar header di bagian ini

| Header | Fungsi singkat | Relevansi keamanan utama |
|---|---|---|
| [Location](location.md) | Lokasi tujuan redirect atau resource baru | Open redirect; validasi tujuan |
| [Allow](allow.md) | Method yang didukung resource | Informatif; wajib pada `405` |
| [Content-Disposition](content-disposition.md) | Tampilkan langsung atau unduh sebagai berkas | Mencegah berkas unggahan dirender sebagai halaman |
| [Set-Cookie](set-cookie.md) | Menyimpan cookie di client | Atribut `Secure`, `HttpOnly`, `SameSite`, prefiks |
| [Retry-After](retry-after.md) | Kapan boleh mencoba lagi | Mencegah badai retry |
| [Date](date.md) | Waktu response dibuat | Perhitungan cache; selisih jam |
| [Server](server.md) | Perangkat lunak server | Hindari detail versi yang tidak perlu |

Response header yang dibahas di kategori lain:

| Header | Kategori |
|---|---|
| `Content-Type`, `Content-Length`, `Content-Encoding` | [Content types & representation](../content-types/INDEX.md) |
| `Cache-Control`, `Expires`, `ETag`, `Last-Modified`, `Vary` | [Caching headers](../caching-headers/INDEX.md) |
| `WWW-Authenticate` | [Authentication headers](../authentication-headers/INDEX.md) |
| CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP, CORP, COEP | [Security headers](../security-headers/INDEX.md) |
| `Access-Control-Allow-*`, `Access-Control-Expose-Headers`, `Access-Control-Max-Age` | [CORS headers](../cors-headers/INDEX.md) |

## Referensi

- RFC 9110 — HTTP Semantics, §10.2 Response Context Fields: https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2
- OWASP HTTP Headers Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html
- MDN Web Docs — HTTP headers: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers

Terakhir diverifikasi: 2026-12-23.
