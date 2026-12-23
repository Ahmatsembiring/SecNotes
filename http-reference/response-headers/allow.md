---
header: Allow
description: "Response header yang mencantumkan method yang didukung resource target. Wajib pada 405 Method Not Allowed dan lazim pada response OPTIONS; fungsinya murni informatif."
kinds: [response]
example: "Allow: GET, HEAD, POST"
relevance:
  web: rendah
  android: rendah
  webview: rendah
lifecycle: standard
spec:
  - label: "RFC 9110 §10.2.1 — Allow"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.1"
  - label: "MDN: Allow"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Allow"
related:
  - http-reference/status-codes/405-method-not-allowed.md
---

# Allow

| Atribut | Nilai |
|---|---|
| Nama header | `Allow` |
| Jenis | Response header (representation metadata) |
| Pengirim | Router framework, web server, API gateway |
| Pemroses | Pengembang client, alat dokumentasi; jarang diproses otomatis |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §10.2.1: `Allow` mencantumkan **method yang diiklankan didukung** oleh resource target.
Tujuannya semata-mata memberi tahu penerima tentang method request yang valid untuk resource itu.

## Fungsi utama

Memberi tahu client method apa yang dapat dipakai — terutama setelah `405 Method Not Allowed`
atau sebagai jawaban request `OPTIONS`.

## Mengapa header ini ada

Tanpanya, client yang salah memakai method hanya mendapat penolakan tanpa petunjuk perbaikan.

## Sintaks

```text
Allow: <method>, <method>, ...
```

## Contoh nilai yang valid

```http
Allow: GET, HEAD
Allow: GET, HEAD, POST
Allow:
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `GET, HEAD` | Resource hanya-baca |
| `GET, HEAD, POST` | Dapat dibaca dan menerima pembuatan item baru |
| (kosong) | Resource saat ini tidak mengizinkan method apa pun |

## Mekanisme internal

Server menyusun daftar method dari konfigurasi rute. RFC 9110 **mewajibkan** `Allow` pada response
`405`. Pada response `OPTIONS`, server dapat menyertakannya untuk menjelaskan kemampuan resource.

## Hubungan dengan header lain

- **`405 Method Not Allowed`** — wajib menyertakan `Allow`.
- **`Access-Control-Allow-Methods`** — header CORS yang berbeda: menjawab preflight browser, bukan
  menyatakan kemampuan resource secara umum.

## Relevansi keamanan

`Allow` hanya informasi. Mengosongkan atau menyembunyikannya **tidak** melindungi method yang
sebenarnya aktif; sebaliknya, mencantumkan method tidak berarti method tersebut dapat dipakai
tanpa otorisasi.

## Konsekuensi salah konfigurasi

Daftar yang tidak sinkron dengan rute sebenarnya membingungkan pengembang client dan menandakan
inventaris endpoint yang tidak terkelola (API9:2023).

## Rekomendasi konfigurasi defensif

- Hasilkan `Allow` dari konfigurasi rute yang sama dengan yang dipakai router.
- Nonaktifkan method yang tidak dibutuhkan (misalnya `TRACE`) di seluruh server.
- Tetap terapkan otorisasi pada setiap method yang didukung.

## Relevansi untuk website

Rendah; browser tidak memakai `Allow` untuk keputusan keamanan.

## Relevansi untuk Android native

Rendah; berguna saat debugging integrasi.

## Relevansi untuk WebView

Rendah.

## Referensi resmi

- RFC 9110 §10.2.1 — Allow: https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.1
- RFC 9110 §15.5.6 — 405 Method Not Allowed: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.6
- MDN Web Docs — Allow: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Allow

Terakhir diverifikasi: 2026-12-23.
