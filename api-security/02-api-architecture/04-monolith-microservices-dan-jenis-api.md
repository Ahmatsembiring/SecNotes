---
description: "Monolith dan microservices dari sudut pandang keamanan, autentikasi antarlayanan, pola Backend for Frontend, serta jenis API berdasarkan audiens: public, partner, private, dan internal."
---

# Monolith, Microservices, dan Jenis API

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) membandingkan
> arsitektur monolith dan microservices dari sisi keamanan, (2) menjelaskan kebutuhan
> autentikasi dan otorisasi antarlayanan, (3) menjelaskan pola Backend for Frontend
> (BFF) dan manfaat keamanannya, dan (4) mengelompokkan API berdasarkan audiens beserta
> konsekuensi kontrolnya.

> **Prasyarat:** [Komponen infrastruktur API](../01-fundamentals/03-komponen-infrastruktur-api.md)
> dan [WebSocket, webhook, dan SSE](03-websocket-webhook-sse.md).

## Monolith

**Monolith** adalah aplikasi backend yang dibangun dan dirilis sebagai satu kesatuan.
Seluruh modul — katalog, anggota, peminjaman, notifikasi — berada di satu basis kode dan
berjalan sebagai satu proses (walaupun bisa dijalankan dalam beberapa instance di
belakang load balancer).

**Kelebihan dari sisi keamanan:**

- Satu titik untuk middleware autentikasi, validasi, dan error handling.
- Pemanggilan antarmodul terjadi di dalam proses, bukan melalui jaringan.
- Lebih mudah memastikan kebijakan konsisten.

**Kekurangannya:** satu kerentanan dapat berdampak ke seluruh aplikasi; seluruh modul
biasanya memakai satu akun database dengan hak luas; skala tim dan rilis menjadi sulit
ketika aplikasi membesar.

## Microservices

**Microservices** memecah sistem menjadi layanan-layanan kecil yang masing-masing punya
tanggung jawab bisnis sendiri, dirilis terpisah, dan berkomunikasi melalui jaringan (REST,
gRPC, atau message queue). Perpustakaan Nusantara, misalnya, memiliki katalog service,
peminjaman service, anggota service, dan notifikasi service.

```mermaid
flowchart TB
  GW["API Gateway"] --> K["Katalog service"]
  GW --> P["Peminjaman service"]
  GW --> A["Anggota service"]
  P -- "gRPC + mTLS" --> K
  P -- "gRPC + mTLS" --> A
  P -- "event" --> Q[["Message queue"]]
  Q --> N["Notifikasi service"]
  K --> DBK[("DB katalog")]
  P --> DBP[("DB peminjaman")]
  A --> DBA[("DB anggota")]
```

**Kelebihan dari sisi keamanan:**

- **Isolasi**: setiap layanan dapat memiliki database dan kredensial sendiri sehingga
  kompromi satu layanan tidak otomatis membuka semua data.
- **Least privilege** lebih mudah diterapkan per layanan.

**Tantangan keamanannya:**

- **Permukaan serangan bertambah**: setiap komunikasi antarlayanan melewati jaringan.
- **Kepercayaan internal**: godaan untuk menganggap "semua yang di jaringan internal
  tepercaya". Bila satu layanan dikompromikan, layanan lain yang tidak mengautentikasi
  pemanggilnya dapat disalahgunakan.
- **Otorisasi terdistribusi**: aturan yang sama (misalnya "anggota hanya melihat
  pinjamannya") harus diterapkan konsisten di beberapa layanan.
- **Inventaris**: banyak layanan dan versi berarti lebih banyak endpoint untuk dicatat dan
  dipantau.
- **Observability**: menelusuri satu transaksi membutuhkan correlation ID dan tracing.

## Autentikasi dan otorisasi antarlayanan

Dalam microservices, ada dua pertanyaan berbeda pada setiap panggilan internal:

1. **Layanan mana yang memanggil?** (identitas layanan)
2. **Atas nama pengguna siapa panggilan ini dilakukan?** (identitas pengguna akhir)

| Pendekatan | Menjawab | Catatan |
|---|---|---|
| Mutual TLS antarlayanan | Identitas layanan | Setiap layanan punya sertifikat; koneksi terenkripsi dan saling terautentikasi. |
| Token layanan (mis. OAuth client credentials) | Identitas layanan | Token dengan scope terbatas untuk layanan tertentu. |
| Meneruskan token pengguna | Identitas pengguna | Layanan hilir memverifikasi token yang sama; perhatikan *audience* agar token untuk satu layanan tidak diterima layanan lain sembarangan. |
| Token turunan dengan konteks pengguna | Keduanya | Gateway/layanan menukar token pengguna menjadi token internal berisi identitas terverifikasi. |

Prinsip yang dianjurkan oleh Microservices Security Cheat Sheet OWASP: jangan
mengandalkan perimeter jaringan saja; terapkan autentikasi di setiap layanan, dan buat
keputusan otorisasi sedekat mungkin dengan data, dengan kebijakan yang dikelola secara
konsisten.

> **Analogi:** Gedung perkantoran yang hanya punya satpam di pintu depan. Begitu
> seseorang lolos pintu depan — atau masuk lewat jendela — ia bebas masuk ke semua ruangan.
> Arsitektur yang lebih aman memasang kunci kartu di setiap ruangan, dan kartu itu hanya
> membuka ruangan yang memang menjadi tugasnya.

## Pola Backend for Frontend (BFF)

**BFF** adalah lapisan backend yang dibuat khusus untuk satu jenis client. Perpustakaan
Nusantara dapat memiliki BFF untuk website dan BFF untuk aplikasi Android, keduanya
memanggil layanan inti yang sama.

```mermaid
flowchart LR
  W["Browser"] -- "cookie sesi (HttpOnly)" --> BW["BFF website"]
  A["Aplikasi Android"] -- "Bearer token" --> BA["BFF mobile"]
  BW -- "token di sisi server" --> CORE["Layanan inti"]
  BA --> CORE
```

**Manfaat keamanan untuk website:** BFF dapat menyimpan access token dan refresh token di
**sisi server**, sementara browser hanya memegang cookie sesi `HttpOnly`, `Secure`,
`SameSite`. Token tidak pernah dapat dibaca JavaScript di browser, sehingga dampak XSS
terhadap pencurian token berkurang (walaupun XSS tetap berbahaya karena dapat bertindak
atas nama pengguna selama halaman terbuka).

**Manfaat untuk mobile:** BFF dapat membentuk response yang ringkas untuk layar aplikasi dan
menerapkan kebijakan khusus mobile (misalnya versi aplikasi minimum).

**Risiko yang perlu dijaga:** BFF tidak boleh menjadi jalan pintas yang melewati otorisasi
layanan inti; layanan inti tetap memeriksa hak akses berdasarkan identitas pengguna akhir.

## Jenis API berdasarkan audiens

| Jenis | Audiens | Contoh | Kontrol yang ditekankan |
|---|---|---|---|
| **Public / open API** | Pengembang mana pun | API katalog publik Perpustakaan Nusantara untuk aplikasi pihak ketiga | Registrasi client, kuota, dokumentasi jelas, data yang dibuka benar-benar publik |
| **Partner API** | Organisasi mitra yang terikat perjanjian | API DompetKu untuk merchant | Autentikasi kuat (mTLS/OAuth client credentials), scope per mitra, audit, kontrak data |
| **Private / first-party API** | Client milik sendiri (website & aplikasi resmi) | API yang dipakai aplikasi Android Perpustakaan Nusantara | Tetap diperlakukan publik: siapa pun dapat memanggilnya; autentikasi & otorisasi penuh |
| **Internal API** | Layanan di dalam sistem | gRPC antar-microservice | Autentikasi antarlayanan, tidak terekspos ke internet, least privilege |
| **Composite API** | Menggabungkan beberapa panggilan | BFF atau endpoint agregasi | Otorisasi pada setiap bagian yang digabungkan |

**Pelajaran terpenting dari tabel ini:** API "private" yang dipakai aplikasi resmi
**tetap dapat dijangkau dari internet**. Status "private" hanya berarti tidak
didokumentasikan untuk publik — bukan berarti terlindungi. Semua kontrol yang berlaku
untuk API publik juga berlaku untuknya.

### First-party dan third-party client

- **First-party client**: aplikasi milik organisasi sendiri (website dan aplikasi Android
  Perpustakaan Nusantara).
- **Third-party client**: aplikasi milik pihak lain yang mengakses data pengguna Anda
  atas izin pengguna. Skenario ini adalah alasan utama OAuth 2.0 diciptakan: pengguna
  memberi izin terbatas (*scope*) tanpa menyerahkan kata sandinya kepada pihak ketiga.

## Konsekuensi salah desain

| Kesalahan | Akibat | Kategori terkait |
|---|---|---|
| Layanan internal tanpa autentikasi | Satu layanan yang dikompromikan membuka semua layanan | API8, API5 |
| Aturan otorisasi berbeda di BFF web dan BFF mobile | Satu client menjadi "jalan belakang" ke data | API1, API5 |
| Layanan lama tetap jalan setelah migrasi | Endpoint tanpa pemilik dan tanpa pembaruan | API9 |
| Token pengguna diterima layanan mana pun | Token yang bocor dari satu layanan berlaku di semua layanan | API2 |
| Agregasi data tanpa penyaringan per bagian | Data dari layanan lain ikut terkirim berlebih | API3 |

## Kesalahan pemahaman umum

- **"Microservices otomatis lebih aman."** Microservices menambah isolasi, tetapi juga
  menambah titik komunikasi yang harus diamankan.
- **"API kami private, hanya aplikasi kami yang tahu."** Endpoint aplikasi resmi dapat
  diketahui siapa pun yang memeriksa aplikasi tersebut.
- **"Jaringan internal itu tepercaya."** Pendekatan modern mengautentikasi setiap
  panggilan, termasuk di jaringan internal.
- **"BFF membuat layanan inti tidak perlu otorisasi."** BFF hanyalah client lain bagi
  layanan inti.

## Poin kunci

> **Poin kunci:** Monolith menyederhanakan konsistensi kebijakan; microservices memberi
> isolasi tetapi menuntut autentikasi antarlayanan, otorisasi yang konsisten, dan
> inventaris yang rapi. Pola BFF membantu menjaga token di sisi server untuk website. API
> "private" untuk aplikasi resmi tetap harus diamankan seperti API publik.

## Pertanyaan evaluasi

1. Jelaskan dua pertanyaan identitas yang harus dijawab pada setiap panggilan
   antarlayanan, dan mekanisme yang cocok untuk masing-masing.
2. Mengapa pola BFF dapat mengurangi risiko pencurian token di website? Apa yang tetap
   menjadi risiko?
3. Seorang manajer berkata, "API ini private, jadi tidak perlu rate limit." Bagaimana Anda
   menanggapinya?
4. Setelah migrasi ke microservices, endpoint lama di monolith masih aktif. Risiko apa
   yang muncul dan bagaimana mencegahnya?
5. Pilih jenis API (public, partner, private, internal) untuk fitur: katalog buku untuk
   aplikasi pihak ketiga, laporan transaksi untuk merchant DompetKu, dan sinkronisasi
   stok antar-layanan. Jelaskan kontrol utamanya.

## Referensi

- OWASP Microservices Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Microservices_Security_Cheat_Sheet.html
- RFC 8705 — OAuth 2.0 Mutual-TLS Client Authentication and Certificate-Bound Access Tokens: https://www.rfc-editor.org/rfc/rfc8705.html
- RFC 6749 — The OAuth 2.0 Authorization Framework (§4.4 *Client Credentials Grant*): https://www.rfc-editor.org/rfc/rfc6749.html#section-4.4
- RFC 9700 — Best Current Practice for OAuth 2.0 Security: https://www.rfc-editor.org/rfc/rfc9700.html
- OWASP API Security Top 10 (2023): https://api-security.owasp.org/editions/2023/en/0x11-t10

Terakhir diverifikasi: 2026-12-23.
