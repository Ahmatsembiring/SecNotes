---
status: 422
name: Unprocessable Content
description: "Server memahami media type content dan sintaksnya benar, tetapi tidak dapat memproses instruksi di dalamnya — misalnya data yang terbentuk baik tetapi melanggar aturan validasi."
analogy: "Seperti formulir pinjaman yang diisi rapi dan lengkap, tetapi meminta durasi pinjam 90 hari padahal aturan maksimal 21 hari — formulirnya terbaca, isinya tidak bisa diproses."
client: "Petakan setiap error ke kolom input terkait (misalnya melalui `pointer` di problem details), tampilkan pesan yang dapat ditindaklanjuti, dan biarkan pengguna memperbaiki."
compare:
  - code: 400
    note: "`400 Bad Request` cocok untuk sintaks rusak (JSON tidak valid); `422` untuk sintaks benar tetapi isi tidak dapat diproses. Banyak API memakai `400` untuk keduanya — yang penting konsisten."
  - code: 415
    note: "`415` berarti format body tidak didukung; `422` mensyaratkan format dipahami server."
  - code: 409
    note: "`409 Conflict` berarti data valid tetapi bertabrakan dengan keadaan resource saat ini."
spec:
  - label: "RFC 9110 §15.5.21 — 422 Unprocessable Content"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.21"
  - label: "RFC 9457 §3 — Problem Details (contoh error validasi)"
    url: "https://www.rfc-editor.org/rfc/rfc9457.html#section-3"
  - label: "MDN: 422 Unprocessable Content"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/422"
related:
  - api-security/07-owasp-api-security/API3-broken-object-property-level-authorization.md
---

# 422 Unprocessable Content

| Atribut | Nilai |
|---|---|
| Nama resmi | 422 Unprocessable Content |
| Nama sebelumnya | *Unprocessable Entity* (RFC 4918, WebDAV) |
| Kelas | 4xx Client Error |
| Didefinisikan di | RFC 9110 §15.5.21 |
| Heuristically cacheable | Tidak |

## Definisi

Server **memahami media type** content request (sehingga `415` tidak tepat) dan **sintaks**
content-nya benar, tetapi **tidak dapat memproses instruksi** yang terkandung di dalamnya.
RFC 9110 memberi contoh dokumen XML yang terbentuk baik secara sintaks tetapi salah secara
semantik.

## Makna sederhana

"Saya bisa membaca kiriman Anda, tetapi isinya tidak masuk akal atau melanggar aturan."

## Kondisi penggunaan

- Validasi aturan bisnis: durasi pinjam di luar 1–21 hari, tanggal kembali sebelum tanggal pinjam.
- Field yang tidak diizinkan untuk diubah pengguna (misalnya `role`) — server menolak alih-alih
  diam-diam menerima (lihat API3:2023).

## Komponen yang biasanya menghasilkan

Lapisan validasi aplikasi atau validasi skema (misalnya berdasarkan OpenAPI/JSON Schema) di
gateway atau framework.

## Contoh response standar

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/validasi-gagal", "title": "Data pinjaman tidak valid", "status": 422, "errors": [{"pointer": "#/durationDays", "detail": "Durasi pinjaman harus antara 1 dan 21 hari."}]}
```

Struktur `errors` dengan `pointer` (JSON Pointer, RFC 6901) mengikuti pola contoh di RFC 9457.

## Header yang relevan

- **`Content-Type: application/problem+json`** — format error terstruktur.

## Cara client menangani

Tampilkan setiap error di samping kolom yang bersangkutan. Jangan retry otomatis.

## Penerapan pada website

Gunakan error terstruktur untuk menyorot kolom form. Pesan untuk pengguna sebaiknya
berbahasa jelas, tanpa istilah internal.

## Penerapan pada aplikasi Android

Petakan `pointer` ke komponen input di layar. Validasi di aplikasi memberi umpan balik cepat,
tetapi server tetap sumber kebenaran.

## Kesalahan pemahaman umum

- **"`422` hanya untuk WebDAV."** Sejak RFC 9110, `422` didefinisikan untuk HTTP secara umum.
- **"Field tak dikenal sebaiknya diabaikan diam-diam."** Bergantung desain; untuk field
  sensitif (peran, saldo, status), penolakan eksplisit dan allowlist field lebih aman.
- **"Pesan validasi boleh mengulang nilai input mentah."** Hati-hati: nilai input yang
  ditampilkan ulang tanpa encoding dapat memicu XSS di client yang menampilkannya.

## Referensi RFC

- RFC 9110 §15.5.21 — 422 Unprocessable Content: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.21
- RFC 9457 §3 — The Problem Details JSON Object: https://www.rfc-editor.org/rfc/rfc9457.html#section-3
- RFC 6901 — JSON Pointer: https://www.rfc-editor.org/rfc/rfc6901.html
- MDN Web Docs — 422 Unprocessable Content: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/422

Terakhir diverifikasi: 2026-12-23.
