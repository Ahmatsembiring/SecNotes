---
header: X-Frame-Options
description: "Response header lama yang menyatakan apakah halaman boleh ditampilkan di dalam frame (`DENY` atau `SAMEORIGIN`) untuk mencegah clickjacking. Penggantinya yang lebih fleksibel adalah direktif CSP `frame-ancestors`."
kinds: [security, response]
example: "X-Frame-Options: DENY"
relevance:
  web: tinggi
  android: tidak relevan
  webview: sedang
lifecycle: legacy
spec:
  - label: "HTML Standard — The X-Frame-Options header"
    url: "https://html.spec.whatwg.org/#the-x-frame-options-header"
  - label: "RFC 7034 — HTTP Header Field X-Frame-Options (Informational)"
    url: "https://www.rfc-editor.org/rfc/rfc7034.html"
  - label: "MDN: X-Frame-Options"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options"
related:
  - http-reference/security-headers/content-security-policy.md
---

# X-Frame-Options

| Atribut | Nilai |
|---|---|
| Nama header | `X-Frame-Options` |
| Jenis | Security header — response |
| Pengirim | Server aplikasi web, reverse proxy |
| Pemroses | Browser dan WebView (saat dokumen dimuat di dalam frame) |
| Status | Legacy — masih didukung luas; RFC 7034 berstatus Informational, pemrosesan kini dijelaskan HTML Standard; CSP `frame-ancestors` lebih fleksibel |

## Definisi

`X-Frame-Options` menyatakan apakah browser boleh merender dokumen di dalam `<frame>`, `<iframe>`,
`<embed>`, atau `<object>`.

## Fungsi utama

Mencegah **clickjacking**: situs lain memuat halaman Anda di frame transparan dan menipu pengguna agar
mengklik tombol (misalnya "konfirmasi transfer") tanpa sadar.

## Mengapa header ini ada

Sebelum CSP `frame-ancestors` tersedia luas, header ini menjadi cara praktis pertama untuk melarang
pembingkaian.

## Sintaks

```text
X-Frame-Options: DENY
X-Frame-Options: SAMEORIGIN
```

## Contoh nilai yang valid

```http
X-Frame-Options: DENY
X-Frame-Options: SAMEORIGIN
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `DENY` | Tidak boleh dibingkai oleh siapa pun |
| `SAMEORIGIN` | Hanya boleh dibingkai oleh halaman dari origin yang sama |
| `ALLOW-FROM <uri>` | **Usang**: MDN mencatat browser modern yang menemui direktif ini mengabaikan header sepenuhnya |

## Mekanisme internal

Saat dokumen akan ditampilkan di dalam frame, browser memeriksa header ini (dan `frame-ancestors`
bila ada). Bila tidak diizinkan, isi frame tidak ditampilkan. Tanpa header ini dan tanpa
`frame-ancestors`, browser mengizinkan situs lain menyematkan dokumen.

## Hubungan dengan header lain

- **`Content-Security-Policy: frame-ancestors`** — `frame-ancestors 'none'` mirip `X-Frame-Options:
  DENY`, dan dapat menyebut daftar origin yang diizinkan. Mengirim keduanya memberi kompatibilitas
  dengan browser lama.

## Relevansi keamanan

Melindungi aksi sensitif berbasis klik (konfirmasi, pengaturan akun, persetujuan OAuth) dari
pembingkaian oleh situs lain.

## Konsekuensi salah konfigurasi

- Memakai `ALLOW-FROM` → header diabaikan dan halaman justru dapat dibingkai siapa pun.
- Tidak ada perlindungan pembingkaian pada halaman persetujuan atau transaksi.

## Rekomendasi konfigurasi defensif

- `X-Frame-Options: DENY` untuk halaman yang tidak perlu dibingkai dan untuk response API.
- Gunakan `frame-ancestors` bila perlu mengizinkan origin tertentu.

## Relevansi untuk website

Tinggi untuk halaman dengan aksi sensitif.

## Relevansi untuk Android native

Tidak relevan: HTTP library tidak merender frame.

## Relevansi untuk WebView

Diterapkan ketika halaman di WebView menyematkan dokumen lain dalam frame. Perlu dipahami batasnya:
header ini hanya mengatur pemuatan **di dalam frame**. Halaman yang dimuat sebagai dokumen utama
WebView milik aplikasi lain tidak tercegah oleh `X-Frame-Options` maupun `frame-ancestors`; risiko
seperti itu ditangani dengan desain alur (misalnya login dan persetujuan melalui browser sistem).

## Referensi resmi

- HTML Standard — The X-Frame-Options header: https://html.spec.whatwg.org/#the-x-frame-options-header
- RFC 7034 — HTTP Header Field X-Frame-Options: https://www.rfc-editor.org/rfc/rfc7034.html
- OWASP Clickjacking Defense Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html
- MDN Web Docs — X-Frame-Options: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options

Terakhir diverifikasi: 2026-12-23.
