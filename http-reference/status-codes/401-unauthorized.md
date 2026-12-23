---
status: 401
name: Unauthorized
description: "Request tidak diterapkan karena tidak memiliki kredensial autentikasi yang valid untuk resource target. Server wajib mengirim `WWW-Authenticate` berisi minimal satu challenge."
analogy: "Seperti satpam gedung yang berkata 'saya belum tahu Anda siapa — tunjukkan kartu identitas dulu' (dan menyebutkan jenis kartu yang diterima)."
client: "Tidak ada kredensial: arahkan ke login. Token kedaluwarsa: perbarui token satu kali (refresh) lalu ulangi request; bila tetap 401, hapus sesi lokal dan minta login ulang. Hindari loop refresh tanpa batas."
compare:
  - code: 403
    note: "`403 Forbidden` berarti identitas sudah dikenali (atau tidak relevan) tetapi akses tetap ditolak; mengulang dengan kredensial yang sama tidak akan membantu."
  - code: 407
    note: "`407 Proxy Authentication Required` serupa, tetapi yang meminta autentikasi adalah proxy, dengan header `Proxy-Authenticate`."
  - code: 400
    note: "Request yang rusak secara format dijawab `400`; `401` khusus untuk kredensial yang tidak ada atau tidak valid."
spec:
  - label: "RFC 9110 §15.5.2 — 401 Unauthorized"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.2"
  - label: "RFC 9110 §11.6.1 — WWW-Authenticate"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-11.6.1"
  - label: "RFC 6750 §3 — Bearer Token: The WWW-Authenticate Response Header Field"
    url: "https://www.rfc-editor.org/rfc/rfc6750.html#section-3"
  - label: "MDN: 401 Unauthorized"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/401"
related:
  - api-security/05-authentication/02-cookie-api-key-basic-bearer.md
  - http-reference/authentication-headers/www-authenticate.md
---

# 401 Unauthorized

| Atribut | Nilai |
|---|---|
| Nama resmi | 401 Unauthorized |
| Kelas | 4xx Client Error |
| Didefinisikan di | RFC 9110 §15.5.2 |
| Heuristically cacheable | Tidak |
| Header wajib | `WWW-Authenticate` (minimal satu challenge) |

## Definisi

Request **tidak diterapkan** karena tidak memiliki **kredensial autentikasi yang valid**
untuk resource target. Server yang mengirim `401` **wajib** menyertakan header
`WWW-Authenticate` berisi minimal satu challenge. Bila request sudah membawa kredensial,
`401` berarti otorisasi ditolak untuk kredensial tersebut; user agent boleh mengulang request
dengan header `Authorization` yang baru.

## Makna sederhana

"Saya tidak tahu siapa Anda, atau bukti identitas Anda tidak berlaku."

Nama "Unauthorized" adalah warisan sejarah yang membingungkan: maknanya lebih dekat ke
**unauthenticated** (belum terautentikasi).

## Kondisi penggunaan

- Request ke endpoint terlindungi tanpa header `Authorization` atau cookie sesi.
- Access token kedaluwarsa, dicabut, tanda tangannya tidak valid, atau ditujukan untuk
  audience lain.
- Sesi server sudah berakhir.

## Komponen yang biasanya menghasilkan

- **API gateway** yang memvalidasi token sebelum meneruskan request.
- **Middleware autentikasi** di backend.
- **Authorization server** untuk request token dengan kredensial client yang salah
  (RFC 6749 §5.2 memakai `401` untuk `invalid_client` dengan autentikasi HTTP).

## Contoh response standar

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer realm="perpustakaan", error="invalid_token", error_description="The access token expired"
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/token-tidak-valid", "title": "Sesi Anda telah berakhir", "status": 401}
```

Bila request sama sekali tidak membawa kredensial, RFC 6750 §3.1 menyarankan challenge
**tanpa** kode error, misalnya `WWW-Authenticate: Bearer realm="perpustakaan"`.

## Header yang relevan

- **`WWW-Authenticate`** — wajib; menyebut skema (`Bearer`, `Basic`, dan lainnya) beserta
  parameternya.
- **`Authorization`** — header request yang membawa kredensial berikutnya.
- **`Cache-Control: no-store`** — response autentikasi tidak di-cache.

## Cara client menangani

1. Tidak ada kredensial → tampilkan layar login.
2. Token kedaluwarsa → jalankan *refresh* **satu kali**, lalu ulangi request asli.
3. Refresh gagal atau `401` berulang → hapus token lokal, minta login ulang.
4. Bila beberapa request gagal bersamaan, lakukan satu proses refresh saja dan
   antrekan request lain sampai token baru tersedia.

## Penerapan pada website

Untuk aplikasi berbasis cookie sesi, `401` dari `fetch()` biasanya memicu navigasi ke halaman
login. Browser menampilkan **dialog login bawaan** bila menerima challenge `Basic`; karena
itu API untuk aplikasi web modern umumnya memakai skema lain atau sesi cookie.

## Penerapan pada aplikasi Android

HTTP client umumnya menyediakan titik kait (interceptor atau authenticator) untuk
memperbarui token saat menerima `401`. Simpan refresh token secara aman (lihat materi
Keystore) dan pastikan logika refresh tidak berulang tanpa batas.

## Kesalahan pemahaman umum

- **"`401` berarti tidak berhak."** `401` berarti belum terautentikasi dengan benar;
  "tidak berhak" adalah `403`.
- **"Boleh mengirim `401` tanpa `WWW-Authenticate`."** RFC 9110 mewajibkannya.
- **"Pesan berbeda untuk 'pengguna tidak ada' dan 'kata sandi salah' membantu pengguna."**
  Perbedaan itu membocorkan keberadaan akun; gunakan pesan seragam.

## Referensi RFC

- RFC 9110 §15.5.2 — 401 Unauthorized: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.2
- RFC 9110 §11.6.1 — WWW-Authenticate: https://www.rfc-editor.org/rfc/rfc9110.html#section-11.6.1
- RFC 6750 §3 — Bearer Token Usage, WWW-Authenticate: https://www.rfc-editor.org/rfc/rfc6750.html#section-3
- RFC 6749 §5.2 — OAuth 2.0 Error Response: https://www.rfc-editor.org/rfc/rfc6749.html#section-5.2
- MDN Web Docs — 401 Unauthorized: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/401

Terakhir diverifikasi: 2026-12-23.
