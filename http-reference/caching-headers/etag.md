---
header: ETag
description: "Response header berisi entity tag — validator buram (opaque) untuk versi representation tertentu. Dipakai untuk validasi cache (If-None-Match → 304) dan kontrol konkurensi optimistis (If-Match → 412)."
kinds: [caching, response]
example: "ETag: \"b2041-v7\""
relevance:
  web: sedang
  android: sedang
  webview: sedang
lifecycle: standard
spec:
  - label: "RFC 9110 §8.8.3 — ETag"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-8.8.3"
  - label: "RFC 9110 §8.8.1 — Weak versus Strong"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-8.8.1"
  - label: "MDN: ETag"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag"
related:
  - http-reference/status-codes/304-not-modified.md
  - http-reference/status-codes/412-precondition-failed.md
---

# ETag

| Atribut | Nilai |
|---|---|
| Nama header | `ETag` |
| Jenis | Caching / validator header — response |
| Pengirim | Server asal atau framework (dihitung dari versi atau hash representation) |
| Pemroses | Cache, browser, aplikasi yang menerapkan request bersyarat |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §8.8.3: `ETag` berisi **entity tag** untuk representation terpilih — penanda buram yang
membedakan satu versi representation dari versi lain.

## Fungsi utama

1. **Validasi cache**: client mengirim `If-None-Match: "<etag>"`; bila sama → `304 Not Modified`.
2. **Mencegah *lost update***: client mengirim `If-Match: "<etag>"` saat mengubah; bila berbeda →
   `412 Precondition Failed`.

## Mengapa header ini ada

Validasi berbasis waktu (`Last-Modified`) hanya presisi per detik dan tidak cocok untuk semua
resource. ETag memberi penanda versi yang tepat.

## Sintaks

```text
ETag: "<opaque-tag>"
ETag: W/"<opaque-tag>"
```

## Contoh nilai yang valid

```http
ETag: "b2041-v7"
ETag: W/"katalog-2026-12-23"
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `"b2041-v7"` | **Strong** validator: berubah bila byte representation berubah |
| `W/"..."` | **Weak** validator: setara secara semantik, walau byte bisa sedikit berbeda |

Perbandingan **strong** dipakai untuk `If-Match` dan range request; perbandingan **weak** dipakai
untuk `If-None-Match`.

## Mekanisme internal

Server menghasilkan ETag dari nomor versi data atau hash isi. Karena buram, client tidak boleh
menafsirkan isinya — hanya membandingkan kesamaan.

## Hubungan dengan header lain

- **`If-None-Match`**, **`If-Match`**, **`If-Range`** — request bersyarat yang memakai ETag.
- **`Last-Modified`** — validator alternatif berbasis waktu.
- **`Access-Control-Expose-Headers`** — `ETag` **bukan** *CORS-safelisted response header*;
  JavaScript di origin lain hanya dapat membacanya bila server mengeksposnya.

## Relevansi keamanan

- **Integritas data**: `ETag` + `If-Match` mencegah perubahan saling menimpa.
- **Kebocoran informasi**: nilai yang diturunkan dari detail internal (misalnya metadata sistem
  berkas atau ID internal) dapat membocorkan informasi; gunakan versi atau hash.
- **Privasi**: nilai unik per pengguna pada resource publik dapat disalahgunakan sebagai penanda
  pelacakan yang tersimpan di cache.

## Konsekuensi salah konfigurasi

- ETag dihitung sebelum kompresi pada satu server dan sesudah kompresi di server lain → validasi
  selalu gagal, cache tidak efektif.
- Endpoint pengubah data tidak memeriksa `If-Match` → *lost update*.

## Rekomendasi konfigurasi defensif

- Hasilkan ETag dari nomor versi atau hash isi representation.
- Wajibkan `If-Match` untuk operasi pengubah pada resource yang diedit bersama (bila tidak ada,
  server dapat menjawab `428 Precondition Required`).
- Ekspos `ETag` melalui CORS hanya bila client lintas origin membutuhkannya.

## Relevansi untuk website

Browser memakai ETag otomatis untuk revalidasi cache; aplikasi web dapat memakainya untuk `If-Match`.

## Relevansi untuk Android native

Simpan ETag bersama data lokal untuk sinkronisasi hemat kuota (`If-None-Match`) dan pembaruan aman
(`If-Match`).

## Relevansi untuk WebView

Ditangani cache WebView untuk revalidasi.

## Referensi resmi

- RFC 9110 §8.8.3 — ETag: https://www.rfc-editor.org/rfc/rfc9110.html#section-8.8.3
- RFC 9110 §13.1 — Preconditions: https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1
- Fetch Standard — CORS-safelisted response-header name: https://fetch.spec.whatwg.org/
- MDN Web Docs — ETag: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/ETag

Terakhir diverifikasi: 2026-12-23.
