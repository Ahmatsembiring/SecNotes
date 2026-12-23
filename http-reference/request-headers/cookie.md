---
header: Cookie
description: "Request header yang membawa cookie yang sebelumnya disimpan client untuk server tersebut. Browser menambahkannya otomatis sesuai atribut cookie — sumber kenyamanan sesi sekaligus akar risiko CSRF."
kinds: [request, auth]
example: "Cookie: __Host-sid=7f3a9c2e; tema=gelap"
relevance:
  web: tinggi
  android: sedang
  webview: tinggi
lifecycle: standard
spec:
  - label: "RFC 6265 §5.4 — The Cookie Header"
    url: "https://www.rfc-editor.org/rfc/rfc6265.html#section-5.4"
  - label: "draft-ietf-httpbis-rfc6265bis (antrean RFC Editor)"
    url: "https://datatracker.ietf.org/doc/draft-ietf-httpbis-rfc6265bis/"
  - label: "Android: HttpURLConnection (cookie manager)"
    url: "https://developer.android.com/reference/java/net/HttpURLConnection"
  - label: "Android: android.webkit.CookieManager"
    url: "https://developer.android.com/reference/android/webkit/CookieManager"
  - label: "MDN: Cookie"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cookie"
related:
  - http-reference/response-headers/set-cookie.md
  - api-security/05-authentication/02-cookie-api-key-basic-bearer.md
---

# Cookie

| Atribut | Nilai |
|---|---|
| Nama header | `Cookie` |
| Jenis | Request header (state, sering untuk autentikasi sesi) |
| Pengirim | Browser/WebView (otomatis), atau HTTP client yang memiliki *cookie store* |
| Pemroses | Server aplikasi, middleware sesi |
| Status | Standar aktif (RFC 6265; revisi 6265bis di antrean RFC Editor, belum terbit sebagai RFC) |

## Definisi

`Cookie` berisi pasangan **nama=nilai** cookie yang sebelumnya diterima client melalui
`Set-Cookie` dan masih berlaku untuk request ini. RFC 6265 §5.4 menetapkan bahwa user agent
tidak boleh melampirkan lebih dari satu header `Cookie` dalam satu request.

## Fungsi utama

Mempertahankan **state** di atas HTTP yang stateless — terutama ID sesi setelah login, juga
preferensi seperti tema tampilan.

## Mengapa header ini ada

HTTP tidak mengingat request sebelumnya. Cookie memungkinkan server "mengenali" client pada
request berikutnya tanpa pengguna mengirim ulang kredensial.

## Sintaks

```text
Cookie: <nama1>=<nilai1>; <nama2>=<nilai2>
```

Hanya pasangan nama–nilai; atribut seperti `Path`, `Secure`, atau `HttpOnly` **tidak** dikirim
kembali ke server.

## Contoh nilai yang valid

```http
Cookie: __Host-sid=7f3a9c2e
Cookie: __Host-sid=7f3a9c2e; tema=gelap
```

## Penjelasan setiap nilai

| Bagian | Arti |
|---|---|
| `__Host-sid=7f3a9c2e` | Cookie sesi; prefiks `__Host-` menandakan aturan ketat saat cookie dibuat |
| `tema=gelap` | Cookie preferensi non-sensitif |
| `; ` | Pemisah antar-cookie |

## Mekanisme internal

Saat membuat request, browser memilih cookie yang cocok dengan:

1. **domain dan path** request,
2. atribut **`Secure`** (hanya dikirim melalui HTTPS),
3. atribut **`SameSite`** dan konteks request (same-site atau cross-site),
4. masa berlaku (`Expires`/`Max-Age`).

`HttpOnly` tidak memengaruhi pengiriman; atribut itu hanya mencegah JavaScript membaca cookie.
Cookie dikirim **otomatis** — termasuk ketika request dipicu oleh situs lain, sepanjang aturan
`SameSite` mengizinkan.

## Hubungan dengan header lain

- **`Set-Cookie`** (response) — cara server menyimpan cookie di client.
- **`Access-Control-Allow-Credentials`** — untuk `fetch()` lintas origin, cookie hanya dikirim
  bila client meminta `credentials: "include"`, dan response hanya dapat dibaca bila server
  menjawab `Access-Control-Allow-Credentials: true` dengan origin spesifik.
- **`Authorization`** — alternatif membawa kredensial yang **tidak** dikirim otomatis.
- **`Vary`** / **`Cache-Control`** — response yang bergantung cookie tidak boleh disimpan di cache bersama.

## Relevansi keamanan

- **CSRF**: karena dikirim otomatis, situs lain dapat memicu request yang membawa cookie sesi
  pengguna. Pertahanannya: `SameSite`, token CSRF, dan pemeriksaan `Origin`.
- **Pencurian sesi**: cookie sesi di log, URL, atau dapat dibaca JavaScript (tanpa `HttpOnly`)
  memperbesar dampak XSS dan kebocoran log.
- **Input tidak tepercaya**: nilai cookie dapat diubah pengguna; data penting harus disimpan di
  server atau dilindungi integritasnya.

## Konsekuensi salah konfigurasi

- Endpoint pengubah data berbasis cookie tanpa perlindungan CSRF.
- Header `Cookie` tercatat utuh di log akses sehingga sesi dapat diambil alih oleh siapa pun yang
  membaca log.
- Response personal tersimpan di CDN karena kebijakan cache tidak memperhitungkan cookie.

## Rekomendasi konfigurasi defensif

- Server: jangan mencatat header `Cookie` mentah; regenerasi ID sesi setelah login; validasi
  sesi di server.
- Lindungi endpoint pengubah data dengan `SameSite` yang sesuai **dan** token CSRF atau
  pemeriksaan `Origin`.
- Tandai response personal dengan `Cache-Control: private` atau `no-store`.

## Relevansi untuk website

Sangat relevan: `Cookie` adalah *forbidden request-header*; browser yang mengatur sepenuhnya.
Desain sesi web hampir selalu melibatkan cookie.

## Relevansi untuk Android native

Tidak otomatis. Dokumentasi Android menunjukkan bahwa `HttpURLConnection` memiliki cookie
manager yang dapat diperluas, dan pengelolaan cookie tingkat VM **diaktifkan** oleh aplikasi
dengan `CookieHandler.setDefault(new CookieManager())`. Banyak API untuk aplikasi native memilih
token di header `Authorization`; bila memakai cookie, simpan dengan aman dan pahami bahwa risiko
CSRF khas browser tidak berlaku dengan cara yang sama.

## Relevansi untuk WebView

`android.webkit.CookieManager` menyimpan cookie untuk WebView. Untuk aplikasi yang menargetkan
API 21 (Lollipop) atau lebih baru, cookie pihak ketiga **ditolak secara bawaan**
(`setAcceptThirdPartyCookies`). Bila aplikasi menyuntikkan cookie sesi ke WebView, batasi pada
domain milik sendiri yang tepercaya dan hindari memuat konten pihak lain dengan sesi tersebut.

## Referensi resmi

- RFC 6265 — HTTP State Management Mechanism (§4.2, §5.4): https://www.rfc-editor.org/rfc/rfc6265.html#section-5.4
- draft-ietf-httpbis-rfc6265bis: https://datatracker.ietf.org/doc/draft-ietf-httpbis-rfc6265bis/
- Android Developers — HttpURLConnection: https://developer.android.com/reference/java/net/HttpURLConnection
- Android Developers — CookieManager (WebView): https://developer.android.com/reference/android/webkit/CookieManager
- OWASP Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- MDN Web Docs — Cookie: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cookie

Terakhir diverifikasi: 2026-12-23.
