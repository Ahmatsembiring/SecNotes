---
description: "Komponen yang dilewati request API — CDN, WAF, load balancer, reverse proxy, API gateway, application server, middleware, cache, database, message queue, identity provider — beserta fungsi, tanggung jawab keamanan, dan konsekuensi salah konfigurasinya."
related:
  - http-reference/caching-headers/cache-control.md
---

# Komponen Infrastruktur API

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menyebutkan
> fungsi CDN, WAF, load balancer, reverse proxy, API gateway, application server,
> cache, database, message queue, dan identity provider, (2) menentukan kontrol
> keamanan yang tepat untuk setiap komponen, dan (3) menjelaskan mengapa tidak ada satu
> komponen pun yang dapat menggantikan otorisasi di backend.

> **Prasyarat:** [Dari domain ke koneksi aman](02-dari-domain-ke-koneksi-aman.md).

## Gambaran besar

Request dari aplikasi jarang langsung mendarat di kode backend. Di sistem produksi,
request biasanya melewati beberapa **intermediary** (perantara) yang masing-masing
menambah kemampuan: mempercepat, menyeimbangkan beban, menyaring, atau mengamankan.
Berikut arsitektur Perpustakaan Nusantara yang akan dipakai sepanjang materi:

```mermaid
flowchart LR
  subgraph Internet
    W["Browser<br/>(website)"]
    A["Aplikasi Android"]
  end
  subgraph Edge["Edge (penyedia CDN)"]
    CDN["CDN + WAF"]
  end
  subgraph DMZ["Zona publik"]
    LB["Load balancer"]
    GW["API Gateway"]
  end
  subgraph Internal["Jaringan internal"]
    S1["Katalog service"]
    S2["Peminjaman service"]
    IdP["Identity provider"]
    C[("Cache")]
    DB[("Database")]
    Q[["Message queue"]]
    WK["Worker notifikasi"]
  end
  W --> CDN
  A --> CDN
  CDN --> LB --> GW
  GW --> S1
  GW --> S2
  GW -.validasi token.-> IdP
  S1 --> C
  S1 --> DB
  S2 --> DB
  S2 --> Q --> WK
```

Sebelum membahas tiap komponen, pegang satu prinsip: **setiap komponen hanya
mengetahui sebagian konteks.** CDN tahu URL dan header; gateway tahu identitas pemanggil
secara umum; hanya **backend** yang tahu aturan bisnis seperti "pinjaman ini milik
anggota A-1029". Karena itu, kontrol yang membutuhkan konteks bisnis harus berada di
backend.

## CDN (Content Delivery Network)

**Apa itu:** jaringan server yang tersebar di banyak lokasi untuk menyimpan salinan
(cache) konten dan melayani pengguna dari lokasi terdekat.

**Mengapa diperlukan:** mempercepat akses, mengurangi beban server asal (*origin
server*), dan menyerap lonjakan trafik.

**Cara kerja:** CDN menerima request lebih dulu. Bila response yang cocok ada di cache
dan masih segar, CDN langsung menjawab; bila tidak, CDN meneruskan ke server asal, lalu
menyimpan response sesuai aturan caching (`Cache-Control`, `Vary`, dan konfigurasi CDN).

**Risiko salah konfigurasi:** response yang berisi data pribadi ikut tersimpan di cache
bersama lalu disajikan ke pengguna lain. Ini dapat terjadi ketika server lupa
mengirim `Cache-Control: private` atau `no-store` untuk response yang bergantung pada
identitas pengguna, atau ketika aturan CDN memaksa caching untuk path tertentu tanpa
memperhatikan header `Authorization`/cookie.

**Implementasi aman:** tandai response terautentikasi dengan `Cache-Control: no-store`
atau `private`; batasi caching di CDN hanya untuk konten yang benar-benar publik
(gambar sampul buku, berkas statis); pastikan *cache key* mempertimbangkan variasi
yang relevan. Detail header ada di
[Cache-Control](../../http-reference/caching-headers/cache-control.md).

## WAF (Web Application Firewall)

**Apa itu:** penyaring yang memeriksa request HTTP berdasarkan aturan, misalnya pola
input yang mencurigakan atau sumber yang dikenal berbahaya.

**Mengapa diperlukan:** memberi lapisan pertahanan tambahan dan waktu untuk memperbaiki
kode ketika ada kerentanan yang diketahui.

**Keterbatasan penting:** WAF menilai **bentuk** request, bukan **makna bisnisnya**.
Request `GET /v1/loans/7f3c…` oleh anggota yang bukan pemiliknya terlihat sama
normalnya dengan request oleh pemiliknya. WAF tidak dapat mencegah masalah otorisasi
seperti API1, API3, atau API5, dan tidak memahami penyalahgunaan alur bisnis (API6).

**Implementasi aman:** perlakukan WAF sebagai lapisan tambahan, bukan pengganti
validasi dan otorisasi; pantau aturan yang menghasilkan *false positive* agar tidak
dinonaktifkan secara permanen tanpa evaluasi.

## Load balancer

**Apa itu:** komponen yang membagi request ke beberapa instance server.

**Mengapa diperlukan:** ketersediaan (bila satu instance mati, yang lain melayani) dan
skalabilitas.

**Cara kerja:** load balancer memilih instance berdasarkan algoritma (bergiliran,
koneksi paling sedikit, dll.) dan **health check** berkala. Load balancer sering juga
menjadi titik **terminasi TLS**: koneksi HTTPS dari internet berakhir di sini, lalu
diteruskan ke instance.

**Pertimbangan keamanan:** setelah terminasi TLS, apakah lalu lintas ke backend masih
terenkripsi? Di jaringan yang tidak sepenuhnya tepercaya (cloud bersama, banyak tim),
praktik yang dianjurkan adalah mengenkripsi juga lalu lintas internal, misalnya dengan
TLS atau mutual TLS antarlayanan.

## Reverse proxy

**Apa itu:** server yang berdiri di depan backend dan meneruskan request atas nama
client. Load balancer dan API gateway pada dasarnya adalah reverse proxy dengan fungsi
tambahan.

**Mengapa diperlukan:** menyembunyikan topologi internal, menerapkan kebijakan umum
(ukuran request maksimum, timeout, kompresi), dan menyatukan banyak layanan di satu
domain.

**Konsep kunci — header penerusan.** Karena backend menerima koneksi dari proxy, ia tidak
lagi melihat alamat IP client asli. Proxy menambahkan header seperti `Forwarded`
(RFC 7239) atau `X-Forwarded-For` berisi informasi client. Masalahnya, **client juga bisa
mengirim header dengan nama yang sama.** Bila backend memercayai header tersebut dari
sumber mana pun, nilai IP yang tercatat bisa palsu — yang berdampak pada pembatasan laju
berbasis IP, log audit, dan aturan akses berbasis lokasi.

**Implementasi aman:** konfigurasikan backend agar hanya memercayai header penerusan
dari alamat proxy yang dikenal; proxy pertama di tepi jaringan sebaiknya menimpa (bukan
menambahkan) nilai yang dikirim client.

## API gateway

**Apa itu:** reverse proxy khusus API yang menjadi pintu masuk tunggal ke banyak
layanan backend.

**Fungsi yang umum:**

- Routing: `/v1/books/*` ke katalog service, `/v1/loans/*` ke peminjaman service.
- Validasi token dasar (tanda tangan, masa berlaku, audience).
- Rate limiting dan kuota per client.
- Batas ukuran request dan timeout.
- Validasi skema terhadap kontrak OpenAPI (bila dikonfigurasi).
- Pencatatan terpusat dan *correlation ID*.

**Yang tidak dapat dilakukan gateway:** memutuskan apakah anggota A boleh melihat
pinjaman tertentu. Gateway tahu **siapa** pemanggilnya, tetapi tidak tahu **milik
siapa** objek yang diminta tanpa bertanya ke backend. Otorisasi tingkat objek dan
properti tetap tanggung jawab backend.

**Risiko salah konfigurasi:** rute yang tidak terdaftar di gateway tetapi tetap dapat
dijangkau langsung (melewati gateway); kebijakan berbeda antara versi API lama dan baru;
endpoint internal ikut terekspos. Ketiganya berkaitan dengan
[API8](../07-owasp-api-security/API8-security-misconfiguration.md) dan
[API9](../07-owasp-api-security/API9-improper-inventory-management.md).

## Application server, framework, dan middleware

**Apa itu:** program yang menjalankan kode backend Anda (misalnya aplikasi berbasis
framework web). Di dalamnya, request diproses oleh rangkaian **middleware** sebelum
sampai ke *handler* endpoint.

```mermaid
flowchart LR
  R["Request masuk"] --> M1["Parsing &<br/>batas ukuran body"]
  M1 --> M2["Correlation ID<br/>& logging"]
  M2 --> M3["Autentikasi<br/>(verifikasi token/sesi)"]
  M3 --> M4["Rate limit<br/>per pengguna"]
  M4 --> M5["Validasi input<br/>(skema)"]
  M5 --> H["Handler endpoint<br/>+ otorisasi objek"]
  H --> E["Error handler<br/>terpusat"]
```

**Mengapa urutan penting:** autentikasi harus terjadi sebelum logika yang membutuhkan
identitas; batas ukuran body harus diterapkan sebelum body diproses penuh; error handler
terpusat memastikan tidak ada *stack trace* yang lolos ke response.

**Risiko:** endpoint baru yang lupa didaftarkan ke middleware autentikasi; middleware
yang dipasang per rute sehingga mudah terlewat. Pola yang lebih aman adalah **deny by
default**: semua rute wajib terautentikasi kecuali secara eksplisit ditandai publik.

## Cache aplikasi

**Apa itu:** penyimpanan cepat (sering *in-memory*) untuk data yang sering dibaca,
seperti detail buku populer atau hasil perhitungan.

**Risiko:** kunci cache yang tidak memuat identitas pengguna dapat membuat data satu
pengguna tersaji ke pengguna lain; server cache yang terekspos tanpa autentikasi dapat
dibaca atau diubah dari luar.

**Implementasi aman:** sertakan konteks otorisasi dalam kunci cache untuk data
per-pengguna; tempatkan server cache hanya di jaringan internal dan aktifkan
autentikasinya.

## Database

**Apa itu:** penyimpanan data permanen.

**Tanggung jawab keamanan:** akun database aplikasi hanya diberi hak yang diperlukan
(*least privilege* — misalnya katalog service tidak perlu hak menulis tabel transaksi);
query memakai parameter (*parameterized query*), bukan menggabungkan string; data
sensitif dienkripsi; database tidak dapat diakses dari internet.

**Hubungan dengan otorisasi:** query sebaiknya menyertakan kondisi pemilik
(`WHERE member_id = ?`) yang nilainya berasal dari identitas terverifikasi — bukan dari
parameter yang dikirim client.

## Message queue dan worker

**Apa itu:** antrean pesan untuk pekerjaan asinkron. Contoh: setelah peminjaman dibuat,
peminjaman service menaruh pesan "kirim notifikasi jatuh tempo" ke antrean; worker
notifikasi memprosesnya kemudian.

**Mengapa diperlukan:** memisahkan pekerjaan lambat dari request pengguna dan meredam
lonjakan beban.

**Pertimbangan keamanan:** pesan di antrean juga merupakan **input**. Worker harus
memvalidasi pesan (skema, ukuran) dan tidak boleh berasumsi pesan pasti berasal dari
layanan yang benar. Akses publish/consume ke antrean dibatasi per layanan.

## Identity provider (IdP)

**Apa itu:** layanan yang mengelola akun, login, MFA, dan penerbitan token (misalnya
server otorisasi OAuth 2.0 / OpenID Provider).

**Mengapa dipisahkan:** kredensial pengguna dikelola di satu tempat yang diperkuat; layanan
lain cukup memverifikasi token. Detailnya ada di
[Modul 05](../05-authentication/04-oauth2-dan-openid-connect.md).

## Ringkasan perbandingan

| Komponen | Fungsi utama | Kontrol keamanan yang tepat di sini | Tidak dapat menggantikan |
|---|---|---|---|
| CDN | Cache & distribusi | Hanya cache konten publik; hormati `Cache-Control` | Otorisasi data |
| WAF | Penyaringan pola request | Aturan untuk pola berbahaya yang dikenal | Validasi & otorisasi di backend |
| Load balancer | Pembagian beban | Terminasi TLS, health check | Kontrol aplikasi apa pun |
| Reverse proxy | Penerusan & kebijakan umum | Batas ukuran, timeout, header penerusan yang benar | Logika bisnis |
| API gateway | Pintu masuk API | Validasi token dasar, rate limit, routing, skema | Otorisasi objek/properti |
| Middleware | Pipeline request di backend | Autentikasi, validasi, error handler, logging | Aturan spesifik objek di handler |
| Cache | Kecepatan baca | Kunci cache per konteks, akses internal | Database sebagai sumber kebenaran |
| Database | Penyimpanan | Least privilege, parameterized query, enkripsi | Otorisasi di aplikasi |
| Message queue | Pekerjaan asinkron | Validasi pesan, ACL per layanan | Validasi di consumer |
| Identity provider | Identitas & token | MFA, kebijakan kata sandi, penerbitan token | Otorisasi per resource |

## Siapa bertanggung jawab

- **Tim platform/infrastruktur:** CDN, WAF, load balancer, gateway, jaringan, sertifikat.
- **Tim backend:** middleware, handler, otorisasi, query database, validasi pesan.
- **Tim keamanan:** standar konfigurasi, tinjauan desain, pemantauan.
- **Bersama:** inventaris endpoint dan kesesuaian konfigurasi gateway dengan kode.

## Kesalahan pemahaman umum

- **"Sudah ada WAF, jadi kerentanan logika aman."** WAF tidak memahami kepemilikan objek
  atau aturan bisnis.
- **"Gateway sudah memvalidasi token, backend tidak perlu cek apa-apa."** Gateway
  memvalidasi token; backend tetap harus memeriksa hak atas objek dan fungsi.
- **"Layanan internal tidak perlu autentikasi."** Bila satu komponen internal
  dikompromikan, layanan tanpa autentikasi menjadi jalan pintas ke seluruh sistem.
- **"`X-Forwarded-For` adalah IP asli pengguna."** Header itu bisa diisi siapa saja
  kecuali proxy Anda menimpanya dan backend hanya memercayai proxy tersebut.
- **"CDN hanya untuk file statis, jadi aman."** Konfigurasi caching yang keliru dapat
  menyimpan response API yang berisi data pribadi.

## Poin kunci

> **Poin kunci:** Setiap intermediary menambah kemampuan dan sekaligus menambah tempat
> konfigurasi bisa salah. CDN, WAF, load balancer, proxy, dan gateway menangani kontrol
> umum (TLS, cache publik, batas laju, ukuran request, validasi token dasar). Kontrol
> yang membutuhkan konteks bisnis — terutama otorisasi objek, properti, dan alur bisnis —
> hanya dapat dilakukan dengan benar di backend.

## Pertanyaan evaluasi

1. Mengapa WAF tidak dapat mencegah seorang anggota membaca data pinjaman anggota lain?
2. Jelaskan risiko ketika backend memercayai header `X-Forwarded-For` dari sumber mana
   pun. Apa dampaknya terhadap rate limiting berbasis IP?
3. Response `GET /v1/members/me` ikut tersimpan di CDN. Apa akibatnya, dan header apa
   yang seharusnya dikirim server?
4. Pada pipeline middleware, mengapa batas ukuran body sebaiknya diterapkan sebelum
   parsing penuh?
5. Tim Anda ingin memindahkan semua pemeriksaan otorisasi ke API gateway agar "kode
   backend lebih bersih". Apa yang akan Anda sampaikan?

## Referensi

- RFC 9110 — HTTP Semantics, §3.7 *Intermediaries* dan §3.8 *Caches*: https://www.rfc-editor.org/rfc/rfc9110.html#section-3.7
- RFC 9111 — HTTP Caching: https://www.rfc-editor.org/rfc/rfc9111.html
- RFC 7239 — Forwarded HTTP Extension: https://www.rfc-editor.org/rfc/rfc7239.html
- OWASP Microservices Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Microservices_Security_Cheat_Sheet.html
- OWASP REST Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
- OWASP API Security Top 10 (2023) — API8 Security Misconfiguration: https://api-security.owasp.org/editions/2023/en/0xa8-security-misconfiguration
- OWASP ASVS 5.0.0 — V13 Configuration: https://github.com/OWASP/ASVS

Terakhir diverifikasi: 2026-12-23.
