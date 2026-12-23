---
header: Date
description: "Header yang menyatakan tanggal dan waktu pesan dibuat, dalam format IMF-fixdate (GMT). Server asal yang memiliki jam wajib mengirimnya pada response 2xx, 3xx, dan 4xx; dipakai dalam perhitungan cache."
kinds: [response]
example: "Date: Wed, 23 Dec 2026 08:49:37 GMT"
relevance:
  web: rendah
  android: rendah
  webview: rendah
lifecycle: standard
spec:
  - label: "RFC 9110 §6.6.1 — Date"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-6.6.1"
  - label: "RFC 9110 §5.6.7 — Date/Time Formats"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-5.6.7"
  - label: "MDN: Date"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Date"
---

# Date

| Atribut | Nilai |
|---|---|
| Nama header | `Date` |
| Jenis | Header umum — terutama response (request hanya dalam kondisi tertentu) |
| Pengirim | Server asal (otomatis oleh server/framework); cache dan proxy meneruskannya |
| Pemroses | Cache (perhitungan umur), client (deteksi selisih jam) |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §6.6.1: `Date` menyatakan **tanggal dan waktu pesan dibuat**. Server asal yang memiliki
jam yang andal wajib membuatnya pada semua response 2xx, 3xx, dan 4xx, dan boleh membuatnya pada
response 1xx dan 5xx.

## Fungsi utama

Memberi titik acuan waktu untuk menghitung **umur** response di cache dan menafsirkan header waktu
lain seperti `Expires` dan `Last-Modified`.

## Mengapa header ini ada

Cache perlu tahu kapan response dibuat agar dapat menghitung apakah salinannya masih segar.

## Sintaks

```text
Date: <day-name>, <day> <month> <year> <hour>:<minute>:<second> GMT
```

## Contoh nilai yang valid

```http
Date: Wed, 23 Dec 2026 08:49:37 GMT
```

## Penjelasan setiap nilai

| Bagian | Arti |
|---|---|
| `Wed` | Nama hari (bahasa Inggris, tiga huruf) |
| `23 Dec 2026` | Tanggal, bulan (tiga huruf), tahun |
| `08:49:37 GMT` | Waktu dalam GMT — format HTTP selalu memakai GMT |

## Mekanisme internal

Server mengisi `Date` saat membuat response. Cache memakai `Date` bersama `Age` dan waktu
penerimaan untuk menghitung umur salinan (RFC 9111). Client jarang mengirim `Date` di request.

## Hubungan dengan header lain

- **`Expires`**, **`Last-Modified`**, **`Retry-After`** (format tanggal yang sama).
- **`Age`** — waktu yang telah dihabiskan response di cache.
- **`Cache-Control: max-age`** — kesegaran relatif yang tidak bergantung pada sinkronisasi jam.

## Relevansi keamanan

`Date` bukan kontrol keamanan, tetapi **sinkronisasi waktu** penting bagi keamanan: validasi masa
berlaku token (misalnya klaim `exp` dan `nbf` pada JWT) dan jendela anti-*replay* bergantung pada
jam server yang akurat. RFC 7519 mengizinkan toleransi kecil (*leeway*) untuk selisih jam.

## Konsekuensi salah konfigurasi

- Jam server yang melenceng membuat token ditolak terlalu cepat atau diterima terlalu lama.
- Perhitungan cache keliru sehingga data basi disajikan.

## Rekomendasi konfigurasi defensif

- Sinkronkan jam server dengan sumber waktu tepercaya.
- Untuk validasi waktu keamanan, pakai jam server — bukan nilai waktu yang dikirim client.
- Batasi *leeway* validasi token pada beberapa menit.

## Relevansi untuk website

Rendah; browser memakainya secara internal untuk cache. `Date` termasuk *forbidden request-header*
di Fetch Standard sehingga JavaScript tidak dapat menetapkannya pada request.

## Relevansi untuk Android native

Rendah. Bila aplikasi perlu menilai selisih jam perangkat (misalnya untuk menampilkan peringatan),
`Date` dari server dapat menjadi acuan — tetapi keputusan keamanan tetap di server.

## Relevansi untuk WebView

Rendah; ditangani mesin WebView untuk cache.

## Referensi resmi

- RFC 9110 §6.6.1 — Date: https://www.rfc-editor.org/rfc/rfc9110.html#section-6.6.1
- RFC 9111 §4.2.3 — Calculating Age: https://www.rfc-editor.org/rfc/rfc9111.html#section-4.2.3
- RFC 7519 §4.1.4 — "exp" (Expiration Time) Claim: https://www.rfc-editor.org/rfc/rfc7519.html#section-4.1.4
- MDN Web Docs — Date: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Date

Terakhir diverifikasi: 2026-12-23.
