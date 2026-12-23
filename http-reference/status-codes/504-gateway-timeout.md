---
status: 504
name: Gateway Timeout
description: "Server yang bertindak sebagai gateway atau proxy tidak menerima response tepat waktu dari server hulu yang perlu diaksesnya untuk menyelesaikan request."
analogy: "Seperti resepsionis yang menelepon bagian gudang untuk Anda, menunggu lama tanpa jawaban, lalu menutup telepon — padahal petugas gudang mungkin sedang mengerjakan permintaan Anda."
client: "Jangan menganggap operasi gagal total: server hulu mungkin tetap menyelesaikannya. Untuk operasi tidak idempoten, periksa status atau gunakan idempotency key sebelum mengulang."
compare:
  - code: 502
    note: "`502` berarti response hulu tidak valid; `504` berarti response hulu tidak datang tepat waktu."
  - code: 408
    note: "`408` berarti server menunggu client terlalu lama; `504` berarti gateway menunggu server hulu terlalu lama."
  - code: 503
    note: "`503` menyatakan layanan tidak tersedia; `504` dapat terjadi walau layanan hulu sedang bekerja tetapi lambat."
spec:
  - label: "RFC 9110 §15.6.5 — 504 Gateway Timeout"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.5"
  - label: "MDN: 504 Gateway Timeout"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/504"
related:
  - api-security/12-case-studies/02-studi-kasus-dompet-digital.md
---

# 504 Gateway Timeout

| Atribut | Nilai |
|---|---|
| Nama resmi | 504 Gateway Timeout |
| Kelas | 5xx Server Error |
| Didefinisikan di | RFC 9110 §15.6.5 |
| Heuristically cacheable | Tidak |
| Penghasil | Gateway atau proxy |

## Definisi

Server yang bertindak sebagai **gateway atau proxy** **tidak menerima response tepat waktu**
dari server hulu yang perlu diaksesnya untuk menyelesaikan request.

## Makna sederhana

"Saya sudah menunggu server di belakang saya terlalu lama, jadi saya berhenti menunggu."

## Kondisi penggunaan

- Query database lambat membuat aplikasi melampaui batas waktu proxy.
- Layanan pihak ketiga (misalnya sistem pembayaran) lambat merespons.
- Rantai microservice yang panjang dengan batas waktu yang tidak selaras.

## Komponen yang biasanya menghasilkan

Reverse proxy, load balancer, API gateway, atau CDN berdasarkan konfigurasi timeout ke hulu.

## Contoh response standar

```http
HTTP/1.1 504 Gateway Timeout
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "about:blank", "title": "Gateway Timeout", "status": 504}
```

## Header yang relevan

- **`Cache-Control: no-store`** — kegagalan sementara tidak di-cache.
- **`Idempotency-Key`** (request) — memungkinkan pengiriman ulang yang aman untuk operasi
  seperti transfer. Per verifikasi, spesifikasinya masih **Internet-Draft** IETF (revisi -09,
  21 November 2026), meskipun polanya sudah lazim dipakai API pembayaran.

## Cara client menangani

Bedakan operasi:

- **Idempoten** (`GET`, `PUT`) — retry dengan backoff.
- **Tidak idempoten** (`POST` transfer DompetKu) — **jangan** langsung mengulang. Server hulu
  mungkin sudah memproses transfer setelah gateway berhenti menunggu. Periksa status transaksi
  atau ulangi dengan idempotency key yang sama agar server dapat mengenali duplikat.

## Penerapan pada website

Untuk proses lama (ekspor laporan), gunakan pola asinkron `202 Accepted` + pemantauan status
daripada request panjang yang berisiko `504`.

## Penerapan pada aplikasi Android

Jaringan seluler menambah latensi; tampilkan status "menunggu konfirmasi" untuk transaksi
alih-alih "gagal", lalu sinkronkan status dari server.

## Kesalahan pemahaman umum

- **"`504` berarti operasi tidak terjadi."** Belum tentu — inilah sumber transaksi ganda bila
  client mengulang secara naif.
- **"Menaikkan timeout gateway menyelesaikan masalah."** Itu hanya memindahkan masalah;
  perbaiki penyebab kelambatan atau ubah desain menjadi asinkron.

## Referensi RFC

- RFC 9110 §15.6.5 — 504 Gateway Timeout: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.5
- IETF HTTPAPI — The Idempotency-Key HTTP Header Field (Internet-Draft): https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/
- MDN Web Docs — 504 Gateway Timeout: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/504

Terakhir diverifikasi: 2026-12-23.
