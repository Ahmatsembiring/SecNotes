---
description: "Komunikasi real-time dan berbasis event: WebSocket, webhook, dan Server-Sent Events — cara kerja, kebutuhan keamanan khas masing-masing, serta tabel perbandingan seluruh gaya komunikasi API."
related:
  - http-reference/status-codes/101-switching-protocols.md
  - http-reference/request-headers/origin.md
---

# WebSocket, Webhook, dan Server-Sent Events

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menjelaskan
> cara kerja WebSocket, webhook, dan Server-Sent Events (SSE), (2) memilih mekanisme yang
> tepat untuk kebutuhan real-time atau berbasis event, (3) menerapkan kontrol keamanan
> khas masing-masing, dan (4) membandingkan seluruh gaya komunikasi API dalam satu tabel.

> **Prasyarat:** [GraphQL, SOAP, dan gRPC](02-graphql-soap-grpc.md).

## Masalah yang ingin diselesaikan

Pola request–response klasik mengharuskan **client bertanya** lebih dulu. Bagaimana bila
server yang punya kabar baru — misalnya "buku yang Anda reservasi sudah tersedia" atau
"transfer DompetKu Anda berhasil"? Ada beberapa pendekatan:

- **Polling** — client bertanya berulang kali ("sudah ada kabar?"). Sederhana tetapi boros.
- **Server-Sent Events** — server mengalirkan event ke client melalui satu response HTTP
  yang tetap terbuka.
- **WebSocket** — saluran dua arah yang tetap terbuka.
- **Webhook** — server memberi tahu **server lain** dengan mengirim request HTTP ke URL
  yang sudah didaftarkan.

## WebSocket

### Cara kerja

WebSocket (RFC 6455) dimulai sebagai request HTTP/1.1 biasa yang meminta "upgrade"
protokol. Bila server setuju, ia menjawab **`101 Switching Protocols`**, dan sejak itu
koneksi TCP yang sama dipakai untuk mengirim **frame** WebSocket dua arah.

```http
GET /v1/realtime HTTP/1.1
Host: api.perpustakaan.example
Upgrade: websocket
Connection: Upgrade
Origin: https://perpustakaan.example
Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==
Sec-WebSocket-Version: 13
```

```http
HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
```

Nilai `Sec-WebSocket-Key` dan `Sec-WebSocket-Accept` di atas adalah contoh dari RFC 6455.
Pasangan ini memastikan server memang memahami protokol WebSocket; ia **bukan**
mekanisme autentikasi.

### Kebutuhan keamanan khas

- **Periksa `Origin` saat handshake.** Browser mengirim header `Origin` pada handshake
  WebSocket, dan handshake ini **tidak** tunduk pada pembatasan CORS seperti `fetch()`.
  Bila server mengautentikasi koneksi hanya dengan cookie, halaman dari situs lain dapat
  membuka koneksi atas nama pengguna yang sedang login. RFC 6455 menyatakan server dapat
  memakai `Origin` untuk menolak koneksi dari origin yang tidak diinginkan; terapkan
  allowlist origin dan pertimbangkan token tambahan, bukan hanya cookie.
- **Autentikasi di awal, otorisasi di setiap pesan.** Identitas ditetapkan saat
  handshake, tetapi setiap pesan yang meminta data atau aksi tetap harus diotorisasi —
  misalnya pesan "langganan update pinjaman L-77" harus memeriksa bahwa L-77 milik
  pemanggil.
- **Koneksi yang hidup lama.** Token bisa kedaluwarsa atau akun diblokir saat koneksi
  masih terbuka. Rancang cara memutus koneksi atau meminta autentikasi ulang.
- **Batas sumber daya.** Batasi ukuran frame/pesan, jumlah pesan per detik, dan jumlah
  koneksi per pengguna (API4).
- **Validasi pesan.** Setiap pesan adalah input tidak tepercaya; validasi skemanya.
- **Selalu `wss://`** (WebSocket di atas TLS), bukan `ws://`.

Di Android native, aturan origin browser tidak berlaku; aplikasi mengirim token secara
eksplisit, dan server tetap wajib mengotorisasi setiap pesan.

## Webhook

### Cara kerja

Webhook adalah pola **server-ke-server**: penerima mendaftarkan URL, lalu pengirim
melakukan `POST` ke URL tersebut setiap kali event terjadi. Contoh: DompetKu memakai
layanan pembayaran pihak ketiga; ketika pembayaran selesai, layanan itu mengirim webhook
ke `https://api.dompetku.example/webhooks/pembayaran`.

```mermaid
sequenceDiagram
    participant P as Penyedia pembayaran (pengirim)
    participant D as DompetKu (penerima webhook)
    participant Q as Antrean internal
    P->>D: POST /webhooks/pembayaran (event + tanda tangan + timestamp)
    D->>D: Verifikasi tanda tangan & timestamp, cek ID event belum pernah diproses
    D->>Q: Simpan event untuk diproses
    D-->>P: 2xx (diterima)
    Q->>D: Proses: konfirmasi status ke API penyedia, perbarui saldo
```

### Kebutuhan keamanan sebagai penerima webhook

- **Verifikasi keaslian.** URL webhook dapat ditemukan atau ditebak; siapa pun dapat
  mengirim `POST` ke sana. Penyedia umumnya menandatangani payload (misalnya HMAC dengan
  rahasia bersama, atau tanda tangan pesan HTTP sesuai RFC 9421). Verifikasi tanda tangan
  sebelum memercayai isi apa pun, dengan perbandingan yang tahan *timing attack*.
- **Cegah pemutaran ulang (replay).** Periksa timestamp dalam jendela waktu singkat dan
  simpan ID event yang sudah diproses.
- **Proses secara idempoten.** Pengirim biasanya mengulang pengiriman bila tidak menerima
  2xx tepat waktu; event yang sama bisa datang lebih dari sekali.
- **Jangan percaya isi payload secara buta.** Untuk event bernilai uang, konfirmasi
  status langsung ke API penyedia sebelum mengubah saldo. Ini adalah inti
  [API10:2023 Unsafe Consumption of APIs](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md).
- **Jawab cepat, proses belakangan.** Simpan event ke antrean lalu jawab 2xx, agar
  pemrosesan lambat tidak memicu pengiriman ulang.

### Kebutuhan keamanan sebagai pengirim webhook

Bila API Anda **mengirim** webhook ke URL yang didaftarkan pengguna, Anda membuat server
Anda mengakses URL pilihan orang lain. Tanpa pembatasan, URL itu bisa menunjuk ke
layanan internal Anda sendiri. Inilah pola risiko
[API7:2023 Server Side Request Forgery](../07-owasp-api-security/API7-server-side-request-forgery.md).
Kontrolnya: validasi skema URL (hanya `https`), tolak tujuan ke alamat internal setelah
resolusi DNS, jangan ikuti redirect secara otomatis, batasi timeout dan ukuran response,
dan jalankan pengiriman dari segmen jaringan yang terisolasi.

## Server-Sent Events (SSE)

### Cara kerja

SSE didefinisikan di HTML Living Standard (§9.2). Client membuka request biasa; server
menjawab dengan `Content-Type: text/event-stream` dan **tidak menutup** response,
melainkan terus mengirim event berupa teks:

```http
HTTP/1.1 200 OK
Content-Type: text/event-stream
Cache-Control: no-store

id: 41
event: reservasi-tersedia
data: {"reservationId": "R-88", "bookTitle": "Laut Bercerita di Ujung Pena"}

```

Di browser, API `EventSource` menangani koneksi dan **menyambung ulang otomatis** ketika
terputus, dengan mengirim header `Last-Event-ID` agar server dapat melanjutkan dari event
terakhir. SSE bersifat **satu arah** (server ke client) dan berjalan di atas HTTP biasa,
sehingga lebih sederhana daripada WebSocket untuk kebutuhan notifikasi.

### Kebutuhan keamanan khas

- **Autentikasi.** `EventSource` di browser tidak dapat menambahkan header khusus seperti
  `Authorization`. Akibatnya autentikasi sering memakai cookie (perlu memperhatikan
  `SameSite` dan pemeriksaan `Origin`) — jangan tergoda menaruh token jangka panjang di
  query string karena akan tercatat di log.
- **Otorisasi per stream.** Pastikan stream hanya berisi event milik pemanggil.
- **Batas koneksi.** Setiap client memegang satu koneksi terbuka; batasi jumlah koneksi per
  pengguna dan tetapkan waktu hidup maksimum.
- **Jangan di-cache.** Gunakan `Cache-Control: no-store`.

### Bagaimana dengan aplikasi Android?

Aplikasi Android native dapat memakai WebSocket atau SSE melalui pustaka HTTP, tetapi
koneksi yang terus terbuka boros baterai dan sering diputus sistem ketika aplikasi di
latar belakang. Untuk notifikasi saat aplikasi tidak aktif, layanan **push notification**
platform (misalnya Firebase Cloud Messaging) lebih tepat. Pesan push sebaiknya hanya
berisi pemberitahuan singkat; data sensitif diambil ulang oleh aplikasi melalui API yang
terautentikasi.

## Perbandingan seluruh gaya komunikasi

| Gaya | Cara kerja | Format data | Protokol | State | Kelebihan | Kekurangan | Keamanan (fokus utama) | Contoh penggunaan |
|---|---|---|---|---|---|---|---|---|
| **REST** | Resource diakses dengan method HTTP | Umumnya JSON | HTTP | Stateless | Sederhana, memanfaatkan cache & infrastruktur web | Banyak request untuk data relasional (over/under-fetching) | Otorisasi per endpoint dan per objek; semantik method | Katalog buku, profil anggota |
| **GraphQL** | Client mengirim query terhadap schema | JSON | HTTP (umumnya `POST`) | Stateless (subscription stateful) | Data persis sesuai kebutuhan, schema bertipe | Kontrol berbasis URL kurang efektif, query mahal | Otorisasi per resolver/field; batas kedalaman & biaya | Layar aplikasi mobile yang butuh data gabungan |
| **SOAP** | Pesan XML dalam Envelope sesuai WSDL | XML | Umumnya HTTP | Stateless (per pesan) | Kontrak formal, keamanan tingkat pesan | Verbose, rumit | Parser XML aman, validasi skema, WS-Security yang benar | Integrasi perbankan atau instansi |
| **gRPC** | Pemanggilan method dengan kontrak `.proto` | Protocol Buffers (biner) | HTTP/2 | Stateless per panggilan; stream stateful | Efisien, bertipe kuat, streaming | Dukungan browser terbatas, sulit dibaca | Autentikasi antarlayanan (mTLS), otorisasi per method, batas pesan & deadline | Komunikasi antar-microservice |
| **WebSocket** | Upgrade HTTP lalu saluran dua arah | Bebas (teks/biner) | WebSocket (RFC 6455) | Stateful (koneksi panjang) | Real-time dua arah, latensi rendah | Rumit diskalakan, koneksi panjang | Cek `Origin`, otorisasi per pesan, batas pesan & koneksi | Chat, kolaborasi langsung |
| **Webhook** | Server mengirim `POST` ke URL terdaftar saat event | Umumnya JSON | HTTP | Stateless | Tidak perlu polling, integrasi antarsistem | Penerima harus publik dan andal | Verifikasi tanda tangan, anti-replay, idempoten; SSRF di sisi pengirim | Notifikasi pembayaran selesai |
| **SSE** | Response HTTP yang terus mengalirkan event | Teks (`text/event-stream`) | HTTP | Stateful (koneksi panjang) | Sederhana, reconnect otomatis | Satu arah, header kustom terbatas di browser | Autentikasi tanpa token di URL, otorisasi per stream, batas koneksi | Notifikasi status reservasi |

## Kesalahan pemahaman umum

- **"WebSocket dilindungi CORS seperti `fetch()`."** Handshake WebSocket tidak tunduk pada
  pembatasan CORS; server harus memeriksa `Origin` sendiri.
- **"Webhook aman karena URL-nya rahasia."** URL dapat bocor atau ditebak; keaslian harus
  diverifikasi dengan tanda tangan.
- **"Event webhook pasti hanya datang sekali."** Pengiriman ulang adalah perilaku normal.
- **"Token di URL SSE tidak masalah karena HTTPS."** HTTPS tidak mencegah URL tercatat di
  log server, proxy, atau riwayat.

## Poin kunci

> **Poin kunci:** WebSocket memberi saluran dua arah yang menuntut pemeriksaan `Origin`
> dan otorisasi per pesan; webhook menuntut verifikasi tanda tangan, anti-replay, dan
> pemrosesan idempoten — serta perlindungan SSRF bila Anda pengirimnya; SSE adalah aliran
> satu arah sederhana yang menuntut cara autentikasi tanpa token di URL. Semua gaya
> komunikasi tetap memerlukan autentikasi, otorisasi, validasi, dan pembatasan sumber daya.

## Pertanyaan evaluasi

1. Mengapa handshake WebSocket yang hanya diautentikasi dengan cookie memerlukan
   pemeriksaan `Origin`?
2. Rancang langkah-langkah verifikasi yang dilakukan DompetKu saat menerima webhook
   pembayaran, dari menerima request hingga mengubah saldo.
3. Apa risiko yang muncul ketika API Anda mengizinkan pengguna mendaftarkan URL webhook
   bebas? Kategori OWASP API mana yang relevan?
4. Kapan Anda memilih SSE dibandingkan WebSocket? Berikan satu contoh untuk masing-masing.
5. Mengapa push notification lebih cocok daripada WebSocket untuk notifikasi aplikasi
   Android yang sedang tidak dibuka?

## Referensi

- RFC 6455 — The WebSocket Protocol (§10.2 *Origin Considerations*): https://www.rfc-editor.org/rfc/rfc6455.html
- HTML Living Standard — §9.2 Server-sent events: https://html.spec.whatwg.org/multipage/server-sent-events.html
- RFC 9421 — HTTP Message Signatures: https://www.rfc-editor.org/rfc/rfc9421.html
- RFC 9110 — HTTP Semantics, §15.2.2 *101 Switching Protocols*: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.2.2
- OWASP API Security Top 10 (2023) — API7 Server Side Request Forgery: https://api-security.owasp.org/editions/2023/en/0xa7-server-side-request-forgery
- OWASP API Security Top 10 (2023) — API10 Unsafe Consumption of APIs: https://api-security.owasp.org/editions/2023/en/0xaa-unsafe-consumption-of-apis
- OWASP Server Side Request Forgery Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html

Terakhir diverifikasi: 2026-12-23.
