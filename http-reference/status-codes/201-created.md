---
status: 201
name: Created
description: "Request berhasil dan menghasilkan satu atau lebih resource baru. Resource utama ditunjuk oleh header `Location`, atau oleh target URI bila `Location` tidak ada."
analogy: "Seperti petugas pendaftaran yang memberi Anda kartu anggota baru beserta nomornya: 'pendaftaran berhasil, ini nomor berkas Anda untuk dirujuk nanti'."
client: "Ambil ID atau URI resource baru dari `Location` atau body, lalu tampilkan konfirmasi. Jangan mengirim ulang request pembuatan tanpa idempotency key bila koneksi terputus sebelum response diterima."
compare:
  - code: 200
    note: "`200 OK` juga sah setelah POST, tetapi `201` secara eksplisit menyatakan resource baru dibuat dan dapat dirujuk."
  - code: 202
    note: "`202 Accepted` berarti pembuatan belum selesai; `201` berarti resource sudah ada saat response dikirim."
  - code: 204
    note: "`204 No Content` menyatakan sukses tanpa content dan tanpa penegasan bahwa resource baru tercipta."
spec:
  - label: "RFC 9110 §15.3.2 — 201 Created"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.2"
  - label: "RFC 9110 §10.2.2 — Location"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.2"
  - label: "MDN: 201 Created"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/201"
---

# 201 Created

| Atribut | Nilai |
|---|---|
| Nama resmi | 201 Created |
| Kelas | 2xx Successful |
| Didefinisikan di | RFC 9110 §15.3.2 |
| Heuristically cacheable | Tidak |
| Header kunci | `Location` |

## Definisi

Request telah dipenuhi dan menghasilkan **satu atau lebih resource baru**. Resource utama
yang dibuat diidentifikasi oleh header `Location`; bila `Location` tidak ada, oleh target
URI request. Content response biasanya mendeskripsikan dan menautkan resource yang dibuat.

## Makna sederhana

"Berhasil dibuat. Ini alamat resource barunya."

## Kondisi penggunaan

- `POST` ke koleksi yang membuat item baru (`POST /v1/reservations`).
- `PUT` ke URI yang sebelumnya belum ada sehingga resource baru tercipta.

## Komponen yang biasanya menghasilkan

Aplikasi backend setelah transaksi pembuatan data berhasil di-commit.

## Contoh response standar

```http
HTTP/1.1 201 Created
Location: /v1/reservations/R-88
Content-Type: application/json; charset=utf-8
Cache-Control: no-store

{"reservationId": "R-88", "bookId": "B-3310", "status": "waiting", "position": 3}
```

## Header yang relevan

- **`Location`** — URI resource baru (boleh relatif terhadap target URI).
- **`ETag`** — validator representation baru, bila dikirim.
- **`Cache-Control: no-store`** — untuk data pribadi.

## Cara client menangani

Simpan ID atau URI resource baru dan tampilkan konfirmasi. Untuk operasi penting, gunakan
`Idempotency-Key` agar retry setelah koneksi putus tidak membuat resource ganda.

## Penerapan pada website

Setelah `201`, halaman dapat menavigasi ke detail resource baru. Bila alurnya berupa form
HTML biasa (bukan `fetch`), pola *Post/Redirect/Get* dengan `303` mencegah form terkirim
ulang saat halaman dimuat ulang.

## Penerapan pada aplikasi Android

Arahkan pengguna ke layar detail berdasarkan ID di response. Simpan hasil di state lokal
agar layar tidak perlu memanggil ulang API secara berlebihan.

## Kesalahan pemahaman umum

- **"Client boleh menentukan ID resource baru di body POST."** Umumnya server yang
  menentukan ID; menerima ID dari client membuka risiko tabrakan dan penimpaan data.
- **"`Location` wajib URL absolut."** RFC 9110 mengizinkan URI relatif.
- **"`201` boleh dikirim walau data belum tersimpan."** Bila pembuatan masih diproses
  asinkron, gunakan `202`.

## Referensi RFC

- RFC 9110 §15.3.2 — 201 Created: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.2
- RFC 9110 §10.2.2 — Location: https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.2
- MDN Web Docs — 201 Created: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/201

Terakhir diverifikasi: 2026-12-23.
