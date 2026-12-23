---
header: Expires
description: "Response header berisi tanggal/waktu absolut setelah response dianggap basi. Mekanisme generasi lama: bila Cache-Control max-age ada, Expires diabaikan; tanggal tidak valid seperti \"0\" berarti sudah kedaluwarsa."
kinds: [caching, response]
example: "Expires: Wed, 23 Dec 2026 09:00:00 GMT"
relevance:
  web: sedang
  android: rendah
  webview: sedang
lifecycle: standard
spec:
  - label: "RFC 9111 §5.3 — Expires"
    url: "https://www.rfc-editor.org/rfc/rfc9111.html#section-5.3"
  - label: "MDN: Expires"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Expires"
---

# Expires

| Atribut | Nilai |
|---|---|
| Nama header | `Expires` |
| Jenis | Caching header — response |
| Pengirim | Server, web server, CDN |
| Pemroses | Cache privat dan bersama |
| Status | Standar aktif (RFC 9111), tetapi kalah prioritas dari `Cache-Control: max-age` |

## Definisi

RFC 9111 §5.3: `Expires` berisi **tanggal/waktu** setelah response dianggap **basi**.

## Fungsi utama

Menyatakan batas kesegaran secara absolut, untuk cache yang tidak memahami `Cache-Control` atau
sebagai pelengkap.

## Mengapa header ini ada

`Expires` berasal dari HTTP/1.0, sebelum `Cache-Control` tersedia.

## Sintaks

```text
Expires: <HTTP-date>
```

## Contoh nilai yang valid

```http
Expires: Wed, 23 Dec 2026 09:00:00 GMT
Expires: 0
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| Tanggal HTTP | Basi setelah waktu tersebut |
| `0` atau format tidak valid | RFC 9111 mewajibkan penerima menafsirkannya sebagai waktu di masa lalu — **sudah kedaluwarsa** |

## Mekanisme internal

Cache menghitung umur kesegaran sebagai selisih `Expires` dan `Date`. Bila response memiliki
`Cache-Control: max-age` (atau `s-maxage` untuk cache bersama), penerima **wajib** mengabaikan `Expires`.

## Hubungan dengan header lain

- **`Cache-Control: max-age`** — mengesampingkan `Expires`.
- **`Date`** — acuan perhitungan.

## Relevansi keamanan

Rendah secara langsung. Risikonya muncul bila `Expires` yang jauh di masa depan diberikan pada
response yang ternyata berisi data personal.

## Konsekuensi salah konfigurasi

Salinan tersimpan terlalu lama karena `Expires` jauh di masa depan, terutama bila `Cache-Control`
tidak ada.

## Rekomendasi konfigurasi defensif

Utamakan `Cache-Control`; gunakan `Expires` hanya sebagai pelengkap untuk cache lama.

## Relevansi untuk website

Masih diproses browser dan CDN bila `max-age` tidak ada.

## Relevansi untuk Android native

Rendah; relevan hanya bila aplikasi memakai cache HTTP.

## Relevansi untuk WebView

Diproses cache WebView seperti browser.

## Referensi resmi

- RFC 9111 §5.3 — Expires: https://www.rfc-editor.org/rfc/rfc9111.html#section-5.3
- RFC 9111 §4.2.1 — Calculating Freshness Lifetime: https://www.rfc-editor.org/rfc/rfc9111.html#section-4.2.1
- MDN Web Docs — Expires: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Expires

Terakhir diverifikasi: 2026-12-23.
