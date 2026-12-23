---
header: Range
description: "Request header yang meminta hanya sebagian representation, biasanya dalam satuan byte. Server yang mendukung menjawab 206 Partial Content; server boleh mengabaikannya dan mengirim representation utuh."
kinds: [request]
example: "Range: bytes=1048576-"
relevance:
  web: rendah
  android: sedang
  webview: rendah
lifecycle: standard
spec:
  - label: "RFC 9110 §14.2 — Range"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-14.2"
  - label: "RFC 9110 §13.1.5 — If-Range"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.5"
  - label: "MDN: Range"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Range"
related:
  - http-reference/status-codes/206-partial-content.md
---

# Range

| Atribut | Nilai |
|---|---|
| Nama header | `Range` |
| Jenis | Request header (range request) |
| Pengirim | Browser (media, unduhan), pengelola unduhan, HTTP library |
| Pemroses | Server asal atau CDN yang mendukung range request |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §14.2: `Range` pada request `GET` meminta server mengirim **satu atau lebih bagian**
dari representation terpilih, bukan seluruhnya.

## Fungsi utama

Melanjutkan unduhan yang terputus, melompat ke posisi tertentu pada audio/video, dan mengunduh
berkas besar per bagian.

## Mengapa header ini ada

Berkas besar dan jaringan tidak stabil membuat pengunduhan ulang dari awal sangat boros. Range
request memungkinkan melanjutkan dari titik terakhir.

## Sintaks

```text
Range: bytes=<awal>-<akhir>
Range: bytes=<awal>-
Range: bytes=-<jumlah-terakhir>
Range: bytes=<r1>, <r2>, ...
```

## Contoh nilai yang valid

```http
Range: bytes=0-1048575
Range: bytes=1048576-
Range: bytes=-500
Range: bytes=0-99, 200-299
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `bytes=0-1048575` | 1 MiB pertama (indeks byte inklusif) |
| `bytes=1048576-` | Dari byte ke-1.048.576 sampai akhir |
| `bytes=-500` | 500 byte terakhir |
| `bytes=0-99, 200-299` | Beberapa rentang; response berformat `multipart/byteranges` |

## Mekanisme internal

1. Server yang mendukung biasanya mengiklankan `Accept-Ranges: bytes`.
2. Bila request juga membawa `If-Range` dan versi berkas sudah berubah, server mengirim berkas
   **utuh** (`200`).
3. Rentang yang valid → `206 Partial Content` dengan `Content-Range`; rentang yang tidak dapat
   dipenuhi → `416 Range Not Satisfiable`.
4. Server boleh mengabaikan `Range` sepenuhnya dan menjawab `200`.

## Hubungan dengan header lain

- **`Accept-Ranges`**, **`Content-Range`** (response).
- **`If-Range`** + **`ETag`** — memastikan bagian-bagian berasal dari versi berkas yang sama.

## Relevansi keamanan

- **Konsumsi sumber daya**: RFC 9110 mengizinkan server mengabaikan atau menolak spesifikasi
  rentang yang tidak valid, rentang yang banyak tumpang-tindih, atau banyak rentang kecil yang
  tidak berurutan, karena pola tersebut menandakan client rusak atau upaya *denial of service*.
- **Otorisasi**: setiap range request adalah request baru yang harus diautentikasi dan
  diotorisasi — termasuk untuk berkas pribadi.

## Konsekuensi salah konfigurasi

- Server memproses ratusan rentang kecil dalam satu request sehingga beban meningkat tajam.
- Berkas pribadi dapat diambil per bagian bila pemeriksaan akses hanya dilakukan saat request pertama.

## Rekomendasi konfigurasi defensif

- Batasi jumlah rentang per request dan gabungkan rentang yang tumpang-tindih atau tolak.
- Terapkan otorisasi yang sama pada setiap request, termasuk range request.
- Gunakan `ETag` + `If-Range` agar client tidak menggabungkan bagian dari versi berbeda.

## Relevansi untuk website

Browser memakai range request otomatis untuk elemen media; pengembang jarang menetapkannya manual.

## Relevansi untuk Android native

Berguna untuk melanjutkan unduhan e-book atau media yang terputus: simpan ukuran yang sudah
diterima dan `ETag`, lalu kirim `Range` + `If-Range`. Simpan berkas parsial di penyimpanan
internal aplikasi.

## Relevansi untuk WebView

Mesin WebView memakai range request untuk pemutaran media di halaman web.

## Referensi resmi

- RFC 9110 §14 — Range Requests: https://www.rfc-editor.org/rfc/rfc9110.html#section-14
- RFC 9110 §14.2 — Range: https://www.rfc-editor.org/rfc/rfc9110.html#section-14.2
- RFC 9110 §13.1.5 — If-Range: https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.5
- MDN Web Docs — Range: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Range

Terakhir diverifikasi: 2026-12-23.
