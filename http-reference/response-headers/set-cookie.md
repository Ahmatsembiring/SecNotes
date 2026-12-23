---
header: Set-Cookie
description: "Response header yang meminta client menyimpan cookie beserta atributnya (Expires/Max-Age, Domain, Path, Secure, HttpOnly, SameSite, Partitioned). Konfigurasi atributnya menentukan seberapa aman sesi pengguna."
kinds: [response, auth]
example: "Set-Cookie: __Host-sid=7f3a9c2e; Path=/; Secure; HttpOnly; SameSite=Lax"
relevance:
  web: tinggi
  android: sedang
  webview: tinggi
lifecycle: standard
spec:
  - label: "RFC 6265 §4.1 — Set-Cookie"
    url: "https://www.rfc-editor.org/rfc/rfc6265.html#section-4.1"
  - label: "draft-ietf-httpbis-rfc6265bis (SameSite, prefiks cookie)"
    url: "https://datatracker.ietf.org/doc/draft-ietf-httpbis-rfc6265bis/"
  - label: "RFC 9110 §5.3 — Field Order (pengecualian Set-Cookie)"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-5.3"
  - label: "MDN: Set-Cookie"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie"
  - label: "OWASP Session Management Cheat Sheet"
    url: "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html"
related:
  - http-reference/request-headers/cookie.md
  - api-security/05-authentication/01-identifikasi-autentikasi-dan-sesi.md
---

# Set-Cookie

| Atribut | Nilai |
|---|---|
| Nama header | `Set-Cookie` |
| Jenis | Response header (state, sesi) |
| Pengirim | Server aplikasi, middleware sesi, kadang load balancer (cookie afinitas) |
| Pemroses | Browser/WebView (cookie store), HTTP client dengan cookie manager |
| Status | Standar aktif (RFC 6265); atribut `SameSite` dan prefiks cookie dijelaskan di draft 6265bis yang berada di antrean RFC Editor |

## Definisi

RFC 6265 §4.1: server memakai `Set-Cookie` untuk mengirim **cookie** ke user agent, yang kemudian
mengembalikannya pada request berikutnya melalui header `Cookie` sesuai atribut yang ditetapkan.

## Fungsi utama

Menyimpan ID sesi setelah login, preferensi pengguna, atau penanda lain yang perlu dikenali server
pada request berikutnya.

## Mengapa header ini ada

HTTP bersifat stateless; cookie menyediakan cara standar agar client membawa state kecil secara
otomatis.

## Sintaks

```text
Set-Cookie: <nama>=<nilai>[; Expires=<HTTP-date>][; Max-Age=<detik>][; Domain=<domain>]
            [; Path=<path>][; Secure][; HttpOnly][; SameSite=Strict|Lax|None][; Partitioned]
```

Satu header `Set-Cookie` hanya membawa **satu** cookie; untuk beberapa cookie, kirim beberapa baris
header. RFC 9110 §5.3 mencatat `Set-Cookie` sebagai pengecualian: nilainya tidak dapat digabung
menjadi satu baris dengan koma.

## Contoh nilai yang valid

```http
Set-Cookie: __Host-sid=7f3a9c2e; Path=/; Secure; HttpOnly; SameSite=Lax
Set-Cookie: tema=gelap; Max-Age=31536000; Path=/; Secure; SameSite=Lax
Set-Cookie: __Host-sid=; Path=/; Secure; HttpOnly; Max-Age=0
```

Baris terakhir menghapus cookie sesi (misalnya saat logout).

## Penjelasan setiap nilai

| Atribut | Arti | Catatan keamanan |
|---|---|---|
| `Expires` / `Max-Age` | Masa berlaku; tanpa keduanya cookie berlaku selama sesi browser | `Max-Age` lebih diutamakan bila keduanya ada |
| `Domain` | Memperluas cakupan ke subdomain | Bila dihilangkan, cookie hanya untuk host pengirim (*host-only*) — lebih sempit |
| `Path` | Membatasi path tempat cookie dikirim | **Bukan** batas keamanan antar-aplikasi di origin yang sama |
| `Secure` | Hanya dikirim melalui HTTPS | Wajib untuk cookie sesi |
| `HttpOnly` | Tidak dapat dibaca JavaScript | Mengurangi dampak XSS terhadap pencurian sesi |
| `SameSite=Strict` | Tidak dikirim pada request lintas situs | Paling ketat; dapat mengganggu alur masuk dari tautan eksternal |
| `SameSite=Lax` | Dikirim pada navigasi tingkat atas lintas situs dengan method aman | Kompromi umum untuk cookie sesi |
| `SameSite=None` | Dikirim pada semua konteks | **Harus** disertai `Secure`; perlu perlindungan CSRF lain |
| `Partitioned` | Disimpan di penyimpanan terpartisi per situs tingkat atas | Menurut MDN harus disertai `Secure` |

**Prefiks nama cookie** (dijelaskan di MDN dan draft 6265bis):

- `__Secure-` — wajib memiliki `Secure` dan ditetapkan dari halaman HTTPS.
- `__Host-` — wajib `Secure`, ditetapkan dari halaman HTTPS, **tanpa** `Domain`, dan `Path=/`.
  Prefiks ini mencegah subdomain lain menimpa cookie sesi.
- MDN juga mendokumentasikan prefiks yang lebih baru (`__Http-`, `__Host-Http-`); periksa
  dukungan browser sebelum memakainya.

## Mekanisme internal

1. Browser mem-parse `Set-Cookie`, memvalidasi atribut dan prefiks.
2. Cookie disimpan di cookie store, terikat pada domain dan path.
3. Pada request berikutnya yang cocok, browser mengirim `Cookie: nama=nilai`.

`Set-Cookie` termasuk *forbidden response-header name* di Fetch Standard: JavaScript tidak dapat
membacanya dari response `fetch()`.

## Hubungan dengan header lain

- **`Cookie`** — header request yang membawa cookie kembali.
- **`Access-Control-Allow-Credentials`** — cookie pada response lintas origin hanya disimpan bila
  request dibuat dengan kredensial dan server mengizinkan.
- **`Cache-Control`** — response yang mengandung `Set-Cookie` personal tidak boleh disimpan cache bersama.

## Relevansi keamanan

Atribut cookie sesi menentukan:

- apakah sesi dapat dicuri melalui XSS (`HttpOnly`),
- apakah sesi bocor melalui HTTP biasa (`Secure`),
- apakah request lintas situs membawa sesi (`SameSite`) — kunci pertahanan CSRF,
- apakah subdomain lain dapat menimpa sesi (`Domain`, prefiks `__Host-`).

## Konsekuensi salah konfigurasi

- Cookie sesi tanpa `HttpOnly` dapat dibaca skrip hasil XSS.
- Cookie dengan `Domain` terlalu luas dikirim ke subdomain yang dikelola pihak lain.
- `SameSite=None` tanpa perlindungan CSRF tambahan membuka request lintas situs berkredensial.
- Perilaku bawaan bila `SameSite` tidak ditetapkan **berbeda antarbrowser**; mengandalkannya
  membuat keamanan tidak konsisten.

## Rekomendasi konfigurasi defensif

```http
Set-Cookie: __Host-sid=<acak-kuat>; Path=/; Secure; HttpOnly; SameSite=Lax
```

- Tetapkan `SameSite` **secara eksplisit**.
- Gunakan ID sesi acak dengan entropi tinggi; regenerasi setelah login dan perubahan hak akses.
- Batasi masa berlaku; hapus cookie dan sesi di server saat logout.

## Relevansi untuk website

Sangat tinggi: hampir semua sesi web berbasis cookie.

## Relevansi untuk Android native

Hanya diproses bila aplikasi mengaktifkan cookie manager (misalnya `CookieHandler.setDefault(...)`
untuk `HttpURLConnection`). Atribut khas browser seperti `SameSite` tidak bermakna di client native.
Banyak aplikasi native memilih token di header `Authorization`.

## Relevansi untuk WebView

Cookie dari halaman di WebView disimpan oleh `android.webkit.CookieManager`. Untuk aplikasi yang
menargetkan API 21 atau lebih baru, cookie pihak ketiga ditolak secara bawaan. Aplikasi yang
menyalin sesi dari login native ke WebView perlu membatasi cookie hanya untuk domain tepercaya.

## Referensi resmi

- RFC 6265 — HTTP State Management Mechanism: https://www.rfc-editor.org/rfc/rfc6265.html
- draft-ietf-httpbis-rfc6265bis: https://datatracker.ietf.org/doc/draft-ietf-httpbis-rfc6265bis/
- RFC 9110 §5.3 — Field Order: https://www.rfc-editor.org/rfc/rfc9110.html#section-5.3
- OWASP Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- Android Developers — CookieManager (WebView): https://developer.android.com/reference/android/webkit/CookieManager
- MDN Web Docs — Set-Cookie: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie

Terakhir diverifikasi: 2026-12-23.
