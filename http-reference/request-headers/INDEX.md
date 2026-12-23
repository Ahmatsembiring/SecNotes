---
description: "Request header: informasi yang dikirim client bersama request — siapa yang menambahkannya (browser, JavaScript, aplikasi, library), header yang dilarang diatur JavaScript, dan prinsip bahwa setiap request header adalah input yang tidak tepercaya."
---

# Request Headers

Request header adalah pasangan nama–nilai yang dikirim **client** bersama request untuk
menjelaskan konteks: ke host mana request ditujukan, format apa yang dapat diterima, siapa
penggunanya, dari halaman mana request berasal, dan sebagainya. Bagian ini membahas header
yang terutama bersifat **request**; header request lain dibahas di kategori yang lebih
spesifik (lihat tabel di bawah).

> **Tujuan pembelajaran:** Setelah mempelajari bagian ini Anda dapat (1) menjelaskan siapa
> yang membuat setiap request header pada browser, WebView, dan aplikasi Android native,
> (2) membedakan header yang dapat dan tidak dapat diatur JavaScript, dan (3) menerapkan
> prinsip bahwa nilai request header **selalu** dikendalikan client.

> **Prasyarat:** [Anatomi HTTP request](../../api-security/03-http-request/01-anatomi-http-request.md).

## Siapa yang menambahkan request header?

```mermaid
flowchart LR
  subgraph Browser["Browser / WebView"]
    JS["Kode JavaScript<br/>(fetch, XHR)"] -->|"header yang diizinkan<br/>mis. Accept, Content-Type"| ENG["Mesin browser"]
    ENG -->|"header terkendali browser<br/>Host, Cookie, Origin, Referer,<br/>Sec-Fetch-*, Accept-Encoding"| NET1["Request di jaringan"]
  end
  subgraph Native["Aplikasi Android native"]
    APP["Kode aplikasi"] -->|"header apa pun<br/>mis. Authorization, Accept"| LIB["HTTP library"]
    LIB -->|"header bawaan library<br/>Host, User-Agent, Accept-Encoding"| NET2["Request di jaringan"]
  end
```

Perbedaan pentingnya:

- Di **browser**, sebagian header ditetapkan oleh mesin browser dan **tidak dapat diubah**
  oleh JavaScript halaman. Fetch Standard menyebutnya *forbidden request-header* — antara
  lain `Host`, `Cookie`, `Origin`, `Referer`, `Accept-Encoding`, `Content-Length`,
  `Connection`, `Expect`, `Date`, dan semua header berawalan `Sec-` atau `Proxy-`. Karena
  itu server dapat mempercayai bahwa header seperti `Origin` atau `Sec-Fetch-Site` pada
  request **dari browser** memang ditetapkan browser.
- Di **aplikasi native** (dan alat apa pun di luar browser), kode dapat menetapkan header
  **apa saja** dengan nilai **apa saja**. Tidak ada mesin browser yang menjamin kejujuran
  `Origin`, `Referer`, atau `User-Agent`.

> **Penting:** Setiap request header adalah **input yang tidak tepercaya** bagi server.
> Header yang dijamin browser hanya membantu melindungi **pengguna browser** dari request
> lintas situs; header tersebut bukan bukti identitas client.

## Daftar header di bagian ini

| Header | Fungsi singkat | Relevansi keamanan utama |
|---|---|---|
| [Host](host.md) | Host dan port tujuan (virtual hosting) | Jangan membangun URL absolut dari nilai `Host` |
| [User-Agent](user-agent.md) | Identitas perangkat lunak client | Mudah dipalsukan; bukan dasar keputusan keamanan |
| [Accept](accept.md) | Media type response yang dapat diterima | Negosiasi konten dan `Vary` |
| [Accept-Language](accept-language.md) | Bahasa yang disukai | Validasi terhadap daftar bahasa yang didukung |
| [Accept-Encoding](accept-encoding.md) | Kompresi yang dapat diterima | Risiko kompresi pada data rahasia |
| [Origin](origin.md) | Origin pemicu request | Dasar keputusan CORS dan pertahanan CSRF |
| [Referer](referer.md) | Halaman yang memicu request | Kebocoran URL; dikendalikan `Referrer-Policy` |
| [Cookie](cookie.md) | Cookie yang disimpan client | Dikirim otomatis oleh browser → CSRF |
| [Range](range.md) | Meminta sebagian representation | Batasi range yang berlebihan |
| [Sec-Fetch-Site](sec-fetch-site.md) | Hubungan origin pemicu dan tujuan | Menolak request lintas situs yang tidak diharapkan |
| [Sec-Fetch-Mode](sec-fetch-mode.md) | Mode request (cors, navigate, no-cors, …) | Membedakan navigasi dan pemuatan resource |
| [Sec-Fetch-Dest](sec-fetch-dest.md) | Tujuan pemakaian response (script, image, …) | Menolak pemuatan JSON sebagai script/gambar |

Request header yang dibahas di kategori lain:

| Header | Kategori |
|---|---|
| `Authorization` | [Authentication headers](../authentication-headers/INDEX.md) |
| `Content-Type`, `Content-Length` | [Content types & representation](../content-types/INDEX.md) |
| `Cache-Control`, `If-None-Match`, `If-Modified-Since` | [Caching headers](../caching-headers/INDEX.md) |
| `Access-Control-Request-Method`, `Access-Control-Request-Headers` | [CORS headers](../cors-headers/INDEX.md) |

## Referensi

- RFC 9110 — HTTP Semantics (Juni 2022): https://www.rfc-editor.org/rfc/rfc9110.html
- Fetch Standard — forbidden request-header: https://fetch.spec.whatwg.org/#forbidden-request-header
- W3C Fetch Metadata Request Headers (Working Draft): https://www.w3.org/TR/fetch-metadata/
- MDN Web Docs — HTTP headers: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers

Terakhir diverifikasi: 2026-12-23.
