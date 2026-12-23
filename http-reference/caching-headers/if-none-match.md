---
header: If-None-Match
description: "Request header bersyarat berisi satu atau lebih entity tag. Pada GET/HEAD, server menjawab 304 bila salah satu cocok; pada method lain, kecocokan membuat request gagal dengan 412. Nilai `*` dipakai untuk 'buat hanya bila belum ada'."
kinds: [caching, request]
example: "If-None-Match: \"b2041-v7\""
relevance:
  web: sedang
  android: sedang
  webview: sedang
lifecycle: standard
spec:
  - label: "RFC 9110 §13.1.2 — If-None-Match"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.2"
  - label: "RFC 9110 §13.2.2 — Precedence of Preconditions"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-13.2.2"
  - label: "MDN: If-None-Match"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-None-Match"
related:
  - http-reference/status-codes/304-not-modified.md
---

# If-None-Match

| Atribut | Nilai |
|---|---|
| Nama header | `If-None-Match` |
| Jenis | Request header bersyarat (caching) |
| Pengirim | Browser/WebView (revalidasi cache otomatis), aplikasi yang menyimpan ETag |
| Pemroses | Server asal, framework, cache yang memvalidasi |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §13.1.2: `If-None-Match` membuat request **bersyarat**: method hanya dijalankan bila
representation saat ini **tidak cocok** dengan entity tag yang dikirim (atau, untuk `*`, bila
belum ada representation sama sekali).

## Fungsi utama

- **Revalidasi cache** pada `GET`/`HEAD`: "kirim ulang hanya bila sudah berubah".
- **Mencegah penimpaan saat membuat**: `PUT` dengan `If-None-Match: *` hanya berhasil bila
  resource belum ada.

## Mengapa header ini ada

Agar client yang sudah memiliki salinan tidak perlu mengunduh ulang data yang sama, dan agar
pembuatan resource tidak menimpa resource yang sudah dibuat pihak lain.

## Sintaks

```text
If-None-Match: "<etag>"[, "<etag>"]
If-None-Match: *
```

## Contoh nilai yang valid

```http
If-None-Match: "b2041-v7"
If-None-Match: W/"katalog-2026-12-23", "katalog-2026-12-22"
If-None-Match: *
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `"b2041-v7"` | ETag salinan yang dimiliki client |
| Beberapa ETag | Cocok bila salah satu sama (perbandingan **weak**) |
| `*` | Kondisi benar hanya bila resource **belum** memiliki representation |

## Mekanisme internal

| Method | Kondisi bernilai salah (ada yang cocok) | Hasil |
|---|---|---|
| `GET`/`HEAD` | ETag cocok | `304 Not Modified` |
| Method lain | ETag cocok, atau `*` dan resource sudah ada | `412 Precondition Failed` |

Bila `If-None-Match` ada, server **mengabaikan** `If-Modified-Since` (RFC 9110 §13.2.2).

## Hubungan dengan header lain

- **`ETag`** — sumber nilai.
- **`If-Modified-Since`** — alternatif berbasis waktu, kalah prioritas.
- **`If-Match`** — kebalikannya: jalankan hanya bila cocok (untuk pembaruan aman).
- **CORS** — `If-None-Match` bukan *CORS-safelisted request-header*; menetapkannya pada `fetch()`
  lintas origin memicu preflight.

## Relevansi keamanan

Request bersyarat tetap harus **diautentikasi dan diotorisasi** seperti request biasa; jawaban `304`
pun mengonfirmasi bahwa client memegang versi tertentu dari resource.

## Konsekuensi salah konfigurasi

- Server mengembalikan `304` tanpa memeriksa akses → konfirmasi keberadaan/versi resource kepada
  pihak yang tidak berhak.
- `PUT` pembuatan tanpa `If-None-Match: *` → dua client dapat saling menimpa saat membuat resource yang sama.

## Rekomendasi konfigurasi defensif

- Evaluasi otorisasi **sebelum** prasyarat.
- Gunakan `If-None-Match: *` untuk operasi "buat bila belum ada" yang rawan balapan.

## Relevansi untuk website

Browser menambahkannya otomatis saat merevalidasi salinan cache.

## Relevansi untuk Android native

Aplikasi dapat menyimpan ETag dan mengirim `If-None-Match` untuk sinkronisasi hemat data; tangani
`304` sebagai "pakai data lokal".

## Relevansi untuk WebView

Ditambahkan otomatis oleh cache WebView.

## Referensi resmi

- RFC 9110 §13.1.2 — If-None-Match: https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.2
- RFC 9110 §13.2.2 — Precedence of Preconditions: https://www.rfc-editor.org/rfc/rfc9110.html#section-13.2.2
- MDN Web Docs — If-None-Match: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-None-Match

Terakhir diverifikasi: 2026-12-23.
