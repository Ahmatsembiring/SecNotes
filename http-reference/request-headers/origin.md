---
header: Origin
description: "Request header berisi origin (skema, host, port) yang memicu request. Browser mengirimnya pada request CORS, handshake WebSocket, dan request dengan method selain GET/HEAD; server memakainya untuk keputusan CORS dan sebagai salah satu pertahanan CSRF."
kinds: [request, cors]
example: "Origin: https://perpustakaan.example"
relevance:
  web: tinggi
  android: rendah
  webview: tinggi
lifecycle: standard
spec:
  - label: "Fetch Standard — Origin header"
    url: "https://fetch.spec.whatwg.org/#http-origin"
  - label: "RFC 6454 §7 — The HTTP Origin Header Field"
    url: "https://www.rfc-editor.org/rfc/rfc6454.html#section-7"
  - label: "OWASP Cross-Site Request Forgery Prevention Cheat Sheet"
    url: "https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html"
  - label: "MDN: Origin"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Origin"
related:
  - http-reference/cors-headers/INDEX.md
---

# Origin

| Atribut | Nilai |
|---|---|
| Nama header | `Origin` |
| Jenis | Request header (CORS, konteks keamanan) |
| Pengirim | Browser dan WebView (otomatis; tidak dapat diubah JavaScript) |
| Pemroses | Server API, middleware CORS, pemeriksa CSRF, server WebSocket |
| Status | Standar aktif (Fetch Standard; konsep origin dari RFC 6454) |

## Definisi

`Origin` menyatakan **asal** sebuah request: kombinasi skema, host, dan port dari dokumen atau
konteks yang memicunya. Konsep *origin* didefinisikan RFC 6454; kapan browser mengirim header
ini dan nilainya diatur oleh Fetch Standard.

## Fungsi utama

- Dasar keputusan **CORS**: server menentukan apakah origin pemanggil diizinkan membaca response.
- Sinyal **CSRF**: server dapat menolak request pengubah data yang datang dari origin asing.
- Pemeriksaan **handshake WebSocket**, yang tidak dilindungi CORS.

## Mengapa header ini ada

`Referer` dapat dihilangkan atau dipangkas karena alasan privasi, dan memuat path yang tidak
dibutuhkan. `Origin` hanya membawa informasi minimal (tanpa path) yang cukup untuk keputusan
keamanan lintas origin.

## Sintaks

```text
Origin: null
Origin: <scheme>://<host>[:<port>]
```

## Contoh nilai yang valid

```http
Origin: https://perpustakaan.example
Origin: https://admin.perpustakaan.example:8443
Origin: null
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `https://perpustakaan.example` | Skema dan host; port bawaan 443 tidak ditulis |
| `:8443` | Port non-bawaan ikut menjadi bagian origin |
| `null` | Origin *opaque* — misalnya dokumen di iframe `sandbox`, halaman `file:`, atau kondisi tertentu yang diatur kebijakan referrer |

## Mekanisme internal

Menurut Fetch Standard, browser menambahkan `Origin` pada:

1. request dengan mode **CORS** (misalnya `fetch()` lintas origin),
2. handshake **WebSocket**,
3. request dengan method **selain GET dan HEAD**, termasuk `POST` same-origin.

Nilainya diambil dari origin konteks pemicu. `Origin` termasuk *forbidden request-header*,
sehingga JavaScript halaman tidak dapat memalsukannya.

## Hubungan dengan header lain

- **`Access-Control-Allow-Origin`** — jawaban server: origin mana yang diizinkan.
- **`Vary: Origin`** — wajib dipertimbangkan bila nilai `Access-Control-Allow-Origin` dipilih
  dinamis berdasarkan `Origin`.
- **`Sec-Fetch-Site`** — informasi pelengkap tentang hubungan origin pemicu dan tujuan.
- **`Referer`** — membawa URL (bisa sebagian), bukan hanya origin.

## Relevansi keamanan

- **CORS**: membandingkan `Origin` dengan allowlist yang **persis**. Memantulkan nilai `Origin`
  apa pun ke `Access-Control-Allow-Origin` — terlebih bersama
  `Access-Control-Allow-Credentials: true` — membuat origin mana pun dapat membaca data
  pengguna.
- **`null` tidak boleh diizinkan**: origin `null` dapat dihasilkan oleh banyak konteks, termasuk
  dokumen yang dikendalikan pihak lain.
- **CSRF**: OWASP CSRF Prevention Cheat Sheet menyebut verifikasi origin melalui header standar
  sebagai lapisan pertahanan tambahan (*defense in depth*) di samping token CSRF atau
  atribut `SameSite`.

## Konsekuensi salah konfigurasi

- Pencocokan "mengandung kata" atau "berakhiran" yang longgar membuat domain lain yang mirip
  ikut diizinkan.
- Allowlist yang memuat `null` membuka akses bagi dokumen ber-origin opaque.
- `Vary: Origin` yang terlupa membuat cache menyajikan header CORS untuk origin yang salah.

## Rekomendasi konfigurasi defensif

- Simpan allowlist origin lengkap (skema + host + port) dan bandingkan secara persis.
- Jangan mengizinkan `null`.
- Untuk request pengubah data dari browser, tolak bila `Origin` ada dan tidak termasuk
  allowlist; kombinasikan dengan token CSRF atau `SameSite`.
- Periksa `Origin` sebelum menyetujui handshake WebSocket.

## Relevansi untuk website

Sangat relevan: CORS dan perlindungan CSRF untuk aplikasi web bergantung pada header ini.

## Relevansi untuk Android native

Aplikasi native **tidak** mengirim `Origin` secara otomatis dan dapat menetapkan nilai apa pun.
Karena itu `Origin` **bukan** bukti bahwa request berasal dari aplikasi atau situs tertentu;
API untuk client native mengandalkan autentikasi (token) dan otorisasi di server.

## Relevansi untuk WebView

WebView mengirim `Origin` seperti browser. Halaman yang dimuat dari `file:` memiliki origin
opaque (`null`), sehingga Android menyarankan memuat konten lokal melalui `WebViewAssetLoader`
yang menyajikannya dari origin HTTPS (`https://appassets.androidplatform.net`). API yang
dipanggil dari halaman di WebView tetap tunduk pada CORS.

## Referensi resmi

- Fetch Standard — Origin header: https://fetch.spec.whatwg.org/#http-origin
- RFC 6454 — The Web Origin Concept (§7): https://www.rfc-editor.org/rfc/rfc6454.html#section-7
- OWASP CSRF Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html
- Android Developers — Load in-app content: https://developer.android.com/develop/ui/views/layout/webapps/load-local-content
- MDN Web Docs — Origin: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Origin

Terakhir diverifikasi: 2026-12-23.
