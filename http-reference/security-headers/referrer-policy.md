---
header: Referrer-Policy
description: "Response header yang mengatur seberapa banyak informasi URL asal yang dikirim browser di header Referer pada request berikutnya. Kebijakan bawaan saat tidak dinyatakan adalah strict-origin-when-cross-origin."
kinds: [security, response]
example: "Referrer-Policy: strict-origin-when-cross-origin"
relevance:
  web: sedang
  android: tidak relevan
  webview: sedang
lifecycle: standard
spec:
  - label: "W3C Referrer Policy (Candidate Recommendation)"
    url: "https://www.w3.org/TR/referrer-policy/"
  - label: "MDN: Referrer-Policy"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy"
related:
  - http-reference/request-headers/referer.md
---

# Referrer-Policy

| Atribut | Nilai |
|---|---|
| Nama header | `Referrer-Policy` |
| Jenis | Security / privacy header — response |
| Pengirim | Server aplikasi web, reverse proxy |
| Pemroses | Browser dan WebView |
| Status | Standar aktif (W3C Referrer Policy, Candidate Recommendation 26 Januari 2017) |

## Definisi

`Referrer-Policy` menentukan **informasi referrer** apa yang disertakan browser pada request yang
dipicu dokumen — dalam header `Referer`.

## Fungsi utama

Mencegah URL lengkap (termasuk path dan query yang mungkin sensitif) bocor ke situs lain.

## Mengapa header ini ada

`Referer` awalnya selalu mengirim URL lengkap, termasuk ke pihak ketiga. Kebijakan referrer
memberi pemilik situs kendali.

## Sintaks

```text
Referrer-Policy: <kebijakan>[, <kebijakan cadangan>]
```

## Contoh nilai yang valid

```http
Referrer-Policy: strict-origin-when-cross-origin
Referrer-Policy: no-referrer
```

## Penjelasan setiap nilai

| Nilai | Yang dikirim |
|---|---|
| `no-referrer` | Tidak ada `Referer` sama sekali |
| `no-referrer-when-downgrade` | URL lengkap, kecuali saat turun dari HTTPS ke HTTP |
| `origin` | Hanya origin |
| `origin-when-cross-origin` | URL lengkap untuk same-origin; origin saja untuk lintas origin |
| `same-origin` | URL lengkap untuk same-origin; tidak ada untuk lintas origin |
| `strict-origin` | Origin saja, dan tidak ada saat turun HTTPS→HTTP |
| `strict-origin-when-cross-origin` | URL lengkap same-origin; origin saja lintas origin; tidak ada saat turun — **bawaan** |
| `unsafe-url` | Selalu URL lengkap — hindari |

MDN mencatat bawaan sebelumnya adalah `no-referrer-when-downgrade`, dan bahwa bawaan berlaku juga
bila nilai yang diberikan tidak valid.

## Mekanisme internal

Browser mencatat kebijakan dokumen (dari header, `<meta name="referrer">`, atau atribut
`referrerpolicy` pada elemen) dan memakainya untuk menghitung nilai `Referer` setiap request.

## Hubungan dengan header lain

- **`Referer`** — header request yang dikendalikannya.
- **`Origin`** — pada request tertentu nilainya juga dipengaruhi kebijakan referrer (dapat menjadi `null`).

## Relevansi keamanan

Mengurangi kebocoran token atau data pribadi di URL ke situs pihak ketiga (analitik, CDN, tautan keluar).

## Konsekuensi salah konfigurasi

`unsafe-url` atau `no-referrer-when-downgrade` pada halaman dengan URL sensitif membocorkan path
dan query ke pihak lain.

## Rekomendasi konfigurasi defensif

- Tetapkan `strict-origin-when-cross-origin` secara eksplisit sebagai minimum.
- Gunakan `no-referrer` untuk halaman sangat sensitif (reset kata sandi, halaman transaksi).
- Prinsip yang lebih kuat: jangan menaruh rahasia di URL.

## Relevansi untuk website

Sedang — terutama privasi dan kebocoran URL.

## Relevansi untuk Android native

Tidak relevan: aplikasi native tidak mengirim `Referer` secara otomatis.

## Relevansi untuk WebView

Diterapkan pada halaman yang dimuat WebView seperti di browser.

## Referensi resmi

- W3C Referrer Policy: https://www.w3.org/TR/referrer-policy/
- MDN Web Docs — Referrer-Policy: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy

Terakhir diverifikasi: 2026-12-23.
