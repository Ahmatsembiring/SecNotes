---
description: "Security header browser — CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, COOP, CORP, COEP: apa yang dilindungi masing-masing, siapa yang menegakkannya, dan kapan relevan untuk halaman web, API JSON, aplikasi Android native, serta WebView."
---

# Security Headers

Security header adalah response header yang meminta **browser** menerapkan pembatasan tambahan:
hanya memuat skrip dari sumber tertentu, selalu memakai HTTPS, tidak menebak tipe konten, tidak
membiarkan halaman dimuat di dalam frame situs lain, dan sebagainya.

> **Tujuan pembelajaran:** Setelah mempelajari bagian ini Anda dapat (1) menjelaskan ancaman yang
> dimitigasi setiap security header, (2) menentukan header yang relevan untuk halaman HTML, API JSON,
> dan berkas unggahan, serta (3) menjelaskan mengapa header ini **tidak** melindungi client Android
> native.

> **Prasyarat:** [Response headers](../response-headers/INDEX.md), dan konsep origin di
> [CORS headers](../cors-headers/INDEX.md).

## Prinsip utama

> **Penting:** Security header **ditegakkan oleh browser** (termasuk WebView). HTTP library di
> aplikasi Android native tidak memprosesnya. Jangan menganggap seluruh security header wajib
> diterapkan pada semua jenis API dan client — pilih berdasarkan **apa yang dirender** dan **siapa
> client-nya**.

Security header juga **bukan pengganti** perbaikan akar masalah: CSP mengurangi dampak XSS tetapi
tidak menggantikan output encoding; HSTS melindungi transport tetapi tidak memperbaiki otorisasi.

## Matriks penerapan

| Header | Halaman HTML | API JSON yang dipanggil browser | API yang hanya dipakai aplikasi native | Berkas unggahan pengguna |
|---|---|---|---|---|
| [Content-Security-Policy](content-security-policy.md) | **Utama** (kebijakan lengkap) | Dianjurkan sebagai pertahanan berlapis (`default-src 'none'; frame-ancestors 'none'`) | Tidak berpengaruh, tidak merugikan | Dianjurkan (`default-src 'none'`, `sandbox`) |
| [Strict-Transport-Security](strict-transport-security.md) | **Utama** | **Utama** | Tidak diproses; gunakan Network Security Configuration | **Utama** |
| [X-Content-Type-Options](x-content-type-options.md) | Dianjurkan | **Utama** | Tidak berpengaruh | **Utama** |
| [X-Frame-Options](x-frame-options.md) | Dianjurkan (atau `frame-ancestors`) | Dianjurkan (`DENY`) | Tidak berpengaruh | Dianjurkan |
| [Referrer-Policy](referrer-policy.md) | Dianjurkan | Opsional | Tidak berpengaruh | Opsional |
| [Permissions-Policy](permissions-policy.md) | Sesuai fitur yang dipakai | Jarang relevan | Tidak berpengaruh | Jarang relevan |
| [Cross-Origin-Opener-Policy](cross-origin-opener-policy.md) | Untuk isolasi jendela/proses | Tidak relevan (bukan dokumen) | Tidak berpengaruh | Tidak relevan |
| [Cross-Origin-Resource-Policy](cross-origin-resource-policy.md) | Untuk aset | Dianjurkan (`same-origin`/`same-site`) | Tidak berpengaruh | Sesuai kebutuhan berbagi |
| [Cross-Origin-Embedder-Policy](cross-origin-embedder-policy.md) | Hanya bila butuh *cross-origin isolation* | Tidak relevan | Tidak berpengaruh | Tidak relevan |

OWASP REST Security Cheat Sheet menganjurkan sejumlah header ini untuk response API — termasuk
`Cache-Control: no-store`, `Content-Security-Policy: frame-ancestors 'none'`,
`Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, dan `X-Frame-Options: DENY` —
karena response API dapat saja dibuka langsung di browser.

## Contoh konfigurasi untuk API JSON Perpustakaan Nusantara

```http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-store
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Content-Security-Policy: default-src 'none'; frame-ancestors 'none'
Cross-Origin-Resource-Policy: same-site
```

Untuk **halaman HTML** situs perpustakaan, kebijakan CSP-nya jauh lebih rinci (sumber skrip, gaya,
gambar), dan `Referrer-Policy` serta `Permissions-Policy` menjadi relevan.

## Mengapa tidak berlaku untuk Android native?

```mermaid
flowchart LR
  S["Server mengirim<br/>CSP, HSTS, XFO, ..."] --> B["Browser / WebView<br/>(menegakkan)"]
  S --> N["HTTP library di aplikasi native<br/>(mengabaikan)"]
  N --> P["Perlindungan setara harus datang dari:<br/>Network Security Configuration,<br/>validasi input & output di aplikasi,<br/>otorisasi di server"]
```

Aplikasi native tidak merender HTML dan tidak memiliki Same-Origin Policy. Perlindungan
transportnya diatur **Network Security Configuration** (sejak Android 9, cleartext dinonaktifkan
secara bawaan), dan keamanan data bergantung pada server.

## Referensi

- OWASP HTTP Headers Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html
- OWASP REST Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
- OWASP Secure Headers Project: https://owasp.org/www-project-secure-headers/
- Android Developers — Network security configuration: https://developer.android.com/privacy-and-security/security-config
- MDN Web Docs — HTTP headers: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers

Terakhir diverifikasi: 2026-12-23.
