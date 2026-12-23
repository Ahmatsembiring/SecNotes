---
header: Content-Type
description: "Header yang menyatakan media type content beserta parameternya (misalnya `charset` atau `boundary`). Menentukan cara server mem-parse body request dan cara browser menafsirkan response."
kinds: [representation, request, response]
example: "Content-Type: application/json"
relevance:
  web: tinggi
  android: sedang
  webview: tinggi
lifecycle: standard
spec:
  - label: "RFC 9110 §8.3 — Content-Type"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-8.3"
  - label: "IANA Media Types Registry"
    url: "https://www.iana.org/assignments/media-types/media-types.xhtml"
  - label: "MDN: Content-Type"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Type"
related:
  - http-reference/status-codes/415-unsupported-media-type.md
---

# Content-Type

| Atribut | Nilai |
|---|---|
| Nama header | `Content-Type` |
| Jenis | Representation header — dipakai di request (body) dan response |
| Pengirim | Client yang mengirim body; server yang mengirim response |
| Pemroses | Parser body di server/framework; browser/WebView untuk rendering; parser di aplikasi native |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §8.3: `Content-Type` menyatakan **media type** dari representation terkait — untuk pesan
yang membawa content, media type itulah yang dipakai penerima untuk menafsirkan data.

## Fungsi utama

- Di **request**: memberi tahu server parser mana yang harus dipakai untuk body.
- Di **response**: memberi tahu client cara menampilkan atau mem-parse data.

## Mengapa header ini ada

Byte yang sama dapat ditafsirkan sangat berbeda. `Content-Type` menghilangkan tebakan.

## Sintaks

```text
Content-Type: <type>/<subtype>[+<suffix>][; <parameter>=<nilai>]
```

## Contoh nilai yang valid

```http
Content-Type: application/json
Content-Type: application/problem+json
Content-Type: text/html; charset=utf-8
Content-Type: multipart/form-data; boundary=----batas7f3a
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `application/json` | Body berisi JSON (UTF-8 menurut RFC 8259) |
| `application/problem+json` | JSON terstruktur berisi detail error (RFC 9457) |
| `text/html; charset=utf-8` | Dokumen HTML dengan pengodean UTF-8 |
| `multipart/form-data; boundary=...` | Body terdiri atas beberapa bagian, dipisahkan string `boundary` |

## Mekanisme internal

- **Server**: framework memilih parser (JSON, form, multipart) berdasarkan `Content-Type`.
  Bila tidak didukung → `415 Unsupported Media Type`.
- **Browser**: memutuskan apakah merender HTML, menampilkan gambar, menjalankan skrip, atau
  mengunduh. Tanpa `nosniff`, browser dapat menebak tipe untuk kasus tertentu.

## Hubungan dengan header lain

- **`Accept`** — format yang diminta client; `Content-Type` adalah format yang dikirim.
- **`X-Content-Type-Options: nosniff`** — memaksa browser mematuhi `Content-Type`.
- **`Content-Disposition`** — menentukan tampil langsung atau unduh.
- **`Content-Encoding`** — coding yang diterapkan **di atas** media type.
- **CORS** — hanya tiga nilai request yang *CORS-safelisted*; nilai lain memicu preflight.

## Relevansi keamanan

- **XSS melalui tipe yang salah**: JSON berisi input pengguna yang disajikan sebagai `text/html`
  dapat dijalankan browser sebagai halaman.
- **Parser tak terduga**: server yang otomatis menerima XML padahal hanya membutuhkan JSON
  memperluas permukaan serangan (misalnya risiko XXE bila parser XML tidak diamankan).
- **Request lintas situs**: server yang mem-parse body sebagai JSON **tanpa memeriksa**
  `Content-Type` dapat menerima body dari form HTML lintas situs yang dikirim sebagai `text/plain`
  tanpa preflight.

## Konsekuensi salah konfigurasi

- Endpoint JSON mengembalikan `text/html` sehingga data pengguna ditafsirkan sebagai markup.
- Server menerima format body yang tidak diuji keamanannya.

## Rekomendasi konfigurasi defensif

- Response: tetapkan `Content-Type` eksplisit yang benar untuk setiap response, plus `nosniff`.
- Request: terima hanya media type yang didokumentasikan; tolak sisanya dengan `415`.
- Nonaktifkan parser yang tidak dipakai (misalnya XML) di framework.

## Relevansi untuk website

Tinggi: menentukan rendering browser dan memengaruhi apakah request lintas origin memerlukan preflight.

## Relevansi untuk Android native

Periksa `Content-Type` response sebelum mem-parse; jangan mem-parse halaman error HTML dari proxy
sebagai JSON. Konverter di HTTP client biasanya menetapkan `Content-Type` request secara otomatis.

## Relevansi untuk WebView

Tinggi: WebView merender berdasarkan `Content-Type` seperti browser. Bila aplikasi menyajikan
konten sendiri (misalnya melalui `shouldInterceptRequest` atau `WebViewAssetLoader`), pastikan tipe
MIME yang diberikan benar.

## Referensi resmi

- RFC 9110 §8.3 — Content-Type: https://www.rfc-editor.org/rfc/rfc9110.html#section-8.3
- RFC 8259 — JSON: https://www.rfc-editor.org/rfc/rfc8259.html
- IANA Media Types Registry: https://www.iana.org/assignments/media-types/media-types.xhtml
- OWASP XML External Entity Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/XML_External_Entity_Prevention_Cheat_Sheet.html
- MDN Web Docs — Content-Type: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Type

Terakhir diverifikasi: 2026-12-23.
