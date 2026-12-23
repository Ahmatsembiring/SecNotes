---
description: "Galeri contoh response statis untuk sebelas kondisi umum — sukses, resource dibuat, diterima untuk diproses, tanpa konten, format salah, perlu autentikasi, akses ditolak, tidak ditemukan, konflik, batas laju, dan error server — lengkap dengan penanganan di website dan Android."
related:
  - http-reference/status-codes/INDEX.md
  - http-reference/http-messages/galeri-contoh-pesan-http.md
---

# Galeri Response per Kondisi

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) memilih status
> code dan header yang tepat untuk sebelas kondisi umum, (2) menyusun body response yang
> konsisten dengan RFC 9457, dan (3) menentukan cara website dan aplikasi Android
> menangani setiap kondisi.

> **Prasyarat:** [Standard error response (RFC 9457)](03-standard-error-response-rfc-9457.md).

Semua contoh memakai API fiktif Perpustakaan Nusantara. Header yang tidak relevan dengan
kondisinya (misalnya `Date`) dihilangkan agar contoh fokus. Ingat prinsip yang sama di
setiap contoh: status code merangkum hasil menurut server, tetapi **tidak cukup** untuk
menyimpulkan ada atau tidaknya kerentanan.

## Ringkasan

| # | Kondisi | Status | Header kunci |
|---|---|---|---|
| 1 | Berhasil mengambil data | `200 OK` | `Content-Type`, `Cache-Control`, `ETag` |
| 2 | Resource berhasil dibuat | `201 Created` | `Location` |
| 3 | Diterima, diproses belakangan | `202 Accepted` | `Location` ke status pekerjaan |
| 4 | Berhasil tanpa konten | `204 No Content` | — |
| 5 | Format request salah | `400` / `415` / `422` | `Content-Type: application/problem+json` |
| 6 | Perlu autentikasi | `401 Unauthorized` | `WWW-Authenticate` (wajib) |
| 7 | Akses ditolak | `403 Forbidden` | — |
| 8 | Tidak ditemukan | `404 Not Found` | — |
| 9 | Konflik state | `409 Conflict` | — |
| 10 | Batas laju terlampaui | `429 Too Many Requests` | `Retry-After` |
| 11 | Error server | `500` / `503` | `Retry-After` (untuk `503`) |

## 1. Berhasil mengambil data — `200 OK`

**Situasi:** anggota membuka detail buku.

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Cache-Control: public, max-age=300
ETag: "b2041-v7"

{"bookId": "B-2041", "title": "Laut Bercerita di Ujung Pena", "availableCopies": 2}
```

**Penjelasan:** data katalog publik boleh di-cache singkat; `ETag` memungkinkan validasi
dengan `304` nanti. **Client:** tampilkan data. **Keamanan:** untuk data pribadi (misalnya
`GET /v1/members/me`) gunakan `Cache-Control: no-store`, dan pastikan body hanya berisi
properti yang boleh dilihat pemanggil.

## 2. Resource berhasil dibuat — `201 Created`

**Situasi:** anggota membuat reservasi.

```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8
Location: /v1/reservations/R-88
Cache-Control: no-store

{"reservationId": "R-88", "bookId": "B-3310", "status": "waiting", "position": 3}
```

**Penjelasan:** `Location` menunjuk resource baru. **Client:** simpan ID, tampilkan
konfirmasi; aplikasi Android dapat menavigasi ke layar detail reservasi. **Keamanan:** ID
dibuat server; client tidak menentukan ID atau `status`.

## 3. Diterima, diproses belakangan — `202 Accepted`

**Situasi:** pustakawan meminta ekspor laporan peminjaman bulanan yang memakan waktu.

```http
HTTP/1.1 202 Accepted
Content-Type: application/json; charset=utf-8
Location: /v1/exports/EX-5521
Retry-After: 30

{"exportId": "EX-5521", "status": "queued"}
```

**Penjelasan:** `202` berarti request diterima tetapi **belum selesai** — dan bisa saja
gagal nanti. `Location` menunjuk resource status pekerjaan. **Client:** cek status secara
berkala dengan jeda wajar (mis. setelah `Retry-After`) atau tunggu notifikasi.
**Keamanan:** resource status dan hasil ekspor harus diotorisasi; hanya pemohon (atau
peran yang berhak) yang boleh mengunduh hasilnya.

## 4. Berhasil tanpa konten — `204 No Content`

**Situasi:** anggota membatalkan reservasi.

```http
HTTP/1.1 204 No Content
```

**Penjelasan:** operasi berhasil dan tidak ada body untuk dikirim; `204` tidak boleh
memiliki body. **Client:** perbarui tampilan secara lokal (hapus reservasi dari daftar).
**Keamanan:** `DELETE` harus memeriksa kepemilikan reservasi sebelum dihapus.

## 5. Format request salah — `400`, `415`, atau `422`

**Situasi A — JSON rusak (tidak dapat diparse):**

```http
HTTP/1.1 400 Bad Request
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://api.perpustakaan.example/problems/json-tidak-valid", "title": "Body bukan JSON yang valid", "status": 400}
```

**Situasi B — `Content-Type` tidak didukung:**

```http
HTTP/1.1 415 Unsupported Media Type
Content-Type: application/problem+json

{"type": "about:blank", "title": "Unsupported Media Type", "status": 415}
```

**Situasi C — JSON valid tetapi isinya melanggar aturan:**

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json
Cache-Control: no-store

{
  "type": "https://api.perpustakaan.example/problems/validasi-gagal",
  "title": "Data permintaan tidak valid",
  "status": 422,
  "errors": [{"pointer": "#/durationDays", "detail": "Harus antara 1 dan 21."}]
}
```

**Penjelasan:** banyak API memakai `400` untuk semua kasus; yang lain membedakan sintaks
(`400`) dari semantik (`422`). Pilih satu konvensi dan dokumentasikan. Untuk `415`, sebutkan media type yang
didukung di dokumentasi API atau di `detail`; bila masalahnya adalah *content coding*
(kompresi) yang tidak didukung, RFC 9110 menganjurkan header `Accept-Encoding` pada
response untuk menyebutkan coding yang diterima. **Client:** tampilkan
pesan per field pada form. **Keamanan:** pesan error menyebut field yang salah, bukan
detail parser atau *stack trace*.

## 6. Perlu autentikasi — `401 Unauthorized`

**Situasi:** access token kedaluwarsa.

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer realm="perpustakaan", error="invalid_token", error_description="Token kedaluwarsa"
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "about:blank", "title": "Unauthorized", "status": 401}
```

**Penjelasan:** nama resminya "Unauthorized", tetapi maknanya **belum terautentikasi atau
kredensial tidak valid**. RFC 9110 mewajibkan header `WWW-Authenticate`; untuk Bearer
token, parameter `error` didefinisikan RFC 6750. **Client:** website mengarahkan ke login
atau memperbarui sesi; aplikasi Android memakai refresh token **satu kali**, lalu
mengulang request; bila tetap `401`, minta login ulang. **Keamanan:** jangan
membedakan "pengguna tidak ada" dan "kata sandi salah" di pesan login.

## 7. Akses ditolak — `403 Forbidden`

**Situasi:** anggota biasa memanggil endpoint khusus pustakawan.

```http
HTTP/1.1 403 Forbidden
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://api.perpustakaan.example/problems/akses-ditolak", "title": "Akses ditolak", "status": 403}
```

**Penjelasan:** server **tahu siapa** pemanggilnya, tetapi pemanggil tidak berhak.
Mengautentikasi ulang tidak akan mengubah hasil. **Client:** tampilkan pesan "Anda tidak
memiliki akses", jangan memicu login ulang berulang-ulang. **Keamanan:** untuk objek
milik orang lain, server boleh menjawab `404` agar keberadaan objek tidak terungkap — yang
penting konsisten.

## 8. Tidak ditemukan — `404 Not Found`

**Situasi:** ID buku tidak ada, atau pinjaman milik anggota lain yang disembunyikan.

```http
HTTP/1.1 404 Not Found
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "about:blank", "title": "Not Found", "status": 404}
```

**Penjelasan:** server tidak menemukan (atau tidak mau mengungkapkan) representation
untuk target tersebut. **Client:** tampilkan "Data tidak ditemukan"; jangan otomatis
mengulang. **Keamanan:** response untuk "tidak ada" dan "ada tetapi bukan milik Anda"
sebaiknya identik — termasuk body dan waktu proses yang tidak terlalu berbeda — bila tujuan
desainnya menyembunyikan keberadaan objek.

## 9. Konflik state — `409 Conflict`

**Situasi:** salinan terakhir e-book baru saja dipinjam orang lain.

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json
Cache-Control: no-store

{
  "type": "https://api.perpustakaan.example/problems/salinan-habis",
  "title": "Salinan tidak tersedia",
  "status": 409,
  "detail": "Semua salinan sedang dipinjam. Anda dapat membuat reservasi."
}
```

**Penjelasan:** request valid, tetapi bertentangan dengan **state resource saat ini**.
Client dapat menyelesaikan konflik (misalnya membuat reservasi). **Client:** tampilkan
pilihan tindak lanjut. **Keamanan:** konflik harus diputuskan secara atomik di server
untuk mencegah race condition.

## 10. Batas laju terlampaui — `429 Too Many Requests`

**Situasi:** aplikasi mengirim terlalu banyak permintaan pencarian dalam satu menit.

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 20
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://api.perpustakaan.example/problems/batas-laju", "title": "Terlalu banyak permintaan", "status": 429, "detail": "Coba lagi dalam 20 detik."}
```

**Penjelasan:** didefinisikan RFC 6585; `Retry-After` opsional tetapi sangat membantu.
Response `429` tidak boleh disimpan cache. **Client:** tunda dan ulangi setelah waktu yang
ditentukan; jangan mengulang terus-menerus. **Keamanan:** batas laju adalah kontrol
ketersediaan dan anti-penyalahgunaan (API4, API6); terapkan per identitas, bukan hanya
per IP.

## 11. Error server — `500` atau `503`

**Situasi A — exception tak terduga:**

```http
HTTP/1.1 500 Internal Server Error
Content-Type: application/problem+json
Cache-Control: no-store

{
  "type": "about:blank",
  "title": "Internal Server Error",
  "status": 500,
  "instance": "urn:uuid:3f6c2b1e-8d4a-4c7f-9e21-6a5b0d1c2e9f"
}
```

**Situasi B — pemeliharaan atau kelebihan beban:**

```http
HTTP/1.1 503 Service Unavailable
Retry-After: 120
Content-Type: application/problem+json

{"type": "about:blank", "title": "Service Unavailable", "status": 503, "detail": "Layanan sedang pemeliharaan."}
```

**Penjelasan:** `500` untuk kegagalan tak terduga; `503` untuk kondisi sementara yang
diketahui. **Client:** tampilkan pesan umum dan kode referensi (`instance`); ulangi hanya
operasi yang aman diulang. **Keamanan:** **tidak ada** *stack trace*, query, atau nama
komponen internal di body; detail lengkap dicatat di log dengan ID yang sama.

## Tabel penanganan di client

| Kondisi | Website | Aplikasi Android |
|---|---|---|
| `2xx` | Perbarui UI | Perbarui UI / state lokal |
| `400`/`422` | Tampilkan error per field | Tampilkan error per field |
| `401` | Perbarui sesi atau arahkan ke login | Refresh token sekali, lalu login ulang bila gagal |
| `403` | Pesan "tidak memiliki akses" | Pesan "tidak memiliki akses" |
| `404` | Pesan "tidak ditemukan" | Pesan "tidak ditemukan", hapus data lokal yang basi |
| `409` | Tawarkan tindak lanjut | Tawarkan tindak lanjut |
| `429`/`503` | Tunggu sesuai `Retry-After` | Tunggu sesuai `Retry-After`, backoff |
| `500` | Pesan umum + kode referensi | Pesan umum + kode referensi |

## Kesalahan pemahaman umum

- **"`401` berarti tidak punya izin."** `401` berarti belum/tidak berhasil
  terautentikasi; tidak punya izin adalah `403`.
- **"Semua error cukup dijawab `400` atau `500`."** Kode yang tepat memungkinkan client
  bertindak benar (login ulang, menunggu, menawarkan reservasi).
- **"`202` berarti berhasil."** `202` hanya berarti diterima; hasil akhirnya belum diketahui.
- **"Response error boleh berisi detail exception agar mudah di-debug."** Detail itu milik
  log server.

## Poin kunci

> **Poin kunci:** Setiap kondisi punya status code dan header yang paling tepat: `201` +
> `Location`, `202` untuk proses asinkron, `204` tanpa body, `401` + `WWW-Authenticate`,
> `429`/`503` + `Retry-After`. Body error memakai Problem Details yang konsisten dan aman.
> Client harus menangani setiap kelas secara eksplisit, dan tidak satu pun status code
> menjadi bukti keamanan dengan sendirinya.

## Pertanyaan evaluasi

1. Aplikasi Android menerima `401` setelah memakai refresh token. Apa yang seharusnya
   dilakukan, dan mengapa tidak mencoba refresh berulang kali?
2. Mengapa `202 Accepted` membutuhkan resource status terpisah, dan kontrol keamanan apa
   yang diperlukan untuk resource tersebut?
3. Kapan sebuah API memilih `404` untuk objek yang sebenarnya ada?
4. Susun response untuk kondisi: anggota memperpanjang pinjaman yang sudah lewat jatuh
   tempo (dilarang oleh aturan).
5. Mengapa response `500` sebaiknya menyertakan `instance`?

## Referensi

- RFC 9110 — HTTP Semantics, §15 *Status Codes* (201, 202, 204, 400, 401, 403, 404, 409, 415, 422, 500, 503): https://www.rfc-editor.org/rfc/rfc9110.html#section-15
- RFC 6585 — Additional HTTP Status Codes (429): https://www.rfc-editor.org/rfc/rfc6585.html
- RFC 6750 — Bearer Token Usage (§3 *The WWW-Authenticate Response Header Field*): https://www.rfc-editor.org/rfc/rfc6750.html#section-3
- RFC 9457 — Problem Details for HTTP APIs: https://www.rfc-editor.org/rfc/rfc9457.html
- OWASP REST Security Cheat Sheet — *HTTP Return Codes*: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html

Terakhir diverifikasi: 2026-12-23.
