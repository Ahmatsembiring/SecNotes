---
header: Cross-Origin-Embedder-Policy
description: "Response header (COEP) yang mengatur apakah dokumen boleh memuat resource lintas origin tanpa izin eksplisit. Bersama COOP, nilai require-corp atau credentialless membuat dokumen cross-origin isolated."
kinds: [security, response]
example: "Cross-Origin-Embedder-Policy: require-corp"
relevance:
  web: sedang
  android: tidak relevan
  webview: rendah
lifecycle: standard
spec:
  - label: "HTML Standard §7.1.4 — Cross-origin embedder policies"
    url: "https://html.spec.whatwg.org/multipage/browsers.html#coep"
  - label: "MDN: Cross-Origin-Embedder-Policy"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy"
related:
  - http-reference/security-headers/cross-origin-opener-policy.md
---

# Cross-Origin-Embedder-Policy

| Atribut | Nilai |
|---|---|
| Nama header | `Cross-Origin-Embedder-Policy` (COEP) |
| Jenis | Security header — response (dokumen) |
| Pengirim | Server aplikasi web |
| Pemroses | Browser |
| Status | Standar aktif (HTML Standard §7.1.4) |

## Definisi

COEP menentukan apakah dokumen boleh memuat resource lintas origin yang diminta dalam mode `no-cors`
**tanpa** izin eksplisit dari resource tersebut.

## Fungsi utama

Memastikan setiap resource lintas origin yang dimuat dokumen **menyetujui** pemuatan itu (melalui
CORP atau CORS) atau dimuat tanpa kredensial — prasyarat untuk *cross-origin isolation*.

## Mengapa header ini ada

Fitur berdaya tinggi seperti `SharedArrayBuffer` dan pengukur waktu presisi tinggi dapat dipakai
untuk serangan kanal samping. Browser hanya menyediakannya bagi dokumen yang terisolasi dari resource
lintas origin tanpa izin.

## Sintaks

```text
Cross-Origin-Embedder-Policy: unsafe-none | require-corp | credentialless
```

## Contoh nilai yang valid

```http
Cross-Origin-Embedder-Policy: require-corp
Cross-Origin-Embedder-Policy: credentialless
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `unsafe-none` | Bawaan; resource lintas origin `no-cors` dimuat tanpa memerlukan izin CORP |
| `require-corp` | Resource `no-cors` lintas origin hanya dimuat bila menyatakan izin (CORP) atau melalui CORS |
| `credentialless` | Resource `no-cors` lintas origin dimuat **tanpa** kredensial: cookie tidak dikirim dan diabaikan pada response |

MDN mencatat bahwa menetapkan header lebih dari sekali atau dengan beberapa token setara dengan `unsafe-none`.

## Mekanisme internal

Browser memeriksa setiap pemuatan resource oleh dokumen terhadap COEP. Dokumen dengan COOP
`same-origin` dan COEP `require-corp`/`credentialless` menjadi *cross-origin isolated*
(`crossOriginIsolated` bernilai `true`).

## Hubungan dengan header lain

- **`Cross-Origin-Opener-Policy`** — pasangan untuk isolasi.
- **`Cross-Origin-Resource-Policy`** — cara resource memberi izin.
- **CORS** — cara lain resource memberi izin.

## Relevansi keamanan

Utamanya mendukung isolasi untuk fitur berdaya tinggi; juga mengurangi pemuatan resource lintas origin
yang tidak disetujui.

## Konsekuensi salah konfigurasi

`require-corp` tanpa memastikan semua resource pihak ketiga mengirim CORP/CORS → gambar, skrip, atau
iframe pihak ketiga gagal dimuat.

## Rekomendasi konfigurasi defensif

Terapkan hanya bila aplikasi membutuhkan *cross-origin isolation*; uji dengan mode
`Cross-Origin-Embedder-Policy-Report-Only` terlebih dahulu, dan pertimbangkan `credentialless` bila
banyak resource pihak ketiga tidak mengirim CORP.

## Relevansi untuk website

Sedang — relevan untuk aplikasi web yang membutuhkan fitur berdaya tinggi; tidak perlu untuk API JSON.

## Relevansi untuk Android native

Tidak relevan.

## Relevansi untuk WebView

Rendah; jarang dibutuhkan konten di dalam aplikasi.

## Referensi resmi

- HTML Standard — Cross-origin embedder policies: https://html.spec.whatwg.org/multipage/browsers.html#coep
- MDN Web Docs — Cross-Origin-Embedder-Policy: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy

Terakhir diverifikasi: 2026-12-23.
