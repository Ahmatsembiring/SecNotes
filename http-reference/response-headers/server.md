---
header: Server
description: "Response header berisi informasi perangkat lunak yang dipakai server asal. Bersifat opsional; RFC 9110 menyarankan tidak mencantumkan detail yang terlalu rinci karena dapat mengungkap detail implementasi."
kinds: [response]
example: "Server: perpustakaan-api"
relevance:
  web: rendah
  android: rendah
  webview: rendah
lifecycle: standard
spec:
  - label: "RFC 9110 §10.2.4 — Server"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.4"
  - label: "OWASP HTTP Headers Cheat Sheet"
    url: "https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html"
  - label: "MDN: Server"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Server"
related:
  - api-security/07-owasp-api-security/API8-security-misconfiguration.md
---

# Server

| Atribut | Nilai |
|---|---|
| Nama header | `Server` |
| Jenis | Response header |
| Pengirim | Web server, server aplikasi, reverse proxy, CDN (sering otomatis) |
| Pemroses | Manusia dan alat diagnosis; tidak diproses otomatis oleh client |
| Status | Standar aktif (RFC 9110); bersifat opsional (MAY) |

## Definisi

RFC 9110 §10.2.4: `Server` berisi informasi tentang **perangkat lunak** yang dipakai server asal
untuk menangani request — berguna untuk mengidentifikasi cakupan masalah interoperabilitas dan
analitik. Server asal **boleh** (MAY) mengirimnya.

## Fungsi utama

Membantu diagnosis: misalnya mengetahui bahwa response dibuat oleh lapisan tertentu di
infrastruktur.

## Mengapa header ini ada

Client dan operator kadang perlu tahu perangkat lunak server untuk memahami perilaku yang tidak
biasa.

## Sintaks

```text
Server: <product>[/<version>] [<comment>] ...
```

## Contoh nilai yang valid

```http
Server: perpustakaan-api
Server: ExampleServer/2.4 (Linux)
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `perpustakaan-api` | Nama generik tanpa versi — memadai untuk diagnosis internal |
| `ExampleServer/2.4 (Linux)` | Nama produk, versi, dan sistem operasi — lebih rinci dari yang dibutuhkan publik |

## Mekanisme internal

Banyak web server dan framework menambahkan `Server` secara otomatis dengan nama produk, dan kadang
versi. Proxy atau CDN di depan dapat menggantinya dengan nilai mereka sendiri.

## Hubungan dengan header lain

- **`Via`** — dapat menyebut perantara yang dilalui response.
- Header non-standar seperti `X-Powered-By` — sering ditambahkan framework dan juga mengungkap teknologi.

## Relevansi keamanan

RFC 9110 menyarankan server **tidak** (SHOULD NOT) mencantumkan detail yang tidak perlu rinci:
nilai yang panjang dan rinci menambah latensi dan dapat mengungkap detail implementasi internal yang
sedikit memudahkan pencarian celah yang sudah diketahui untuk versi tertentu. OWASP HTTP Headers Cheat
Sheet merekomendasikan menghapus header ini atau memakai nilai yang tidak informatif.

Menyembunyikan versi **bukan** pengganti pembaruan perangkat lunak; ia hanya mengurangi informasi
yang diberikan secara cuma-cuma.

## Konsekuensi salah konfigurasi

Versi perangkat lunak yang tercantum memudahkan pihak lain memetakan teknologi — tergolong
*security misconfiguration* (API8:2023) bila disertai detail yang tidak perlu.

## Rekomendasi konfigurasi defensif

- Hapus `Server` atau ganti dengan nilai generik di lapisan terluar (reverse proxy/CDN).
- Hapus juga header pengungkap teknologi lain seperti `X-Powered-By`.
- Tetap prioritaskan *patching* dan inventaris versi.

## Relevansi untuk website

Rendah bagi browser; relevansinya ada pada konfigurasi server.

## Relevansi untuk Android native

Rendah; aplikasi tidak memerlukan header ini.

## Relevansi untuk WebView

Rendah.

## Referensi resmi

- RFC 9110 §10.2.4 — Server: https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.4
- OWASP HTTP Headers Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html
- MDN Web Docs — Server: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Server

Terakhir diverifikasi: 2026-12-23.
