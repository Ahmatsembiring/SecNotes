---
status: 202
name: Accepted
description: "Request diterima untuk diproses, tetapi pemrosesannya belum selesai — dan bisa saja tidak pernah dijalankan. Response sebaiknya menjelaskan status saat ini dan menunjuk ke pemantau status."
analogy: "Seperti tanda terima laundry: pakaian Anda sudah diterima dan akan diproses, tetapi belum selesai — gunakan nomor tanda terima untuk menanyakan statusnya nanti."
client: "Jangan anggap operasi selesai. Simpan URI status dari `Location` atau body, lalu periksa secara berkala dengan jeda wajar (hormati `Retry-After` bila ada) atau tunggu notifikasi."
compare:
  - code: 201
    note: "`201 Created` berarti resource sudah tercipta; `202` berarti pekerjaan baru diterima dan hasilnya belum pasti."
  - code: 200
    note: "`200 OK` mengembalikan hasil akhir; `202` hanya konfirmasi penerimaan."
  - code: 303
    note: "Pemantau status sering menjawab `303 See Other` ke resource hasil ketika pekerjaan selesai."
spec:
  - label: "RFC 9110 §15.3.3 — 202 Accepted"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.3"
  - label: "MDN: 202 Accepted"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/202"
---

# 202 Accepted

| Atribut | Nilai |
|---|---|
| Nama resmi | 202 Accepted |
| Kelas | 2xx Successful |
| Didefinisikan di | RFC 9110 §15.3.3 |
| Heuristically cacheable | Tidak |
| Header terkait | `Location`, `Retry-After` (konvensi) |

## Definisi

Request telah **diterima untuk diproses**, tetapi pemrosesannya belum selesai. Request
mungkin akhirnya dijalankan atau tidak, karena bisa saja ditolak saat diproses. HTTP tidak
punya mekanisme untuk mengirim ulang status code dari operasi asinkron, sehingga `202`
sengaja bersifat **tidak mengikat**. RFC 9110 menyarankan response menjelaskan status
request saat ini dan menunjuk (atau menyertakan) pemantau status yang dapat dicek client.

## Makna sederhana

"Permintaan Anda sudah masuk antrean. Hasilnya belum ada — cek lagi nanti."

## Kondisi penggunaan

Pekerjaan yang lama atau bergantung pada sistem lain: ekspor laporan, pemrosesan berkas,
transfer DompetKu yang menunggu konfirmasi sistem pembayaran.

## Komponen yang biasanya menghasilkan

Backend yang menaruh pekerjaan ke antrean (*message queue*) lalu segera menjawab.

## Contoh response standar

```http
HTTP/1.1 202 Accepted
Location: /v1/transfers/TRF-20261223-0042
Content-Type: application/json; charset=utf-8
Cache-Control: no-store

{"transferId": "TRF-20261223-0042", "status": "processing"}
```

## Header yang relevan

- **`Location`** — menunjuk resource status pekerjaan (konvensi umum).
- **`Retry-After`** — perkiraan kapan status layak dicek ulang (konvensi; definisi resminya
  untuk 3xx dan 503).
- **`Cache-Control: no-store`** — status pekerjaan pribadi tidak boleh di-cache bersama.

## Cara client menangani

Tampilkan status "sedang diproses", lalu periksa resource status dengan jeda yang makin
panjang, atau gunakan notifikasi (webhook untuk server, push untuk aplikasi mobile).
Tangani kemungkinan hasil akhir berupa kegagalan.

## Penerapan pada website

Tampilkan indikator proses dan perbarui saat status berubah. Jangan memblokir halaman
menunggu hasil.

## Penerapan pada aplikasi Android

Gunakan mekanisme kerja latar belakang yang sesuai platform untuk pengecekan berkala, atau
push notification; hindari polling terus-menerus yang boros baterai.

## Kesalahan pemahaman umum

- **"`202` berarti transaksi berhasil."** Hanya diterima; bisa gagal kemudian.
- **"Resource status tidak perlu diotorisasi karena ID-nya acak."** Resource status dan
  hasil pekerjaan harus diperiksa kepemilikannya seperti resource lain.
- **"Client boleh mengirim ulang bila tidak segera ada hasil."** Mengirim ulang dapat
  membuat pekerjaan ganda; gunakan idempotency key.

## Referensi RFC

- RFC 9110 §15.3.3 — 202 Accepted: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.3
- MDN Web Docs — 202 Accepted: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/202

Terakhir diverifikasi: 2026-12-23.
