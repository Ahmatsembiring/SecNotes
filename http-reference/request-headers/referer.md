---
header: Referer
description: "Request header berisi alamat (lengkap atau dipangkas) dari halaman atau resource yang memicu request. Isinya dikendalikan `Referrer-Policy` dan dapat membocorkan URL beserta data sensitif di path atau query."
kinds: [request]
example: "Referer: https://perpustakaan.example/katalog"
relevance:
  web: sedang
  android: rendah
  webview: sedang
lifecycle: standard
spec:
  - label: "RFC 9110 §10.1.3 — Referer"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-10.1.3"
  - label: "W3C Referrer Policy"
    url: "https://www.w3.org/TR/referrer-policy/"
  - label: "MDN: Referer"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referer"
related:
  - http-reference/security-headers/referrer-policy.md
---

# Referer

| Atribut | Nilai |
|---|---|
| Nama header | `Referer` (ejaan keliru yang dipertahankan sejak spesifikasi awal) |
| Jenis | Request header |
| Pengirim | Browser dan WebView, sesuai `Referrer-Policy` |
| Pemroses | Server (analitik, log), kadang pemeriksa CSRF |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §10.1.3: `Referer` memungkinkan user agent menyebut **URI resource asal** tempat
target URI diperoleh — yaitu "referrer", walaupun nama field-nya salah eja. User agent tidak
boleh menyertakan komponen *fragment* dan *userinfo* URI.

## Fungsi utama

Memberi tahu server dari halaman mana pengguna datang: berguna untuk analitik, diagnosis tautan
rusak, dan dalam kondisi tertentu sebagai sinyal tambahan pemeriksaan CSRF.

## Mengapa header ini ada

Sejak awal web, pemilik situs ingin mengetahui halaman mana yang menautkan ke resource mereka.

## Sintaks

```text
Referer: <absolute-URI atau partial-URI>
```

## Contoh nilai yang valid

```http
Referer: https://perpustakaan.example/katalog
Referer: https://perpustakaan.example/
```

## Penjelasan setiap nilai

| Nilai | Kapan muncul (kebijakan bawaan `strict-origin-when-cross-origin`) |
|---|---|
| URL lengkap (`https://perpustakaan.example/katalog`) | Request ke origin yang **sama** |
| Origin saja (`https://perpustakaan.example/`) | Request ke origin **lain** dengan tingkat keamanan setara (HTTPS→HTTPS) |
| (tidak dikirim) | Penurunan keamanan HTTPS→HTTP, atau kebijakan `no-referrer` |

## Mekanisme internal

Browser menghitung nilai `Referer` dari URL dokumen pemicu, lalu memangkasnya sesuai
**Referrer Policy** yang berlaku. Menurut MDN, kebijakan bawaan saat tidak ada kebijakan yang
dinyatakan adalah `strict-origin-when-cross-origin` (sebelumnya
`no-referrer-when-downgrade`).

## Hubungan dengan header lain

- **`Referrer-Policy`** (response) — mengatur seberapa banyak informasi yang dikirim.
- **`Origin`** — informasi asal yang lebih ringkas dan lebih dapat diandalkan untuk keputusan keamanan.
- **`Sec-Fetch-Site`** — hubungan lintas situs tanpa membawa URL.

## Relevansi keamanan

- **Kebocoran URL.** Token atau data pribadi di URL (misalnya tautan reset kata sandi
  `/reset?token=...`) dapat bocor ke pihak ketiga melalui `Referer` saat halaman memuat
  resource eksternal atau pengguna mengklik tautan keluar.
- **Bukan kontrol akses.** `Referer` dapat hilang (kebijakan privasi, ekstensi) dan dapat
  dipalsukan oleh client non-browser, sehingga tidak boleh menjadi satu-satunya dasar
  keputusan akses.

## Konsekuensi salah konfigurasi

- Token sesi atau reset yang diletakkan di URL bocor ke layanan analitik pihak ketiga.
- Pemeriksaan CSRF yang hanya mengandalkan `Referer` menolak pengguna sah (header hilang) atau
  diterima tanpa perlindungan yang memadai.

## Rekomendasi konfigurasi defensif

- Jangan menaruh rahasia di URL; gunakan body `POST` atau header.
- Tetapkan `Referrer-Policy: strict-origin-when-cross-origin` atau lebih ketat
  (`no-referrer`) untuk halaman sensitif.
- Untuk CSRF, gunakan token atau `SameSite`, dengan `Origin`/`Referer` sebagai lapisan tambahan.

## Relevansi untuk website

Relevan untuk privasi pengguna dan kebocoran URL. JavaScript dapat memengaruhi referrer
melalui opsi Fetch API dalam batas yang ditetapkan browser, tetapi tidak menetapkan header ini
secara bebas.

## Relevansi untuk Android native

Tidak dikirim kecuali aplikasi menambahkannya. Server tidak dapat mengandalkannya untuk client native.

## Relevansi untuk WebView

WebView menerapkan aturan referrer seperti browser untuk navigasi dan sub-resource halaman.
Perhatikan URL halaman internal aplikasi yang memuat parameter sensitif.

## Referensi resmi

- RFC 9110 §10.1.3 — Referer: https://www.rfc-editor.org/rfc/rfc9110.html#section-10.1.3
- W3C Referrer Policy (Candidate Recommendation): https://www.w3.org/TR/referrer-policy/
- MDN Web Docs — Referer: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referer
- MDN Web Docs — Referrer-Policy: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy

Terakhir diverifikasi: 2026-12-23.
