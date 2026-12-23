---
header: Access-Control-Max-Age
description: "Response header CORS pada response preflight yang menyatakan berapa detik hasil preflight boleh disimpan browser. Bawaannya 5 detik, dan browser membatasi nilai maksimum."
kinds: [cors, response]
example: "Access-Control-Max-Age: 600"
relevance:
  web: rendah
  android: tidak relevan
  webview: rendah
lifecycle: standard
spec:
  - label: "Fetch Standard — Access-Control-Max-Age"
    url: "https://fetch.spec.whatwg.org/#http-access-control-max-age"
  - label: "MDN: Access-Control-Max-Age"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Max-Age"
---

# Access-Control-Max-Age

| Atribut | Nilai |
|---|---|
| Nama header | `Access-Control-Max-Age` (ACMA) |
| Jenis | CORS — response header (preflight) |
| Pengirim | Server API, middleware CORS |
| Pemroses | Browser dan WebView (cache preflight) |
| Status | Standar aktif (Fetch Standard) |

## Definisi

ACMA menyatakan **jumlah detik** informasi dari `Access-Control-Allow-Methods` dan
`Access-Control-Allow-Headers` boleh disimpan di cache preflight. Fetch Standard menyebut bawaannya 5 detik.

## Fungsi utama

Mengurangi jumlah request `OPTIONS` tambahan sehingga aplikasi lintas origin lebih cepat.

## Mengapa header ini ada

Tanpa cache, setiap request non-sederhana membutuhkan dua perjalanan (preflight + request sebenarnya).

## Sintaks

```text
Access-Control-Max-Age: <detik>
```

## Contoh nilai yang valid

```http
Access-Control-Max-Age: 600
Access-Control-Max-Age: 7200
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `600` | Simpan hasil preflight 10 menit |
| `7200` | 2 jam — batas maksimum di Chromium sejak v76 menurut MDN |

MDN mencatat batas browser: Firefox membatasi 24 jam (86400 detik), Chromium (v76 ke atas) 2 jam
(7200 detik); bila header tidak ada, nilai bawaan 5 detik.

## Mekanisme internal

Browser menyimpan hasil preflight per kombinasi origin, URL, dan parameter terkait; selama masih berlaku,
request berikutnya dengan method/header yang sama tidak memicu preflight baru.

## Hubungan dengan header lain

- **`Access-Control-Allow-Methods`**, **`Access-Control-Allow-Headers`** — informasi yang di-cache.

## Relevansi keamanan

Rendah. Nilai yang sangat panjang membuat perubahan kebijakan CORS (misalnya mencabut izin method)
lambat berlaku di browser yang sudah menyimpan hasil lama — walau browser tetap membatasinya.

## Konsekuensi salah konfigurasi

Preflight berulang yang tidak perlu (nilai terlalu kecil) atau perubahan kebijakan yang tertunda
(nilai terlalu besar).

## Rekomendasi konfigurasi defensif

Nilai menengah (misalnya 600–7200 detik) sesuai frekuensi perubahan kebijakan.

## Relevansi untuk website

Rendah — terutama kinerja.

## Relevansi untuk Android native

Tidak relevan.

## Relevansi untuk WebView

Rendah.

## Referensi resmi

- Fetch Standard — Access-Control-Max-Age: https://fetch.spec.whatwg.org/#http-access-control-max-age
- MDN Web Docs — Access-Control-Max-Age: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Max-Age

Terakhir diverifikasi: 2026-12-23.
