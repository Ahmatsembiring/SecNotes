---
description: "GET, POST, PUT, PATCH, DELETE, HEAD, dan OPTIONS beserta sifat safe, idempotent, dan cacheable; perbandingan PUT vs PATCH, GET vs POST, path vs query; method override; dan implikasi keamanan setiap method."
related:
  - http-reference/http-methods/INDEX.md
  - http-reference/status-codes/405-method-not-allowed.md
  - http-reference/response-headers/allow.md
---

# HTTP Methods dan Sifatnya

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menjelaskan
> sifat safe, idempotent, dan cacheable, (2) memilih method yang tepat untuk setiap
> operasi, (3) membedakan PUT dari PATCH, GET dari POST, serta path parameter dari query
> parameter, dan (4) menjelaskan risiko keamanan ketika semantik method dilanggar.

> **Prasyarat:** [Anatomi HTTP request](01-anatomi-http-request.md).

## Tiga sifat method

RFC 9110 mendefinisikan sifat-sifat method yang menjadi **janji** kepada client dan
perantara. Perangkat lunak di seluruh rantai — browser, cache, proxy, HTTP library —
mengambil keputusan berdasarkan janji ini.

**Safe** (§9.2.1) — method yang maksudnya **hanya membaca**. Client tidak meminta, dan
tidak mengharapkan, perubahan state di server. Server tetap boleh mencatat log atau
menghitung statistik, tetapi pengguna tidak bertanggung jawab atas efek samping tersebut.
Karena dianggap aman, method safe boleh dipanggil oleh *prefetch* browser, crawler, atau
pratinjau tautan tanpa niat pengguna.

**Idempotent** (§9.2.2) — efek yang dimaksud di server sama, baik request dikirim sekali
maupun berkali-kali. Ini membuat method tersebut **aman diulang** otomatis ketika koneksi
gagal.

**Cacheable** (§9.2.3) — response-nya boleh disimpan dan dipakai ulang oleh cache,
sesuai aturan caching (RFC 9111).

> **Analogi:** Melihat papan pengumuman perpustakaan adalah tindakan **safe**. Menekan
> tombol lift ke lantai 3 berkali-kali adalah **idempotent** — lift tetap menuju lantai 3.
> Memasukkan formulir peminjaman dua kali **bukan idempotent** — Anda bisa tercatat
> meminjam dua kali.

## Tabel ringkas

| Method | Safe | Idempotent | Cacheable | Body request | Status sukses yang umum | Kegunaan |
|---|:---:|:---:|:---:|---|---|---|
| `GET` | ✓ | ✓ | ✓ | Tidak didefinisikan semantiknya | 200, 206, 304 | Membaca resource |
| `HEAD` | ✓ | ✓ | ✓ | Tidak didefinisikan semantiknya | 200, 304 | Seperti GET tanpa body response |
| `POST` | — | — | Hanya dengan syarat khusus | Ya | 201, 200, 202, 204 | Membuat resource / memproses data |
| `PUT` | — | ✓ | — | Ya | 200, 201, 204 | Membuat atau mengganti seluruh resource di URI target |
| `PATCH` | — | Tidak dijamin | — | Ya | 200, 204 | Mengubah sebagian resource |
| `DELETE` | — | ✓ | — | Tidak didefinisikan semantiknya | 204, 200, 202 | Menghapus resource |
| `OPTIONS` | ✓ | ✓ | — | Opsional | 200, 204 | Menanyakan kemampuan; dipakai CORS preflight |
| `CONNECT` | — | — | — | — | 2xx | Membuka terowongan melalui proxy |
| `TRACE` | ✓ | ✓ | — | Tidak boleh | 200 | Diagnostik loop-back; sebaiknya dinonaktifkan |

`PATCH` didefinisikan di RFC 5789, method lainnya di RFC 9110. Respons `POST` hanya
cacheable bila menyertakan informasi kesegaran eksplisit dan `Content-Location` yang sama
dengan target request — kondisi yang jarang dipakai di API.

## Setiap method secara rinci

### GET

Membaca representation resource. **Tidak boleh mengubah data.** Contoh:
`GET /v1/books?author=Nara%20Wicaksana&page=1`.

Implikasi keamanan:

- Bila `GET /v1/notifications/{id}/mark-read` mengubah state, tautan tersebut dapat dipicu
  oleh prefetch, crawler, atau gambar di halaman lain. Gunakan `POST`/`PATCH` untuk aksi.
- Parameter `GET` berada di URL sehingga tercatat di log dan riwayat. Jangan memasukkan
  token atau data pribadi ke query.
- Response `GET` dapat di-cache; data pribadi wajib diberi `Cache-Control: no-store` atau
  `private`.

### HEAD

Sama dengan `GET` tetapi server tidak mengirim body; hanya status dan header. Berguna
untuk memeriksa keberadaan, ukuran (`Content-Length`), atau versi (`ETag`) tanpa
mengunduh isinya.

Implikasi keamanan: `HEAD` harus melewati **autentikasi dan otorisasi yang sama** dengan
`GET`. Bila aturan akses dipasang hanya untuk method `GET` sementara framework menjawab
`HEAD` secara otomatis, keberadaan resource dapat terungkap tanpa pemeriksaan.

### POST

Meminta server memproses representation yang dikirim sesuai semantik resource target —
paling sering untuk membuat resource baru di dalam koleksi.

```http
POST /v1/loans HTTP/1.1
Host: api.perpustakaan.example
Authorization: Bearer <token-fiktif>
Content-Type: application/json
Idempotency-Key: "2f8c1d7e-9a4b-4e3f-8c6d-5b2a1e0f9d77"

{"bookId": "B-2041", "durationDays": 14}
```

```http
HTTP/1.1 201 Created
Location: /v1/loans/L-7f3c
Content-Type: application/json

{"loanId": "L-7f3c", "bookId": "B-2041", "dueDate": "2027-01-06", "status": "active"}
```

Implikasi keamanan: `POST` tidak idempotent sehingga retry dapat menggandakan aksi —
gunakan idempotency key untuk operasi penting. Server menentukan ID resource baru
(bukan client) dan mengembalikannya melalui `Location`.

### PUT

Membuat atau **mengganti seluruh** state resource di URI target dengan representation
yang dikirim. Idempotent: mengirim representation yang sama berkali-kali menghasilkan
state yang sama.

```http
PUT /v1/members/me/preferences HTTP/1.1
Host: api.perpustakaan.example
Authorization: Bearer <token-fiktif>
Content-Type: application/json

{"language": "id", "emailReminder": true, "reminderDaysBefore": 2}
```

Implikasi keamanan: karena `PUT` mengganti seluruh resource, desain yang ceroboh dapat
membiarkan client menulis properti yang tidak seharusnya, misalnya `"membershipLevel":
"premium"`. Terapkan allowlist properti yang boleh ditulis (API3). Bila `PUT` dapat
**membuat** resource pada URI pilihan client, pastikan client berhak membuat resource di
lokasi tersebut.

### PATCH

Menerapkan **perubahan sebagian** pada resource (RFC 5789). Format perubahan ditentukan
`Content-Type`:

| Format | Media type | Gaya |
|---|---|---|
| JSON Merge Patch (RFC 7396) | `application/merge-patch+json` | Kirim objek berisi field yang diubah; `null` berarti hapus field |
| JSON Patch (RFC 6902) | `application/json-patch+json` | Daftar operasi (`add`, `remove`, `replace`, `move`, `copy`, `test`) |

```http
PATCH /v1/members/me HTTP/1.1
Host: api.perpustakaan.example
Authorization: Bearer <token-fiktif>
Content-Type: application/merge-patch+json
If-Match: "member-a1029-v12"

{"phone": "+62 812-0000-0000"}
```

`PATCH` **tidak dijamin idempotent** — operasi seperti "tambahkan item ke daftar" memberi
hasil berbeda bila diulang. Header `If-Match` di atas membuat perubahan hanya diterapkan
bila versi resource belum berubah (bila berubah, server menjawab `412`).

Implikasi keamanan: allowlist field yang boleh diubah per peran; jangan biarkan operasi
JSON Patch menyentuh path yang tidak diizinkan; validasi hasil akhir objek setelah patch
diterapkan, bukan hanya isi patch-nya.

### DELETE

Menghapus hubungan antara URI target dan resource-nya. Idempotent: menghapus sesuatu
yang sudah terhapus tidak mengubah state lagi (response kedua boleh `404`, tetapi efek di
server sama).

Implikasi keamanan: otorisasi untuk operasi destruktif biasanya lebih ketat (misalnya
hanya pustakawan yang boleh menghapus data buku). Pertimbangkan *soft delete* dan audit
log agar penghapusan dapat ditelusuri dan dipulihkan.

### OPTIONS

Menanyakan opsi komunikasi untuk resource target. Penggunaan paling umum adalah
**CORS preflight**: sebelum mengirim request lintas origin yang tidak sederhana, browser
mengirim `OPTIONS` dengan `Access-Control-Request-Method` dan
`Access-Control-Request-Headers`. Browser tidak menyertakan kredensial pada preflight,
sehingga endpoint preflight tidak boleh mensyaratkan autentikasi — tetapi juga tidak
boleh melakukan aksi apa pun. Detailnya ada di
[HTTP Reference — CORS](../../http-reference/cors-headers/INDEX.md).

### CONNECT dan TRACE

`CONNECT` dipakai client untuk meminta proxy membuka terowongan (misalnya HTTPS melalui
proxy). `TRACE` meminta server memantulkan kembali request yang diterimanya untuk
diagnostik. Server aplikasi umumnya tidak membutuhkan keduanya; nonaktifkan `TRACE`
karena memantulkan header request dapat membocorkan informasi.

## PUT versus PATCH

| Aspek | PUT | PATCH |
|---|---|---|
| Makna | Ganti seluruh resource | Ubah sebagian resource |
| Isi body | Representation lengkap | Dokumen perubahan (merge patch / JSON Patch) |
| Idempotent | Ya | Tidak dijamin |
| Field yang tidak dikirim | Dianggap dihapus/diset default (sesuai definisi resource) | Tidak berubah |
| Risiko umum | Menimpa field yang tidak dimaksud; mass assignment | Operasi ke path yang tidak diizinkan; validasi parsial |

## GET versus POST

| Aspek | GET | POST |
|---|---|---|
| Maksud | Membaca | Memproses / membuat |
| Letak data | URL (query) | Body |
| Safe / idempotent | Ya / ya | Tidak / tidak |
| Dapat di-cache & di-bookmark | Ya | Umumnya tidak |
| Tercatat di log URL | Ya, termasuk query | Body umumnya tidak tercatat |
| Diulang otomatis saat gagal | Aman | Berbahaya tanpa idempotency key |

`POST` **tidak lebih aman** daripada `GET` dalam arti kriptografis — keduanya sama-sama
dilindungi TLS dalam perjalanan. Perbedaannya ada pada **jejak**: URL mudah tercatat di
banyak tempat, body tidak. Pilih method berdasarkan maksud operasi, lalu jaga agar data
sensitif tidak masuk URL.

## Path parameter versus query parameter

| Gunakan | Untuk | Contoh |
|---|---|---|
| Path parameter | Mengidentifikasi **resource tertentu** | `/v1/loans/L-7f3c` |
| Query parameter | Menyaring, mengurutkan, memilih halaman, memilih field | `/v1/loans?status=active&sort=dueDate&page=2` |

Keduanya **dikendalikan client**. ID di path menuntut pemeriksaan kepemilikan objek;
parameter query menuntut validasi tipe, rentang, dan nilai yang diizinkan — termasuk
batas atas ukuran halaman (`limit=1000000` adalah masalah ketersediaan, API4).

## Method override

Beberapa API menerima header seperti `X-HTTP-Method-Override: DELETE` pada request
`POST`, untuk mendukung client lama yang tidak dapat mengirim method selain `GET`/`POST`.
Praktik ini berisiko: aturan di proxy atau WAF yang memeriksa method asli dapat berbeda
dengan method efektif yang dijalankan backend. Bila memang diperlukan, terapkan otorisasi
berdasarkan method **efektif**, batasi method apa yang boleh di-override, dan
dokumentasikan. Lebih baik lagi, jangan aktifkan fitur ini.

## Menolak method yang tidak didukung

- Method yang dikenal server tetapi tidak didukung oleh resource target dijawab
  **`405 Method Not Allowed`**, dan RFC 9110 mewajibkan header **`Allow`** berisi method yang
  didukung.
- Method yang tidak dikenal server sama sekali dijawab **`501 Not Implemented`**.

```http
HTTP/1.1 405 Method Not Allowed
Allow: GET, HEAD
Content-Type: application/problem+json

{"type": "about:blank", "title": "Method Not Allowed", "status": 405}
```

## Kesalahan pemahaman umum

- **"Idempotent berarti response-nya selalu sama."** Idempotent menyangkut **efek di
  server**, bukan isi response. `DELETE` kedua boleh mendapat `404`.
- **"Safe berarti tidak perlu autentikasi."** Safe menyangkut perubahan state. `GET
  /v1/members/me` tetap butuh autentikasi dan otorisasi karena datanya pribadi.
- **"POST lebih aman daripada GET."** Keduanya sama di jaringan; bedanya pada jejak di log
  dan semantik.
- **"PATCH sama dengan PUT tapi lebih kecil."** Semantiknya berbeda; PATCH tidak dijamin
  idempotent dan butuh format dokumen perubahan.
- **"HEAD tidak perlu dilindungi karena tidak mengembalikan data."** Header seperti
  `Content-Length` dan status code sudah dapat mengungkapkan informasi.

## Poin kunci

> **Poin kunci:** Safe berarti hanya membaca, idempotent berarti aman diulang, cacheable
> berarti boleh disimpan cache. `GET` tidak boleh mengubah state; `POST` tidak idempotent;
> `PUT` mengganti seluruh resource; `PATCH` mengubah sebagian dan tidak dijamin idempotent.
> Semua method — termasuk `HEAD` dan `OPTIONS` — harus dicocokkan dengan allowlist dan
> diotorisasi sesuai maksudnya; method yang tidak didukung dijawab `405` dengan `Allow`.

## Pertanyaan evaluasi

1. Mengapa endpoint `GET /v1/reservations/{id}/cancel` adalah desain yang berbahaya?
   Usulkan perbaikannya.
2. Jelaskan perbedaan efek mengirim ulang `PUT /v1/members/me/preferences` dan
   `POST /v1/loans` akibat timeout.
3. Kapan Anda memilih JSON Merge Patch dibandingkan JSON Patch?
4. Mengapa `HEAD` harus melewati otorisasi yang sama dengan `GET`?
5. Tentukan apakah data berikut lebih tepat berada di path, query, atau body: ID
   pinjaman, kata kunci pencarian, nomor halaman, kata sandi baru, daftar ID buku untuk
   reservasi massal.
6. Apa risiko mengaktifkan dukungan `X-HTTP-Method-Override`?

## Referensi

- RFC 9110 — HTTP Semantics, §9 *Methods* (§9.2.1 Safe, §9.2.2 Idempotent, §9.2.3
  Methods and Caching, §9.3 definisi method): https://www.rfc-editor.org/rfc/rfc9110.html#section-9
- RFC 9110 — §15.5.6 *405 Method Not Allowed* dan §10.2.1 *Allow*: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.6
- RFC 5789 — PATCH Method for HTTP: https://www.rfc-editor.org/rfc/rfc5789.html
- RFC 7396 — JSON Merge Patch: https://www.rfc-editor.org/rfc/rfc7396.html
- RFC 6902 — JSON Patch: https://www.rfc-editor.org/rfc/rfc6902.html
- IANA HTTP Method Registry: https://www.iana.org/assignments/http-methods/http-methods.xhtml
- MDN Web Docs — PATCH request method: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods/PATCH
- OWASP REST Security Cheat Sheet (allowlist method, `405`): https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html

Terakhir diverifikasi: 2026-12-23.
