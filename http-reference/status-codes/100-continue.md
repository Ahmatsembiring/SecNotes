---
status: 100
name: Continue
description: "Response sementara yang menyatakan bagian awal request (header) sudah diterima dan belum ditolak, sehingga client boleh melanjutkan mengirim body."
analogy: "Seperti petugas pos yang memeriksa alamat di amplop besar Anda lalu berkata 'silakan, kirim paketnya' sebelum Anda mengangkat paket yang berat ke meja."
client: "Ditangani otomatis oleh HTTP library: setelah mengirim header dengan `Expect: 100-continue`, client menunggu sebentar; bila menerima `100` ia mengirim body, bila menerima response akhir (mis. 401, 413, 417) ia tidak perlu mengirim body."
compare:
  - code: 417
    note: "`417 Expectation Failed` dikirim bila server tidak dapat memenuhi ekspektasi di header `Expect`, sedangkan `100` berarti ekspektasi diterima."
  - code: 413
    note: "Dengan `Expect: 100-continue`, server dapat langsung menjawab `413 Content Too Large` berdasarkan `Content-Length` tanpa menerima body besar terlebih dahulu."
spec:
  - label: "RFC 9110 §15.2.1 — 100 Continue"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.2.1"
  - label: "RFC 9110 §10.1.1 — Expect"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-10.1.1"
  - label: "MDN: 100 Continue"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/100"
---

# 100 Continue

| Atribut | Nilai |
|---|---|
| Nama resmi | 100 Continue |
| Kelas | 1xx Informational (response sementara) |
| Didefinisikan di | RFC 9110 §15.2.1 |
| Body | Tidak ada |
| Header terkait | `Expect` (di request) |

## Definisi

RFC 9110 mendefinisikan `100 Continue` sebagai tanda bahwa **bagian awal request sudah
diterima dan belum ditolak** oleh server. Client sebaiknya melanjutkan mengirim sisa
request — atau mengabaikan response ini bila request sudah terkirim seluruhnya. Server
yang mengirim `100` tetap wajib mengirim response akhir setelah request selesai diproses.

## Makna sederhana

"Header Anda sudah saya lihat dan tidak ada masalah. Silakan kirim body-nya."

## Kondisi penggunaan

Mekanisme ini berguna ketika client akan mengirim **body yang besar** (misalnya unggah
berkas e-book) dan ingin memastikan server mau menerimanya **sebelum** membuang bandwidth.
Client mengirim header dengan `Expect: 100-continue`, lalu menunggu. Server punya dua
pilihan:

- menjawab `100 Continue` → client mengirim body, lalu server mengirim response akhir;
- langsung mengirim response akhir berupa error (misalnya `401` karena kredensial tidak
  valid, `413` karena ukuran terlalu besar, atau `417` bila ekspektasi tidak didukung) →
  client tidak perlu mengirim body.

Server boleh juga tidak mengirim `100` sama sekali dan langsung membaca body.

## Komponen yang biasanya menghasilkan

Web server atau application server yang menerima request; pada beberapa arsitektur,
reverse proxy menangani `Expect` atas nama backend.

## Contoh response standar

```http
HTTP/1.1 100 Continue

```

Request yang memicunya (body belum dikirim saat header diproses):

```text
PUT /v1/ebooks/B-2041/file HTTP/1.1
Host: files.perpustakaan.example
Authorization: Bearer <token-fiktif>
Content-Type: application/pdf
Content-Length: 52428800
Expect: 100-continue
```

Setelah `100 Continue`, client mengirim 50 MB isi berkas, lalu server menjawab dengan
response akhir seperti `201 Created`.

## Header yang relevan

- **`Expect: 100-continue`** di request — satu-satunya ekspektasi yang didefinisikan RFC 9110.
- **`Content-Length`** — memungkinkan server menilai ukuran sebelum body dikirim.
- **`Authorization`** — server dapat menolak kredensial tidak valid sebelum menerima body.

## Cara client menangani

HTTP library biasanya menangani seluruh alurnya. Client mengirim header, menunggu
sebentar untuk `100` atau response akhir, lalu mengirim body. Bila server tidak menjawab
dalam waktu singkat, client boleh tetap mengirim body. Kode aplikasi jarang perlu
menangani `100` secara langsung.

## Penerapan pada website

`Expect` termasuk *forbidden request header* di Fetch Standard, sehingga JavaScript di
halaman tidak dapat menetapkannya. Mekanisme ini lebih relevan untuk client program yang
mengunggah berkas besar daripada untuk request `fetch()` di browser.

## Penerapan pada aplikasi Android

Dukungan `Expect: 100-continue` bergantung pada HTTP library yang dipakai aplikasi; periksa
dokumentasi library tersebut. Apa pun client-nya, server tetap wajib menerapkan batas
ukuran body dan memeriksa kredensial — `100 Continue` hanyalah optimasi, bukan kontrol
keamanan.

## Kesalahan pemahaman umum

- **"`100` adalah response akhir."** Bukan; response akhir selalu menyusul.
- **"Server wajib mengirim `100` bila ada `Expect: 100-continue`."** Server boleh langsung
  mengirim response akhir.
- **"Dengan `Expect`, server tidak perlu membatasi ukuran body."** Client dapat mengabaikan
  mekanisme ini; batas ukuran tetap wajib di server.

## Referensi RFC

- RFC 9110 §15.2.1 — 100 Continue: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.2.1
- RFC 9110 §10.1.1 — Expect: https://www.rfc-editor.org/rfc/rfc9110.html#section-10.1.1
- Fetch Standard — forbidden request header: https://fetch.spec.whatwg.org/#forbidden-request-header
- MDN Web Docs — 100 Continue: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/100

Terakhir diverifikasi: 2026-12-23.
