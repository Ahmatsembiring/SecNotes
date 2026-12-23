---
status: 412
name: Precondition Failed
description: "Satu atau lebih kondisi di header request (misalnya `If-Match`) bernilai salah saat diuji di server, sehingga method tidak diterapkan karena resource berada dalam keadaan yang tidak diharapkan client."
analogy: "Seperti menitip pesan 'ganti cat dinding hanya jika warnanya masih putih' — tukang menemukan dinding sudah dicat biru oleh orang lain, jadi ia tidak mengerjakannya."
client: "Ambil ulang representation terbaru (beserta `ETag` barunya), tunjukkan perubahan ke pengguna, lalu terapkan ulang perubahan bila masih diinginkan."
compare:
  - code: 409
    note: "`409 Conflict` dideteksi oleh logika server tanpa kondisi eksplisit di header; `412` adalah hasil kondisi header yang bernilai salah."
  - code: 428
    note: "`428 Precondition Required` (RFC 6585) dipakai bila server **mewajibkan** request bersyarat tetapi client tidak mengirim kondisi apa pun."
  - code: 304
    note: "Untuk GET/HEAD dengan `If-None-Match`, kondisi yang salah menghasilkan `304 Not Modified`, bukan `412`."
spec:
  - label: "RFC 9110 §15.5.13 — 412 Precondition Failed"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.13"
  - label: "RFC 9110 §13.1.1 — If-Match"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1"
  - label: "MDN: 412 Precondition Failed"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/412"
related:
  - http-reference/caching-headers/etag.md
---

# 412 Precondition Failed

| Atribut | Nilai |
|---|---|
| Nama resmi | 412 Precondition Failed |
| Kelas | 4xx Client Error |
| Didefinisikan di | RFC 9110 §15.5.13 |
| Heuristically cacheable | Tidak |
| Header pemicu | `If-Match`, `If-Unmodified-Since` (juga `If-None-Match` pada method selain GET/HEAD) |

## Definisi

Satu atau lebih **kondisi** yang diberikan di header request **bernilai salah** saat diuji di
server. Dengan status ini, client dapat memasang prasyarat pada keadaan resource saat ini
dan mencegah method diterapkan bila resource berada dalam keadaan yang tidak diharapkan.

## Makna sederhana

"Anda meminta perubahan 'hanya jika data masih versi X' — dan data sudah bukan versi X."

## Kondisi penggunaan

**Optimistic concurrency control** — mencegah *lost update*:

1. Pustakawan A dan B membuka data buku yang sama (`ETag: "b2041-v7"`).
2. A menyimpan perubahan dengan `If-Match: "b2041-v7"` → berhasil, versi menjadi `v8`.
3. B menyimpan dengan `If-Match: "b2041-v7"` → `412`, karena versi sudah `v8`.

Tanpa mekanisme ini, perubahan A akan tertimpa diam-diam oleh B.

## Komponen yang biasanya menghasilkan

Backend atau framework yang mendukung request bersyarat; untuk resource statis, web server.

## Contoh response standar

```http
HTTP/1.1 412 Precondition Failed
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/versi-berubah", "title": "Data telah diubah sejak terakhir Anda membacanya", "status": 412, "detail": "Muat ulang data buku, lalu terapkan kembali perubahan Anda."}
```

## Header yang relevan

- **`ETag`** — validator yang dipakai sebagai nilai `If-Match`.
- **`If-Match`** — "terapkan hanya bila versi masih ini".
- **`If-Unmodified-Since`** — padanan berbasis waktu (kurang presisi).
- **`If-None-Match: *`** pada `PUT` — "buat hanya bila belum ada".

## Cara client menangani

`GET` ulang resource untuk mendapat versi dan `ETag` terbaru, tampilkan perbedaan, lalu biarkan
pengguna menggabungkan perubahan.

## Penerapan pada website

Editor data bersama (misalnya katalog yang diedit beberapa pustakawan) mendapat manfaat
besar: pengguna diberi tahu, bukan kehilangan perubahan.

## Penerapan pada aplikasi Android

Simpan `ETag` bersama data yang ditampilkan. Saat mengirim perubahan, sertakan `If-Match`;
tangani `412` dengan memuat ulang data.

## Kesalahan pemahaman umum

- **"`412` adalah error server."** Ini mekanisme perlindungan integritas yang bekerja dengan benar.
- **"`If-Match` dapat menggantikan otorisasi."** Kondisi hanya mencegah tabrakan versi; izin
  mengubah data tetap diperiksa terpisah.

## Referensi RFC

- RFC 9110 §15.5.13 — 412 Precondition Failed: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.13
- RFC 9110 §13 — Conditional Requests: https://www.rfc-editor.org/rfc/rfc9110.html#section-13
- RFC 6585 §3 — 428 Precondition Required: https://www.rfc-editor.org/rfc/rfc6585.html#section-3
- MDN Web Docs — 412 Precondition Failed: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/412

Terakhir diverifikasi: 2026-12-23.
