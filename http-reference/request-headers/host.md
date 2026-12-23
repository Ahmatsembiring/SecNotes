---
header: Host
description: "Request header berisi host dan port dari target URI, sehingga satu server dapat melayani banyak nama domain (virtual hosting). Wajib di setiap request HTTP/1.1; di HTTP/2 dan HTTP/3 perannya dibawa pseudo-header `:authority`."
kinds: [request]
example: "Host: api.perpustakaan.example"
relevance:
  web: rendah
  android: rendah
  webview: rendah
lifecycle: standard
spec:
  - label: "RFC 9110 §7.2 — Host and :authority"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-7.2"
  - label: "RFC 9112 §3.2 — Request Target (aturan Host di HTTP/1.1)"
    url: "https://www.rfc-editor.org/rfc/rfc9112.html#section-3.2"
  - label: "MDN: Host"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Host"
related:
  - api-security/03-http-request/01-anatomi-http-request.md
---

# Host

| Atribut | Nilai |
|---|---|
| Nama header | `Host` |
| Jenis | Request header (routing) |
| Pengirim | Client — dibuat otomatis oleh browser, WebView, atau HTTP library dari URL |
| Pemroses | Server asal, reverse proxy, load balancer, CDN |
| Status | Standar aktif (RFC 9110); di HTTP/2 dan HTTP/3 dibawa pseudo-header `:authority` |

## Definisi

RFC 9110 §7.2 menjelaskan bahwa `Host` di request menyediakan informasi **host dan port**
dari target URI, sehingga server asal dapat membedakan resource ketika melayani request
untuk **banyak nama host** sekaligus.

## Fungsi utama

**Virtual hosting**: satu alamat IP dan satu server dapat melayani `perpustakaan.example`,
`api.perpustakaan.example`, dan `files.perpustakaan.example`. Reverse proxy juga memakai
`Host` untuk menentukan ke backend mana request diteruskan.

## Mengapa header ini ada

Pada HTTP/1.0 awal, request line hanya memuat path (`GET /katalog`), sehingga server tidak
tahu domain mana yang dimaksud bila satu IP dipakai banyak domain. HTTP/1.1 mewajibkan
`Host` agar banyak situs dapat berbagi satu alamat IP.

## Sintaks

```text
Host: <host>[:<port>]
```

## Contoh nilai yang valid

```http
Host: api.perpustakaan.example
Host: api.perpustakaan.example:8443
Host: 192.0.2.10
Host: [2001:db8::10]:8080
```

(Setiap baris adalah contoh terpisah; satu request hanya boleh memiliki satu `Host`.)

## Penjelasan setiap nilai

| Bagian | Arti |
|---|---|
| `<host>` | Nama domain atau alamat IP literal; alamat IPv6 ditulis dalam kurung siku |
| `:<port>` | Opsional; bila tidak ada, dipakai port bawaan skema (80 untuk `http`, 443 untuk `https`) |

## Mekanisme internal

1. Client mengambil host dan port dari URL tujuan dan menulisnya ke `Host`.
2. RFC 9112 §3.2 mewajibkan client mengirim `Host` di **setiap** request HTTP/1.1, dan
   mewajibkan server menjawab `400 Bad Request` bila `Host` tidak ada, muncul lebih dari
   satu kali, atau nilainya tidak valid.
3. Server atau proxy mencocokkan nilai `Host` dengan konfigurasi *virtual host* untuk memilih
   aplikasi yang melayani request.
4. Pada HTTP/2 dan HTTP/3, informasi yang sama dibawa pseudo-header `:authority`.

## Hubungan dengan header lain

- **`:authority`** — padanan di HTTP/2 dan HTTP/3.
- **SNI (Server Name Indication)** — nama host di lapisan TLS, dikirim saat jabat tangan TLS
  sebelum header HTTP terbaca. Keduanya sebaiknya konsisten.
- **`Forwarded`** (RFC 7239) dan header `X-Forwarded-Host` (non-standar) — ditambahkan proxy
  untuk meneruskan host asli ke backend.
- **`Origin`** — berbeda makna: `Origin` adalah asal pemicu request, `Host` adalah tujuan.

## Relevansi keamanan

Nilai `Host` **dikendalikan client**. Bila aplikasi memakai nilai ini untuk **membangun URL
absolut** — misalnya tautan reset kata sandi di email, URL redirect, atau URL di response yang
di-cache — tautan tersebut dapat mengarah ke domain yang tidak diharapkan. Aplikasi juga dapat
salah memilih *virtual host* bawaan yang tidak dimaksudkan untuk publik.

## Konsekuensi salah konfigurasi

- Email reset kata sandi berisi tautan ke domain yang salah.
- Cache menyimpan response yang memuat URL keliru lalu menyajikannya ke pengguna lain.
- Request diarahkan ke *virtual host* bawaan, misalnya panel internal yang tidak seharusnya
  terjangkau dari internet.

## Rekomendasi konfigurasi defensif

- Simpan **base URL kanonik** di konfigurasi server; jangan membangun URL absolut dari `Host`.
- Validasi `Host` terhadap **allowlist** nama host yang dilayani; tolak sisanya.
- Konfigurasikan *virtual host* bawaan agar menolak request, bukan melayani aplikasi.
- Percayai `Forwarded`/`X-Forwarded-Host` hanya bila datang dari proxy milik sendiri.

## Relevansi untuk website

Browser menetapkan `Host` otomatis dan JavaScript tidak dapat mengubahnya (*forbidden
request-header*). Risiko utamanya ada di **server**, bukan di halaman web.

## Relevansi untuk Android native

HTTP library membuat `Host` dari URL. Aplikasi jarang perlu menyentuhnya. Server tetap harus
memvalidasi karena client non-browser dapat mengirim nilai apa pun.

## Relevansi untuk WebView

Sama seperti browser: mesin WebView menetapkan `Host` dari URL yang dimuat.

## Referensi resmi

- RFC 9110 §7.2 — Host and :authority: https://www.rfc-editor.org/rfc/rfc9110.html#section-7.2
- RFC 9112 §3.2 — Request Target: https://www.rfc-editor.org/rfc/rfc9112.html#section-3.2
- RFC 7239 — Forwarded HTTP Extension: https://www.rfc-editor.org/rfc/rfc7239.html
- MDN Web Docs — Host: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Host

Terakhir diverifikasi: 2026-12-23.
