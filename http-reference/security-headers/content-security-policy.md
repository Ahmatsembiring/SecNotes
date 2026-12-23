---
header: Content-Security-Policy
description: "Response header yang mendefinisikan dari mana dokumen boleh memuat dan menjalankan resource (skrip, gaya, gambar, koneksi, frame). Lapisan pertahanan utama untuk mengurangi dampak XSS dan mengatur siapa yang boleh membingkai halaman."
kinds: [security, response]
example: "Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"
relevance:
  web: tinggi
  android: tidak relevan
  webview: tinggi
lifecycle: standard
spec:
  - label: "W3C Content Security Policy Level 3 (Working Draft)"
    url: "https://www.w3.org/TR/CSP3/"
  - label: "OWASP Content Security Policy Cheat Sheet"
    url: "https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html"
  - label: "MDN: Content-Security-Policy"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy"
  - label: "MDN: CSP frame-ancestors"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors"
related:
  - http-reference/security-headers/x-frame-options.md
---

# Content-Security-Policy

| Atribut | Nilai |
|---|---|
| Nama header | `Content-Security-Policy` (varian uji: `Content-Security-Policy-Report-Only`) |
| Jenis | Security header — response |
| Pengirim | Server aplikasi web, reverse proxy, CDN |
| Pemroses | Browser dan WebView |
| Status | Standar aktif; spesifikasi terbaru CSP Level 3 berstatus W3C Working Draft (8 Desember 2026) |

## Definisi

CSP adalah mekanisme yang memungkinkan pemilik situs menyatakan **kebijakan sumber konten**: dari
origin mana dokumen boleh memuat skrip, gaya, gambar, font, frame, dan ke mana dokumen boleh
membuat koneksi atau mengirim form.

## Fungsi utama

- Mengurangi dampak **XSS**: skrip sisipan yang tidak memenuhi kebijakan tidak dijalankan.
- Mengatur **siapa yang boleh membingkai** halaman (`frame-ancestors`) — perlindungan clickjacking.
- Membatasi tujuan koneksi dan pengiriman form.

## Mengapa header ini ada

Browser secara bawaan mempercayai semua skrip di halaman. Satu celah injeksi sudah cukup untuk
menjalankan kode penyerang. CSP menambahkan **daftar yang diizinkan** yang ditegakkan browser.

## Sintaks

```text
Content-Security-Policy: <direktif> <sumber> <sumber>; <direktif> <sumber>; ...
```

## Contoh nilai yang valid

```http
Content-Security-Policy: default-src 'self'; img-src 'self' https://files.perpustakaan.example; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
Content-Security-Policy: script-src 'nonce-R4nd0m' 'strict-dynamic'; object-src 'none'; base-uri 'none'
Content-Security-Policy: default-src 'none'; frame-ancestors 'none'
```

Contoh terakhir cocok untuk **response API JSON**: tidak ada yang boleh dimuat dan response tidak
boleh dibingkai.

## Penjelasan setiap nilai

| Direktif / sumber | Arti |
|---|---|
| `default-src` | Kebijakan cadangan untuk jenis resource yang tidak diatur direktif khusus |
| `script-src`, `style-src`, `img-src`, `font-src` | Sumber skrip, gaya, gambar, font |
| `connect-src` | Tujuan `fetch()`, XHR, WebSocket |
| `frame-ancestors` | Siapa yang boleh menyematkan halaman ini dalam frame |
| `object-src 'none'` | Melarang plugin/objek tersemat |
| `base-uri` | Membatasi elemen `<base>` |
| `form-action` | Tujuan pengiriman form |
| `'self'` | Origin yang sama dengan dokumen |
| `'none'` | Tidak ada sumber yang diizinkan |
| `'nonce-<acak>'` | Hanya skrip/gaya dengan atribut nonce yang cocok (nonce baru per response) |
| `'sha256-<hash>'` | Hanya skrip/gaya inline dengan hash yang cocok |
| `'strict-dynamic'` | Skrip tepercaya (bernonce/hash) boleh memuat skrip lain |
| `'unsafe-inline'`, `'unsafe-eval'` | Melemahkan perlindungan — hindari |

## Mekanisme internal

Browser mem-parse kebijakan saat menerima dokumen, lalu memeriksa setiap pemuatan resource dan
eksekusi skrip terhadap direktif yang berlaku. Pelanggaran diblokir (atau hanya dilaporkan pada
mode `Report-Only`). Bila beberapa kebijakan dikirim, **semuanya** harus dipenuhi.

## Hubungan dengan header lain

- **`X-Frame-Options`** — `frame-ancestors 'none'` mirip dengan `X-Frame-Options: DENY`; MDN mencatat
  `frame-ancestors` **tidak** didukung bila CSP dikirim lewat elemen `<meta>`.
- **`X-Content-Type-Options`** — mencegah browser menjalankan response bertipe salah sebagai skrip.
- **`Reporting-Endpoints`** / direktif `report-to` — tujuan laporan pelanggaran.

## Relevansi keamanan

CSP yang ketat (berbasis nonce/hash, `object-src 'none'`, `base-uri 'none'`) secara signifikan
mempersempit apa yang dapat dilakukan skrip sisipan. CSP yang longgar (`'unsafe-inline'`,
wildcard domain) memberi rasa aman palsu.

## Konsekuensi salah konfigurasi

- `script-src` berisi domain besar yang menampung konten siapa pun → kebijakan dapat dilewati.
- `'unsafe-inline'` tanpa nonce → skrip inline sisipan tetap berjalan.
- Kebijakan terlalu ketat tanpa uji → fitur situs rusak; tim lalu menonaktifkan CSP sepenuhnya.

## Rekomendasi konfigurasi defensif

- Mulai dengan `Content-Security-Policy-Report-Only`, pantau laporan, lalu tegakkan.
- Gunakan pola *strict CSP* berbasis nonce/hash + `'strict-dynamic'`, `object-src 'none'`, `base-uri 'none'`.
- Tetapkan `frame-ancestors` secara eksplisit.
- Untuk API JSON: `default-src 'none'; frame-ancestors 'none'`.
- CSP adalah lapisan tambahan; tetap lakukan output encoding dan sanitasi.

## Relevansi untuk website

Tinggi — salah satu pertahanan berlapis terpenting untuk aplikasi web.

## Relevansi untuk Android native

Tidak relevan: HTTP library tidak memproses CSP.

## Relevansi untuk WebView

Tinggi untuk aplikasi hibrida: CSP diterapkan pada halaman yang dirender WebView dan membantu
membatasi skrip sisipan. Namun CSP tidak menggantikan prinsip utama WebView: hanya memuat konten
tepercaya, terutama bila aplikasi mengekspos *JavaScript interface* ke halaman.

## Referensi resmi

- W3C Content Security Policy Level 3: https://www.w3.org/TR/CSP3/
- OWASP Content Security Policy Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html
- MDN Web Docs — Content-Security-Policy: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy
- MDN Web Docs — frame-ancestors: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors

Terakhir diverifikasi: 2026-12-23.
