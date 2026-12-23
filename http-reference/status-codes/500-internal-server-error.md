---
status: 500
name: Internal Server Error
description: "Server menemui kondisi tak terduga yang mencegahnya memenuhi request. Ini kode umum untuk kegagalan di sisi server yang tidak memiliki kode 5xx yang lebih spesifik."
analogy: "Seperti petugas loket yang tiba-tiba berkata 'maaf, sistem kami sedang bermasalah' — bukan kesalahan Anda, dan petugas tidak perlu menjelaskan isi ruang mesin."
client: "Tampilkan pesan umum dan opsi coba lagi. Retry otomatis hanya untuk method idempoten atau dengan idempotency key, dengan backoff. Sertakan ID korelasi saat melapor ke dukungan."
compare:
  - code: 502
    note: "`502 Bad Gateway` berasal dari gateway/proxy yang menerima response tidak valid dari server hulu; `500` dari server yang memproses request itu sendiri."
  - code: 503
    note: "`503 Service Unavailable` menyatakan ketidaktersediaan sementara yang diketahui (beban berlebih, pemeliharaan); `500` adalah kegagalan tak terduga."
  - code: 400
    note: "Bila penyebabnya input client yang tidak valid, gunakan 4xx; `500` akibat input buruk menandakan validasi yang kurang."
spec:
  - label: "RFC 9110 §15.6.1 — 500 Internal Server Error"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.1"
  - label: "OWASP Error Handling Cheat Sheet"
    url: "https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html"
  - label: "MDN: 500 Internal Server Error"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/500"
related:
  - api-security/10-error-handling/01-desain-penanganan-error-api.md
  - api-security/07-owasp-api-security/API8-security-misconfiguration.md
---

# 500 Internal Server Error

| Atribut | Nilai |
|---|---|
| Nama resmi | 500 Internal Server Error |
| Kelas | 5xx Server Error |
| Didefinisikan di | RFC 9110 §15.6.1 |
| Heuristically cacheable | Tidak |
| Prinsip utama | Pesan generik ke client, detail lengkap ke log internal |

## Definisi

Server menemui **kondisi tak terduga** yang mencegahnya memenuhi request.

## Makna sederhana

"Ada yang rusak di pihak saya. Ini bukan kesalahan Anda."

## Kondisi penggunaan

- Exception yang tidak tertangani di kode aplikasi.
- Bug, misalnya null reference atau pelanggaran asumsi data.
- Dependensi internal gagal dan tidak ada kode yang lebih spesifik.

## Komponen yang biasanya menghasilkan

Aplikasi backend — biasanya melalui *global exception handler* framework.

## Contoh response standar

```http
HTTP/1.1 500 Internal Server Error
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "about:blank", "title": "Internal Server Error", "status": 500, "detail": "Terjadi kesalahan pada server. Sebutkan kode referensi saat menghubungi dukungan.", "traceId": "4bf92f3577b34da6a3ce929d0e0e4736"}
```

`traceId` adalah *extension member* (diizinkan RFC 9457) yang menghubungkan laporan pengguna
dengan log internal **tanpa** mengungkap detail teknis.

## Header yang relevan

- **`Cache-Control: no-store`** — kegagalan tidak boleh di-cache.
- **`traceparent`** (W3C Trace Context) — untuk korelasi antarlayanan di sisi internal.

## Cara client menangani

Tampilkan pesan umum, tawarkan coba lagi, dan simpan pekerjaan pengguna (misalnya isi form)
agar tidak hilang.

## Penerapan pada website

Halaman error kustom mencegah halaman default framework — yang sering menampilkan stack
trace saat mode debug aktif — terlihat oleh pengguna.

## Penerapan pada aplikasi Android

Jangan menampilkan body error mentah ke pengguna. Catat kode status dan ID korelasi di
pelaporan crash/analitik tanpa memasukkan token atau data pribadi.

## Kesalahan pemahaman umum

- **"Stack trace di response membantu debugging."** Itu membocorkan struktur internal,
  versi library, dan kadang data — tergolong *security misconfiguration* (API8:2023).
- **"`500` akibat input aneh tidak berbahaya."** `500` yang dapat dipicu input client
  menandakan validasi yang kurang; namun status code saja tidak cukup untuk menyimpulkan
  adanya kerentanan.
- **"Semua error server boleh dijawab `500`."** Kode yang lebih spesifik (`502`, `503`, `504`)
  membantu client dan operator mengambil tindakan yang tepat.

## Referensi RFC

- RFC 9110 §15.6.1 — 500 Internal Server Error: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.1
- RFC 9457 §3.2 — Extension Members: https://www.rfc-editor.org/rfc/rfc9457.html#section-3.2
- OWASP Error Handling Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html
- MDN Web Docs — 500 Internal Server Error: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/500

Terakhir diverifikasi: 2026-12-23.
