---
header: Last-Modified
description: "Response header berisi tanggal dan waktu server asal meyakini representation terakhir diubah. Dipakai sebagai validator berbasis waktu (If-Modified-Since) dan sebagai dasar heuristik kesegaran cache."
kinds: [caching, response]
example: "Last-Modified: Tue, 22 Dec 2026 14:05:00 GMT"
relevance:
  web: rendah
  android: rendah
  webview: rendah
lifecycle: standard
spec:
  - label: "RFC 9110 §8.8.2 — Last-Modified"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-8.8.2"
  - label: "RFC 9111 §4.2.2 — Calculating Heuristic Freshness"
    url: "https://www.rfc-editor.org/rfc/rfc9111.html#section-4.2.2"
  - label: "MDN: Last-Modified"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Last-Modified"
---

# Last-Modified

| Atribut | Nilai |
|---|---|
| Nama header | `Last-Modified` |
| Jenis | Caching / validator header — response |
| Pengirim | Server asal (dari waktu perubahan data atau berkas) |
| Pemroses | Cache, browser, client yang mengirim `If-Modified-Since` |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §8.8.2: `Last-Modified` menyatakan **tanggal dan waktu** server asal meyakini
representation terpilih **terakhir diubah**.

## Fungsi utama

- Validator berbasis waktu: client bertanya "apakah berubah sejak waktu ini?" lewat `If-Modified-Since`.
- Dasar **heuristik kesegaran** bila tidak ada `Cache-Control`/`Expires`: RFC 9111 §4.2.2 menyebut
  sepersekian waktu sejak `Last-Modified` (misalnya 10%) sebagai heuristik yang lazim.

## Mengapa header ini ada

Untuk berkas statis, waktu modifikasi tersedia secara alami dan murah dipakai sebagai validator.

## Sintaks

```text
Last-Modified: <HTTP-date>
```

## Contoh nilai yang valid

```http
Last-Modified: Tue, 22 Dec 2026 14:05:00 GMT
```

## Penjelasan setiap nilai

Tanggal HTTP dalam GMT dengan presisi **detik** — dua perubahan dalam detik yang sama tidak dapat
dibedakan, sehingga `Last-Modified` adalah validator yang lebih lemah daripada `ETag`.

## Mekanisme internal

Cache menyimpan `Last-Modified`; saat revalidasi, ia mengirim nilainya sebagai `If-Modified-Since`.
Server menjawab `304` bila tidak ada perubahan setelah waktu itu.

## Hubungan dengan header lain

- **`If-Modified-Since`**, **`If-Unmodified-Since`** — request bersyarat berbasis waktu.
- **`ETag`** — validator yang lebih presisi; bila keduanya ada, `If-None-Match` diutamakan.
- **`Date`** — acuan waktu response.
- `Last-Modified` termasuk *CORS-safelisted response header* sehingga dapat dibaca JavaScript lintas origin.

## Relevansi keamanan

Rendah. Nilainya dapat mengungkap kapan data diubah (misalnya kapan profil pengguna terakhir
diperbarui); pertimbangkan bila waktu perubahan itu sendiri bersifat sensitif.

## Konsekuensi salah konfigurasi

- Heuristik kesegaran membuat response tanpa `Cache-Control` disimpan lebih lama dari yang diinginkan.
- Waktu yang salah (jam server melenceng) merusak validasi.

## Rekomendasi konfigurasi defensif

Nyatakan `Cache-Control` secara eksplisit agar cache tidak bergantung pada heuristik; gunakan `ETag`
untuk resource yang dapat berubah lebih dari sekali per detik.

## Relevansi untuk website

Dipakai otomatis oleh cache browser.

## Relevansi untuk Android native

Rendah; relevan bila aplikasi menerapkan sinkronisasi bersyarat sendiri.

## Relevansi untuk WebView

Dipakai otomatis oleh cache WebView.

## Referensi resmi

- RFC 9110 §8.8.2 — Last-Modified: https://www.rfc-editor.org/rfc/rfc9110.html#section-8.8.2
- RFC 9111 §4.2.2 — Calculating Heuristic Freshness: https://www.rfc-editor.org/rfc/rfc9111.html#section-4.2.2
- MDN Web Docs — Last-Modified: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Last-Modified

Terakhir diverifikasi: 2026-12-23.
