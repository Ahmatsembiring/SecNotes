---
statusClass: "1xx"
description: "Ikhtisar kelas 1xx Informational: response sementara sebelum response akhir, aturan pemrosesannya, dan daftar kode 1xx di registry IANA."
---

# 1xx — Informational

Kelas **1xx** berisi **response sementara** (*interim response*). Response ini memberi
tahu client bahwa request sedang ditangani atau bahwa ada informasi awal, sebelum
**response akhir** (kelas 2xx–5xx) dikirim. Satu request dapat menerima nol, satu, atau
beberapa response 1xx, tetapi selalu diakhiri tepat satu response akhir — kecuali pada
`101 Switching Protocols`, yang mengakhiri HTTP di koneksi tersebut dan memulai protokol lain.

## Aturan umum

- Response 1xx diakhiri oleh baris kosong dan **tidak memiliki body**.
- RFC 9110 §15.2 mewajibkan client **mampu mengurai** response 1xx yang diterima sebelum
  response akhir, walaupun tidak mengharapkannya; user agent boleh mengabaikan 1xx yang
  tidak terduga.
- Proxy meneruskan response 1xx kecuali proxy itu sendiri yang meminta response tersebut.
- HTTP/1.0 tidak mendefinisikan 1xx; server tidak mengirim 1xx kepada client HTTP/1.0
  (kecuali dalam kondisi eksperimental).

## Daftar kode di registry

| Kode | Nama | Spesifikasi | Ringkasan |
|---|---|---|---|
| 100 | Continue | RFC 9110 §15.2.1 | Bagian awal request sudah diterima; client boleh melanjutkan mengirim body (dipakai bersama `Expect: 100-continue`). |
| 101 | Switching Protocols | RFC 9110 §15.2.2 | Server setuju beralih ke protokol lain sesuai header `Upgrade`, misalnya WebSocket. |
| 102 | Processing | RFC 2518 | Berasal dari WebDAV untuk memberi tahu bahwa pemrosesan masih berlangsung; tidak lagi dimuat di RFC 4918 yang menggantikan RFC 2518 dan jarang dipakai. |
| 103 | Early Hints | RFC 8297 | Petunjuk awal (umumnya header `Link`) agar client dapat mulai memuat resource terkait sebelum response akhir siap. |
| 104 | Upload Resumption Supported | Registrasi sementara (draft IETF) | Registrasi berstatus **TEMPORARY** untuk spesifikasi unggahan yang dapat dilanjutkan; belum menjadi standar final. |

## Relevansi bagi keamanan

Kode 1xx jarang menjadi pusat keputusan keamanan, tetapi ada dua hal yang perlu diingat:

- **`101` adalah gerbang WebSocket.** Begitu server menjawab `101`, koneksi berubah menjadi
  saluran WebSocket. Pemeriksaan autentikasi dan `Origin` harus dilakukan **sebelum** server
  menyetujui peralihan (lihat [101 Switching Protocols](101-switching-protocols.md)).
- **`103` hanya petunjuk.** Isinya dikirim sebelum server selesai memutuskan response akhir
  (termasuk keputusan otorisasi). Jangan menaruh informasi yang bergantung pada hasil
  otorisasi di dalam `103`.

## Website dan Android

Browser dan HTTP library menangani 1xx secara internal; kode aplikasi umumnya hanya
melihat response akhir. Pengecualiannya adalah `101`, yang ditangani oleh API WebSocket di
browser atau library WebSocket di Android.

## Referensi

- RFC 9110 — HTTP Semantics, §15.2 *Informational 1xx*: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.2
- RFC 8297 — An HTTP Status Code for Indicating Hints (Experimental): https://www.rfc-editor.org/rfc/rfc8297.html
- IANA HTTP Status Code Registry: https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml

Terakhir diverifikasi: 2026-12-23.
