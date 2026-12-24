---
description: "API7:2023 — Server Side Request Forgery (SSRF): mengapa fitur yang mengambil resource dari URL pemberian client berbahaya, posisi jaringan server sebagai akar masalah, desain defensif (allow-list, validasi alamat hasil resolusi, tanpa redirect, isolasi jaringan), studi kasus fiktif webhook DompetKu, desain HTTP dan error, logging, pencegahan, dan mitigasi."
related:
  - owasp-top10/A10-ssrf.md
  - http-reference/response-headers/location.md
  - http-reference/content-types/content-type.md
---

# API7:2023 — Server Side Request Forgery

Banyak fitur API membuat server mengambil sesuatu dari URL yang diberikan client: mengirim webhook ke
alamat merchant, mengimpor gambar dari tautan, membuat pratinjau tautan, atau mengambil metadata
penyedia identitas. Masalahnya, server berada di **posisi jaringan** yang berbeda dari client. Server
dapat menjangkau layanan internal, basis data, dan layanan metadata cloud yang tidak dapat dijangkau
dari internet. Server Side Request Forgery (SSRF) terjadi ketika posisi istimewa itu dapat diarahkan
oleh input client.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menjelaskan mekanisme SSRF dan
> mengapa posisi jaringan server menjadi akar dampaknya, (2) mengenali fitur yang secara alami
> membutuhkan pengambilan URL, (3) merancang validasi defensif yang sesuai rekomendasi OWASP,
> (4) merancang isolasi jaringan untuk komponen pengambil resource, serta (5) menyusun respons, logging,
> dan mitigasi berlapis.

> **Prasyarat:** [Dari domain ke koneksi aman](../01-fundamentals/02-dari-domain-ke-koneksi-aman.md),
> [WebSocket, webhook, dan SSE](../02-api-architecture/03-websocket-webhook-sse.md), dan
> [Redirect, caching, dan pagination](../04-http-response/02-redirect-caching-dan-pagination.md).

> **Batas cakupan:** Artikel ini sepenuhnya defensif. Artikel ini tidak memuat payload, variasi
> penulisan alamat, teknik melewati validasi, maupun cara menemukan SSRF pada sistem nyata. Contoh
> memakai sistem fiktif dan alamat dokumentasi.

## 1. Definisi

OWASP menulis: *"Server-Side Request Forgery (SSRF) flaws occur when an API is fetching a remote resource
without validating the user-supplied URL."*

> **Definisi:** Server Side Request Forgery (SSRF) adalah kondisi ketika API membuat request keluar ke
> tujuan yang ditentukan, sebagian atau seluruhnya, oleh input client tanpa validasi yang memadai.
> Akibatnya, server dapat dipaksa menghubungi tujuan yang tidak dimaksudkan, termasuk layanan internal
> yang tidak dapat dijangkau client secara langsung.

| Faktor | Nilai |
|---|---|
| Exploitability | Easy |
| Weakness Prevalence | Common |
| Weakness Detectability | Easy |
| Technical Impact | Moderate |
| Business Impact | Business Specific |

Menurut OWASP, dampaknya dapat berupa *"internal services enumeration (e.g. port scanning), information
disclosure, bypassing firewalls"*, dan dampak lain yang bergantung pada apa yang dapat dijangkau server.
CWE yang dirujuk: **CWE-918** (Server-Side Request Forgery).

## 2. Konsep dasar

### Fitur yang secara alami mengambil URL

OWASP menyebut fitur yang membuat SSRF lebih sering muncul: webhook, pengambilan berkas dari URL, SSO
kustom, dan pratinjau URL.

| Fitur | Contoh pada sistem fiktif | Siapa yang menentukan tujuan |
|---|---|---|
| Webhook | DompetKu mengirim notifikasi pembayaran ke URL merchant | Merchant |
| Impor dari URL | Pustakawan mengimpor sampul buku dari tautan | Pustakawan |
| Pratinjau tautan | Ulasan buku menampilkan pratinjau tautan yang ditempel | Penulis ulasan |
| Metadata identitas | Mengambil konfigurasi OIDC atau JWKS dari URL | Konfigurasi, atau berbahaya bila dari input (lihat catatan `jku` di [JSON Web Token](../05-authentication/03-json-web-token.md)) |

### Mengapa posisi jaringan menentukan dampak

```mermaid
flowchart LR
  C["Client di internet"] -->|"hanya dapat menjangkau"| API["API publik"]
  subgraph DALAM["Jaringan internal penyedia"]
    API --> FETCH["Komponen pengambil URL"]
    FETCH -.->|"dapat menjangkau"| INT["Layanan internal<br/>tanpa autentikasi"]
    FETCH -.->|"dapat menjangkau"| META["Layanan metadata cloud"]
    FETCH -.->|"dapat menjangkau"| ADM["Panel admin internal"]
  end
  FETCH --> EXT["Tujuan sah di internet"]
```

Client tidak dapat menghubungi layanan internal secara langsung. Namun bila komponen pengambil URL
menerima tujuan apa pun, client dapat "meminjam" posisi jaringan server. Dampaknya bergantung pada
**apa saja yang dapat dijangkau dari server**. Itulah sebabnya OWASP menyebut bahwa praktik modern,
seperti cloud, Kubernetes, dan Docker, membuat SSRF *lebih berbahaya*. Lingkungan tersebut mengekspos
kanal manajemen dan kontrol melalui HTTP di path yang mudah diprediksi.

### SSRF dengan dan tanpa response

| Varian | Ciri | Mengapa tetap berbahaya |
|---|---|---|
| Response dikembalikan ke client | Isi resource yang diambil ditampilkan | Data internal langsung terbaca |
| Response tidak dikembalikan (*blind*) | Client hanya melihat berhasil atau gagal, atau perbedaan waktu | Request ke layanan internal tetap terjadi dan dapat mengubah state; perbedaan waktu dapat mengungkap topologi |

## 3. Mengapa risiko tersebut dapat terjadi

1. **Kebutuhan bisnis yang sah.** Webhook dan impor URL memang memerlukan pengambilan ke tujuan yang
   ditentukan pengguna.
2. **Validasi URL itu sulit.** Pengurai (*parser*) URL yang berbeda dapat menafsirkan string yang sama
   secara berbeda. OWASP menyarankan *"a well-tested and maintained URL parser"*.
3. **Nama domain bukan alamat.** Hostname yang tampak aman dapat di-*resolve* ke alamat internal, dan
   hasil resolusi dapat berubah antara waktu validasi dan waktu koneksi.
4. **Pengaturan bawaan HTTP client.** Banyak pustaka mengikuti redirect secara otomatis dan tidak
   memiliki *timeout* yang ketat.
5. **Lalu lintas keluar tidak dibatasi.** Firewall sering hanya mengatur lalu lintas masuk. OWASP
   mencatat bahwa lalu lintas keluar lebih sulit dibatasi, dan risiko SSRF *"can not always be completely
   eliminated"*.
6. **Layanan internal tanpa autentikasi.** Asumsi "hanya dapat diakses dari dalam" membuat layanan
   internal percaya pada request apa pun yang datang dari jaringan internal.

## 4. Akar permasalahan

SSRF adalah hasil pertemuan tiga kondisi:

| Kondisi | Wujud | Kontrol yang memutusnya |
|---|---|---|
| Tujuan ditentukan input | URL penuh diterima dari client | Allow-list tujuan, atau server membangun URL sendiri dari pilihan yang terbatas |
| Posisi jaringan istimewa | Komponen pengambil berada di jaringan yang menjangkau aset internal | Isolasi jaringan dan pembatasan lalu lintas keluar |
| Aset internal yang percaya buta | Layanan internal tanpa autentikasi; layanan metadata tanpa proteksi tambahan | Autentikasi antarlayanan; proteksi metadata cloud (mis. IMDSv2 di AWS) |

Memutus **salah satu** kondisi sudah mengurangi risiko secara besar. Pertahanan yang baik memutus
ketiganya.

## 5. Komponen arsitektur yang bertanggung jawab

| Komponen | Tanggung jawab |
|---|---|
| Endpoint fitur dan validator | Menerima tujuan dalam bentuk paling sempit; validasi sintaks dengan satu parser |
| Resolver dan pemeriksa alamat | Memvalidasi alamat hasil resolusi terhadap jaringan yang diizinkan |
| HTTP client keluar | Koneksi ke alamat yang sudah divalidasi, redirect dimatikan, *timeout* dan batas ukuran |
| Proxy keluar (*egress proxy*) dan firewall | Menegakkan kebijakan tujuan di tingkat jaringan |
| Segmentasi jaringan | Komponen pengambil ditempatkan di zona tanpa akses ke aset internal |
| Konfigurasi cloud | Proteksi layanan metadata; peran IAM dengan hak minimum |
| Pengolah response | Tidak meneruskan response mentah ke client |

## 6. Analogi sederhana

> **Analogi:** Seorang tamu datang ke resepsionis kantor dan berkata, "Tolong antarkan amplop ini ke
> alamat yang tertulis." Kurir kantor punya kartu akses ke semua ruangan, termasuk ruang arsip dan ruang
> brankas yang tidak boleh dimasuki tamu. Bila resepsionis menyerahkan amplop ke kurir tanpa memeriksa
> alamatnya, tamu dapat menulis "Ruang Brankas, Lantai 3" dan kurir akan mengantarkannya, bahkan membawa
> pulang balasannya. Resepsionis yang baik hanya menerima alamat **di luar gedung**, dari daftar kota
> yang dilayani. Kurir untuk pengiriman luar pun tidak dibekali kartu akses ruangan dalam.

## 7. Studi kasus konseptual fiktif

**Konteks.** DompetKu membuka fitur webhook untuk merchant. Merchant mendaftarkan URL penerima, dan
DompetKu mengirim notifikasi `payment.succeeded`. Ada juga tombol "Uji webhook" yang, pada rancangan
awal, menampilkan response mentah dari URL merchant di dasbor. Rancangan ini mirip skenario kedua OWASP,
yaitu fitur uji webhook yang dapat diarahkan ke layanan internal.

Tim keamanan meninjau rancangan sebelum rilis:

| No. | Masalah rancangan awal | Keputusan |
|---|---|---|
| 1 | Pengiriman webhook dilakukan dari layanan pembayaran, yang menjangkau basis data dan layanan internal | Layanan *webhook-dispatcher* terpisah, ditempatkan di zona jaringan yang hanya boleh keluar ke internet melalui *egress proxy* |
| 2 | URL apa pun diterima, termasuk skema dan port apa pun | Hanya `https`, hanya port 443, host harus nama domain publik |
| 3 | Validasi hanya terhadap string URL | Alamat hasil resolusi divalidasi (harus publik); koneksi dibuat ke alamat yang sudah divalidasi |
| 4 | HTTP client mengikuti redirect | Redirect dimatikan; response `3xx` dicatat sebagai gagal |
| 5 | "Uji webhook" menampilkan response mentah | Hanya kategori hasil yang ditampilkan ("berhasil 2xx", "gagal: bukan 2xx", "gagal: batas waktu") |
| 6 | Uji webhook sinkron, sehingga waktu respons bervariasi sesuai tujuan | Uji dijalankan asinkron; API langsung menjawab `202` |
| 7 | Siapa pun dapat mendaftarkan URL milik pihak lain | Verifikasi kepemilikan endpoint: DompetKu mengirim tantangan acak yang harus dijawab endpoint merchant sebelum webhook diaktifkan |

Di Perpustakaan Nusantara, fitur "impor sampul dari URL" diganti dengan dua pilihan yang lebih sempit.
Pertama, unggah berkas langsung. Kedua, memilih dari penyedia katalog yang ada di *allow-list*. Untuk
pilihan kedua, client mengirim **ISBN**, bukan URL, lalu server membangun URL ke penyedia tersebut
sendiri. Inilah pola *"Match the host against an allowlist, and build the request yourself"* dari SSRF
Prevention Cheat Sheet.

Alur validasi pengiriman webhook setelah perbaikan:

```mermaid
flowchart TD
  U["URL webhook terdaftar"] --> P["Urai dengan satu parser terpelihara"]
  P --> S{"Skema https dan port 443?"}
  S -- "tidak" --> X["Tolak"]
  S -- "ya" --> R["Resolve hostname"]
  R --> A{"Semua alamat hasil resolusi<br/>termasuk jaringan publik?"}
  A -- "tidak" --> X
  A -- "ya" --> C["Hubungkan ke alamat yang sudah divalidasi<br/>(Host, SNI, dan verifikasi sertifikat tetap memakai hostname)"]
  C --> L["Redirect dimatikan, timeout 5 detik,<br/>batas ukuran response"]
  L --> O["Simpan kategori hasil saja,<br/>bukan isi response"]
```

## 8. Dampak terhadap kerahasiaan data

Server dapat dipaksa membaca data dari layanan internal, berkas konfigurasi yang disajikan lewat HTTP,
atau layanan metadata cloud. Skenario kedua OWASP menggambarkan kebocoran **kredensial** dari layanan
metadata. Kredensial semacam itu dapat membuka akses yang jauh lebih luas dari fitur awalnya. Pada
varian *blind*, perbedaan waktu atau pesan error masih dapat mengungkap topologi jaringan internal.

## 9. Dampak terhadap integritas data

Bila layanan internal menerima request yang mengubah state tanpa autentikasi, SSRF dapat memicu
perubahan, misalnya melalui endpoint administratif internal atau API manajemen. Karena request datang
dari server yang sah, perubahan semacam ini sering tercatat seolah-olah aktivitas normal.

## 10. Dampak terhadap ketersediaan layanan

- Komponen pengambil dapat diarahkan ke resource yang sangat besar atau sangat lambat, sehingga sumber
  dayanya habis. Ini beririsan dengan [API4:2023](API4-unrestricted-resource-consumption.md).
- Request ke layanan internal yang rapuh dapat mengganggu layanan tersebut.
- Server dapat dipakai untuk mengirim lalu lintas ke pihak ketiga, yang merusak reputasi dan dapat
  berujung pada pemblokiran alamat server.

## 11. Tanggung jawab backend

- **Hindari menerima URL penuh** bila memungkinkan. SSRF Prevention Cheat Sheet: *"Do not accept complete
  URLs from the user because URL are difficult to validate"*. Terima pengenal (ISBN, ID penyedia), lalu
  bangun URL sendiri.
- Bila tujuan diketahui sebelumnya, gunakan **allow-list** dan bandingkan hostname secara persis. Cheat
  sheet meminta *"compare them for exact equality; do not use substring or suffix matching"*.
- **Validasi alamat hasil resolusi**, bukan hanya string. Cheat sheet mengingatkan *"Domain allowlisting
  alone does not prevent DNS rebinding"*, sehingga alamat tujuan harus divalidasi terhadap jaringan yang
  diizinkan.
- **Hubungkan ke alamat yang sudah divalidasi** sambil tetap memakai hostname asli untuk header `Host`,
  SNI, dan verifikasi sertifikat. Jangan melakukan resolusi kedua yang tidak diperiksa.
- Bila tujuan tidak dapat diketahui sebelumnya, seperti pada webhook, tolak alamat yang bukan publik
  (*loopback*, *link-local*, privat, *multicast*) dan perkuat dengan kontrol jaringan.
- **Matikan pengikutan redirect** di HTTP client.
- **Jangan mengirim response mentah** ke client.
- Terapkan **timeout, batas ukuran, dan allow-list media type** untuk response yang diambil.

## 12. Tanggung jawab frontend

- Validasi di frontend hanya untuk pengalaman pengguna, misalnya memberi tahu bahwa URL harus `https`.
  Validasi keamanannya ada di server.
- Untuk fitur seperti sampul buku, tawarkan **unggah berkas langsung** sebagai pilihan utama, sehingga
  server tidak perlu mengambil URL sama sekali.
- Pertimbangkan apakah pratinjau tautan benar-benar perlu dibuat di server. Bila dibuat di client,
  risiko SSRF di server hilang, tetapi muncul pertimbangan privasi: perangkat pengguna menghubungi situs
  pihak ketiga secara langsung.

## 13. Tanggung jawab Android client

- Kirim pengenal, bukan URL, bila fitur memungkinkan, misalnya memindai ISBN untuk mengimpor data buku.
- Untuk unggahan, kirim berkasnya langsung, dengan batas ukuran dan tipe yang sesuai kebijakan server.
- Pastikan build rilis tidak memuat nama host internal atau staging. Informasi itu berguna bagi pihak
  yang ingin memahami jaringan internal (lihat [API9:2023](API9-improper-inventory-management.md)).
- Aplikasi tidak dapat mencegah SSRF di server. Tanggung jawab aplikasi terbatas pada tidak memperluas
  permukaan input yang tidak perlu.

## 14. Desain komunikasi HTTP yang aman

| Prinsip | Wujud |
|---|---|
| Input sempit | `{"provider": "katalog-nasional", "isbn": "9786020000001"}` alih-alih URL bebas |
| Verifikasi kepemilikan tujuan | Webhook baru berstatus "menunggu verifikasi" sampai tantangan dijawab |
| Proses keluar asinkron | API menjawab `202`; hasil diperiksa kemudian, sehingga waktu respons tidak bergantung pada tujuan |
| Request keluar terkendali | Tanpa redirect, *timeout*, batas ukuran, allow-list media type |

Contoh statis pendaftaran webhook DompetKu:

```http
POST /v1/merchants/MRC-0042/webhooks HTTP/1.1
Host: api.dompetku.example
Authorization: Bearer <token-akses-merchant-MRC-0042>
Content-Type: application/json

{"url": "https://toko-buku-sejahtera.example/dompetku/notifikasi", "events": ["payment.succeeded"]}
```

```http
HTTP/1.1 202 Accepted
Content-Type: application/json
Cache-Control: no-store

{"webhookId": "WH-2207", "status": "menunggu-verifikasi", "detail": "Tantangan verifikasi telah dikirim ke URL tersebut."}
```

Contoh statis penolakan URL yang tidak memenuhi kebijakan:

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://dompetku.example/problems/url-webhook-tidak-diterima", "title": "URL webhook tidak dapat diterima", "status": 422, "detail": "Gunakan URL HTTPS publik pada port 443. Lihat dokumentasi webhook."}
```

Pesan penolakan menyatakan **kebijakan yang terdokumentasi**, tetapi tidak menyebutkan pemeriksaan mana
yang gagal atau ke alamat mana hostname di-*resolve*.

## 15. Penanganan error yang sesuai

- **Seragamkan error.** Jangan membedakan "koneksi ditolak", "host tidak ditemukan", dan "batas waktu"
  dalam pesan ke client. Perbedaan seperti itu mengungkap kondisi jaringan internal.
- **Jangan menyertakan isi response** dari tujuan, termasuk pesan error-nya.
- **Pisahkan waktu respons API dari waktu request keluar** dengan pemrosesan asinkron.
- Bila API Anda bertindak sebagai perantara dan tujuan gagal, gunakan status yang konsisten, misalnya
  `502` atau `504`, tanpa detail dari tujuan.

> **Penting:** Status code saja tidak dapat dipakai untuk menyimpulkan ada atau tidaknya SSRF. Respons
> `502` atau `504` adalah kejadian normal saat tujuan sedang bermasalah. Respons `200` dengan validasi
> yang lolos juga tidak membuktikan keamanan, karena keamanan bergantung pada apa yang dapat dijangkau
> komponen pengambil dari posisi jaringannya.

## 16. Header yang relevan apabila memang berlaku

Tidak ada header pada request masuk yang dapat mencegah SSRF. Header yang relevan justru berada pada
**request dan response keluar** yang dibuat server:

| Header | Peran dalam desain defensif |
|---|---|
| `Location` (pada response tujuan) | Tidak diikuti secara otomatis; response `3xx` dicatat dan diperlakukan sebagai gagal. OWASP: *"Disable HTTP redirections."* |
| `Content-Type` (pada response tujuan) | Dibandingkan dengan allow-list media type, misalnya hanya `image/jpeg` dan `image/png` untuk sampul |
| `Content-Length` (pada response tujuan) | Dipakai untuk menolak lebih awal; batas ukuran tetap ditegakkan saat membaca body |
| `Host` (pada request keluar) | Tetap berisi hostname asli ketika koneksi dibuat ke alamat yang sudah divalidasi |

Lihat [Location](../../http-reference/response-headers/location.md) dan
[Content-Type](../../http-reference/content-types/content-type.md).

## 17. Logging dan monitoring defensif

Catat **setiap keputusan** komponen pengambil, bukan isi yang diambil. Logging Vocabulary Cheat Sheet
tidak mendefinisikan event khusus SSRF. Contoh berikut memakai nama event kustom yang mengikuti gaya
penamaan cheat sheet tersebut:

```json
{
  "datetime": "2026-12-24T08:30:12+07:00",
  "appid": "dompetku.webhook-dispatcher",
  "event": "outbound_request_blocked:MRC-0042,WH-2207",
  "level": "WARN",
  "description": "Hostname webhook di-resolve ke alamat non-publik; pengiriman dibatalkan",
  "host": "toko-buku-sejahtera.example",
  "resolved_category": "non-publik",
  "feature": "webhook"
}
```

- Catat hostname, kategori alamat hasil resolusi, fitur, dan pemilik konfigurasi.
- Jangan mencatat isi response, kredensial, atau token yang mungkin terbawa.
- Pantau penolakan berulang dari merchant atau pengguna yang sama, perubahan hasil resolusi untuk
  domain yang sebelumnya valid, dan lalu lintas keluar yang ditolak oleh *egress proxy*.

## 18. Pencegahan

Rekomendasi OWASP untuk API7:2023, ditulis ulang:

1. **Isolasi mekanisme pengambil resource** di jaringan. Fitur ini biasanya ditujukan untuk mengambil
   resource jarak jauh, bukan resource internal.
2. **Gunakan allow-list** bila memungkinkan, untuk origin jarak jauh yang diharapkan pengguna, skema URL
   dan port, serta media type yang diterima.
3. **Matikan redirect HTTP.**
4. **Gunakan parser URL yang teruji dan terpelihara** untuk menghindari inkonsistensi penguraian.
5. **Validasi dan sanitasi semua input** dari client.
6. **Jangan mengirim response mentah** ke client.

Dari SSRF Prevention Cheat Sheet: lakukan perbandingan hostname yang persis, validasi alamat hasil
resolusi, hubungkan ke alamat yang sudah divalidasi, dan bangun request sendiri dari pilihan yang
terbatas.

## 19. Mitigasi

- **Batasi lalu lintas keluar di tingkat jaringan.** Segmentasi jaringan *"is highly recommended in
  order to block illegitimate calls directly at network level itself"*, menurut SSRF Prevention Cheat
  Sheet.
- **Proteksi layanan metadata cloud.** Untuk AWS, cheat sheet menyebut IMDSv2 sebagai *"an additional
  defense-in-depth mechanism"* dan menyarankan menonaktifkan IMDSv1.
- **Hak minimum untuk identitas komputasi.** Kredensial yang dimiliki komponen pengambil harus seminimal
  mungkin, atau tidak ada sama sekali.
- **Autentikasi di layanan internal.** Jangan mengandalkan "hanya dapat diakses dari dalam".
- **Deny-list hanya sebagai upaya terakhir.** Cheat sheet menegaskan *"Deny-lists are bypass-prone.
  Prefer allow-lists."*
- **Pemantauan dan respons:** peringatan atas penolakan *egress*, serta kemampuan menonaktifkan fitur
  pengambil dengan cepat.

## 20. Kesalahan pemahaman yang umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Validasi string URL sudah cukup." | Hostname dapat di-*resolve* ke alamat internal; alamat hasil resolusi harus divalidasi. |
| "Cukup blokir daftar alamat internal." | Deny-list rawan dilewati. Utamakan allow-list dan kontrol jaringan. |
| "Response tidak ditampilkan, jadi aman." | Varian *blind* tetap membuat request internal terjadi dan dapat mengungkap informasi lewat waktu respons. |
| "Memakai HTTPS mencegah SSRF." | HTTPS melindungi kanal, bukan pilihan tujuan. |
| "SSRF hanya masalah di cloud." | Setiap server dengan akses ke aset internal terdampak; cloud hanya memperbesar dampaknya. |
| "Redirect dari situs tepercaya aman diikuti." | Redirect dapat menuju ke mana saja. Matikan pengikutan otomatis. |

## 21. Ringkasan

SSRF terjadi ketika input client dapat menentukan tujuan request keluar yang dibuat server. Dampaknya
berasal dari posisi jaringan server yang istimewa. Pertahanan yang kuat memutus tiga kondisi sekaligus:
tujuan dibatasi (allow-list, input sempit, validasi alamat hasil resolusi), posisi jaringan dibatasi
(isolasi dan kontrol *egress*), dan aset internal tidak percaya buta (autentikasi dan proteksi
metadata).

> **Poin kunci:**
> - Terima pengenal, bukan URL; bila harus URL, gunakan allow-list dan perbandingan persis.
> - Validasi alamat hasil resolusi dan hubungkan ke alamat itu; jangan *resolve* ulang tanpa pemeriksaan.
> - Matikan redirect, batasi waktu dan ukuran, dan jangan kembalikan response mentah.
> - Isolasi komponen pengambil di jaringan dan batasi lalu lintas keluar.
> - Risiko SSRF tidak selalu dapat dihilangkan sepenuhnya, sehingga pertahanan harus berlapis.

## 22. Pertanyaan evaluasi

1. Jelaskan mengapa dampak SSRF ditentukan oleh posisi jaringan server, bukan oleh fitur yang
   dieksploitasi.
2. Mengapa memvalidasi string URL tidak cukup, dan apa yang direkomendasikan SSRF Prevention Cheat Sheet
   sebagai gantinya?
3. Rancang ulang fitur "pratinjau tautan" pada ulasan buku. Bandingkan pembuatan pratinjau di server
   dan di client dari sisi keamanan dan privasi.
4. Mengapa fitur "uji webhook" sebaiknya dijalankan asinkron dan hanya menampilkan kategori hasil?
5. Sebutkan tiga kondisi yang bertemu dalam SSRF dan satu kontrol untuk memutus masing-masing.
6. Mengapa redirect harus dimatikan pada HTTP client yang mengambil URL dari pengguna?

## 23. Referensi resmi

- OWASP API Security Top 10 2023 — API7:2023 Server Side Request Forgery: https://api-security.owasp.org/editions/2023/en/0xa7-server-side-request-forgery/
- OWASP Server-Side Request Forgery Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html
- OWASP Server Side Request Forgery (deskripsi serangan): https://owasp.org/www-community/attacks/Server_Side_Request_Forgery
- CWE-918: Server-Side Request Forgery (SSRF): https://cwe.mitre.org/data/definitions/918.html
- Snyk — URL confusion vulnerabilities in the wild (dirujuk halaman OWASP API7:2023): https://snyk.io/blog/url-confusion-vulnerabilities/
- OWASP Logging Vocabulary Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html
- RFC 9110 §10.2.2 — Location: https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.2

Terakhir diverifikasi: 2026-12-24.
