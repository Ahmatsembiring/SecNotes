---
header: Cross-Origin-Resource-Policy
description: "Response header (CORP) yang meminta browser memblokir permintaan no-cors lintas origin atau lintas situs terhadap resource ini. Melindungi data dari dimuat sebagai gambar, skrip, atau media oleh situs lain."
kinds: [security, response]
example: "Cross-Origin-Resource-Policy: same-site"
relevance:
  web: sedang
  android: tidak relevan
  webview: sedang
lifecycle: standard
spec:
  - label: "Fetch Standard §3.7 — Cross-Origin-Resource-Policy header"
    url: "https://fetch.spec.whatwg.org/#cross-origin-resource-policy-header"
  - label: "MDN: Cross-Origin-Resource-Policy"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Resource-Policy"
---

# Cross-Origin-Resource-Policy

| Atribut | Nilai |
|---|---|
| Nama header | `Cross-Origin-Resource-Policy` (CORP) |
| Jenis | Security header — response (resource) |
| Pengirim | Server API, server aset, CDN |
| Pemroses | Browser |
| Status | Standar aktif (Fetch Standard §3.7) |

## Definisi

CORP menyatakan dari konteks mana resource **boleh dimuat** dalam mode `no-cors` — misalnya oleh
elemen `<img>`, `<script>`, atau `<audio>` di situs lain.

## Fungsi utama

Mencegah situs lain menarik resource Anda ke halaman mereka tanpa izin, sehingga data resource tidak
masuk ke proses browser milik situs lain.

## Mengapa header ini ada

Permintaan `no-cors` tidak dilindungi CORS: browser memuat resource lintas origin walau halaman tidak
dapat membacanya langsung. Serangan kanal samping (kelas Spectre) dan *cross-site script inclusion*
menunjukkan bahwa sekadar "tidak dapat dibaca" tidak selalu cukup.

## Sintaks

```text
Cross-Origin-Resource-Policy: same-site | same-origin | cross-origin
```

## Contoh nilai yang valid

```http
Cross-Origin-Resource-Policy: same-origin
Cross-Origin-Resource-Policy: same-site
Cross-Origin-Resource-Policy: cross-origin
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `same-origin` | Hanya boleh dimuat dari origin yang sama |
| `same-site` | Hanya boleh dimuat dari situs yang sama (mis. `perpustakaan.example` dan subdomainnya) |
| `cross-origin` | Boleh dimuat oleh origin/situs mana pun |

## Mekanisme internal

Saat memproses response untuk permintaan `no-cors`, browser membandingkan origin peminta dengan
nilai CORP; bila tidak memenuhi, response diblokir.

## Hubungan dengan header lain

- **CORS** — mengatur siapa yang boleh **membaca** response lewat `fetch()`; CORP mengatur pemuatan `no-cors`.
- **`Cross-Origin-Embedder-Policy: require-corp`** — dokumen dengan COEP ini hanya dapat memuat
  resource lintas origin yang menyatakan izin melalui CORP (atau CORS).
- **`Sec-Fetch-Site`/`Sec-Fetch-Dest`** — alternatif di sisi request untuk keputusan serupa.

## Relevansi keamanan

Untuk response API berisi data pengguna, `same-origin` atau `same-site` mencegah data dimuat sebagai
resource oleh situs lain.

## Konsekuensi salah konfigurasi

- `same-origin` pada aset publik yang memang dipakai situs mitra → gambar atau font mitra rusak.
- Aset tanpa CORP tidak dapat dimuat oleh dokumen yang memakai COEP `require-corp`.

## Rekomendasi konfigurasi defensif

- API dan resource pribadi: `same-origin` atau `same-site`.
- Aset publik yang sengaja dibagikan: `cross-origin`.

## Relevansi untuk website

Sedang — pertahanan berlapis yang murah untuk endpoint data.

## Relevansi untuk Android native

Tidak relevan.

## Relevansi untuk WebView

Diterapkan mesin WebView pada konten web; relevan bila halaman di WebView memuat resource dari banyak origin.

## Referensi resmi

- Fetch Standard — Cross-Origin-Resource-Policy header: https://fetch.spec.whatwg.org/#cross-origin-resource-policy-header
- MDN Web Docs — Cross-Origin-Resource-Policy: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Resource-Policy

Terakhir diverifikasi: 2026-12-23.
