---
description: "Galeri contoh pesan HTTP statis dari sistem fiktif Perpustakaan Nusantara dan DompetKu — sumber data HTTP Message Explorer. Setiap contoh berisi konteks singkat dan pesan lengkap."
---

# Galeri Contoh Pesan HTTP

Halaman ini berisi kumpulan pesan HTTP **statis dan fiktif** untuk latihan membaca.
Setiap contoh juga tersedia di [HTTP Message Explorer](/http-reference/explorer), tempat
Anda dapat mengklik method, URL, status code, header, dan body untuk melihat penjelasannya.

Cara memakai galeri ini secara efektif: sebelum membaca penjelasan, tuliskan dulu
tafsiran Anda — apa maksud request ini, apakah response-nya tepat, header apa yang
penting. Lalu bandingkan dengan penjelasan di Explorer.

Semua domain berakhiran `.example` (dicadangkan RFC 2606), dan semua token, cookie, serta
identitas di bawah ini dibuat-buat.

## Request GET katalog buku

Website Perpustakaan Nusantara meminta daftar buku dengan kata kunci "laut", halaman
pertama, maksimal 20 item. Request ini tidak membawa kredensial karena katalog bersifat publik.

```http
GET /v1/books?q=laut&page=1&limit=20 HTTP/1.1
Host: api.perpustakaan.example
Accept: application/json
Accept-Language: id-ID,id;q=0.9,en;q=0.7
Accept-Encoding: gzip, br
User-Agent: Mozilla/5.0 (X11; Linux x86_64) Contoh/1.0
```

## Response 200 dengan cache publik

Jawaban untuk katalog: data publik boleh disimpan cache selama lima menit, dan `ETag`
memungkinkan validasi ulang tanpa mengunduh ulang. `Vary` memberi tahu cache bahwa
representation bergantung pada bahasa dan kompresi.

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Cache-Control: public, max-age=300
ETag: "katalog-laut-p1-v3"
Vary: Accept-Language, Accept-Encoding
Content-Length: 128

{"items":[{"bookId":"B-2041","title":"Laut Bercerita di Ujung Pena","availableCopies":2}],"page":1,"limit":20,"nextCursor":null}
```

## Request GET bersyarat (If-None-Match)

Lima menit kemudian, browser ingin memastikan data katalog yang tersimpan masih terbaru.
Ia mengirim nilai `ETag` yang dimilikinya melalui `If-None-Match`.

```http
GET /v1/books?q=laut&page=1&limit=20 HTTP/1.1
Host: api.perpustakaan.example
Accept: application/json
If-None-Match: "katalog-laut-p1-v3"
```

## Response 304 Not Modified

Server membandingkan `ETag` dan mendapati data belum berubah. Response `304` tidak
membawa body; browser memakai salinan di cache dan memperbarui masa segarnya.

```http
HTTP/1.1 304 Not Modified
ETag: "katalog-laut-p1-v3"
Cache-Control: public, max-age=300
Vary: Accept-Language, Accept-Encoding
```

## Request POST membuat pinjaman (Android)

Aplikasi Android mengirim permintaan pinjaman dengan access token di header
`Authorization` dan kunci idempotensi agar retry di jaringan seluler tidak membuat
pinjaman ganda.

```http
POST /v1/loans HTTP/1.1
Host: api.perpustakaan.example
User-Agent: PerpustakaanNusantara/3.4.0 (Android 15)
Accept: application/json, application/problem+json
Authorization: Bearer eyJhbGciOiJFUzI1NiJ9.contoh-fiktif.tanda-tangan
Content-Type: application/json; charset=utf-8
Content-Length: 37
Idempotency-Key: "9d0f6e1a-3b7c-4c8e-a2f5-1e6d7b9c0a34"

{"bookId":"B-2041","durationDays":14}
```

## Response 201 Created dengan Location

Pinjaman berhasil dibuat. `Location` menunjuk resource baru, dan `Cache-Control:
no-store` mencegah data pribadi tersimpan di cache mana pun.

```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8
Location: /v1/loans/L-7f3c
Cache-Control: no-store

{"loanId":"L-7f3c","bookId":"B-2041","dueDate":"2027-01-06","status":"active"}
```

## Request POST dari website dengan cookie sesi

Versi website dari permintaan yang sama. Browser menambahkan cookie sesi, `Origin`, dan
header Fetch Metadata secara otomatis — JavaScript halaman tidak dapat mengubah header
tersebut.

```http
POST /v1/loans HTTP/1.1
Host: api.perpustakaan.example
Accept: application/json
Content-Type: application/json
Content-Length: 37
Origin: https://perpustakaan.example
Referer: https://perpustakaan.example/buku/B-2041
Cookie: __Host-sesi=k7Qm2xPz9vR4tL8w
Sec-Fetch-Site: same-site
Sec-Fetch-Mode: cors
Sec-Fetch-Dest: empty

{"bookId":"B-2041","durationDays":14}
```

## Request PATCH dengan JSON Merge Patch

Anggota memperbarui nomor teleponnya. `If-Match` memastikan perubahan hanya diterapkan
bila profil belum diubah dari perangkat lain sejak terakhir dibaca.

```http
PATCH /v1/members/me HTTP/1.1
Host: api.perpustakaan.example
Authorization: Bearer eyJhbGciOiJFUzI1NiJ9.contoh-fiktif.tanda-tangan
Content-Type: application/merge-patch+json
If-Match: "member-a1029-v12"
Content-Length: 29

{"phone":"+62 812-0000-0000"}
```

## Response 412 Precondition Failed

Profil ternyata sudah diubah dari perangkat lain (versinya kini v13). Server menolak agar
perubahan tidak menimpa data terbaru secara diam-diam.

```http
HTTP/1.1 412 Precondition Failed
Content-Type: application/problem+json
Cache-Control: no-store

{"type":"https://api.perpustakaan.example/problems/versi-berubah","title":"Data telah berubah","status":412,"detail":"Muat ulang profil lalu ulangi perubahan."}
```

## Response 401 dengan WWW-Authenticate

Access token yang dikirim aplikasi sudah kedaluwarsa. RFC 9110 mewajibkan response `401`
menyertakan `WWW-Authenticate`; parameter `error` mengikuti RFC 6750.

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer realm="perpustakaan", error="invalid_token", error_description="Token kedaluwarsa"
Content-Type: application/problem+json
Cache-Control: no-store

{"type":"about:blank","title":"Unauthorized","status":401}
```

## Response 403 Forbidden

Anggota biasa memanggil endpoint laporan yang hanya untuk pustakawan. Server mengenali
identitasnya tetapi menolak aksesnya.

```http
HTTP/1.1 403 Forbidden
Content-Type: application/problem+json
Cache-Control: no-store

{"type":"https://api.perpustakaan.example/problems/akses-ditolak","title":"Akses ditolak","status":403}
```

## Request OPTIONS (CORS preflight)

Website di `https://perpustakaan.example` ingin mengirim `PATCH` berisi JSON ke API di
origin lain. Sebelum itu, browser otomatis mengirim preflight tanpa kredensial untuk
menanyakan izin.

```http
OPTIONS /v1/members/me HTTP/1.1
Host: api.perpustakaan.example
Origin: https://perpustakaan.example
Access-Control-Request-Method: PATCH
Access-Control-Request-Headers: content-type, if-match
Sec-Fetch-Mode: cors
```

## Response preflight yang mengizinkan

Server mengizinkan origin website resmi, method `PATCH`, dan dua header yang diminta.
Hasil preflight boleh disimpan browser selama 600 detik. `Vary: Origin` mencegah cache
mencampur response untuk origin berbeda.

```http
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://perpustakaan.example
Access-Control-Allow-Methods: GET, PATCH, DELETE
Access-Control-Allow-Headers: content-type, if-match
Access-Control-Allow-Credentials: true
Access-Control-Max-Age: 600
Vary: Origin
```

## Response login dengan Set-Cookie

Website berhasil login. Cookie sesi memakai prefiks `__Host-` (wajib `Secure`, tanpa
`Domain`, `Path=/`), `HttpOnly` agar tidak terbaca JavaScript, dan `SameSite=Lax` untuk
membatasi pengiriman lintas situs.

```http
HTTP/1.1 204 No Content
Set-Cookie: __Host-sesi=k7Qm2xPz9vR4tL8w; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=3600
Cache-Control: no-store
```

## Request token OAuth (form-urlencoded)

Aplikasi Android menukar *authorization code* dengan token di server otorisasi DompetKu.
Endpoint token OAuth 2.0 memakai format `application/x-www-form-urlencoded`, dan
`code_verifier` adalah bagian dari PKCE.

```http
POST /oauth/token HTTP/1.1
Host: auth.dompetku.example
Content-Type: application/x-www-form-urlencoded
Accept: application/json

grant_type=authorization_code&code=SplxlOBeZQQYbYS6WxSbIA&redirect_uri=id.example.dompetku%3A%2Foauth2redirect&client_id=dompetku-android&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
```

## Request Range untuk unduhan sebagian

Aplikasi melanjutkan unduhan e-book yang terputus. Ia meminta byte mulai dari posisi
1.048.576 dan menyertakan `If-Range` agar server mengirim berkas utuh bila berkasnya
sudah berubah.

```http
GET /v1/ebooks/B-2041/file HTTP/1.1
Host: files.perpustakaan.example
Authorization: Bearer eyJhbGciOiJFUzI1NiJ9.contoh-fiktif.tanda-tangan
Range: bytes=1048576-
If-Range: "ebook-b2041-v2"
```

## Response 206 Partial Content

Server mengirim sisa berkas. `Content-Range` menyatakan bagian yang dikirim dari total
ukuran berkas.

```http
HTTP/1.1 206 Partial Content
Content-Type: application/pdf
Content-Range: bytes 1048576-2097151/2097152
Content-Length: 1048576
ETag: "ebook-b2041-v2"
Cache-Control: private, no-store
```

## Response 429 dengan Retry-After

Fitur pencarian dipanggil terlalu sering dalam satu menit. Server memberi tahu client
untuk menunggu 20 detik sebelum mencoba lagi.

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 20
Content-Type: application/problem+json
Cache-Control: no-store

{"type":"https://api.perpustakaan.example/problems/batas-laju","title":"Terlalu banyak permintaan","status":429}
```

## Response 405 dengan Allow

Client mengirim `DELETE` ke koleksi buku, yang tidak didukung. RFC 9110 mewajibkan
response `405` menyertakan `Allow` berisi method yang didukung resource tersebut.

```http
HTTP/1.1 405 Method Not Allowed
Allow: GET, HEAD, POST
Content-Type: application/problem+json

{"type":"about:blank","title":"Method Not Allowed","status":405}
```

## Response 308 Permanent Redirect

Endpoint versi lama dipindahkan permanen ke versi baru. Kode `308` memastikan method dan
body request dipertahankan ketika client mengikuti redirect.

```http
HTTP/1.1 308 Permanent Redirect
Location: https://api.perpustakaan.example/v2/books
Content-Length: 0
```

## Response 503 saat pemeliharaan

Layanan peminjaman sedang dalam pemeliharaan terjadwal. `Retry-After` memberi perkiraan
kapan layanan dapat dicoba lagi.

```http
HTTP/1.1 503 Service Unavailable
Retry-After: 120
Content-Type: application/problem+json
Cache-Control: no-store

{"type":"about:blank","title":"Service Unavailable","status":503,"detail":"Layanan sedang pemeliharaan terjadwal."}
```

## Response transfer DompetKu

Transfer saldo DompetKu berhasil dibuat tetapi masih diproses sistem pembayaran.
Response `202` berarti permintaan diterima, bukan selesai; status akhirnya dibaca dari
resource transfer.

```http
HTTP/1.1 202 Accepted
Content-Type: application/json; charset=utf-8
Location: /v1/transfers/TRF-20261223-0042
Cache-Control: no-store

{"transferId":"TRF-20261223-0042","status":"processing","amount":"150000","currency":"IDR"}
```

Terakhir diverifikasi: 2026-12-23.
