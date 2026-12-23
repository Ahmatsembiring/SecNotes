---
status: 501
name: Not Implemented
description: "Server tidak mendukung fungsionalitas yang diperlukan untuk memenuhi request — response yang tepat ketika server tidak mengenali method request dan tidak mampu mendukungnya untuk resource mana pun."
analogy: "Seperti meminta layanan legalisir di kantor pos — bukan loketnya yang salah, kantor itu memang tidak punya layanan semacam itu sama sekali."
client: "Jangan retry. Periksa apakah client memakai method atau fitur yang tidak didukung server, dan sesuaikan dengan dokumentasi."
compare:
  - code: 405
    note: "`405 Method Not Allowed` berarti method dikenal tetapi tidak didukung resource tertentu; `501` berarti server tidak mendukung method/fitur itu sama sekali."
  - code: 404
    note: "Endpoint yang tidak ada dijawab `404`, bukan `501`."
spec:
  - label: "RFC 9110 §15.6.2 — 501 Not Implemented"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.2"
  - label: "MDN: 501 Not Implemented"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/501"
---

# 501 Not Implemented

| Atribut | Nilai |
|---|---|
| Nama resmi | 501 Not Implemented |
| Kelas | 5xx Server Error |
| Didefinisikan di | RFC 9110 §15.6.2 |
| Heuristically cacheable | Ya |

## Definisi

Server **tidak mendukung fungsionalitas** yang diperlukan untuk memenuhi request. Ini response
yang tepat ketika server **tidak mengenali method** request dan tidak mampu mendukungnya untuk
resource mana pun.

## Makna sederhana

"Server ini tidak punya kemampuan untuk permintaan semacam itu."

## Kondisi penggunaan

- Method yang tidak dikenal server (misalnya method ekstensi WebDAV pada server yang tidak
  mendukung WebDAV).
- Fitur protokol yang diminta client tetapi tidak diimplementasikan server.

## Komponen yang biasanya menghasilkan

Web server, reverse proxy, atau framework saat menerima method yang tidak dikenal.

## Contoh response standar

```http
HTTP/1.1 501 Not Implemented
Content-Type: text/plain; charset=utf-8
Cache-Control: no-store

Method tidak didukung oleh server ini.
```

## Header yang relevan

- **`Allow`** tidak wajib pada `501` (berbeda dengan `405`), tetapi dokumentasi API sebaiknya
  menjelaskan method yang didukung.

## Cara client menangani

Perbaiki client; tidak ada gunanya mengulang.

## Penerapan pada website

Jarang ditemui pengguna browser. Server sebaiknya menolak method yang tidak dibutuhkan
(misalnya `TRACE`) di seluruh resource.

## Penerapan pada aplikasi Android

Jarang terjadi bila aplikasi mengikuti kontrak API. Bila muncul, kemungkinan ada perbedaan
konfigurasi antara lingkungan (misalnya proxy di jaringan tertentu).

## Kesalahan pemahaman umum

- **"`501` cocok untuk fitur API yang 'belum jadi'."** Endpoint yang belum tersedia lebih tepat
  tidak dipublikasikan (`404`); endpoint setengah jadi di produksi adalah risiko inventaris.
- **"`501` adalah kegagalan sementara."** Tidak ada makna sementara; sifatnya kemampuan server.

## Referensi RFC

- RFC 9110 §15.6.2 — 501 Not Implemented: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.2
- MDN Web Docs — 501 Not Implemented: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/501

Terakhir diverifikasi: 2026-12-23.
