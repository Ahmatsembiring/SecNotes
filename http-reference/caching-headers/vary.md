---
header: Vary
description: "Response header yang mencantumkan header request yang memengaruhi pemilihan representation. Cache memakai daftar ini sebagai bagian dari cache key agar tidak menyajikan response untuk satu client kepada client lain."
kinds: [caching, response]
example: "Vary: Origin, Accept-Encoding"
relevance:
  web: tinggi
  android: rendah
  webview: sedang
lifecycle: standard
spec:
  - label: "RFC 9110 §12.5.5 — Vary"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-12.5.5"
  - label: "RFC 9111 §4.1 — Calculating Cache Keys with the Vary Header Field"
    url: "https://www.rfc-editor.org/rfc/rfc9111.html#section-4.1"
  - label: "MDN: Vary"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Vary"
related:
  - http-reference/cors-headers/access-control-allow-origin.md
---

# Vary

| Atribut | Nilai |
|---|---|
| Nama header | `Vary` |
| Jenis | Caching header — response |
| Pengirim | Server asal, framework, middleware (kompresi, CORS, i18n) |
| Pemroses | Cache privat dan bersama |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §12.5.5: `Vary` menjelaskan **bagian dari request** — selain method dan target URI — yang
dapat memengaruhi pemilihan representation oleh server asal.

## Fungsi utama

Memberi tahu cache: "response ini hanya boleh dipakai ulang untuk request yang nilai header-header
berikut **sama**".

## Mengapa header ini ada

Satu URL dapat menghasilkan response berbeda berdasarkan header request (bahasa, kompresi, origin).
Tanpa `Vary`, cache tidak tahu perbedaan itu dan dapat menyajikan versi yang salah.

## Sintaks

```text
Vary: <nama-header>[, <nama-header>]
Vary: *
```

## Contoh nilai yang valid

```http
Vary: Accept-Encoding
Vary: Origin
Vary: Accept, Accept-Language
Vary: *
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `Accept-Encoding` | Versi terkompres dan tidak terkompres disimpan terpisah |
| `Origin` | Response CORS berbeda per origin pemanggil |
| `Accept, Accept-Language` | Format dan bahasa memengaruhi response |
| `*` | Response bergantung pada hal di luar header request; cache tidak dapat mencocokkannya untuk dipakai ulang |

## Mekanisme internal

Cache menyimpan nilai header request yang disebut `Vary` bersama salinan. Request berikutnya hanya
dilayani dari salinan itu bila nilai header-header tersebut cocok (RFC 9111 §4.1).

## Hubungan dengan header lain

- **`Access-Control-Allow-Origin`** — bila nilainya dipilih dinamis dari `Origin`, response perlu `Vary: Origin`.
- **`Content-Encoding`** ↔ `Vary: Accept-Encoding`.
- **`Content-Language`** ↔ `Vary: Accept-Language`.
- **`Cache-Control: private`/`no-store`** — untuk response yang berbeda per pengguna, lebih aman
  daripada mencoba `Vary: Cookie` atau `Vary: Authorization` di cache bersama.

## Relevansi keamanan

`Vary` yang hilang adalah penyebab umum **response tertukar** di cache: header CORS untuk origin A
tersaji ke origin B, atau varian response yang dipengaruhi header tertentu tersaji ke pengguna lain.
Header request yang memengaruhi response tetapi tidak masuk cache key adalah titik rawan
*cache poisoning*.

## Konsekuensi salah konfigurasi

- CORS gagal secara acak (atau terbuka secara keliru) karena cache menyajikan
  `Access-Control-Allow-Origin` milik origin lain.
- Pengguna menerima bahasa atau format yang salah.
- `Vary` dengan terlalu banyak header membuat cache hampir tidak pernah *hit*.

## Rekomendasi konfigurasi defensif

- Setiap kali response bergantung pada header request, cantumkan header itu di `Vary`.
- Untuk konten per pengguna, gunakan `Cache-Control: private` atau `no-store`.
- Uji konfigurasi CDN untuk memastikan `Vary` dihormati.

## Relevansi untuk website

Tinggi: browser dan CDN memakai `Vary` untuk mencocokkan salinan.

## Relevansi untuk Android native

Rendah, kecuali aplikasi memakai cache HTTP yang memperhitungkan `Vary`.

## Relevansi untuk WebView

Diproses cache WebView seperti browser.

## Referensi resmi

- RFC 9110 §12.5.5 — Vary: https://www.rfc-editor.org/rfc/rfc9110.html#section-12.5.5
- RFC 9111 §4.1 — Calculating Cache Keys with the Vary Header Field: https://www.rfc-editor.org/rfc/rfc9111.html#section-4.1
- MDN Web Docs — Vary: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Vary

Terakhir diverifikasi: 2026-12-23.
