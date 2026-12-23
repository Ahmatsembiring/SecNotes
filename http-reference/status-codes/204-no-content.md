---
status: 204
name: No Content
description: "Request berhasil dan tidak ada content tambahan untuk dikirim. Response 204 tidak boleh memiliki body; header-nya merujuk pada resource target setelah aksi diterapkan."
analogy: "Seperti petugas yang menerima formulir pembatalan Anda dan hanya mengangguk — urusan selesai, tidak ada dokumen yang perlu dibawa pulang."
client: "Anggap operasi berhasil dan perbarui tampilan secara lokal. Jangan mencoba mem-parse JSON dari body karena body selalu kosong."
compare:
  - code: 200
    note: "`200 OK` membawa content; `204` tidak pernah membawa content."
  - code: 205
    note: "`205 Reset Content` juga tanpa content tetapi meminta client mengatur ulang tampilan dokumen (misalnya mengosongkan form)."
  - code: 201
    note: "Bila resource baru tercipta dan perlu dirujuk, `201 Created` dengan `Location` lebih informatif daripada `204`."
spec:
  - label: "RFC 9110 §15.3.5 — 204 No Content"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.5"
  - label: "MDN: 204 No Content"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/204"
---

# 204 No Content

| Atribut | Nilai |
|---|---|
| Nama resmi | 204 No Content |
| Kelas | 2xx Successful |
| Didefinisikan di | RFC 9110 §15.3.5 |
| Heuristically cacheable | Ya |
| Body | **Tidak boleh ada** |

## Definisi

Server telah berhasil memenuhi request dan tidak ada content tambahan untuk dikirim di
body. Metadata di header response merujuk pada resource target dan representation
terpilihnya setelah aksi diterapkan. Response `204` diakhiri oleh baris kosong pertama
setelah header; ia **tidak dapat** berisi content.

## Makna sederhana

"Berhasil. Tidak ada yang perlu saya kirimkan kembali."

## Kondisi penggunaan

- `DELETE` yang berhasil (`DELETE /v1/reservations/R-88`).
- `PUT`/`PATCH` yang berhasil ketika client tidak membutuhkan representation terbaru.
- Response preflight CORS yang mengizinkan.
- Endpoint aksi seperti logout.

## Komponen yang biasanya menghasilkan

Aplikasi backend; juga server atau gateway yang menjawab preflight CORS.

## Contoh response standar

```http
HTTP/1.1 204 No Content
Cache-Control: no-store
```

## Header yang relevan

- **`ETag`** — boleh dikirim untuk menyatakan versi resource setelah perubahan.
- **`Set-Cookie`** — misalnya response login atau logout tanpa body.
- **Header CORS** — pada response preflight.

## Cara client menangani

Perbarui state lokal (misalnya hapus reservasi dari daftar) tanpa membaca body. Kode
yang selalu menjalankan parser JSON pada setiap response sukses akan error pada `204`.

## Penerapan pada website

`fetch()` mengembalikan `response.ok === true` dengan body kosong; jangan memanggil
`response.json()` tanpa memeriksa status atau panjang konten terlebih dahulu. Untuk
navigasi browser biasa, `204` membuat browser tetap di halaman saat ini.

## Penerapan pada aplikasi Android

Tangani body kosong secara eksplisit di lapisan jaringan; banyak crash berasal dari
deserializer yang mengharapkan JSON pada setiap response 2xx.

## Kesalahan pemahaman umum

- **"`204` boleh membawa pesan singkat di body."** Tidak; body harus kosong.
- **"`204` berarti tidak terjadi apa-apa."** `204` berarti aksi berhasil, hanya tanpa content.
- **"Karena tanpa body, `204` tidak perlu diotorisasi."** Aksi di baliknya (misalnya
  penghapusan) tetap wajib diotorisasi.

## Referensi RFC

- RFC 9110 §15.3.5 — 204 No Content: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.5
- RFC 9112 §6.3 — Message Body Length: https://www.rfc-editor.org/rfc/rfc9112.html#section-6.3
- MDN Web Docs — 204 No Content: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/204

Terakhir diverifikasi: 2026-12-23.
