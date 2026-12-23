---
status: 503
name: Service Unavailable
description: "Server saat ini tidak dapat menangani request karena kelebihan beban sementara atau pemeliharaan terjadwal, yang kemungkinan pulih setelah jeda. Server boleh mengirim `Retry-After`."
analogy: "Seperti papan 'Loket tutup sementara — pemeliharaan sistem, buka kembali pukul 02.30' — layanannya ada, hanya belum dapat melayani saat ini."
client: "Hormati `Retry-After` bila ada; bila tidak, retry dengan exponential backoff dan jitter. Tampilkan status pemeliharaan dan simpan pekerjaan pengguna."
compare:
  - code: 500
    note: "`500` adalah kegagalan tak terduga; `503` menyatakan ketidaktersediaan sementara yang dipahami server."
  - code: 429
    note: "`429` menyasar client yang melampaui kuotanya; `503` berlaku untuk layanan secara umum."
  - code: 504
    note: "`504` dihasilkan gateway saat server hulu tidak menjawab tepat waktu; `503` menyatakan layanan sendiri sedang tidak tersedia."
spec:
  - label: "RFC 9110 §15.6.4 — 503 Service Unavailable"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.4"
  - label: "RFC 9110 §10.2.3 — Retry-After"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.3"
  - label: "MDN: 503 Service Unavailable"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/503"
related:
  - http-reference/response-headers/retry-after.md
---

# 503 Service Unavailable

| Atribut | Nilai |
|---|---|
| Nama resmi | 503 Service Unavailable |
| Kelas | 5xx Server Error |
| Didefinisikan di | RFC 9110 §15.6.4 |
| Heuristically cacheable | Tidak |
| Header terkait | `Retry-After` (MAY) |

## Definisi

Server **saat ini tidak dapat menangani request** karena **kelebihan beban sementara** atau
**pemeliharaan terjadwal**, yang kemungkinan pulih setelah jeda. Server boleh mengirim
`Retry-After` untuk menyarankan berapa lama client menunggu. RFC 9110 juga mencatat bahwa
keberadaan `503` tidak berarti server wajib memakainya saat kelebihan beban; sebagian server
langsung menolak koneksi.

## Makna sederhana

"Saya ada, tetapi belum bisa melayani sekarang. Coba lagi nanti."

## Kondisi penggunaan

- Jendela pemeliharaan terjadwal.
- *Load shedding*: server sengaja menolak sebagian request agar tidak runtuh seluruhnya.
- Dependensi penting (database) tidak tersedia dan sistem memilih gagal dengan jelas.

## Komponen yang biasanya menghasilkan

Aplikasi (mode pemeliharaan), load balancer (tidak ada instans sehat), atau API gateway.

## Contoh response standar

```http
HTTP/1.1 503 Service Unavailable
Retry-After: 1800
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/pemeliharaan", "title": "Layanan sedang dalam pemeliharaan", "status": 503, "detail": "Perkiraan layanan kembali normal pukul 02.30 WIB."}
```

## Header yang relevan

- **`Retry-After`** — detik atau tanggal HTTP.
- **`Cache-Control: no-store`** — mencegah halaman pemeliharaan tertahan di cache setelah layanan pulih.

## Cara client menangani

Tunggu sesuai `Retry-After`, lalu coba lagi. Bila banyak client mencoba bersamaan setelah
pemulihan, jitter mencegah lonjakan serentak (*thundering herd*).

## Penerapan pada website

Tampilkan halaman pemeliharaan yang informatif. Mesin pencari memahami `503` sebagai kondisi
sementara, berbeda dengan `404`.

## Penerapan pada aplikasi Android

Tampilkan status pemeliharaan, simpan aksi pengguna untuk dikirim kemudian bila aman, dan
jangan melakukan retry agresif yang menguras baterai.

## Kesalahan pemahaman umum

- **"`503` selalu berarti serangan DoS."** Lebih sering pemeliharaan atau lonjakan wajar; status
  code saja tidak cukup untuk menyimpulkan penyebabnya.
- **"Client boleh retry secepat mungkin."** Retry tanpa jeda memperparah kelebihan beban.

## Referensi RFC

- RFC 9110 §15.6.4 — 503 Service Unavailable: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.4
- RFC 9110 §10.2.3 — Retry-After: https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.3
- MDN Web Docs — 503 Service Unavailable: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/503

Terakhir diverifikasi: 2026-12-23.
