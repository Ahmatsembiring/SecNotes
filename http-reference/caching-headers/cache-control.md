---
header: Cache-Control
description: "Header berisi direktif yang mengatur apakah response boleh disimpan cache, oleh cache jenis apa, berapa lama dianggap segar, dan kapan harus divalidasi ulang. Dipakai di request dan response."
kinds: [caching, request, response]
example: "Cache-Control: no-store"
relevance:
  web: tinggi
  android: sedang
  webview: tinggi
lifecycle: standard
spec:
  - label: "RFC 9111 §5.2 — Cache-Control"
    url: "https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2"
  - label: "RFC 9111 §3.5 — Storing Responses to Authenticated Requests"
    url: "https://www.rfc-editor.org/rfc/rfc9111.html#section-3.5"
  - label: "RFC 8246 — HTTP Immutable Responses"
    url: "https://www.rfc-editor.org/rfc/rfc8246.html"
  - label: "MDN: Cache-Control"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control"
related:
  - api-security/04-http-response/02-redirect-caching-dan-pagination.md
---

# Cache-Control

| Atribut | Nilai |
|---|---|
| Nama header | `Cache-Control` |
| Jenis | Caching header — request dan response |
| Pengirim | Server/aplikasi (response); browser atau client (request) |
| Pemroses | Cache privat (browser, WebView, cache aplikasi) dan cache bersama (CDN, proxy) |
| Status | Standar aktif (RFC 9111); menggantikan `Pragma` yang dinyatakan deprecated |

## Definisi

RFC 9111 §5.2: `Cache-Control` dipakai untuk menyatakan **direktif bagi cache** di sepanjang rantai
request/response.

## Fungsi utama

Menentukan **boleh disimpan atau tidak**, **di cache jenis apa**, **berapa lama segar**, dan
**kapan wajib divalidasi**.

## Mengapa header ini ada

HTTP/1.0 hanya memiliki `Expires` dan `Pragma`, yang terlalu kasar dan bergantung pada sinkronisasi
jam. `Cache-Control` memberi kendali relatif dan terperinci.

## Sintaks

```text
Cache-Control: <direktif>[=<nilai>], <direktif>, ...
```

## Contoh nilai yang valid

```http
Cache-Control: no-store
Cache-Control: private, max-age=60
Cache-Control: public, max-age=300, must-revalidate
Cache-Control: public, max-age=31536000, immutable
Cache-Control: no-cache
```

## Penjelasan setiap nilai

**Direktif response yang paling penting:**

| Direktif | Arti |
|---|---|
| `no-store` | Jangan simpan bagian mana pun dari request/response di cache apa pun |
| `no-cache` | **Boleh** disimpan, tetapi wajib divalidasi ke server asal sebelum setiap pemakaian ulang |
| `private` | Hanya cache privat (misalnya browser) yang boleh menyimpan |
| `public` | Cache mana pun boleh menyimpan, termasuk untuk request berkredensial |
| `max-age=<detik>` | Segar selama sekian detik sejak dibuat |
| `s-maxage=<detik>` | Seperti `max-age`, khusus cache bersama (mengesampingkan `max-age` di sana) |
| `must-revalidate` | Setelah basi, tidak boleh dipakai tanpa validasi berhasil |
| `immutable` | Representation tidak akan berubah selama segar (RFC 8246) |
| `stale-while-revalidate`, `stale-if-error` | Izin terbatas memakai salinan basi (RFC 5861) |

**Direktif request yang umum:** `no-cache` (minta validasi ke server asal), `no-store`,
`max-age=0`, `only-if-cached`.

> **Catatan:** `no-cache` **bukan** berarti "jangan simpan". Untuk data sensitif, yang dibutuhkan
> adalah `no-store`.

## Mekanisme internal

Cache mem-parse direktif saat menerima response: memutuskan apakah menyimpan, lalu menghitung umur
kesegaran dari `s-maxage`/`max-age`/`Expires` (urutan prioritas tersebut). Saat request datang, cache
memeriksa kesegaran dan direktif request sebelum menyajikan salinan.

## Hubungan dengan header lain

- **`Expires`** — diabaikan bila `max-age` ada.
- **`ETag`**, **`Last-Modified`** — validator untuk revalidasi.
- **`Vary`** — memperluas cache key.
- **`Authorization`** — response untuk request berkredensial tidak disimpan cache bersama kecuali
  diizinkan eksplisit (RFC 9111 §3.5).
- **`Pragma: no-cache`** — warisan HTTP/1.0; RFC 9111 menyatakan `Pragma` deprecated.

## Relevansi keamanan

Direktif yang salah dapat membuat **data pribadi tersimpan di cache bersama** dan tersaji ke
pengguna lain, atau tertinggal di penyimpanan perangkat bersama. Sebaliknya, `no-store` pada data
sensitif mencegah salinan tertinggal di cache.

## Konsekuensi salah konfigurasi

- `public, max-age=3600` pada `GET /v1/members/me` → CDN menyajikan profil satu anggota ke anggota lain.
- Tidak ada `Cache-Control` sama sekali pada response heuristically cacheable → cache menebak umur.
- Memakai `no-cache` dengan maksud "jangan simpan" → data sensitif tetap tersimpan.

## Rekomendasi konfigurasi defensif

- Data pribadi/sensitif: `Cache-Control: no-store`.
- Data publik: `public, max-age=<wajar>` + validator `ETag`.
- Tetapkan kebijakan **eksplisit** di setiap response API, termasuk response error.
- Selaraskan aturan CDN agar menghormati header dari aplikasi.

## Relevansi untuk website

Tinggi: cache browser dan CDN memproses direktif ini untuk setiap response.

## Relevansi untuk Android native

Hanya berpengaruh bila aplikasi memakai cache HTTP. Untuk `HttpURLConnection`, Android menyediakan
`android.net.http.HttpResponseCache` (API 14) yang diaktifkan dengan **memasangnya** saat aplikasi mulai.
Bila aplikasi menyimpan data sendiri (database lokal), kebijakan penyimpanan ditentukan kode
aplikasi — terapkan prinsip yang sama: jangan menyimpan data sensitif tanpa kebutuhan dan perlindungan.

## Relevansi untuk WebView

Tinggi: WebView memiliki cache yang menghormati header ini. Mode cache dapat diatur melalui
`WebSettings.setCacheMode()` (misalnya `LOAD_DEFAULT` atau `LOAD_NO_CACHE`), dan cache dapat dibersihkan
dengan `WebView.clearCache()` — misalnya saat pengguna logout.

> **Catatan kejujuran:** Cakupan `clearCache()`, yaitu apakah pembersihan berlaku untuk semua WebView di
> aplikasi, belum dapat diverifikasi dari teks dokumentasi `WebView` secara verbatim pada sesi riset ini.
> Periksa deskripsi method tersebut di dokumentasi resmi sebelum mengandalkan perilakunya.

## Referensi resmi

- RFC 9111 §5.2 — Cache-Control: https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2
- RFC 9111 §3.5 — Storing Responses to Authenticated Requests: https://www.rfc-editor.org/rfc/rfc9111.html#section-3.5
- RFC 9111 §5.4 — Pragma: https://www.rfc-editor.org/rfc/rfc9111.html#section-5.4
- RFC 8246 — HTTP Immutable Responses: https://www.rfc-editor.org/rfc/rfc8246.html
- RFC 5861 — HTTP Cache-Control Extensions for Stale Content: https://www.rfc-editor.org/rfc/rfc5861.html
- OWASP REST Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
- Android Developers — HttpResponseCache: https://developer.android.com/reference/android/net/http/HttpResponseCache
- MDN Web Docs — Cache-Control: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control

Terakhir diverifikasi: 2026-12-23.
