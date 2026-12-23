---
statusClass: "5xx"
description: "Ikhtisar kelas 5xx Server Error: kegagalan di sisi server atau perantara, perbedaan antarkode 5xx, daftar kode di registry IANA, serta praktik aman untuk pesan error dan pemantauan."
---

# 5xx — Server Error

Kelas **5xx** menyatakan bahwa **server — atau perantara di depannya — gagal** memproses
request yang tampaknya sah, atau mengetahui bahwa ia tidak mampu melakukannya. Berbeda
dengan 4xx, mengulang request yang sama **dapat** berhasil di kemudian hari, terutama untuk
kondisi sementara seperti `503` dan `504`.

## Siapa yang menghasilkan 5xx?

Memahami **komponen mana** yang mengirim kode 5xx sangat membantu diagnosis:

| Status | Biasanya dihasilkan oleh | Arti praktis |
|---|---|---|
| `500` | Aplikasi backend | Kegagalan tak terduga di kode atau ketergantungan |
| `501` | Server/aplikasi | Fungsionalitas (misalnya method) tidak didukung sama sekali |
| `502` | Gateway / reverse proxy | Response dari upstream tidak valid (crash, koneksi ditolak, protokol salah) |
| `503` | Aplikasi, load balancer, atau gateway | Sementara tidak tersedia: pemeliharaan, kelebihan beban, circuit breaker terbuka |
| `504` | Gateway / reverse proxy | Upstream tidak menjawab dalam batas waktu |

## Daftar kode di registry

| Kode | Nama | Spesifikasi | Ringkasan |
|---|---|---|---|
| 500 | Internal Server Error | RFC 9110 §15.6.1 | Server mengalami kondisi tak terduga yang mencegahnya memenuhi request. |
| 501 | Not Implemented | RFC 9110 §15.6.2 | Server tidak mendukung fungsionalitas yang dibutuhkan, misalnya method yang tidak dikenal. |
| 502 | Bad Gateway | RFC 9110 §15.6.3 | Gateway/proxy menerima response tidak valid dari server upstream. |
| 503 | Service Unavailable | RFC 9110 §15.6.4 | Server sementara tidak dapat menangani request (beban berlebih atau pemeliharaan); boleh disertai `Retry-After`. |
| 504 | Gateway Timeout | RFC 9110 §15.6.5 | Gateway/proxy tidak menerima response tepat waktu dari server upstream. |
| 505 | HTTP Version Not Supported | RFC 9110 §15.6.6 | Server tidak mendukung versi HTTP yang dipakai request. |
| 506 | Variant Also Negotiates | RFC 2295 | Kesalahan konfigurasi internal pada *transparent content negotiation*. |
| 507 | Insufficient Storage | RFC 4918 | WebDAV: server tidak dapat menyimpan representation yang diperlukan. |
| 508 | Loop Detected | RFC 5842 | WebDAV: server mendeteksi perulangan tak berujung saat memproses request. |
| 510 | Not Extended | RFC 2774 | Berstatus **OBSOLETED** di registry; berasal dari kerangka ekstensi HTTP eksperimental yang kini historis. |
| 511 | Network Authentication Required | RFC 6585 | Client harus mengautentikasi ke jaringan (umumnya *captive portal*); dihasilkan perantara jaringan, bukan server asal. |

## Relevansi bagi keamanan

- **Jangan membocorkan internal.** Response 5xx sering menjadi tempat bocornya *stack
  trace*, query database, path file, atau versi komponen. Kirim pesan generik dan ID
  korelasi; detailnya di log server.
- **5xx adalah sinyal pemantauan.** Lonjakan `500` dapat menandakan bug baru, input tak
  terduga yang tidak divalidasi, atau penyalahgunaan. Lonjakan `502`/`504` menandakan
  masalah upstream atau timeout yang tidak seimbang antarlapisan.
- **Kegagalan harus aman (*fail closed*).** Bila layanan otorisasi tidak dapat dihubungi,
  request yang membutuhkan otorisasi harus ditolak — bukan diloloskan.
- **`511` dan aplikasi mobile.** Di jaringan dengan captive portal, request dapat dicegat
  dan dijawab perantara. Aplikasi yang memvalidasi TLS dengan benar akan gagal terhubung
  alih-alih menerima response palsu; jangan pernah menonaktifkan validasi sertifikat untuk
  "mengatasi" kondisi ini.
- **Tidak ada kode yang membuktikan kerentanan.** `500` dapat berasal dari bug biasa;
  meskipun begitu, error tak tertangani patut diselidiki karena sering menandakan validasi
  input yang lemah.

## Referensi

- RFC 9110 — HTTP Semantics, §15.6 *Server Error 5xx*: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6
- RFC 6585 — Additional HTTP Status Codes (511): https://www.rfc-editor.org/rfc/rfc6585.html
- RFC 2295 — Transparent Content Negotiation in HTTP: https://www.rfc-editor.org/rfc/rfc2295.html
- RFC 2774 — An HTTP Extension Framework: https://www.rfc-editor.org/rfc/rfc2774.html
- OWASP Error Handling Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html
- IANA HTTP Status Code Registry: https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml

Terakhir diverifikasi: 2026-12-23.
