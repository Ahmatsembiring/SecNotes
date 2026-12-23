---
header: WWW-Authenticate
description: "Response header berisi satu atau lebih challenge yang menyatakan skema autentikasi dan parameternya untuk resource target. Wajib pada 401 Unauthorized; untuk Bearer token juga membawa kode error seperti invalid_token atau insufficient_scope."
kinds: [auth, response]
example: "WWW-Authenticate: Bearer realm=\"perpustakaan\", error=\"invalid_token\""
relevance:
  web: sedang
  android: sedang
  webview: sedang
lifecycle: standard
spec:
  - label: "RFC 9110 §11.6.1 — WWW-Authenticate"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-11.6.1"
  - label: "RFC 6750 §3 — The WWW-Authenticate Response Header Field"
    url: "https://www.rfc-editor.org/rfc/rfc6750.html#section-3"
  - label: "Android: WebViewClient.onReceivedHttpAuthRequest"
    url: "https://developer.android.com/reference/android/webkit/WebViewClient"
  - label: "MDN: WWW-Authenticate"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/WWW-Authenticate"
related:
  - http-reference/status-codes/401-unauthorized.md
---

# WWW-Authenticate

| Atribut | Nilai |
|---|---|
| Nama header | `WWW-Authenticate` |
| Jenis | Response header — autentikasi |
| Pengirim | Resource server, API gateway, authorization server |
| Pemroses | Browser (dialog login untuk skema tertentu), HTTP library, kode aplikasi |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §11.6.1: `WWW-Authenticate` menyatakan **skema autentikasi** dan parameter yang berlaku
untuk resource target. Server yang mengirim `401` **wajib** menyertakannya dengan minimal satu
challenge; server **boleh** menyertakannya di response lain untuk menyatakan bahwa kredensial
(atau kredensial lain) dapat mengubah hasil.

## Fungsi utama

Memberi tahu client **cara** mengautentikasi diri — dan, untuk Bearer token, **mengapa** kredensial
sebelumnya ditolak.

## Mengapa header ini ada

Tanpa challenge, client tidak tahu skema apa yang diterima server atau apa yang salah dengan
kredensialnya.

## Sintaks

```text
WWW-Authenticate: <auth-scheme> [<parameter>="<nilai>", ...][, <challenge lain>]
```

## Contoh nilai yang valid

```http
WWW-Authenticate: Bearer realm="perpustakaan"
WWW-Authenticate: Bearer realm="perpustakaan", error="invalid_token", error_description="The access token expired"
WWW-Authenticate: Bearer error="insufficient_scope", scope="books:write"
WWW-Authenticate: Basic realm="admin-internal", charset="UTF-8"
```

## Penjelasan setiap nilai

| Parameter | Arti |
|---|---|
| `realm` | Ruang perlindungan; kredensial berlaku untuk realm ini |
| `error="invalid_request"` | Request cacat (RFC 6750 → `400`) |
| `error="invalid_token"` | Token kedaluwarsa, dicabut, rusak, atau tidak valid (→ `401`) |
| `error="insufficient_scope"` | Token valid tetapi scope kurang (→ `403`), boleh disertai `scope` yang dibutuhkan |
| `error_description` | Penjelasan untuk pengembang, bukan untuk pengguna akhir |
| `charset="UTF-8"` | Untuk `Basic`: pengodean username/password (RFC 7617) |

Menurut RFC 6750 §3.1, bila request sama sekali tidak membawa informasi autentikasi, server
sebaiknya **tidak** menyertakan kode error.

## Mekanisme internal

Client membaca challenge, memilih skema yang didukung, memperoleh atau memperbarui kredensial, lalu
mengulang request dengan `Authorization`. Browser menampilkan dialog login bawaan untuk challenge
skema seperti `Basic`.

## Hubungan dengan header lain

- **`Authorization`** — jawaban client.
- **`401`** (wajib), **`403`** (opsional, mis. `insufficient_scope`).
- **`Proxy-Authenticate`** — padanan untuk proxy (`407`).
- **CORS** — `WWW-Authenticate` bukan *CORS-safelisted response header*; JavaScript lintas origin
  hanya dapat membacanya bila server mengeksposnya lewat `Access-Control-Expose-Headers`.

## Relevansi keamanan

- `error_description` yang terlalu rinci dapat membocorkan detail validasi internal.
- Challenge `Basic` untuk API yang diakses browser memunculkan dialog login bawaan — membingungkan
  pengguna dan mendorong pengiriman password ke endpoint yang salah.
- Challenge yang konsisten membantu client menangani token kedaluwarsa dengan benar (refresh
  alih-alih logout paksa).

## Konsekuensi salah konfigurasi

- `401` tanpa `WWW-Authenticate` melanggar RFC 9110 dan membuat sebagian client gagal menangani
  autentikasi ulang.
- Pesan error yang membedakan "pengguna tidak ada" dan "token salah" membantu enumerasi.

## Rekomendasi konfigurasi defensif

- Selalu sertakan challenge pada `401`.
- Gunakan kode error RFC 6750 yang tepat; buat `error_description` generik.
- Hindari challenge `Basic` pada API yang dipanggil dari halaman web.

## Relevansi untuk website

Sedang: memengaruhi perilaku browser (dialog login) dan penanganan error di aplikasi web.

## Relevansi untuk Android native

Sedang: aplikasi memakai kode error untuk memutuskan refresh token (`invalid_token`) atau meminta
izin tambahan (`insufficient_scope`).

## Relevansi untuk WebView

Challenge autentikasi HTTP untuk halaman di WebView diteruskan ke
`WebViewClient.onReceivedHttpAuthRequest(view, handler, host, realm)`; perilaku bawaannya
**membatalkan** request. Aplikasi yang menanganinya harus memastikan host tepercaya sebelum memberikan
kredensial.

## Referensi resmi

- RFC 9110 §11.6.1 — WWW-Authenticate: https://www.rfc-editor.org/rfc/rfc9110.html#section-11.6.1
- RFC 6750 §3 — Bearer Token: WWW-Authenticate: https://www.rfc-editor.org/rfc/rfc6750.html#section-3
- RFC 7617 — Basic Authentication: https://www.rfc-editor.org/rfc/rfc7617.html
- Android Developers — WebViewClient: https://developer.android.com/reference/android/webkit/WebViewClient
- MDN Web Docs — WWW-Authenticate: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/WWW-Authenticate

Terakhir diverifikasi: 2026-12-23.
