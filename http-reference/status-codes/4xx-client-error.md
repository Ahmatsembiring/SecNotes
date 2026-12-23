---
statusClass: "4xx"
description: "Ikhtisar kelas 4xx Client Error: kapan masalah dianggap ada di sisi client, cara memilih kode 4xx, daftar lengkap kode 4xx di registry IANA, dan pertimbangan keamanan pesan error."
---

# 4xx — Client Error

Kelas **4xx** menyatakan bahwa server menilai **request bermasalah** sehingga tidak dapat
atau tidak mau memprosesnya: formatnya salah, kredensialnya kurang, aksesnya ditolak,
resource-nya tidak ada, atau request bertentangan dengan state saat ini. RFC 9110
menganjurkan server menyertakan representation yang menjelaskan situasi error, kecuali
untuk request `HEAD`.

"Client error" berarti **menurut server** masalahnya ada pada request — bukan berarti
pengguna melakukan kesalahan, dan bukan pula bukti bahwa sistem aman. Mengulang request
yang sama tanpa perubahan umumnya akan menghasilkan error yang sama (pengecualian: `408`,
`429`, dan kondisi sementara lain).

## Memilih kode 4xx yang tepat

```mermaid
flowchart TD
  A["Request masuk"] --> B{"Bisa diparse &<br/>format didukung?"}
  B -- "tidak: sintaks rusak" --> C400["400 Bad Request"]
  B -- "media type tidak didukung" --> C415["415 Unsupported Media Type"]
  B -- ya --> D{"Kredensial valid?"}
  D -- tidak --> C401["401 Unauthorized"]
  D -- ya --> E{"Resource ada &<br/>boleh diketahui?"}
  E -- tidak --> C404["404 Not Found"]
  E -- ya --> F{"Berhak atas<br/>aksi ini?"}
  F -- tidak --> C403["403 Forbidden<br/>(atau 404 untuk menyembunyikan)"]
  F -- ya --> G{"Isi valid secara<br/>semantik?"}
  G -- tidak --> C422["422 Unprocessable Content"]
  G -- ya --> H{"Sesuai state<br/>saat ini?"}
  H -- "tidak" --> C409["409 Conflict / 412 Precondition Failed"]
  H -- ya --> OK["Proses → 2xx"]
```

Urutan pemeriksaan di atas hanyalah salah satu pola yang lazim. Yang penting adalah
**konsistensi** di seluruh API dan dokumentasi yang jelas bagi pengembang client.

## Daftar kode di registry

| Kode | Nama | Spesifikasi | Ringkasan |
|---|---|---|---|
| 400 | Bad Request | RFC 9110 §15.5.1 | Server tidak dapat atau tidak mau memproses request karena dianggap kesalahan client (sintaks rusak, framing tidak valid, dll.). |
| 401 | Unauthorized | RFC 9110 §15.5.2 | Kredensial autentikasi tidak ada atau tidak valid; wajib disertai `WWW-Authenticate`. |
| 402 | Payment Required | RFC 9110 §15.5.3 | Dicadangkan untuk penggunaan di masa depan. |
| 403 | Forbidden | RFC 9110 §15.5.4 | Server memahami request tetapi menolak memenuhinya; autentikasi ulang tidak mengubah hasil. |
| 404 | Not Found | RFC 9110 §15.5.5 | Tidak ditemukan representation untuk target, atau server tidak mau mengungkapkan keberadaannya. |
| 405 | Method Not Allowed | RFC 9110 §15.5.6 | Method dikenal tetapi tidak didukung resource target; wajib disertai `Allow`. |
| 406 | Not Acceptable | RFC 9110 §15.5.7 | Tidak ada representation yang sesuai dengan header negosiasi proaktif client (misalnya `Accept`). |
| 407 | Proxy Authentication Required | RFC 9110 §15.5.8 | Seperti 401, tetapi client harus mengautentikasi ke proxy (`Proxy-Authenticate`). |
| 408 | Request Timeout | RFC 9110 §15.5.9 | Server tidak menerima request lengkap dalam waktu yang ia tunggu. |
| 409 | Conflict | RFC 9110 §15.5.10 | Request bertentangan dengan state resource saat ini. |
| 410 | Gone | RFC 9110 §15.5.11 | Resource tidak lagi tersedia dan kondisi ini kemungkinan permanen. |
| 411 | Length Required | RFC 9110 §15.5.12 | Server menolak request tanpa `Content-Length`. |
| 412 | Precondition Failed | RFC 9110 §15.5.13 | Satu atau lebih kondisi di header request (mis. `If-Match`) bernilai salah. |
| 413 | Content Too Large | RFC 9110 §15.5.14 | Content request lebih besar dari yang mau atau mampu diproses server. |
| 414 | URI Too Long | RFC 9110 §15.5.15 | Target URI lebih panjang dari yang mau ditafsirkan server. |
| 415 | Unsupported Media Type | RFC 9110 §15.5.16 | Format content (atau content coding) request tidak didukung. |
| 416 | Range Not Satisfiable | RFC 9110 §15.5.17 | Rentang di header `Range` tidak dapat dipenuhi. |
| 417 | Expectation Failed | RFC 9110 §15.5.18 | Ekspektasi di header `Expect` tidak dapat dipenuhi. |
| 418 | (Unused) | RFC 9110 §15.5.19 | Dicadangkan dan tidak boleh didaftarkan ulang karena pernah dipakai secara luas sebagai lelucon (RFC 2324). |
| 421 | Misdirected Request | RFC 9110 §15.5.20 | Request diarahkan ke server yang tidak dapat menghasilkan response untuk kombinasi scheme dan authority tersebut. |
| 422 | Unprocessable Content | RFC 9110 §15.5.21 | Format content dipahami dan sintaksnya benar, tetapi instruksinya tidak dapat diproses. |
| 423 | Locked | RFC 4918 | WebDAV: resource sedang dikunci. |
| 424 | Failed Dependency | RFC 4918 | WebDAV: operasi gagal karena operasi lain yang menjadi syaratnya gagal. |
| 425 | Too Early | RFC 8470 | Server tidak mau memproses request yang mungkin diputar ulang (early data TLS 1.3). |
| 426 | Upgrade Required | RFC 9110 §15.5.22 | Server menolak dengan protokol saat ini; client harus beralih protokol sesuai `Upgrade`. |
| 428 | Precondition Required | RFC 6585 | Server mewajibkan request bersyarat (misalnya `If-Match`) untuk mencegah *lost update*. |
| 429 | Too Many Requests | RFC 6585 | Client mengirim terlalu banyak request dalam periode tertentu. |
| 431 | Request Header Fields Too Large | RFC 6585 | Header request terlalu besar, secara total atau per field. |
| 451 | Unavailable For Legal Reasons | RFC 7725 | Akses ditolak karena tuntutan hukum. |

## Relevansi bagi keamanan

- **Pesan error yang konsisten dan minim informasi.** Bedakan kode untuk membantu client
  bertindak benar, tetapi jangan membocorkan detail internal atau keberadaan data milik
  orang lain. Untuk objek milik pengguna lain, banyak API memilih `404` agar keberadaannya
  tidak terungkap — RFC 9110 mengizinkan hal ini.
- **Autentikasi vs otorisasi.** `401` berarti "saya belum tahu siapa Anda (atau kredensial
  Anda tidak valid)"; `403` berarti "saya tahu siapa Anda, dan Anda tidak boleh".
- **Kontrol sumber daya.** `413`, `414`, `431`, dan `429` adalah alat pembatasan sumber daya
  (API4). Batas yang jelas dan didokumentasikan membantu client yang jujur dan menghambat
  penyalahgunaan.
- **Konkurensi.** `409`, `412`, dan `428` adalah alat menjaga integritas data ketika banyak
  client mengubah resource yang sama.
- **Tidak ada kode yang membuktikan kerentanan.** Respons `4xx` pada satu endpoint tidak
  menjamin endpoint lain memeriksa hal yang sama.

## Referensi

- RFC 9110 — HTTP Semantics, §15.5 *Client Error 4xx*: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5
- RFC 6585 — Additional HTTP Status Codes: https://www.rfc-editor.org/rfc/rfc6585.html
- RFC 8470 — Using Early Data in HTTP: https://www.rfc-editor.org/rfc/rfc8470.html
- RFC 7725 — An HTTP Status Code to Report Legal Obstacles: https://www.rfc-editor.org/rfc/rfc7725.html
- RFC 4918 — HTTP Extensions for WebDAV: https://www.rfc-editor.org/rfc/rfc4918.html
- IANA HTTP Status Code Registry: https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml

Terakhir diverifikasi: 2026-12-23.
