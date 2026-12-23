---
description: "Kerangka autentikasi HTTP (challenge–response): header WWW-Authenticate dan Authorization, skema yang terdaftar di IANA, varian untuk proxy, serta perbedaan kredensial yang dikirim otomatis (cookie) dan yang dilampirkan eksplisit (Bearer)."
---

# Authentication Headers

HTTP memiliki **kerangka autentikasi** bawaan berbasis *challenge–response*: server menantang
client dengan `WWW-Authenticate`, client menjawab dengan `Authorization`. Banyak API modern memakai
kerangka ini dengan skema `Bearer` untuk access token OAuth 2.0.

> **Tujuan pembelajaran:** Setelah mempelajari bagian ini Anda dapat (1) menjelaskan alur
> challenge–response HTTP, (2) membaca dan menulis header `WWW-Authenticate` dan `Authorization`
> untuk skema umum, dan (3) menjelaskan mengapa cara kredensial dikirim (otomatis atau eksplisit)
> memengaruhi risiko seperti CSRF.

> **Prasyarat:** [Identifikasi, autentikasi, dan sesi](../../api-security/05-authentication/01-identifikasi-autentikasi-dan-sesi.md).

## Alur challenge–response

```mermaid
sequenceDiagram
  participant C as Client
  participant S as API Perpustakaan
  C->>S: GET /v1/loans (tanpa kredensial)
  S-->>C: 401 Unauthorized<br/>WWW-Authenticate: Bearer realm="perpustakaan"
  Note over C: Client memperoleh access token<br/>(mis. melalui OAuth 2.0)
  C->>S: GET /v1/loans<br/>Authorization: Bearer mF_9.B5f-4.1JqM
  S-->>C: 200 OK (data pinjaman milik pemegang token)
```

## Skema autentikasi

Skema terdaftar di **IANA HTTP Authentication Scheme Registry**, antara lain `Basic`, `Bearer`,
`Digest`, `DPoP`, `Negotiate`, `HOBA`, `Mutual`, `SCRAM-SHA-256`, `Concealed`, `GNAP`,
`PrivateToken`, dan `vapid`.

| Skema | Spesifikasi | Catatan |
|---|---|---|
| `Basic` | RFC 7617 | Username:password di-encode Base64 — **bukan enkripsi**; hanya aman di atas TLS |
| `Bearer` | RFC 6750 | Siapa pun yang memegang token dapat memakainya; lindungi dari kebocoran |
| `DPoP` | RFC 9449 | Token terikat kunci milik client melalui bukti (*proof*) di header `DPoP` |
| `Digest` | RFC 7616 | Respons *challenge* berbasis hash; jarang dipakai API modern |

## Varian untuk proxy

| Untuk server asal | Untuk proxy |
|---|---|
| `401 Unauthorized` | `407 Proxy Authentication Required` |
| `WWW-Authenticate` | `Proxy-Authenticate` |
| `Authorization` | `Proxy-Authorization` |

## Dikirim otomatis vs dilampirkan eksplisit

| Cara | Contoh | Dampak |
|---|---|---|
| **Otomatis oleh browser** | Cookie sesi; kredensial `Basic` yang sudah dimasukkan pengguna | Request lintas situs dapat membawa kredensial → perlu perlindungan CSRF |
| **Eksplisit oleh kode** | `Authorization: Bearer ...` yang ditambahkan JavaScript atau aplikasi | Situs lain tidak dapat melampirkannya; risiko utama berpindah ke **pencurian token** (XSS, penyimpanan tidak aman, log) |

Tidak ada pilihan yang "aman dengan sendirinya"; masing-masing memindahkan risiko ke tempat berbeda.

## Header di bagian ini

| Header | Peran |
|---|---|
| [WWW-Authenticate](www-authenticate.md) | Challenge dari server (wajib pada `401`) |
| [Authorization](authorization.md) | Kredensial dari client |

Terkait: [Cookie](../request-headers/cookie.md), [Set-Cookie](../response-headers/set-cookie.md),
[401 Unauthorized](../status-codes/401-unauthorized.md), [403 Forbidden](../status-codes/403-forbidden.md).

## Referensi

- RFC 9110 §11 — HTTP Authentication: https://www.rfc-editor.org/rfc/rfc9110.html#section-11
- RFC 6750 — OAuth 2.0 Bearer Token Usage: https://www.rfc-editor.org/rfc/rfc6750.html
- RFC 7617 — The 'Basic' HTTP Authentication Scheme: https://www.rfc-editor.org/rfc/rfc7617.html
- RFC 9449 — OAuth 2.0 Demonstrating Proof of Possession (DPoP): https://www.rfc-editor.org/rfc/rfc9449.html
- IANA HTTP Authentication Scheme Registry: https://www.iana.org/assignments/http-authschemes/http-authschemes.xhtml
- OWASP Authentication Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html

Terakhir diverifikasi: 2026-12-23.
