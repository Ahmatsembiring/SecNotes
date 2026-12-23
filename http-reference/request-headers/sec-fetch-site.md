---
header: Sec-Fetch-Site
description: "Fetch Metadata request header dari browser yang menyatakan hubungan antara origin pemicu request dan origin tujuan: `same-origin`, `same-site`, `cross-site`, atau `none`. Server dapat memakainya untuk menolak request lintas situs yang tidak diharapkan."
kinds: [request, fetch-metadata]
example: "Sec-Fetch-Site: same-origin"
relevance:
  web: tinggi
  android: tidak relevan
  webview: sedang
lifecycle: standard
spec:
  - label: "W3C Fetch Metadata Request Headers (Working Draft)"
    url: "https://www.w3.org/TR/fetch-metadata/"
  - label: "MDN: Sec-Fetch-Site"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Sec-Fetch-Site"
related:
  - http-reference/request-headers/sec-fetch-mode.md
  - http-reference/request-headers/sec-fetch-dest.md
---

# Sec-Fetch-Site

| Atribut | Nilai |
|---|---|
| Nama header | `Sec-Fetch-Site` |
| Jenis | Request header — Fetch Metadata |
| Pengirim | Browser (otomatis; berawalan `Sec-` sehingga tidak dapat diatur JavaScript) |
| Pemroses | Server atau middleware yang menerapkan kebijakan isolasi resource |
| Status | W3C Working Draft (21 September 2026); periksa tabel kompatibilitas browser di MDN |

## Definisi

`Sec-Fetch-Site` menyatakan **hubungan** antara origin yang memicu request dan origin resource
yang diminta.

## Fungsi utama

Memberi server informasi yang dapat dipercaya (untuk request dari browser) apakah request datang
dari situsnya sendiri atau dari situs lain — sebelum memproses request.

## Mengapa header ini ada

Banyak serangan lintas situs — CSRF, *cross-site script inclusion*, kebocoran melalui pemuatan
resource — bergantung pada browser yang mengirim request atas nama pengguna ke situs lain. Fetch
Metadata memberi server konteks untuk menolak request semacam itu lebih awal.

## Sintaks

```text
Sec-Fetch-Site: cross-site | same-origin | same-site | none
```

## Contoh nilai yang valid

```http
Sec-Fetch-Site: same-origin
Sec-Fetch-Site: cross-site
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `same-origin` | Pemicu dan tujuan memiliki origin yang sama (skema, host, port) |
| `same-site` | Situs sama, termasuk skemanya (mis. `https://perpustakaan.example` → `https://api.perpustakaan.example`) |
| `cross-site` | Situs berbeda |
| `none` | Operasi yang dipicu langsung oleh pengguna, misalnya mengetik URL atau membuka bookmark |

## Mekanisme internal

Browser menghitung nilainya dari origin konteks pemicu dan URL tujuan, lalu menambahkan header
ke request. Karena berawalan `Sec-`, header ini termasuk *forbidden request-header*: skrip di
halaman tidak dapat mengubahnya.

## Hubungan dengan header lain

- **`Sec-Fetch-Mode`**, **`Sec-Fetch-Dest`**, **`Sec-Fetch-User`** — anggota Fetch Metadata lain.
- **`Origin`** — origin pemicu (tidak selalu dikirim pada GET).
- **`Vary`** — bila response berbeda berdasarkan Fetch Metadata, cache perlu mengetahuinya.

## Relevansi keamanan

Pola **kebijakan isolasi resource** di server:

1. Bila header tidak ada → izinkan (client non-browser atau browser lama), dan andalkan kontrol lain.
2. Bila `same-origin`, `same-site`, atau `none` → izinkan.
3. Bila `cross-site` → izinkan hanya navigasi sederhana yang memang diharapkan (lihat
   `Sec-Fetch-Mode`), tolak sisanya untuk endpoint sensitif.

Fetch Metadata melindungi **pengguna browser** dari request lintas situs; ia **bukan**
autentikasi dan tidak menghalangi client non-browser.

## Konsekuensi salah konfigurasi

- Menolak request tanpa header ini memutus client native dan browser lama.
- Menganggap header ini bukti asal request menyebabkan rasa aman palsu terhadap client non-browser.

## Rekomendasi konfigurasi defensif

- Terapkan kebijakan di atas sebagai **lapisan tambahan** di samping token CSRF/`SameSite`.
- Mulai dalam mode pencatatan (tanpa memblokir) untuk melihat dampaknya, lalu tegakkan.
- Kecualikan endpoint yang memang dirancang untuk diakses lintas situs.

## Relevansi untuk website

Tinggi: memberi pertahanan berlapis terhadap serangan lintas situs dengan sedikit perubahan kode.

## Relevansi untuk Android native

Tidak dikirim oleh HTTP library aplikasi native. Server harus tetap melayani request tanpa header
ini dan melindungi API dengan autentikasi serta otorisasi.

## Relevansi untuk WebView

WebView memakai mesin berbasis Chromium, tetapi dokumentasi Android yang diverifikasi tidak
membahas Fetch Metadata secara khusus. Server sebaiknya tidak bergantung pada kehadiran header
ini untuk request dari WebView.

## Referensi resmi

- W3C Fetch Metadata Request Headers: https://www.w3.org/TR/fetch-metadata/
- Fetch Standard — forbidden request-header: https://fetch.spec.whatwg.org/#forbidden-request-header
- MDN Web Docs — Sec-Fetch-Site: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Sec-Fetch-Site

Terakhir diverifikasi: 2026-12-23.
