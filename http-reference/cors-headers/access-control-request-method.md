---
header: Access-Control-Request-Method
description: "Request header yang dikirim browser pada preflight CORS untuk memberi tahu server method apa yang akan dipakai request lintas origin sebenarnya."
kinds: [cors, request]
example: "Access-Control-Request-Method: PATCH"
relevance:
  web: sedang
  android: tidak relevan
  webview: sedang
lifecycle: standard
spec:
  - label: "Fetch Standard — Access-Control-Request-Method"
    url: "https://fetch.spec.whatwg.org/#http-access-control-request-method"
  - label: "MDN: Access-Control-Request-Method"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Request-Method"
---

# Access-Control-Request-Method

| Atribut | Nilai |
|---|---|
| Nama header | `Access-Control-Request-Method` (ACRM) |
| Jenis | CORS — request header (preflight `OPTIONS`) |
| Pengirim | Browser dan WebView (otomatis; *forbidden request-header*) |
| Pemroses | Server API, middleware CORS |
| Status | Standar aktif (Fetch Standard) |

## Definisi

ACRM menyatakan **method** yang akan dipakai request CORS sebenarnya. Header ini menandai sebuah
request `OPTIONS` sebagai **preflight**.

## Fungsi utama

Memberi server kesempatan menolak method lintas origin sebelum request sebenarnya dikirim.

## Mengapa header ini ada

Agar server lama yang tidak memahami CORS tidak menerima request lintas origin "berbahaya" (misalnya
`DELETE`) yang sebelumnya tidak mungkin dikirim browser.

## Sintaks

```text
Access-Control-Request-Method: <method>
```

## Contoh nilai yang valid

```http
Access-Control-Request-Method: PATCH
Access-Control-Request-Method: DELETE
```

## Penjelasan setiap nilai

Satu nama method — method yang akan dipakai request sebenarnya.

## Mekanisme internal

Browser mengirim `OPTIONS` dengan `Origin`, ACRM, dan bila perlu `Access-Control-Request-Headers`.
Server menjawab dengan header `Access-Control-Allow-*`. Preflight tidak membawa kredensial.

## Hubungan dengan header lain

- **`Access-Control-Allow-Methods`** — jawaban server.
- **`Access-Control-Request-Headers`** — pertanyaan pendamping tentang header.
- **`Origin`** — selalu ada pada preflight.

## Relevansi keamanan

Server sebaiknya menangani preflight **sebelum** lapisan autentikasi yang mewajibkan kredensial
(karena preflight tidak membawanya), tetapi tidak boleh menjalankan logika bisnis apa pun untuk request `OPTIONS`.

## Konsekuensi salah konfigurasi

- Preflight ditolak `401` oleh middleware autentikasi → request lintas origin sah gagal.
- Handler yang memperlakukan `OPTIONS` seperti method lain → efek samping tak terduga.

## Rekomendasi konfigurasi defensif

Tangani preflight di middleware CORS khusus yang hanya mengembalikan header izin, tanpa efek samping.

## Relevansi untuk website

Sedang.

## Relevansi untuk Android native

Tidak relevan: aplikasi native tidak mengirim preflight.

## Relevansi untuk WebView

Sedang — dikirim otomatis untuk request lintas origin dari halaman di WebView.

## Referensi resmi

- Fetch Standard — Access-Control-Request-Method: https://fetch.spec.whatwg.org/#http-access-control-request-method
- MDN Web Docs — Access-Control-Request-Method: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Request-Method

Terakhir diverifikasi: 2026-12-23.
