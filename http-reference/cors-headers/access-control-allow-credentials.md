---
header: Access-Control-Allow-Credentials
description: "Response header CORS yang menyatakan bahwa response untuk request berkredensial (cookie, autentikasi HTTP, sertifikat client) boleh dibaca kode di origin pemanggil. Satu-satunya nilai valid adalah `true`."
kinds: [cors, response]
example: "Access-Control-Allow-Credentials: true"
relevance:
  web: tinggi
  android: tidak relevan
  webview: tinggi
lifecycle: standard
spec:
  - label: "Fetch Standard — Access-Control-Allow-Credentials"
    url: "https://fetch.spec.whatwg.org/#http-access-control-allow-credentials"
  - label: "MDN: Access-Control-Allow-Credentials"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Credentials"
related:
  - http-reference/request-headers/cookie.md
---

# Access-Control-Allow-Credentials

| Atribut | Nilai |
|---|---|
| Nama header | `Access-Control-Allow-Credentials` (ACAC) |
| Jenis | CORS — response header |
| Pengirim | Server API, middleware CORS |
| Pemroses | Browser dan WebView |
| Status | Standar aktif (Fetch Standard) |

## Definisi

ACAC menyatakan apakah response boleh dibagikan kepada kode pemanggil ketika **mode kredensial**
request adalah `include` — yaitu request yang membawa cookie atau kredensial lain secara otomatis.

## Fungsi utama

Mengizinkan aplikasi web di origin lain membaca response yang bergantung pada sesi pengguna.

## Mengapa header ini ada

Secara bawaan, MDN mencatat browser **tidak** mengirim kredensial pada `fetch()` atau XHR lintas origin.
Bila aplikasi sengaja memintanya, server harus menyatakan persetujuan secara eksplisit — karena di sinilah
data pribadi pengguna dipertaruhkan.

## Sintaks

```text
Access-Control-Allow-Credentials: true
```

## Contoh nilai yang valid

```http
Access-Control-Allow-Credentials: true
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `true` | Satu-satunya nilai valid; response berkredensial boleh dibaca |
| (header tidak ada) | Response berkredensial tidak boleh dibaca kode pemanggil |

## Mekanisme internal

1. Client meminta kredensial (`fetch(url, { credentials: "include" })`).
2. Pada preflight, ACAC menyatakan request sebenarnya boleh membawa kredensial.
3. Pada response sebenarnya, browser hanya membuka response bila ACAC bernilai `true` **dan**
   ACAO berisi origin spesifik (bukan `*`). Pada request berkredensial, nilai `*` di
   `Access-Control-Allow-Headers`, `Access-Control-Allow-Methods`, dan `Access-Control-Expose-Headers`
   diperlakukan sebagai teks harfiah, bukan wildcard.

## Hubungan dengan header lain

- **`Access-Control-Allow-Origin`** — wajib origin eksplisit.
- **`Cookie`**/**`Set-Cookie`** — atribut `SameSite` tetap berlaku; CORS tidak melonggarkannya.

## Relevansi keamanan

Kombinasi ACAC `true` dengan ACAO yang memantulkan origin sembarang adalah salah satu kesalahan CORS
paling berbahaya: situs lain dapat membaca data pribadi pengguna yang sedang login.

## Konsekuensi salah konfigurasi

Data akun, pinjaman, atau transaksi dapat dibaca oleh situs yang dikunjungi pengguna.

## Rekomendasi konfigurasi defensif

- Aktifkan ACAC hanya untuk origin yang benar-benar membutuhkan sesi lintas origin.
- Pertimbangkan arsitektur same-origin (misalnya API di bawah domain yang sama melalui reverse proxy)
  agar CORS berkredensial tidak diperlukan.

## Relevansi untuk website

Tinggi untuk API berbasis cookie yang dipanggil dari origin lain.

## Relevansi untuk Android native

Tidak relevan.

## Relevansi untuk WebView

Tinggi bila halaman di WebView memanggil API lintas origin dengan cookie.

## Referensi resmi

- Fetch Standard — Access-Control-Allow-Credentials: https://fetch.spec.whatwg.org/#http-access-control-allow-credentials
- MDN Web Docs — CORS: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS
- MDN Web Docs — Access-Control-Allow-Credentials: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Credentials

Terakhir diverifikasi: 2026-12-23.
