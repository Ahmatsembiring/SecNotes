---
header: X-Content-Type-Options
description: "Response header dengan satu nilai, `nosniff`, yang melarang browser menebak tipe konten. Browser memblokir stylesheet dan skrip yang tipe MIME-nya tidak sesuai, dan tidak melakukan MIME sniffing untuk response lain."
kinds: [security, response]
example: "X-Content-Type-Options: nosniff"
relevance:
  web: tinggi
  android: tidak relevan
  webview: sedang
lifecycle: standard
spec:
  - label: "Fetch Standard §3.6 — X-Content-Type-Options header"
    url: "https://fetch.spec.whatwg.org/#x-content-type-options-header"
  - label: "MDN: X-Content-Type-Options"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Content-Type-Options"
  - label: "OWASP HTTP Headers Cheat Sheet"
    url: "https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html"
related:
  - http-reference/content-types/content-type.md
---

# X-Content-Type-Options

| Atribut | Nilai |
|---|---|
| Nama header | `X-Content-Type-Options` |
| Jenis | Security header — response |
| Pengirim | Server, reverse proxy, CDN |
| Pemroses | Browser dan WebView |
| Status | Standar aktif — didefinisikan di Fetch Standard §3.6 (walau berawalan `X-`) |

## Definisi

`X-Content-Type-Options: nosniff` menyatakan bahwa `Content-Type` response harus dipatuhi; browser
tidak boleh **menebak** tipe konten dari isinya.

## Fungsi utama

Menurut MDN, `nosniff`:

- memblokir request bila tujuannya **style** dan tipe MIME bukan `text/css`;
- memblokir request bila tujuannya **script** dan tipe MIME bukan tipe MIME JavaScript;
- mencegah *MIME sniffing* untuk jenis response lainnya.

## Mengapa header ini ada

Browser lama menebak tipe konten untuk "membantu" situs yang salah konfigurasi. Tebakan itu dapat
membuat berkas teks atau unggahan pengguna diperlakukan sebagai skrip atau HTML.

## Sintaks

```text
X-Content-Type-Options: nosniff
```

## Contoh nilai yang valid

```http
X-Content-Type-Options: nosniff
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `nosniff` | Satu-satunya nilai yang didefinisikan; patuhi `Content-Type` |

## Mekanisme internal

Saat memproses response, browser memeriksa header ini. Untuk pemuatan skrip dan stylesheet, tipe
MIME yang tidak sesuai menyebabkan pemblokiran; untuk response lain, browser memakai `Content-Type`
apa adanya.

## Hubungan dengan header lain

- **`Content-Type`** — harus benar agar `nosniff` tidak merusak fungsi.
- **`Content-Disposition: attachment`** — kombinasi untuk berkas unggahan.
- **`Sec-Fetch-Dest`** — sisi request dari isu yang sama: untuk apa response akan dipakai.

## Relevansi keamanan

Mencegah serangan yang bergantung pada browser menafsirkan data sebagai skrip atau halaman,
terutama pada layanan yang menyajikan konten pengguna. OWASP menganjurkannya untuk response API.

## Konsekuensi salah konfigurasi

- Tanpa `nosniff`: berkas unggahan dapat ditafsirkan sebagai tipe lain.
- Dengan `nosniff` tetapi `Content-Type` salah: skrip atau stylesheet sah ikut terblokir.

## Rekomendasi konfigurasi defensif

Kirim `X-Content-Type-Options: nosniff` pada **semua** response, dan pastikan setiap response memiliki
`Content-Type` yang benar.

## Relevansi untuk website

Tinggi — murah diterapkan, efek perlindungannya nyata.

## Relevansi untuk Android native

Tidak relevan: HTTP library tidak melakukan *MIME sniffing* untuk keputusan rendering.

## Relevansi untuk WebView

Diterapkan mesin WebView pada konten web yang dimuat; relevan bila aplikasi menampilkan konten dari server.

## Referensi resmi

- Fetch Standard — X-Content-Type-Options header: https://fetch.spec.whatwg.org/#x-content-type-options-header
- OWASP HTTP Headers Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html
- MDN Web Docs — X-Content-Type-Options: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Content-Type-Options

Terakhir diverifikasi: 2026-12-23.
