---
description: "Tempat data dikirim dalam request (path, query, header, body), format body (JSON, form, multipart, XML), content negotiation dengan Accept dan Content-Type, serta strategi validasi input yang aman."
related:
  - http-reference/content-types/content-type.md
  - http-reference/request-headers/accept.md
  - http-reference/status-codes/415-unsupported-media-type.md
---

# Parameter, Body, dan Content Negotiation

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) memilih tempat
> yang tepat untuk setiap jenis data dalam request, (2) menjelaskan format body yang umum
> dan risikonya, (3) menjelaskan content negotiation melalui `Accept` dan `Content-Type`,
> dan (4) merancang validasi input berbasis allowlist yang konsisten.

> **Prasyarat:** [HTTP methods dan sifatnya](02-http-methods-dan-sifatnya.md).

## Empat tempat data dalam request

| Tempat | Contoh | Cocok untuk | Tidak cocok untuk |
|---|---|---|---|
| Path | `/v1/books/B-2041` | Identitas resource | Data panjang, data rahasia |
| Query | `?q=laut&page=2&limit=20` | Filter, urutan, paginasi, pemilihan field | Token, kata sandi, data pribadi |
| Header | `Authorization`, `Accept`, `Idempotency-Key` | Metadata dan kredensial | Data bisnis utama |
| Body | `{"bookId": "B-2041"}` | Data yang dibuat atau diubah | Request `GET`/`HEAD` |

Satu prinsip berlaku untuk keempatnya: **semua berasal dari client dan harus
divalidasi**. Tidak ada tempat "khusus" yang otomatis lebih tepercaya.

## Format body

Server mengetahui format body dari header **`Content-Type`**. Format yang umum di API:

### JSON — `application/json`

Format paling umum untuk API modern (RFC 8259). Hal yang perlu diperhatikan:

- JSON tidak punya tipe tanggal, desimal presisi tinggi, atau biner. Sepakati representasi
  di kontrak (misalnya tanggal ISO 8601 sebagai string, jumlah uang sebagai string desimal
  atau bilangan bulat dalam satuan terkecil).
- Angka besar dapat kehilangan presisi di beberapa parser. Untuk ID panjang atau nominal
  uang, gunakan string.
- Batasi ukuran, kedalaman nesting, dan panjang array.

### Form — `application/x-www-form-urlencoded`

Format bawaan form HTML: `bookId=B-2041&durationDays=14`. Masih dipakai, misalnya pada
endpoint token OAuth 2.0. Perhatikan bahwa form HTML dari situs mana pun dapat mengirim
format ini ke API Anda **tanpa CORS preflight**, karena termasuk *CORS-safelisted*. API
yang hanya menerima JSON (dan menolak format lain dengan `415`) secara tidak langsung
mempersulit request lintas situs dari form biasa — tetapi ini **bukan** pengganti
perlindungan CSRF yang benar.

### Multipart — `multipart/form-data`

Dipakai untuk unggah file bersama data lain (RFC 7578). Setiap bagian dipisahkan oleh
*boundary* dan punya header sendiri.

```http
POST /v1/members/me/avatar HTTP/1.1
Host: api.perpustakaan.example
Authorization: Bearer <token-fiktif>
Content-Type: multipart/form-data; boundary=----batas7MA4YWxk

------batas7MA4YWxk
Content-Disposition: form-data; name="avatar"; filename="foto.png"
Content-Type: image/png

(isi biner gambar)
------batas7MA4YWxk--
```

Untuk unggah file, cheat sheet File Upload OWASP menekankan: batasi ukuran, tentukan
daftar ekstensi dan tipe yang diizinkan, **jangan percaya** `Content-Type` maupun nama
file dari client (periksa isinya), ganti nama file dengan nama buatan server, simpan di
luar direktori yang dapat dieksekusi, dan pertimbangkan pemindaian malware.

### XML — `application/xml`

Umum pada SOAP dan integrasi lama. Risiko utamanya ada pada konfigurasi parser (entitas
eksternal dan DTD) — lihat [GraphQL, SOAP, dan gRPC](../02-api-architecture/02-graphql-soap-grpc.md#soap).

### Biner — `application/octet-stream` dan tipe spesifik

Untuk mengunggah atau mengunduh data mentah (misalnya PDF e-book). Tetapkan tipe yang
spesifik bila diketahui (`application/pdf`) dan batasi ukurannya.

## Content negotiation

**Content negotiation** adalah proses memilih representation terbaik ketika resource
dapat disajikan dalam beberapa bentuk. Ada dua arah informasi:

| Header | Dikirim oleh | Artinya |
|---|---|---|
| `Content-Type` (di request) | Client | "Body yang **saya kirim** berformat ini." |
| `Accept` | Client | "Saya **ingin menerima** format ini." |
| `Accept-Language` | Client | Preferensi bahasa response |
| `Accept-Encoding` | Client | Kompresi yang dipahami client |
| `Content-Type` (di response) | Server | "Body yang **saya kirim** berformat ini." |
| `Vary` | Server | "Response ini berbeda-beda tergantung header request berikut." |

Contoh negosiasi:

```http
GET /v1/books/B-2041 HTTP/1.1
Host: api.perpustakaan.example
Accept: application/json;q=1.0, text/csv;q=0.5
Accept-Language: id-ID, en;q=0.8
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Language: id-ID
Vary: Accept, Accept-Language

{"bookId": "B-2041", "title": "Laut Bercerita di Ujung Pena"}
```

Nilai `q` (0–1) menyatakan bobot preferensi. Server memilih representation terbaik
yang dapat ia sediakan. Bila tidak ada yang cocok, server boleh menjawab
**`406 Not Acceptable`** atau mengirim default-nya. Bila body request berformat yang tidak
didukung, server menjawab **`415 Unsupported Media Type`**.

### Mengapa `Vary` penting

Bila response berbeda menurut `Accept-Language`, cache harus tahu agar tidak menyajikan
versi bahasa Indonesia kepada client yang meminta bahasa Inggris. Untuk response yang
bergantung pada identitas pengguna, `Vary` **tidak cukup** sebagai pengaman — gunakan
`Cache-Control: private` atau `no-store`.

### Content-Type yang konsisten di response

Server harus selalu mengirim `Content-Type` yang benar. Browser dapat mencoba "menebak"
tipe konten (*MIME sniffing*) bila tipe tidak jelas, yang berbahaya untuk konten buatan
pengguna. Header `X-Content-Type-Options: nosniff` menonaktifkan perilaku tebak ini untuk
skrip dan stylesheet. Lihat [Content-Type](../../http-reference/content-types/content-type.md).

## Validasi input yang aman

Validasi adalah garis pertahanan pertama terhadap data yang salah bentuk. Cheat sheet
Input Validation OWASP menganjurkan pendekatan **allowlist**: tentukan apa yang boleh,
tolak sisanya — bukan mencoba mendaftar semua yang berbahaya.

### Lapisan validasi

1. **Sintaksis** — tipe, format, panjang, rentang. Contoh: `durationDays` adalah bilangan
   bulat 1–21; `bookId` cocok dengan pola `^B-\d{4,8}$`.
2. **Semantik** — masuk akal menurut aturan bisnis. Contoh: buku masih tersedia; tanggal
   pengembalian setelah tanggal pinjam.
3. **Otorisasi properti** — pemanggil boleh mengisi atau mengubah field tersebut.
   Contoh: anggota tidak boleh mengisi `status` atau `fineAmount`.

```mermaid
flowchart LR
  I["Input request"] --> S["Validasi sintaksis<br/>(skema: tipe, panjang, pola)"]
  S -->|gagal| E1["400 / 422 + detail field"]
  S --> P["Otorisasi properti<br/>(allowlist field per peran)"]
  P -->|gagal| E2["400 / 403"]
  P --> B["Validasi semantik<br/>(aturan bisnis)"]
  B -->|gagal| E3["409 / 422"]
  B --> OK["Proses"]
```

### Prinsip penting

- **Validasi di server, setiap saat.** Validasi di aplikasi Android atau JavaScript hanya
  untuk pengalaman pengguna.
- **Gunakan skema** (misalnya JSON Schema yang dirujuk OpenAPI) agar aturan terpusat dan
  konsisten antara dokumentasi dan implementasi.
- **Tolak properti tak dikenal** atau abaikan secara eksplisit; jangan memetakan semua
  properti otomatis ke model database.
- **Normalisasi sebelum validasi.** Unicode, huruf besar-kecil, dan spasi dapat membuat dua
  nilai yang tampak sama dianggap berbeda (atau sebaliknya).
- **Validasi bukan pengganti encoding keluaran dan query berparameter.** Validasi
  mengurangi peluang data jahat masuk; mencegah injection tetap membutuhkan
  *parameterized query* dan encoding sesuai konteks keluaran.
- **Pesan error membantu tanpa membocorkan.** Sebutkan field yang salah dan alasannya
  (berguna bagi pengembang client), tetapi jangan menyertakan detail internal.

### Parameter ganda

Bagaimana bila query berisi `?status=active&status=returned`? Framework yang berbeda
dapat mengambil nilai pertama, terakhir, atau menggabungkannya. Bila proxy dan backend
menafsirkan berbeda, pemeriksaan di satu lapisan bisa tidak berlaku di lapisan lain.
Tentukan perilaku yang jelas di kontrak — misalnya parameter tunggal yang muncul lebih
dari sekali dianggap error `400` — dan pastikan semua lapisan konsisten.

### Encoding karakter

Gunakan **UTF-8** secara konsisten dan nyatakan di `Content-Type` bila relevan
(`charset=utf-8`; untuk `application/json`, RFC 8259 mewajibkan UTF-8 untuk pertukaran
antar-sistem). Karakter khusus di URL dikodekan dengan *percent-encoding* (`%20` untuk
spasi). Dekode tepat satu kali sebelum validasi; dekode berulang di lapisan berbeda dapat
membuat validasi melihat nilai yang berbeda dari yang akhirnya diproses.

## Kesalahan pemahaman umum

- **"Header lebih aman daripada body untuk data penting."** Header juga dikendalikan
  client. Bedanya hanya konvensi penggunaan dan jejak di log.
- **"`Content-Type` dari client menjamin isi file."** Client bebas menulis apa saja; periksa
  isi file di server.
- **"Kalau API hanya menerima JSON, CSRF tidak mungkin terjadi."** Itu mempersulit, tetapi
  bergantung pada detail perilaku browser dan server. Gunakan perlindungan CSRF yang
  semestinya untuk autentikasi berbasis cookie.
- **"Validasi dengan blocklist karakter berbahaya sudah cukup."** Blocklist selalu
  tertinggal; gunakan allowlist dan kontrol keluaran yang tepat.

## Poin kunci

> **Poin kunci:** Path untuk identitas, query untuk filter, header untuk metadata dan
> kredensial, body untuk data yang dibuat atau diubah — semuanya input tidak tepercaya.
> `Content-Type` menyatakan format yang dikirim, `Accept` menyatakan format yang
> diinginkan, dan `Vary` memberi tahu cache. Validasi berlapis (sintaksis, otorisasi
> properti, semantik) berbasis allowlist dan skema adalah fondasi API yang aman.

## Pertanyaan evaluasi

1. Rancang skema validasi untuk body `{"bookId": ..., "durationDays": ...}` beserta status
   code untuk tiap jenis kegagalan.
2. Mengapa `Vary: Accept-Language` tidak cukup untuk melindungi response yang berisi data
   pribadi di cache bersama?
3. Sebutkan empat kontrol unggah file yang dianjurkan OWASP dan alasan masing-masing.
4. Apa yang dapat terjadi bila proxy mengambil nilai parameter pertama sedangkan backend
   mengambil nilai terakhir?
5. Kapan server menjawab `406` dan kapan `415`? Berikan contoh untuk masing-masing.

## Referensi

- RFC 9110 — HTTP Semantics, §8.3 *Content-Type*, §12 *Content Negotiation*, §12.5.5 *Vary*: https://www.rfc-editor.org/rfc/rfc9110.html#section-12
- RFC 8259 — JSON: https://www.rfc-editor.org/rfc/rfc8259.html
- RFC 7578 — Returning Values from Forms: multipart/form-data: https://www.rfc-editor.org/rfc/rfc7578.html
- RFC 3986 — URI Generic Syntax, §2.1 *Percent-Encoding*: https://www.rfc-editor.org/rfc/rfc3986.html#section-2.1
- OWASP Input Validation Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html
- OWASP File Upload Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
- Fetch Standard — CORS-safelisted request header: https://fetch.spec.whatwg.org/#cors-safelisted-request-header

Terakhir diverifikasi: 2026-12-23.
