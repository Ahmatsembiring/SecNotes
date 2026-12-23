---
status: 303
name: See Other
description: "Server mengarahkan client ke resource lain melalui `Location`, sebagai response tidak langsung atas request asli. Client mengambil resource tersebut dengan GET (atau HEAD)."
analogy: "Seperti petugas yang berkata 'formulir Anda sudah diterima; tanda terimanya ambil di meja sebelah' — Anda ke meja sebelah untuk melihat, bukan mengisi formulir lagi."
client: "Lakukan GET ke `Location`. Ini pola Post/Redirect/Get: memuat ulang halaman hasil tidak akan mengirim ulang data POST."
compare:
  - code: 302
    note: "`302` secara historis memungkinkan perubahan POST ke GET, tetapi `303` menyatakannya secara eksplisit sebagai maksud server."
  - code: 307
    note: "`307` mempertahankan method; `303` selalu berarti GET ke resource lain."
  - code: 201
    note: "Untuk API program, `201 Created` + `Location` biasanya lebih langsung daripada redirect `303` setelah POST."
spec:
  - label: "RFC 9110 §15.4.4 — 303 See Other"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.4"
  - label: "MDN: 303 See Other"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/303"
---

# 303 See Other

| Atribut | Nilai |
|---|---|
| Nama resmi | 303 See Other |
| Kelas | 3xx Redirection |
| Didefinisikan di | RFC 9110 §15.4.4 |
| Heuristically cacheable | Tidak |
| Header kunci | `Location` |

## Definisi

Server mengarahkan user agent ke **resource lain**, yang ditunjuk URI di `Location`,
sebagai **response tidak langsung** terhadap request asli. Client melakukan request
pengambilan (GET atau HEAD) ke URI tersebut. Kode ini terutama berguna untuk mengarahkan
hasil aksi `POST` ke resource yang dapat dilihat, disimpan, dan dibagikan tanpa mengulang
aksinya.

## Makna sederhana

"Aksi Anda sudah saya proses. Hasilnya bisa dilihat di alamat ini."

## Kondisi penggunaan

- Pola **Post/Redirect/Get** di website: setelah form reservasi dikirim, arahkan ke halaman
  detail reservasi.
- Pemantau status pekerjaan asinkron yang mengarahkan ke hasil ketika pekerjaan selesai.

## Komponen yang biasanya menghasilkan

Aplikasi web backend.

## Contoh response standar

```http
HTTP/1.1 303 See Other
Location: /reservasi/R-88
Cache-Control: no-store
Content-Length: 0
```

## Header yang relevan

- **`Location`** — resource hasil.
- **`Cache-Control: no-store`** — redirect yang bergantung pada pengguna tidak di-cache bersama.

## Cara client menangani

Lakukan `GET` ke `Location`. Browser melakukannya otomatis, sehingga tombol "muat ulang"
hanya memuat ulang halaman hasil, bukan mengirim ulang form.

## Penerapan pada website

Mencegah pengiriman ganda saat pengguna menekan refresh setelah submit form. Tetap pasang
perlindungan CSRF pada request `POST`-nya.

## Penerapan pada aplikasi Android

Jarang dibutuhkan; untuk API, `201` dengan body dan `Location` sudah memberi informasi yang
dibutuhkan aplikasi tanpa perjalanan request tambahan.

## Kesalahan pemahaman umum

- **"`303` dan `302` identik."** `303` menyatakan maksud server secara eksplisit (ambil dengan
  GET resource lain); `302` adalah redirect sementara dengan perilaku historis.
- **"Post/Redirect/Get mencegah pengiriman ganda di semua kasus."** Ia mencegah pengiriman
  ulang akibat refresh, bukan klik ganda atau retry jaringan; itu membutuhkan idempotency key.

## Referensi RFC

- RFC 9110 §15.4.4 — 303 See Other: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.4
- MDN Web Docs — 303 See Other: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/303

Terakhir diverifikasi: 2026-12-23.
