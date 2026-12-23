---
status: 415
name: Unsupported Media Type
description: "Server asal menolak request karena content-nya berformat yang tidak didukung method ini pada resource target — berdasarkan `Content-Type`, `Content-Encoding`, atau hasil pemeriksaan data."
analogy: "Seperti kantor yang hanya menerima formulir dalam bentuk dokumen cetak, lalu Anda menyerahkan rekaman suara — isinya mungkin benar, tetapi formatnya tidak dapat diproses."
client: "Pastikan `Content-Type` sesuai format body yang benar-benar dikirim. Baca header `Accept` (atau `Accept-Patch` untuk PATCH) di response untuk mengetahui format yang diterima."
compare:
  - code: 406
    note: "`406 Not Acceptable` menyangkut format response yang diminta client melalui `Accept`; `415` menyangkut format body yang dikirim client."
  - code: 422
    note: "`422 Unprocessable Content` berarti format dipahami dan sintaksnya benar, tetapi isinya tidak dapat diproses."
  - code: 400
    note: "Bila `Content-Type` benar tetapi body rusak (misalnya JSON tidak valid), `400` lebih tepat."
spec:
  - label: "RFC 9110 §15.5.16 — 415 Unsupported Media Type"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.16"
  - label: "RFC 5789 §2.2 — PATCH error handling (Accept-Patch)"
    url: "https://www.rfc-editor.org/rfc/rfc5789.html#section-2.2"
  - label: "MDN: 415 Unsupported Media Type"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/415"
related:
  - http-reference/content-types/content-type.md
---

# 415 Unsupported Media Type

| Atribut | Nilai |
|---|---|
| Nama resmi | 415 Unsupported Media Type |
| Kelas | 4xx Client Error |
| Didefinisikan di | RFC 9110 §15.5.16 |
| Heuristically cacheable | Tidak |
| Header terkait | `Accept` / `Accept-Encoding` di response; `Accept-Patch` untuk PATCH |

## Definisi

Server asal **menolak melayani** request karena **content-nya berformat yang tidak didukung**
oleh method ini pada resource target. Masalahnya dapat berasal dari `Content-Type`,
`Content-Encoding`, atau hasil pemeriksaan data secara langsung. Bila penyebabnya content
coding, header response `Accept-Encoding` sebaiknya dipakai untuk menyatakan coding yang
diterima; bila penyebabnya media type, header response `Accept` dapat dipakai.

## Makna sederhana

"Saya tidak menerima kiriman dalam format itu."

## Kondisi penggunaan

- Endpoint JSON menerima `Content-Type: text/plain` atau `application/xml`.
- `PATCH` dengan format patch yang tidak didukung (misalnya JSON Patch padahal server hanya
  mendukung JSON Merge Patch).

## Komponen yang biasanya menghasilkan

Framework yang memilih parser berdasarkan `Content-Type`, atau API gateway dengan validasi
skema request.

## Contoh response standar

```http
HTTP/1.1 415 Unsupported Media Type
Accept: application/json
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "about:blank", "title": "Unsupported Media Type", "status": 415, "detail": "Endpoint ini hanya menerima application/json."}
```

## Header yang relevan

- **`Content-Type`** (request) — format yang dinyatakan client.
- **`Accept`** (response) — media type yang diterima endpoint.
- **`Accept-Patch`** (response, RFC 5789) — format patch yang diterima.
- **`Accept-Encoding`** (response) — content coding yang diterima.

## Cara client menangani

Perbaiki `Content-Type` atau format body. Ini kesalahan integrasi yang seharusnya tertangkap
saat pengembangan.

## Penerapan pada website

Menerima **hanya** media type yang diharapkan memperkecil permukaan serangan — misalnya
mencegah parser XML yang tidak sengaja aktif ikut memproses request. Penolakan media type
form juga menyulitkan request lintas situs yang dikirim melalui form HTML biasa, tetapi
**bukan** pengganti perlindungan CSRF yang sebenarnya.

## Penerapan pada aplikasi Android

Konverter JSON pada HTTP client biasanya menetapkan `Content-Type` otomatis; pastikan
konsisten dengan yang diharapkan server, termasuk parameter `charset` bila relevan.

## Kesalahan pemahaman umum

- **"Server sebaiknya menebak format bila `Content-Type` salah."** Penebakan (*sniffing*)
  membuka ambiguitas dan risiko parser; tolak dengan jelas.
- **"`415` dan `406` sama."** Lihat perbandingan di atas: arah format berbeda.

## Referensi RFC

- RFC 9110 §15.5.16 — 415 Unsupported Media Type: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.16
- RFC 5789 §2.2 dan §3.1 — PATCH, Accept-Patch: https://www.rfc-editor.org/rfc/rfc5789.html#section-2.2
- MDN Web Docs — 415 Unsupported Media Type: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/415

Terakhir diverifikasi: 2026-12-23.
