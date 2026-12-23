---
description: "Redirect (301, 302, 303, 307, 308) dan risiko open redirect, caching HTTP menurut RFC 9111 (freshness, validasi, ETag, 304), serta paginasi yang aman dengan offset, cursor, dan header Link."
related:
  - http-reference/status-codes/perbandingan-status-code.md
  - http-reference/caching-headers/INDEX.md
  - http-reference/response-headers/location.md
---

# Redirect, Caching, dan Pagination

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) memilih kode
> redirect yang tepat dan menghindari open redirect, (2) menjelaskan freshness dan
> validasi dalam caching HTTP, (3) mengatur `Cache-Control` sesuai sensitivitas data, dan
> (4) merancang paginasi yang efisien dan tidak membocorkan data.

> **Prasyarat:** [Anatomi HTTP response](01-anatomi-http-response.md).

## Bagian 1 — Redirect

### Untuk apa redirect

Redirect (`3xx` dengan header `Location`) memberi tahu client bahwa resource ada di URI
lain. Dalam API, redirect lebih jarang dipakai dibanding di website, tetapi tetap muncul:
pemindahan versi endpoint, tautan unduhan sementara, atau alur login OAuth yang berjalan
di browser.

### Memilih kode redirect

| Kode | Nama | Permanen? | Boleh mengubah method? | Penggunaan |
|---|---|---|---|---|
| `301` | Moved Permanently | Ya | Secara historis client boleh mengubah `POST` menjadi `GET` | Pindah permanen untuk `GET` |
| `302` | Found | Tidak | Secara historis client boleh mengubah `POST` menjadi `GET` | Pindah sementara untuk `GET` |
| `303` | See Other | Tidak | Ya — client selalu memakai `GET` ke `Location` | Setelah `POST`, arahkan ke halaman/hasil (pola *Post/Redirect/Get*) |
| `307` | Temporary Redirect | Tidak | **Tidak boleh** | Pindah sementara dengan method & body dipertahankan |
| `308` | Permanent Redirect | Ya | **Tidak boleh** | Pindah permanen dengan method & body dipertahankan |

Untuk API, `307` dan `308` lebih aman maknanya karena method tidak berubah. Perbandingan
lengkap ada di [Perbandingan status code](../../http-reference/status-codes/perbandingan-status-code.md).

### Redirect dan kredensial

Ketika client mengikuti redirect, ia mengirim request baru. Apakah header `Authorization`
atau cookie ikut terkirim bergantung pada client dan tujuan redirect. Akibatnya:

- Redirect ke host lain dapat membuat kredensial **tidak** terkirim (request gagal), atau
  pada client yang salah konfigurasi justru **terkirim ke pihak yang tidak semestinya**.
- Di Android, `HttpURLConnection` mengikuti redirect secara default tetapi tidak
  berpindah protokol (HTTPS ke HTTP atau sebaliknya).

Untuk API yang dipanggil program, pertimbangkan apakah redirect benar-benar diperlukan.
Sering kali lebih jelas mengembalikan error yang menunjuk endpoint baru, atau memakai
header `Deprecation`/`Sunset` dengan masa transisi.

### Open redirect

**Open redirect** terjadi ketika aplikasi mengarahkan pengguna ke URL yang diambil dari
parameter tanpa validasi, misalnya `/login?next=` berisi domain lain. Pengguna mengira
tautan berasal dari situs tepercaya, lalu diarahkan ke situs tiruan. Dalam OAuth, redirect
URI yang tidak dicocokkan secara persis dapat membuat kode otorisasi terkirim ke pihak
lain — itulah sebabnya RFC 9700 mewajibkan **pencocokan redirect URI secara persis**.

Pencegahan menurut OWASP Unvalidated Redirects and Forwards Cheat Sheet:

- Hindari redirect berdasarkan input pengguna bila memungkinkan.
- Bila perlu, gunakan **ID tujuan** yang dipetakan di server (misalnya `next=riwayat`),
  bukan URL mentah.
- Bila harus menerima URL, validasi terhadap allowlist tujuan yang diizinkan.

## Bagian 2 — Caching HTTP

### Mengapa caching penting bagi keamanan

Caching membuat API cepat dan hemat. Namun cache yang menyimpan response yang salah dapat
**menyajikan data pribadi ke orang lain**. Karena itu setiap response API harus menyatakan
kebijakan cache-nya secara eksplisit.

### Jenis cache

- **Private cache** — milik satu pengguna (cache browser, cache HTTP di aplikasi).
- **Shared cache** — dipakai bersama banyak pengguna (CDN, reverse proxy cache).

### Freshness

Response dianggap **segar** selama umurnya belum melewati batas kesegaran. Batas itu
ditentukan oleh:

1. `Cache-Control: s-maxage=N` (khusus shared cache),
2. `Cache-Control: max-age=N`,
3. header `Expires` (bila tidak ada `max-age`),
4. bila tidak ada semua itu — **heuristik**. RFC 9111 mengizinkan cache menghitung
   kesegaran secara heuristik untuk status code yang *heuristically cacheable* (misalnya
   `200`, `204`, `301`, `404`, `410`). Inilah alasan API sebaiknya **selalu** mengirim
   `Cache-Control` secara eksplisit.

### Validasi (conditional request)

Ketika response sudah tidak segar, cache dapat **memvalidasi** ke server alih-alih
mengunduh ulang:

```mermaid
sequenceDiagram
    participant C as Client (dengan cache)
    participant S as Server
    C->>S: GET /v1/books/B-2041
    S-->>C: 200 OK, ETag: "b2041-v7", Cache-Control: max-age=300
    Note over C: 5 menit kemudian, cache sudah tidak segar
    C->>S: GET /v1/books/B-2041, If-None-Match: "b2041-v7"
    S-->>C: 304 Not Modified (tanpa body)
    Note over C: Cache memakai salinan lama dan memperbarui umurnya
```

- `ETag` adalah identitas versi representation. Awalan `W/` menandai *weak validator*
  (setara secara makna, belum tentu identik per byte).
- `If-None-Match` membuat server menjawab `304` bila versi tidak berubah.
- `Last-Modified` + `If-Modified-Since` adalah alternatif berbasis waktu (resolusi detik).
- Pada request pengubah, `If-Match` dipakai untuk mencegah *lost update* (server menjawab
  `412` bila versi berubah).

### Directive `Cache-Control` yang paling sering dipakai

| Directive | Arti | Cocok untuk |
|---|---|---|
| `no-store` | Jangan simpan sama sekali | Data pribadi, token, data keuangan |
| `private` | Hanya private cache yang boleh menyimpan | Data per pengguna yang boleh di-cache di perangkatnya |
| `public` | Shared cache boleh menyimpan (bahkan bila ada `Authorization`) | Katalog publik |
| `max-age=N` | Segar selama N detik | Data yang jarang berubah |
| `s-maxage=N` | Batas khusus shared cache | Mengatur CDN berbeda dari browser |
| `no-cache` | Boleh disimpan, tetapi **wajib divalidasi** sebelum dipakai | Data yang harus selalu terbaru tetapi boleh memakai `304` |
| `must-revalidate` | Setelah tidak segar, wajib validasi (tidak boleh menyajikan versi basi) | Data yang tidak boleh basi |
| `immutable` | Tidak akan berubah selama segar | Aset statis bernama versi |

Perhatikan: **`no-cache` bukan berarti "jangan di-cache"**. Untuk melarang penyimpanan,
gunakan `no-store`.

### Kebijakan yang dianjurkan untuk API

| Jenis response | Kebijakan contoh |
|---|---|
| Data pribadi (profil, pinjaman, saldo DompetKu) | `Cache-Control: no-store` |
| Data publik yang sering dibaca (detail buku) | `Cache-Control: public, max-age=300` + `ETag` |
| Data publik yang harus selalu terbaru (ketersediaan salinan) | `Cache-Control: no-cache` + `ETag` |
| Response error untuk request terautentikasi | `Cache-Control: no-store` |

### Caching di Android

Aplikasi Android native hanya memakai cache HTTP bila cache diaktifkan di library-nya.
Bila diaktifkan, cache tersebut menyimpan response di penyimpanan aplikasi dan menghormati
`Cache-Control`. Dengan `no-store`, data sensitif tidak tertulis ke cache disk — penting
karena data di perangkat dapat bertahan lebih lama dari sesi pengguna.

## Bagian 3 — Pagination

### Mengapa paginasi wajib

Tanpa paginasi, `GET /v1/books` dapat mengembalikan ratusan ribu baris: lambat, boros
memori, dan mudah disalahgunakan untuk menguras sumber daya atau mengambil seluruh data
sekaligus (API4).

### Offset vs cursor

| Pendekatan | Contoh | Kelebihan | Kekurangan |
|---|---|---|---|
| Offset/limit | `?offset=40&limit=20` atau `?page=3&size=20` | Sederhana, bisa lompat ke halaman tertentu | Lambat untuk offset besar; hasil bergeser bila data berubah |
| Cursor | `?cursor=eyJ...&limit=20` | Stabil dan efisien untuk data besar | Tidak bisa lompat ke halaman acak |

### Header `Link`

RFC 8288 mendefinisikan header `Link` yang dapat dipakai untuk menunjuk halaman lain:

```http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: public, max-age=60
Link: </v1/books?cursor=QjIwNjA&limit=20>; rel="next"

{"items": [{"bookId": "B-2041", "title": "Laut Bercerita di Ujung Pena"}], "nextCursor": "QjIwNjA"}
```

### Paginasi yang aman

- **Batasi `limit` di server** (misalnya maksimum 100). Nilai di luar batas ditolak atau
  dipangkas sesuai kontrak.
- **Filter otorisasi diterapkan sebelum paginasi.** Query mengambil "pinjaman milik anggota
  A, halaman 2", bukan "halaman 2 dari semua pinjaman, lalu disaring". Penyaringan
  setelah paginasi menghasilkan halaman kosong yang membingungkan — atau lebih buruk,
  kebocoran bila penyaringan lupa dilakukan.
- **Cursor harus opaque dan tidak dipercaya.** Cursor yang berisi ID mentah atau kondisi
  query dapat dimanipulasi. Validasi cursor dan tetap terapkan filter otorisasi pada
  setiap halaman; bila perlu, tandatangani cursor.
- **Hati-hati dengan total hitungan.** Field `totalCount` dapat mengungkap informasi
  (misalnya jumlah anggota yang meminjam buku tertentu). Sertakan hanya bila perlu dan
  boleh diketahui pemanggil.
- **Urutan stabil.** Gunakan urutan yang deterministik (misalnya `dueDate` lalu `loanId`)
  agar item tidak terlewat atau berulang.

## Kesalahan pemahaman umum

- **"`302` dan `307` sama saja."** `307` melarang perubahan method; `302` secara historis
  membiarkan client mengubah `POST` menjadi `GET`.
- **"`no-cache` mencegah penyimpanan."** Yang mencegah penyimpanan adalah `no-store`.
- **"Tanpa header cache, response tidak akan di-cache."** Cache boleh memakai heuristik
  untuk status tertentu.
- **"Cursor terenkripsi sudah menjamin otorisasi."** Otorisasi tetap harus diterapkan pada
  setiap halaman.

## Poin kunci

> **Poin kunci:** Pilih kode redirect sesuai kebutuhan mempertahankan method; jangan
> redirect ke URL dari input tanpa allowlist. Setiap response API harus menyatakan
> kebijakan cache secara eksplisit: `no-store` untuk data pribadi, `public` + `max-age` +
> `ETag` untuk data publik. Paginasi wajib dengan batas `limit` di server dan filter
> otorisasi sebelum paginasi.

## Pertanyaan evaluasi

1. Setelah anggota mengirim formulir reservasi lewat browser, kode redirect apa yang tepat
   agar memuat ulang halaman tidak mengirim ulang formulir? Jelaskan.
2. Jelaskan perbedaan `no-cache` dan `no-store` dengan contoh dari DompetKu.
3. Gambarkan alur `ETag` → `If-None-Match` → `304` dan manfaatnya.
4. Mengapa filter otorisasi harus diterapkan sebelum paginasi?
5. Rancang kebijakan cache untuk: detail buku, daftar pinjaman anggota, response `404`
   untuk ID pinjaman, dan sampul buku.

## Referensi

- RFC 9110 — HTTP Semantics, §15.4 *Redirection 3xx*, §10.2.2 *Location*, §13 *Conditional Requests*: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4
- RFC 9111 — HTTP Caching (§4.2 *Freshness*, §4.2.2 *Calculating Heuristic Freshness*, §5.2 *Cache-Control*): https://www.rfc-editor.org/rfc/rfc9111.html
- RFC 8288 — Web Linking: https://www.rfc-editor.org/rfc/rfc8288.html
- RFC 9700 — OAuth 2.0 Security Best Current Practice (pencocokan redirect URI persis): https://www.rfc-editor.org/rfc/rfc9700.html
- OWASP Unvalidated Redirects and Forwards Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html
- MDN Web Docs — HTTP caching: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching
- Android Developers — `HttpURLConnection`: https://developer.android.com/reference/java/net/HttpURLConnection

Terakhir diverifikasi: 2026-12-23.
