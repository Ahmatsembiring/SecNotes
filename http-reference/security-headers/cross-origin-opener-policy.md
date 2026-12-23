---
header: Cross-Origin-Opener-Policy
description: "Response header (COOP) yang menentukan apakah dokumen berbagi browsing context group dengan jendela pembuka atau jendela yang dibukanya. Memutus referensi antarjendela lintas origin dan menjadi salah satu syarat cross-origin isolation."
kinds: [security, response]
example: "Cross-Origin-Opener-Policy: same-origin"
relevance:
  web: sedang
  android: tidak relevan
  webview: rendah
lifecycle: standard
spec:
  - label: "HTML Standard §7.1.3 — Cross-origin opener policies"
    url: "https://html.spec.whatwg.org/multipage/browsers.html#cross-origin-opener-policies"
  - label: "MDN: Cross-Origin-Opener-Policy"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Opener-Policy"
related:
  - http-reference/security-headers/cross-origin-embedder-policy.md
---

# Cross-Origin-Opener-Policy

| Atribut | Nilai |
|---|---|
| Nama header | `Cross-Origin-Opener-Policy` (COOP) |
| Jenis | Security header — response (dokumen) |
| Pengirim | Server aplikasi web |
| Pemroses | Browser |
| Status | Standar aktif (HTML Standard §7.1.3) |

## Definisi

COOP mengatur apakah dokumen tingkat atas **berbagi *browsing context group*** dengan dokumen
lintas origin yang membukanya atau yang dibukanya (misalnya melalui `window.open`).

## Fungsi utama

Memutus referensi `window.opener` dan referensi sebaliknya antara situs Anda dan jendela dari origin
lain, serta memungkinkan browser menempatkan dokumen di proses terpisah.

## Mengapa header ini ada

Jendela yang saling mereferensikan dapat dimanfaatkan untuk serangan lintas jendela dan kebocoran
informasi lintas situs (*cross-site leaks*). Kerentanan kelas Spectre juga mendorong pemisahan proses
yang lebih tegas.

## Sintaks

```text
Cross-Origin-Opener-Policy: unsafe-none | same-origin-allow-popups | same-origin | noopener-allow-popups
```

## Contoh nilai yang valid

```http
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Opener-Policy: same-origin-allow-popups
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `unsafe-none` | Bawaan; berbagi browsing context group bila tidak ada pembatasan lain |
| `same-origin` | Hanya berbagi dengan dokumen same-origin yang juga `same-origin` |
| `same-origin-allow-popups` | Seperti `same-origin`, tetapi popup yang dibuka tetap dapat mereferensikan dokumen |
| `noopener-allow-popups` | Dokumen selalu dibuka di browsing context group baru, kecuali dibuka dari dokumen yang juga memakai nilai ini |

## Mekanisme internal

Saat navigasi, browser membandingkan COOP dokumen lama dan baru. Bila tidak cocok, dokumen baru
ditempatkan di *browsing context group* terpisah sehingga referensi antarjendela terputus.

## Hubungan dengan header lain

- **`Cross-Origin-Embedder-Policy`** — COOP `same-origin` + COEP `require-corp`/`credentialless`
  membuat dokumen *cross-origin isolated*, yang dibutuhkan fitur tertentu seperti `SharedArrayBuffer`.
- **`Cross-Origin-Resource-Policy`** — sisi resource dari isolasi lintas origin.

## Relevansi keamanan

Melindungi halaman sensitif (misalnya halaman akun) dari manipulasi atau pengamatan melalui
referensi jendela lintas origin.

## Konsekuensi salah konfigurasi

`same-origin` dapat memutus alur yang bergantung pada popup lintas origin, misalnya login pihak ketiga
yang memakai `window.opener`; gunakan `same-origin-allow-popups` bila perlu.

## Rekomendasi konfigurasi defensif

Terapkan `same-origin` pada halaman sensitif yang tidak memerlukan interaksi popup lintas origin;
uji alur login dan pembayaran sebelum menerapkan secara luas.

## Relevansi untuk website

Sedang — terutama untuk halaman sensitif dan aplikasi yang membutuhkan isolasi.

## Relevansi untuk Android native

Tidak relevan.

## Relevansi untuk WebView

Rendah: aplikasi WebView biasanya mengendalikan pembukaan jendela sendiri (misalnya dukungan banyak
jendela harus diaktifkan aplikasi), sehingga skenario popup lintas origin jarang terjadi.

## Referensi resmi

- HTML Standard — Cross-origin opener policies: https://html.spec.whatwg.org/multipage/browsers.html#cross-origin-opener-policies
- MDN Web Docs — Cross-Origin-Opener-Policy: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Opener-Policy

Terakhir diverifikasi: 2026-12-23.
