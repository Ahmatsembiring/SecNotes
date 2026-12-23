---
description: "HTTP caching untuk API: cache privat vs bersama, kesegaran (freshness) vs validasi, heuristik cache, kapan data boleh disimpan, risiko keamanan cache, serta header Cache-Control, Expires, ETag, Last-Modified, If-None-Match, If-Modified-Since, dan Vary."
---

# Caching Headers

Cache menyimpan salinan response agar request berikutnya dapat dilayani lebih cepat tanpa
menghubungi server asal. Cache membuat API cepat dan hemat — tetapi cache yang salah konfigurasi
dapat **menyajikan data pribadi kepada orang lain** atau menyajikan data basi.

> **Tujuan pembelajaran:** Setelah mempelajari bagian ini Anda dapat (1) membedakan cache privat
> dan cache bersama, (2) menjelaskan alur kesegaran dan validasi, (3) memilih direktif
> `Cache-Control` yang tepat untuk data publik dan data pribadi, dan (4) mengenali risiko keamanan
> cache seperti penyimpanan response terautentikasi dan `Vary` yang hilang.

> **Prasyarat:** [Redirect, caching, dan pagination](../../api-security/04-http-response/02-redirect-caching-dan-pagination.md).

## Di mana cache berada?

| Jenis | Contoh | Siapa yang melihat salinannya |
|---|---|---|
| **Cache privat** | Cache browser, cache WebView, cache HTTP di aplikasi | Hanya satu pengguna/perangkat |
| **Cache bersama** | CDN, reverse proxy cache, proxy organisasi | **Banyak pengguna** |

Perbedaan ini menentukan keamanan: response berisi profil anggota boleh berada di cache privat
pengguna itu (bila perlu), tetapi **tidak boleh** berada di cache bersama.

## Kesegaran dan validasi

```mermaid
flowchart TD
  R["Request GET"] --> H{"Ada salinan<br/>di cache?"}
  H -- tidak --> O["Teruskan ke server asal"]
  H -- ya --> F{"Masih segar?<br/>(max-age / Expires)"}
  F -- ya --> S["Sajikan dari cache"]
  F -- tidak --> V["Validasi: kirim If-None-Match /<br/>If-Modified-Since"]
  V --> X{"Server menjawab"}
  X -- "304 Not Modified" --> S2["Perbarui metadata,<br/>sajikan salinan lama"]
  X -- "200 OK" --> N["Simpan salinan baru"]
```

- **Freshness** (kesegaran): selama umur salinan belum melewati `max-age`/`Expires`, cache boleh
  menyajikannya tanpa bertanya ke server.
- **Validation**: setelah basi, cache bertanya "apakah versi ini masih berlaku?" memakai
  validator (`ETag` atau `Last-Modified`). Jawaban `304` menghemat transfer body.
- **Heuristik**: bila response *heuristically cacheable* (misalnya `200`, `301`, `404`) tidak
  memiliki informasi kesegaran eksplisit, cache **boleh** menebak umur kesegaran (RFC 9111 §4.2.2).
  Karena itu API sebaiknya **selalu** menyatakan kebijakan cache.

## Panduan cepat untuk API

| Jenis data | Header yang disarankan |
|---|---|
| Data pribadi atau sensitif (profil, saldo, riwayat) | `Cache-Control: no-store` |
| Data personal yang boleh disimpan di perangkat pengguna saja | `Cache-Control: private, max-age=60` (pertimbangkan dengan hati-hati) |
| Data publik yang sering berubah (katalog) | `Cache-Control: public, max-age=60` + `ETag` |
| Aset statis berversi (`app.3f9a.js`) | `Cache-Control: public, max-age=31536000, immutable` |

## Risiko keamanan cache

1. **Response terautentikasi di cache bersama.** RFC 9111 §3.5 melarang cache bersama memakai
   response untuk request yang membawa `Authorization` kecuali response mengizinkannya secara
   eksplisit (misalnya dengan `public` atau `s-maxage`). Menambahkan `public` sembarangan pada data
   pribadi meruntuhkan perlindungan ini.
2. **Cache key yang tidak lengkap.** Bila response bergantung pada header request (misalnya `Origin`
   atau `Accept-Language`) tetapi `Vary` tidak menyebutnya, cache dapat menyajikan response untuk
   satu client kepada client lain.
3. **Aturan CDN yang tidak selaras dengan aplikasi.** Aturan "cache semua yang berakhiran `.css`"
   di CDN dapat menyimpan halaman pribadi bila aplikasi menafsirkan path secara longgar. Prinsip
   pencegahannya: kebijakan cache ditentukan oleh **header response dari aplikasi**, dan response
   personal selalu `no-store`.

## Header di bagian ini

| Header | Peran |
|---|---|
| [Cache-Control](cache-control.md) | Direktif utama penyimpanan dan kesegaran (request & response) |
| [Expires](expires.md) | Waktu kedaluwarsa absolut (generasi lama; kalah oleh `max-age`) |
| [ETag](etag.md) | Validator berbasis versi |
| [Last-Modified](last-modified.md) | Validator berbasis waktu |
| [If-None-Match](if-none-match.md) | Request bersyarat berbasis `ETag` |
| [If-Modified-Since](if-modified-since.md) | Request bersyarat berbasis waktu |
| [Vary](vary.md) | Header request mana yang memengaruhi response |

## Referensi

- RFC 9111 — HTTP Caching (Juni 2022): https://www.rfc-editor.org/rfc/rfc9111.html
- RFC 9110 §13 — Conditional Requests: https://www.rfc-editor.org/rfc/rfc9110.html#section-13
- MDN Web Docs — HTTP caching: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching
- OWASP REST Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html

Terakhir diverifikasi: 2026-12-23.
