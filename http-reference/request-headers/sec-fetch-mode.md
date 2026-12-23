---
header: Sec-Fetch-Mode
description: "Fetch Metadata request header yang menyatakan mode request: `navigate`, `cors`, `no-cors`, `same-origin`, atau `websocket`. Membantu server membedakan navigasi halaman dari pemuatan resource atau panggilan API."
kinds: [request, fetch-metadata]
example: "Sec-Fetch-Mode: cors"
relevance:
  web: tinggi
  android: tidak relevan
  webview: sedang
lifecycle: standard
spec:
  - label: "W3C Fetch Metadata Request Headers (Working Draft)"
    url: "https://www.w3.org/TR/fetch-metadata/"
  - label: "MDN: Sec-Fetch-Mode"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Sec-Fetch-Mode"
---

# Sec-Fetch-Mode

| Atribut | Nilai |
|---|---|
| Nama header | `Sec-Fetch-Mode` |
| Jenis | Request header — Fetch Metadata |
| Pengirim | Browser (otomatis; tidak dapat diatur JavaScript) |
| Pemroses | Server atau middleware kebijakan isolasi resource |
| Status | W3C Working Draft (21 September 2026) |

## Definisi

`Sec-Fetch-Mode` menyatakan **mode** request — cara browser akan memperlakukan request dan
response-nya.

## Fungsi utama

Membedakan **navigasi** (pengguna berpindah halaman) dari **pemuatan resource** (gambar, skrip)
dan **panggilan API** (`fetch()` dengan CORS).

## Mengapa header ini ada

Endpoint API JSON tidak pernah dimaksudkan untuk dibuka sebagai halaman atau dimuat sebagai
gambar/skrip. Dengan mengetahui mode, server dapat menolak penggunaan yang tidak sesuai.

## Sintaks

```text
Sec-Fetch-Mode: cors | navigate | no-cors | same-origin | websocket
```

## Contoh nilai yang valid

```http
Sec-Fetch-Mode: cors
Sec-Fetch-Mode: navigate
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `cors` | Request protokol CORS, misalnya `fetch()` lintas origin |
| `navigate` | Navigasi antar-dokumen HTML |
| `no-cors` | Request `no-cors`, misalnya `<img>` atau `<script>` lintas origin tanpa atribut CORS |
| `same-origin` | Request dari origin yang sama dengan resource yang diminta |
| `websocket` | Pembukaan koneksi WebSocket |

MDN mencatat server sebaiknya mengabaikan header ini bila berisi nilai lain.

## Mekanisme internal

Browser menetapkan mode berdasarkan jenis pemicu (navigasi, elemen HTML, `fetch()` dengan opsi
tertentu) dan menyalinnya ke header.

## Hubungan dengan header lain

- **`Sec-Fetch-Site`** — dikombinasikan: request `cross-site` dengan mode `navigate` dan method
  `GET` umumnya wajar (pengguna mengklik tautan), sedangkan `cross-site` + `no-cors` ke endpoint
  API patut ditolak.
- **`Sec-Fetch-Dest`** — tujuan pemakaian response.

## Relevansi keamanan

Endpoint API sensitif dapat menolak request `cross-site` dengan mode `no-cors` (misalnya data JSON
yang dicoba dimuat sebagai skrip oleh situs lain) dan `navigate` (pengguna diarahkan langsung ke
endpoint pengubah data).

## Konsekuensi salah konfigurasi

Kebijakan yang terlalu ketat memblokir navigasi sah dari situs lain (misalnya tautan dari email
atau mesin pencari).

## Rekomendasi konfigurasi defensif

Izinkan navigasi `GET` lintas situs ke halaman publik; tolak mode `no-cors` dan `navigate`
lintas situs pada endpoint API dan endpoint pengubah data.

## Relevansi untuk website

Tinggi sebagai lapisan pertahanan tambahan.

## Relevansi untuk Android native

Tidak dikirim oleh HTTP library aplikasi native.

## Relevansi untuk WebView

Lihat catatan pada [Sec-Fetch-Site](sec-fetch-site.md): jangan bergantung pada kehadirannya.

## Referensi resmi

- W3C Fetch Metadata Request Headers: https://www.w3.org/TR/fetch-metadata/
- MDN Web Docs — Sec-Fetch-Mode: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Sec-Fetch-Mode

Terakhir diverifikasi: 2026-12-23.
