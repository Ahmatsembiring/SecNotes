---
status: 502
name: Bad Gateway
description: "Server yang bertindak sebagai gateway atau proxy menerima response tidak valid dari server hulu (inbound) yang diaksesnya saat mencoba memenuhi request."
analogy: "Seperti resepsionis yang meneruskan pertanyaan Anda ke bagian lain, tetapi jawaban yang kembali tidak terbaca — resepsionis tidak bisa memberikan jawaban yang sah kepada Anda."
client: "Anggap sebagai kegagalan sementara di infrastruktur. Retry dengan backoff untuk operasi idempoten; untuk operasi tidak idempoten, periksa status terlebih dahulu atau gunakan idempotency key."
compare:
  - code: 504
    note: "`504 Gateway Timeout` berarti server hulu tidak menjawab tepat waktu; `502` berarti jawaban server hulu tidak valid (atau koneksi gagal)."
  - code: 500
    note: "`500` berasal dari server yang memproses request; `502` berasal dari perantara yang gagal mendapat response sah dari server di belakangnya."
  - code: 503
    note: "`503` menyatakan layanan sengaja tidak tersedia sementara (beban/pemeliharaan)."
spec:
  - label: "RFC 9110 §15.6.3 — 502 Bad Gateway"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.3"
  - label: "MDN: 502 Bad Gateway"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/502"
related:
  - api-security/01-fundamentals/03-komponen-infrastruktur-api.md
---

# 502 Bad Gateway

| Atribut | Nilai |
|---|---|
| Nama resmi | 502 Bad Gateway |
| Kelas | 5xx Server Error |
| Didefinisikan di | RFC 9110 §15.6.3 |
| Heuristically cacheable | Tidak |
| Penghasil | Gateway atau proxy, bukan server aplikasi |

## Definisi

Server yang bertindak sebagai **gateway atau proxy** menerima **response tidak valid** dari
server *inbound* (hulu) yang diaksesnya saat mencoba memenuhi request.

## Makna sederhana

"Saya perantara. Server di belakang saya memberi jawaban yang rusak."

## Kondisi penggunaan

- Proses aplikasi crash di tengah response.
- Server hulu menutup koneksi atau menolak koneksi (dalam praktik banyak proxy melaporkan
  kondisi ini sebagai `502`).
- Response hulu melanggar protokol (header rusak).

## Komponen yang biasanya menghasilkan

Reverse proxy, load balancer, API gateway, atau CDN.

## Contoh response standar

```http
HTTP/1.1 502 Bad Gateway
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "about:blank", "title": "Bad Gateway", "status": 502}
```

## Header yang relevan

- **`Cache-Control: no-store`** — kegagalan sementara tidak di-cache.
- **`Server`** — halaman error bawaan perantara sering menyertakan nama dan versi produk;
  pertimbangkan meminimalkannya.

## Cara client menangani

Retry dengan backoff untuk `GET`. Untuk `POST` pembayaran atau transfer, server hulu mungkin
sudah memproses sebagian; periksa status operasi atau kirim ulang dengan idempotency key yang sama.

## Penerapan pada website

Ganti halaman error bawaan proxy dengan halaman kustom yang tidak mengungkap nama host internal,
alamat IP, atau versi perangkat lunak.

## Penerapan pada aplikasi Android

Tampilkan pesan "layanan sedang bermasalah" dan coba lagi dengan backoff. Jangan menampilkan
HTML halaman error proxy ke pengguna.

## Kesalahan pemahaman umum

- **"`502` berarti bug di kode client."** `502` adalah masalah antara perantara dan server hulu.
- **"Halaman error default tidak berbahaya."** Halaman default dapat mengungkap teknologi dan
  topologi internal (API8:2023).

## Referensi RFC

- RFC 9110 §15.6.3 — 502 Bad Gateway: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.3
- MDN Web Docs — 502 Bad Gateway: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/502

Terakhir diverifikasi: 2026-12-23.
