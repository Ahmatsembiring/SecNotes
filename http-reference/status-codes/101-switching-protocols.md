---
status: 101
name: Switching Protocols
description: "Server memahami permintaan client melalui header `Upgrade` dan bersedia beralih ke protokol aplikasi lain pada koneksi yang sama — paling sering untuk memulai WebSocket."
analogy: "Seperti operator telepon yang berkata 'baik, sambungan ini saya alihkan ke jalur khusus' — setelah itu percakapan berlangsung dengan aturan jalur baru."
client: "Browser menangani `101` lewat API WebSocket; aplikasi Android lewat library WebSocket. Setelah `101`, kirim dan terima pesan sesuai protokol baru; tangani penutupan koneksi dan autentikasi ulang bila token kedaluwarsa."
compare:
  - code: 426
    note: "`426 Upgrade Required` berarti server menolak protokol saat ini dan mewajibkan client beralih, sedangkan `101` berarti server menyetujui peralihan yang diminta client."
  - code: 200
    note: "`200 OK` mengakhiri satu pertukaran HTTP biasa; setelah `101`, koneksi tidak lagi memakai HTTP."
spec:
  - label: "RFC 9110 §15.2.2 — 101 Switching Protocols"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.2.2"
  - label: "RFC 9110 §7.8 — Upgrade"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-7.8"
  - label: "RFC 6455 — The WebSocket Protocol"
    url: "https://www.rfc-editor.org/rfc/rfc6455.html"
  - label: "MDN: 101 Switching Protocols"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/101"
related:
  - api-security/02-api-architecture/03-websocket-webhook-sse.md
---

# 101 Switching Protocols

| Atribut | Nilai |
|---|---|
| Nama resmi | 101 Switching Protocols |
| Kelas | 1xx Informational |
| Didefinisikan di | RFC 9110 §15.2.2 |
| Body | Tidak ada |
| Header wajib | `Upgrade` (menyebut protokol tujuan) |

## Definisi

Server memahami dan bersedia memenuhi permintaan client — yang dinyatakan melalui header
`Upgrade` — untuk **mengganti protokol aplikasi** yang dipakai pada koneksi ini. RFC 9110
mewajibkan server menyertakan header `Upgrade` di response untuk menyatakan protokol yang
akan dipakai setelah baris kosong yang mengakhiri response `101`.

## Makna sederhana

"Setuju. Mulai sekarang, koneksi ini tidak lagi bicara HTTP, melainkan protokol yang Anda minta."

## Kondisi penggunaan

- **WebSocket** — penggunaan paling umum: browser atau aplikasi mengirim
  `Upgrade: websocket`, server menjawab `101`, lalu koneksi menjadi saluran WebSocket
  dua arah (RFC 6455).
- Peralihan lain yang didefinisikan melalui mekanisme `Upgrade`. Catatan: upgrade dari
  HTTP/1.1 ke HTTP/2 tanpa TLS (`h2c`) sudah dinyatakan deprecated oleh RFC 9113.

Mekanisme `Upgrade` hanya ada di HTTP/1.1; HTTP/2 dan HTTP/3 memakai cara lain untuk
WebSocket.

## Komponen yang biasanya menghasilkan

Server aplikasi yang menangani WebSocket, atau reverse proxy/gateway yang meneruskan
peralihan protokol ke backend.

## Contoh response standar

```http
HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
```

Nilai `Sec-WebSocket-Accept` di atas adalah contoh dari RFC 6455; nilainya dihitung dari
`Sec-WebSocket-Key` yang dikirim client dan membuktikan server memahami protokol
WebSocket — **bukan** autentikasi.

## Header yang relevan

- **`Upgrade`** dan **`Connection: Upgrade`** — menyatakan peralihan.
- **`Sec-WebSocket-Key`** / **`Sec-WebSocket-Accept`** — jabat tangan khusus WebSocket.
- **`Sec-WebSocket-Protocol`** — subprotokol yang disepakati.
- **`Origin`** (di request dari browser) — wajib diperiksa server sebelum menyetujui.

## Cara client menangani

Client tidak lagi mengharapkan response HTTP setelah `101`. Ia memakai protokol baru
sampai koneksi ditutup. Client perlu menangani pemutusan koneksi, menyambung ulang dengan
jeda yang wajar, dan mengautentikasi ulang bila sesi atau token berakhir.

## Penerapan pada website

API `WebSocket` di browser mengirim handshake dan menangani `101` secara otomatis.
Handshake WebSocket **tidak** tunduk pada pembatasan CORS seperti `fetch()`, tetapi browser
mengirim header `Origin`. Server harus memeriksa `Origin` terhadap allowlist dan
memverifikasi autentikasi **sebelum** menjawab `101`, terutama bila autentikasi memakai cookie.

## Penerapan pada aplikasi Android

Aplikasi native membuka WebSocket melalui library, mengirim kredensial secara eksplisit
(misalnya header `Authorization`), dan tidak mengirim `Origin` secara otomatis. Server tetap
memverifikasi kredensial sebelum `101` dan mengotorisasi setiap pesan setelahnya.

## Kesalahan pemahaman umum

- **"`101` berarti client sudah terautentikasi."** `101` hanya menyatakan peralihan
  protokol disetujui; autentikasi adalah keputusan terpisah yang harus dilakukan sebelumnya.
- **"WebSocket dilindungi CORS."** Tidak; server harus memeriksa `Origin` sendiri.
- **"Setelah koneksi terbuka, pesan tidak perlu diotorisasi."** Setiap pesan yang meminta
  data atau aksi tetap harus diotorisasi.

## Referensi RFC

- RFC 9110 §15.2.2 — 101 Switching Protocols: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.2.2
- RFC 9110 §7.8 — Upgrade: https://www.rfc-editor.org/rfc/rfc9110.html#section-7.8
- RFC 6455 — The WebSocket Protocol (§4.2.2, §10.2): https://www.rfc-editor.org/rfc/rfc6455.html
- RFC 9113 — HTTP/2, §3.1 (deprecation `h2c` upgrade): https://www.rfc-editor.org/rfc/rfc9113.html#section-3.1
- MDN Web Docs — 101 Switching Protocols: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/101

Terakhir diverifikasi: 2026-12-23.
