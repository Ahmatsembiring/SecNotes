---
header: Location
description: "Response header yang merujuk resource tertentu terkait response: tujuan pengalihan pada 3xx, atau resource baru pada 201 Created. Nilainya boleh berupa URI relatif."
kinds: [response]
example: "Location: /v1/reservations/R-88"
relevance:
  web: sedang
  android: sedang
  webview: sedang
lifecycle: standard
spec:
  - label: "RFC 9110 §10.2.2 — Location"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.2"
  - label: "Android: HttpURLConnection (perilaku redirect)"
    url: "https://developer.android.com/reference/java/net/HttpURLConnection"
  - label: "Android: WebResourceRequest.isRedirect()"
    url: "https://developer.android.com/reference/android/webkit/WebResourceRequest"
  - label: "MDN: Location"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Location"
related:
  - http-reference/status-codes/3xx-redirection.md
---

# Location

| Atribut | Nilai |
|---|---|
| Nama header | `Location` |
| Jenis | Response header |
| Pengirim | Server aplikasi, web server, reverse proxy (aturan redirect) |
| Pemroses | Browser/WebView (mengikuti redirect otomatis), HTTP library, kode aplikasi |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §10.2.2: `Location` dipakai pada sebagian response untuk merujuk **resource tertentu**
yang terkait dengan response. Jenis hubungannya ditentukan oleh kombinasi method request dan
status code.

## Fungsi utama

- Pada **3xx**: URI tujuan pengalihan.
- Pada **201 Created**: URI resource utama yang baru dibuat.

## Mengapa header ini ada

Client perlu tahu ke mana harus pergi setelah redirect, atau di mana resource yang baru dibuat
dapat diambil, tanpa harus mem-parse body.

## Sintaks

```text
Location: <URI-reference>
```

## Contoh nilai yang valid

```http
Location: /v1/reservations/R-88
Location: https://perpustakaan.example/katalog
Location: ../riwayat
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `/v1/reservations/R-88` | Path absolut, diselesaikan terhadap origin target URI |
| `https://perpustakaan.example/katalog` | URI absolut |
| `../riwayat` | Referensi relatif, diselesaikan terhadap target URI request |

## Mekanisme internal

1. Client menyelesaikan nilai relatif terhadap target URI request.
2. Untuk 3xx, browser mengikuti otomatis — `301`/`302` dapat mengubah POST menjadi GET,
   `303` memakai GET, `307`/`308` mempertahankan method.
3. Bila nilai `Location` tidak memiliki *fragment* sedangkan target URI asli memilikinya,
   fragment asli diterapkan pada tujuan.

## Hubungan dengan header lain

- **Status code** 201, 301, 302, 303, 307, 308 (dan 300 bila ada pilihan bawaan).
- **`Retry-After`** — dapat menyertai 3xx untuk menyatakan waktu tunggu minimum.
- **`Content-Location`** — berbeda makna: menunjuk lokasi representation yang dikirim di body.

## Relevansi keamanan

- **Open redirect**: bila tujuan diambil dari parameter request tanpa validasi, situs tepercaya
  dapat dipakai untuk mengarahkan pengguna ke situs penipuan.
- **Injeksi header**: nilai yang memuat karakter baris baru dari input pengguna dapat merusak
  struktur response; framework modern umumnya menolaknya, tetapi validasi tetap perlu.
- **Penurunan protokol**: redirect dari HTTPS ke HTTP membuka lalu lintas berikutnya untuk disadap.

## Konsekuensi salah konfigurasi

- Tautan "kembali setelah login" yang menerima URL bebas menjadi alat phishing.
- Redirect ke HTTP menurunkan perlindungan transport.

## Rekomendasi konfigurasi defensif

- Gunakan **ID tujuan** yang dipetakan server, atau allowlist path/host; tolak URL absolut asing
  dan bentuk ambigu seperti `//host-lain`.
- Selalu arahkan ke HTTPS.
- Untuk API, lebih baik mengembalikan URI di body/`Location` pada `201` daripada memaksa client
  mengikuti redirect.

## Relevansi untuk website

Browser mengikuti redirect secara otomatis; `fetch()` dapat diatur untuk tidak mengikutinya
(opsi `redirect`). Validasi tujuan redirect adalah tanggung jawab server.

## Relevansi untuk Android native

Dokumentasi Android menyatakan `HttpURLConnection` mengikuti **hingga lima** redirect, termasuk
lintas origin server, tetapi **tidak** mengikuti redirect dari HTTPS ke HTTP atau sebaliknya.
Aplikasi yang perlu memeriksa tujuan dapat menonaktifkan pengikutan otomatis
(`setInstanceFollowRedirects(false)`) lalu membaca `Location` sendiri.

## Relevansi untuk WebView

Navigasi hasil redirect server dapat dikenali melalui `WebResourceRequest.isRedirect()` (API 24)
di `shouldOverrideUrlLoading`. Validasi skema dan host tujuan sebelum mengizinkan navigasi,
terutama untuk skema non-HTTP yang dapat memicu komponen lain di perangkat.

## Referensi resmi

- RFC 9110 §10.2.2 — Location: https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.2
- OWASP Unvalidated Redirects and Forwards Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html
- Android Developers — HttpURLConnection: https://developer.android.com/reference/java/net/HttpURLConnection
- Android Developers — WebResourceRequest: https://developer.android.com/reference/android/webkit/WebResourceRequest
- Android Developers — Unsafe URI loading: https://developer.android.com/privacy-and-security/risks/unsafe-uri-loading
- MDN Web Docs — Location: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Location

Terakhir diverifikasi: 2026-12-23.
