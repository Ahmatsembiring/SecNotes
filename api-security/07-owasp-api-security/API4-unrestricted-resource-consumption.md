---
description: "API4:2023 — Unrestricted Resource Consumption: delapan jenis batas sumber daya menurut OWASP, perbedaan rate limit, kuota, batas sumber daya, dan batas biaya, studi kasus fiktif Perpustakaan Nusantara (ekspor, OTP SMS, unggah sampul), desain HTTP 202/413/429/503, logging, pencegahan, dan mitigasi."
related:
  - owasp-top10/A04-insecure-design.md
  - http-reference/status-codes/429-too-many-requests.md
  - http-reference/status-codes/413-content-too-large.md
  - http-reference/status-codes/503-service-unavailable.md
  - http-reference/status-codes/202-accepted.md
  - http-reference/response-headers/retry-after.md
---

# API4:2023 — Unrestricted Resource Consumption

Setiap request menghabiskan sesuatu: waktu CPU, memori, bandwidth, ruang penyimpanan, dan sering kali
uang, misalnya untuk setiap SMS yang dikirim lewat penyedia pihak ketiga. API yang tidak membatasi
pemakaian sumber daya dapat dilumpuhkan, atau diam-diam menghasilkan tagihan besar, hanya dengan request
yang **sepenuhnya sah secara format**. OWASP menulis: *"Exploitation requires simple API requests."*

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menyebutkan delapan jenis
> batas sumber daya yang disebut OWASP, (2) membedakan rate limiting, kuota, batas sumber daya, dan
> batas biaya, (3) mengenali operasi mahal yang memerlukan desain khusus, (4) merancang respons HTTP
> untuk pembatasan dan pemrosesan asinkron, serta (5) menyusun kontrol pencegahan, mitigasi, dan
> pemantauan konsumsi sumber daya.

> **Prasyarat:** [Redirect, caching, dan pagination](../04-http-response/02-redirect-caching-dan-pagination.md),
> [Galeri response per kondisi](../04-http-response/04-galeri-response-per-kondisi.md), dan
> [Komponen infrastruktur API](../01-fundamentals/03-komponen-infrastruktur-api.md).

> **Batas cakupan:** Contoh dalam artikel ini statis dan memakai sistem fiktif. Artikel ini tidak memuat
> cara membebani atau menguji ketahanan sistem milik pihak lain. Uji beban hanya boleh dilakukan pada
> sistem sendiri, dengan izin, di lingkungan yang disiapkan untuk itu.

## 1. Definisi

> **Definisi:** Unrestricted Resource Consumption adalah kondisi ketika API tidak membatasi, atau
> membatasi secara tidak tepat, sumber daya yang dapat dihabiskan oleh satu client atau satu request.
> Sumber daya itu mencakup CPU, memori, bandwidth, penyimpanan, dan layanan pihak ketiga berbayar.
> Akibatnya dapat berupa penolakan layanan (DoS) atau kenaikan biaya operasional.

OWASP menyatakan bahwa sebuah API rentan bila *"at least one of the following limits is missing or set
inappropriately (e.g. too low/high)"*. Perhatikan frasa **too low/high**: batas yang terlalu longgar
tidak melindungi, sedangkan batas yang terlalu ketat merugikan pengguna sah.

| Faktor | Nilai |
|---|---|
| Exploitability | Average |
| Weakness Prevalence | Widespread |
| Weakness Detectability | Easy |
| Technical Impact | Severe |
| Business Impact | Business Specific |

CWE yang dirujuk OWASP: **CWE-770** (Allocation of Resources Without Limits or Throttling), **CWE-400**
(Uncontrolled Resource Consumption), dan **CWE-799** (Improper Control of Interaction Frequency).

## 2. Konsep dasar

### Delapan batas menurut OWASP

Kolom contoh berisi angka rancangan untuk sistem fiktif Perpustakaan Nusantara, **bukan** angka standar.
Batas yang tepat selalu bergantung pada kapasitas dan kebutuhan bisnis Anda.

| Batas (OWASP) | Makna | Contoh rancangan Perpustakaan Nusantara |
|---|---|---|
| *Execution timeouts* | Waktu maksimum pemrosesan satu request | Pencarian katalog dihentikan setelah 3 detik |
| *Maximum allocable memory* | Memori maksimum per proses atau kontainer | 512 MiB per kontainer layanan katalog |
| *Maximum number of file descriptors* | Jumlah berkas dan koneksi terbuka | Dibatasi di tingkat runtime kontainer |
| *Maximum number of processes* | Jumlah proses atau thread | Dibatasi di tingkat runtime kontainer |
| *Maximum upload file size* | Ukuran berkas unggahan | Sampul buku maksimal 5 MB |
| *Number of operations to perform in a single API client request* | Jumlah operasi dalam satu request (mis. *batching* GraphQL) | Maksimal 20 operasi per request batch |
| *Number of records per page to return in a single request-response* | Ukuran halaman | `pageSize` maksimal 100 |
| *Third-party service providers' spending limit* | Batas belanja ke penyedia berbayar | Anggaran SMS harian dengan peringatan di 70% |

### Empat jenis pembatasan yang sering tertukar

| Jenis | Yang dibatasi | Contoh |
|---|---|---|
| Rate limiting | Jumlah request per satuan waktu | 30 pencarian per menit per anggota |
| Kuota | Jumlah pemakaian dalam periode panjang | 5 ekspor PDF per hari per anggota |
| Batas sumber daya | Ukuran dan durasi per request | Unggahan 5 MB, *timeout* 3 detik, `pageSize` 100 |
| Batas biaya | Total biaya ke pihak ketiga | Anggaran SMS harian |

Keempatnya saling melengkapi. *Rate limit* yang longgar tidak membantu bila satu request saja sudah
mahal. Sebaliknya, batas ukuran tidak membantu bila request murah dikirim jutaan kali.

```mermaid
flowchart LR
  C["Client"] --> E["Edge / CDN<br/>batas koneksi, ukuran header"]
  E --> G["API gateway<br/>rate limit, kuota, ukuran body"]
  G --> S["Layanan<br/>validasi ukuran, pagination,<br/>timeout, antrean"]
  S --> R["Runtime / kontainer<br/>CPU, memori, proses, berkas"]
  S --> T["Pihak ketiga berbayar<br/>batas belanja, peringatan biaya"]
```

## 3. Mengapa risiko tersebut dapat terjadi

1. **API dirancang untuk client yang "sopan".** Asumsi bahwa client resmi selalu memakai `pageSize`
   kecil dan tidak mengirim request beruntun tidak berlaku bagi request yang dibuat di luar aplikasi.
2. **Biaya per request tidak seragam.** Satu request GraphQL dapat berisi banyak operasi atau query
   bersarang yang dalam. GraphQL Cheat Sheet mengingatkan: *"HTTP request counts alone do not account for
   expensive queries or multiple operations in one request."*
3. **Operasi mahal dijalankan sinkron.** Ekspor laporan, pembuatan PDF, atau kompresi gambar dikerjakan
   di dalam siklus request-response.
4. **Layanan berbayar tanpa batas belanja.** Setiap pemanggilan endpoint "kirim OTP" menghasilkan biaya
   SMS. Skenario OWASP pertama untuk kategori ini adalah alur lupa kata sandi berbasis SMS.
5. **Skalabilitas otomatis tanpa batas atas.** Infrastruktur yang terus menambah kapasitas dapat mengubah
   lonjakan beban menjadi lonjakan tagihan. Skenario OWASP ketiga menggambarkan tagihan bulanan yang
   melonjak dari sekitar USD 13 menjadi USD 8 ribu karena tidak ada peringatan dan batas biaya.
6. **Batas ditambahkan setelah insiden.** Dokumen [A04:2021 — Insecure Design](../../owasp-top10/A04-insecure-design.md)
   di situs ini membahas pentingnya keputusan batas sebagai bagian desain, bukan tambalan.

## 4. Akar permasalahan

Akar masalahnya adalah **tidak adanya model kapasitas dan biaya per operasi**. Tim tidak pernah
menuliskan berapa mahal setiap operasi, siapa yang boleh memakainya, seberapa sering, dan apa yang
terjadi bila batasnya terlampaui.

| Gejala | Akar masalah | Perbaikan struktural |
|---|---|---|
| `pageSize` dapat diisi berapa pun | Client dipercaya mengatur beban | Batas maksimum di server, didokumentasikan |
| Ekspor besar membuat layanan tidak responsif | Operasi berat sinkron | Antrean pekerjaan + `202 Accepted` |
| Tagihan SMS melonjak | Tidak ada batas belanja dan batas per tujuan | Batas per nomor, per akun, per sumber + anggaran harian |
| Satu request GraphQL sangat lambat | Kompleksitas query tidak diukur | Batas kedalaman, jumlah, dan biaya query |

## 5. Komponen arsitektur yang bertanggung jawab

| Komponen | Tanggung jawab |
|---|---|
| Edge / CDN / WAF | Menyerap lalu lintas volumetrik, membatasi ukuran header dan koneksi |
| API gateway | Rate limiting dan kuota per client atau pengguna, batas ukuran body |
| Layanan aplikasi | Validasi ukuran parameter, batas pagination, *timeout*, antrean pekerjaan, batas operasi per request |
| Runtime / orkestrator kontainer | Batas CPU, memori, jumlah proses, dan berkas terbuka. OWASP menyarankan solusi yang memudahkan pembatasan ini, seperti kontainer atau kode *serverless* |
| Basis data | *Statement timeout*, batas koneksi |
| Integrasi pihak ketiga | Batas belanja, peringatan biaya, *circuit breaker* |
| Observabilitas | Metrik latensi, antrean, biaya; peringatan anomali |

## 6. Analogi sederhana

> **Analogi:** Perpustakaan menyediakan layanan fotokopi gratis untuk anggota. Tanpa aturan, satu orang
> dapat memfotokopi lima ribu halaman sekaligus. Antrean macet, kertas habis, dan anggaran tahunan
> terkuras dalam sehari. Perpustakaan yang bijak membuat beberapa aturan: maksimal 50 halaman per
> permintaan (batas sumber daya), maksimal 3 permintaan per jam (rate limit), maksimal 200 halaman per
> bulan (kuota), dan anggaran kertas bulanan dengan peringatan saat hampir habis (batas biaya). Pesanan
> besar diterima, dikerjakan di belakang, lalu anggota diberi tahu saat selesai (pemrosesan asinkron).

## 7. Studi kasus konseptual fiktif

**Konteks.** Menjelang peluncuran aplikasi versi 5, tim Perpustakaan Nusantara melakukan sesi *capacity
and abuse review* untuk empat fitur baru. Tabel berikut adalah hasilnya:

| Fitur | Masalah desain awal | Keputusan desain |
|---|---|---|
| Ekspor riwayat pinjaman ke PDF | Diproses sinkron; riwayat panjang membutuhkan puluhan detik dan banyak memori | Diproses asinkron lewat antrean; `202 Accepted`; kuota 5 ekspor per hari per anggota |
| Login dengan OTP via SMS | Tidak ada batas per nomor tujuan maupun anggaran | Maksimal 3 OTP per nomor per 15 menit, batas per akun dan per sumber, anggaran SMS harian dengan peringatan |
| Unggah sampul buku oleh pustakawan | Tidak ada batas ukuran; gambar diproses di memori | Batas 5 MB diperiksa sebelum membaca body penuh; dimensi maksimum; pemrosesan di *worker* terpisah |
| Katalog dengan `pageSize` bebas | Client dapat meminta seluruh katalog dalam satu response | `pageSize` maksimal 100, *cursor-based pagination*, `400` untuk nilai di luar batas |

Alur ekspor asinkron:

```mermaid
sequenceDiagram
  autonumber
  participant A as Aplikasi (M-77)
  participant API as api.perpustakaan.example
  participant Q as Antrean pekerjaan
  participant W as Worker PDF
  A->>API: POST /v1/me/loan-history/exports
  API->>API: Periksa kuota harian M-77
  API->>Q: Masukkan pekerjaan EX-7781
  API-->>A: 202 Accepted + tautan status
  W->>Q: Ambil EX-7781
  W->>W: Buat PDF dengan batas waktu dan memori
  A->>API: GET /v1/me/loan-history/exports/EX-7781
  API-->>A: 200 OK, status selesai + tautan unduhan
```

> **Catatan:** Pola asinkron tidak menghilangkan biaya. Pola ini **memindahkan** pekerjaan ke tempat yang
> kapasitasnya dapat diatur, misalnya jumlah *worker* dan panjang antrean, tanpa menahan koneksi client
> dan thread server.

## 8. Dampak terhadap kerahasiaan data

Dampak langsung terhadap kerahasiaan umumnya kecil. Namun ada dua jalur tidak langsung:

- **Pengumpulan data massal.** Halaman yang tidak dibatasi memudahkan pengambilan seluruh katalog atau
  direktori dalam waktu singkat. Data yang publik satu per satu dapat menjadi sensitif bila
  dikumpulkan sekaligus. Hal ini beririsan dengan [API6:2023](API6-unrestricted-access-to-sensitive-business-flows.md).
- **Perilaku saat kehabisan sumber daya.** Sistem yang kehabisan memori dapat menampilkan pesan error
  rinci, atau kontrol keamanan yang dirancang keliru dapat gagal terbuka (*fail open*).

## 9. Dampak terhadap integritas data

- *Timeout* di tengah transaksi tanpa desain transaksional dapat meninggalkan data setengah jadi.
- Antrean yang penuh dapat membuang pekerjaan atau event, termasuk event audit, bila tidak dirancang
  untuk menolak dengan jelas.
- Client yang mencoba ulang secara otomatis setelah *timeout* dapat menggandakan operasi tulis. Ini
  alasan operasi yang tidak idempoten memerlukan *idempotency key*.

## 10. Dampak terhadap ketersediaan layanan

Inilah dampak utama kategori ini:

- **Penolakan layanan** karena CPU, memori, koneksi, atau antrean habis.
- **Kegagalan berantai.** Layanan yang lambat menahan koneksi di layanan pemanggilnya, sehingga masalah
  merambat ke seluruh sistem.
- **"Ketersediaan finansial".** Layanan tetap berjalan, tetapi biayanya tidak tertanggung, atau penyedia
  pihak ketiga menghentikan layanan karena batas akun tercapai.

## 11. Tanggung jawab backend

- Tetapkan dan tegakkan **ukuran maksimum** untuk setiap parameter dan payload: panjang string, jumlah
  elemen array, ukuran berkas.
- Tetapkan **`pageSize` maksimum** dan gunakan *cursor-based pagination* untuk koleksi besar.
- Terapkan **timeout** di aplikasi dan infrastruktur (HTTP server, basis data, panggilan keluar).
- Jalankan **operasi berat secara asinkron** dengan antrean yang panjangnya dibatasi.
- Terapkan **rate limiting dan kuota** per pengguna, per client, dan per sumber, disesuaikan dengan
  kebutuhan bisnis setiap endpoint. OWASP: *"Rate limiting should be fine tuned based on the business
  needs."*
- Batasi **frekuensi operasi tertentu** per pengguna, misalnya pengiriman OTP atau validasi kode.
- Untuk GraphQL, terapkan batas kedalaman, batas jumlah, analisis biaya query, dan batas *batching*.
  Semuanya direkomendasikan GraphQL Cheat Sheet.
- Tetapkan **batas belanja** dan peringatan biaya untuk semua penyedia berbayar.

## 12. Tanggung jawab frontend

- Gunakan *debounce* pada pencarian saat mengetik, agar tidak mengirim request untuk setiap huruf.
- Hormati `Retry-After`. Bila header itu tidak ada, gunakan *exponential backoff* dengan *jitter*.
- Hindari *polling* yang rapat. Gunakan interval yang diberikan server, atau mekanisme *push* bila
  tersedia.
- Periksa ukuran berkas sebelum mengunggah untuk pengalaman pengguna yang baik. Server tetap menjadi
  penegaknya.
- Gunakan pagination di UI, bukan memuat seluruh koleksi sekaligus.

## 13. Tanggung jawab Android client

- Jadwalkan sinkronisasi latar belakang dengan WorkManager. Gunakan *constraint* (mis. jaringan tidak
  berbayar) dan kebijakan *backoff*, alih-alih *loop* manual.
- Tangani `429` dan `503` dengan menghormati `Retry-After`. Jangan mencoba ulang secara agresif.
- Periksa kebijakan *retry* otomatis pada HTTP client yang dipakai. Pastikan operasi yang tidak
  idempoten tidak diulang tanpa *idempotency key*.
- Kompres atau perkecil gambar sebelum diunggah. Ini menghemat kuota pengguna dan biaya server, tetapi
  batas server tetap berlaku.
- Manfaatkan cache HTTP dan *conditional request* (`ETag`/`If-None-Match`) agar data yang tidak berubah
  tidak diunduh ulang.

## 14. Desain komunikasi HTTP yang aman

| Kebutuhan | Desain HTTP |
|---|---|
| Operasi berat | `202 Accepted` + resource status yang dapat dipantau |
| Body terlalu besar | `413 Content Too Large` |
| Terlalu banyak request | `429 Too Many Requests` (RFC 6585) + `Retry-After` |
| Layanan sengaja dibatasi sementara (*load shedding*) | `503 Service Unavailable` + `Retry-After` |
| Koleksi besar | Pagination dengan batas maksimum dan tautan halaman berikutnya |
| Data yang jarang berubah | `ETag` + `304 Not Modified` untuk mengurangi transfer |

Contoh statis pemrosesan asinkron:

```http
POST /v1/me/loan-history/exports HTTP/1.1
Host: api.perpustakaan.example
Authorization: Bearer <token-akses-M-77>
Content-Type: application/json

{"format": "pdf", "year": 2026}
```

```http
HTTP/1.1 202 Accepted
Content-Type: application/json
Retry-After: 10
Cache-Control: no-store

{"id": "EX-7781", "status": "diproses", "statusUrl": "/v1/me/loan-history/exports/EX-7781"}
```

RFC 9110 §15.3.3 menyatakan bahwa response `202` sebaiknya menunjuk ke *status monitor*. Contoh ini
melakukannya lewat `statusUrl`. `Retry-After` di sini dipakai sebagai petunjuk jeda sebelum request
lanjutan, sesuai definisi umumnya di RFC 9110 §10.2.3. RFC itu hanya merinci makna khususnya untuk `503`
dan `3xx`.

Contoh statis penolakan unggahan berukuran besar:

```http
HTTP/1.1 413 Content Too Large
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/berkas-terlalu-besar", "title": "Berkas terlalu besar", "status": 413, "detail": "Ukuran sampul maksimal 5 MB."}
```

Response di atas tidak memuat `Retry-After`. Menurut RFC 9110 §15.5.14, `Retry-After` dikirim hanya
*"If the condition is temporary"*, sedangkan batas ukuran berkas bersifat tetap.

## 15. Penanganan error yang sesuai

- Gunakan status yang tepat (`413`, `429`, `503`) dan problem details yang menjelaskan batasnya kepada
  pengguna sah, misalnya "maksimal 5 MB" atau "coba lagi dalam 60 detik".
- **Jangan membocorkan detail kapasitas internal**, seperti jumlah *worker*, panjang antrean, atau nama
  host.
- Untuk `pageSize` di luar batas, pilih satu perilaku dan dokumentasikan: menolak dengan `400`, atau
  memotong ke nilai maksimum dan menyatakannya di response.
- Pastikan error akibat kehabisan sumber daya tetap generik dan tidak menyertakan *stack trace*.

> **Penting:** Status code saja tidak dapat dipakai untuk menyimpulkan ada atau tidaknya kelemahan
> konsumsi sumber daya. Respons `429` tidak membuktikan pembatasannya memadai, karena batasnya mungkin
> hanya per IP atau tidak mencakup operasi mahal. Tidak adanya `429` juga tidak berarti API rentan, karena
> pembatasan dapat dilakukan lewat antrean, biaya query, atau kuota yang tidak tampak sebagai `429`.

## 16. Header yang relevan apabila memang berlaku

| Header | Peran | Catatan |
|---|---|---|
| `Retry-After` | Memberi tahu client kapan boleh mencoba lagi (HTTP-date atau detik) | Relevan untuk `429`, `503`, dan petunjuk *polling* |
| `Content-Length` | Memungkinkan server menolak body yang terlalu besar sebelum membacanya | Body *chunked* tidak memiliki `Content-Length`, sehingga batas tetap harus ditegakkan saat membaca |
| `ETag`, `If-None-Match` | Mengurangi transfer data yang tidak berubah | Menghemat sumber daya, bukan kontrol keamanan |
| `RateLimit-Policy`, `RateLimit` | Menginformasikan kebijakan dan sisa kuota | Masih **Internet-Draft** di IETF (lihat [429 Too Many Requests](../../http-reference/status-codes/429-too-many-requests.md)); detailnya dapat berubah |

Tidak ada header yang **membatasi** konsumsi sumber daya dengan sendirinya. Header hanya
mengomunikasikan batas yang ditegakkan oleh server.

## 17. Logging dan monitoring defensif

- Catat pelanggaran batas dengan event `excess_rate_limit_exceeded[userid,max]` dari Logging Vocabulary
  Cheat Sheet (level WARN). Cheat sheet tersebut menyatakan: *"Expected service limit ceilings should be
  established and alerted when exceeded"*.
- Pantau metrik, bukan hanya log: latensi p95/p99, tingkat error, panjang antrean, pemakaian CPU dan
  memori, serta **biaya harian per penyedia**.
- Pasang peringatan biaya di beberapa tingkat (mis. 50%, 70%, 90% anggaran).
- **Logging juga menghabiskan sumber daya.** Saat terjadi lonjakan, agregasikan atau ambil sampel event
  yang berulang, agar sistem log tidak ikut kewalahan.

```json
{
  "datetime": "2026-12-24T13:40:00+07:00",
  "appid": "perpustakaan.api.otp",
  "event": "excess_rate_limit_exceeded:M-77,3",
  "level": "WARN",
  "description": "Batas 3 OTP per 15 menit untuk nomor terdaftar M-77 tercapai",
  "source_ip": "192.0.2.10",
  "request_uri": "/v1/otp",
  "request_method": "POST"
}
```

## 18. Pencegahan

Rekomendasi OWASP untuk API4:2023, ditulis ulang:

1. Gunakan solusi yang memudahkan pembatasan **memori, CPU, jumlah *restart*, berkas terbuka, dan
   proses**, misalnya kontainer atau *serverless*.
2. Tetapkan dan tegakkan **ukuran maksimum** untuk semua parameter dan payload masuk: panjang string,
   jumlah elemen array, ukuran berkas.
3. Terapkan **rate limiting** dengan jangka waktu tertentu.
4. **Sesuaikan rate limiting dengan kebutuhan bisnis.** Endpoint berbeda dapat memerlukan kebijakan
   berbeda.
5. **Batasi frekuensi operasi tertentu** per client atau pengguna, misalnya validasi OTP atau permintaan
   pemulihan kata sandi.
6. Tambahkan **validasi sisi server** untuk parameter query string dan body, terutama yang mengatur
   jumlah record dalam response.
7. Tetapkan **batas belanja** untuk semua penyedia layanan dan integrasi API, serta peringatan bila
   batas itu didekati.

## 19. Mitigasi

- **Batas atas skalabilitas otomatis** dan anggaran cloud yang dipantau.
- **Load shedding**: menolak sebagian request dengan `503` secara terkendali, alih-alih runtuh
  seluruhnya.
- **Circuit breaker** ke dependensi yang lambat, agar kegagalan tidak merambat.
- **Degradasi bertahap**: fitur non-esensial, seperti rekomendasi buku, dimatikan lebih dulu saat beban
  tinggi.
- **Pemblokiran sementara** sumber yang jelas menyalahgunakan, dengan masa berlaku dan peninjauan.
- **Runbook insiden** yang mencakup cara mengetatkan batas secara cepat tanpa deploy ulang, misalnya
  lewat konfigurasi gateway.

## 20. Kesalahan pemahaman yang umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Rate limit per IP sudah cukup." | Request dapat datang dari banyak sumber, dan satu request dapat sangat mahal. Batasi juga per pengguna, per operasi, dan per biaya. |
| "Autoscaling menyelesaikan masalah beban." | Tanpa batas atas, autoscaling mengubah masalah beban menjadi masalah biaya. |
| "Pagination diatur oleh aplikasi client." | Server yang harus menegakkan ukuran halaman maksimum. |
| "Satu request GraphQL = satu operasi." | Satu request dapat memuat banyak operasi dan query bersarang yang dalam. |
| "Batas hanya perlu untuk endpoint publik." | Endpoint yang terautentikasi pun dapat disalahgunakan oleh akun sah. |
| "Kalau server tidak mengirim 429, berarti tidak ada batas." | Pembatasan dapat berbentuk antrean, kuota, atau biaya query. Status code saja bukan bukti. |

## 21. Ringkasan

Unrestricted Resource Consumption terjadi ketika API tidak memiliki batas yang tepat atas sumber daya
yang dapat dihabiskan per client atau per request, termasuk biaya layanan pihak ketiga. Pencegahannya
adalah model kapasitas dan biaya per operasi, yang diwujudkan dalam batas ukuran, pagination,
*timeout*, rate limit, kuota, pemrosesan asinkron, dan batas belanja. Pemantauan metrik dan biaya
menjadi jaring pengamannya.

> **Poin kunci:**
> - OWASP menyebut delapan batas, dan batas dapat keliru karena terlalu longgar maupun terlalu ketat.
> - Rate limit, kuota, batas sumber daya, dan batas biaya saling melengkapi.
> - Operasi berat dijalankan asinkron dengan `202 Accepted`; batas ukuran ditegakkan dengan `413`.
> - Biaya pihak ketiga, seperti SMS dan penyimpanan, adalah sumber daya yang harus dibatasi.
> - Header seperti `Retry-After` hanya mengomunikasikan batas; penegakannya tetap di server.

## 22. Pertanyaan evaluasi

1. Sebutkan delapan batas sumber daya menurut OWASP dan berikan satu contoh penerapan untuk DompetKu.
2. Mengapa satu request GraphQL dapat lebih mahal daripada seratus request REST sederhana? Kontrol apa
   yang direkomendasikan GraphQL Cheat Sheet?
3. Rancang perlindungan endpoint `POST /v1/otp` dari sisi rate limit, kuota, dan batas biaya.
4. Mengapa response `413` untuk batas ukuran berkas tidak perlu memuat `Retry-After`?
5. Jelaskan bagaimana pola asinkron dengan `202 Accepted` membantu ketersediaan, serta apa yang tetap
   perlu dibatasi.
6. Anda menemukan bahwa response API tidak pernah mengirim `429`. Mengapa hal itu belum cukup untuk
   menyimpulkan API tersebut rentan?

## 23. Referensi resmi

- OWASP API Security Top 10 2023 — API4:2023 Unrestricted Resource Consumption: https://api-security.owasp.org/editions/2023/en/0xa4-unrestricted-resource-consumption/
- OWASP Web Service Security Cheat Sheet — Availability: https://cheatsheetseries.owasp.org/cheatsheets/Web_Service_Security_Cheat_Sheet.html#availability
- OWASP GraphQL Cheat Sheet — DoS Prevention: https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html#dos-prevention
- OWASP GraphQL Cheat Sheet — Mitigating Batching Attacks: https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html#mitigating-batching-attacks
- OWASP Logging Vocabulary Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html
- CWE-770: Allocation of Resources Without Limits or Throttling: https://cwe.mitre.org/data/definitions/770.html
- CWE-400: Uncontrolled Resource Consumption: https://cwe.mitre.org/data/definitions/400.html
- CWE-799: Improper Control of Interaction Frequency: https://cwe.mitre.org/data/definitions/799.html
- NIST SP 800-204 — Security Strategies for Microservices-based Application Systems (bagian Rate Limiting): https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-204.pdf
- RFC 6585 §4 — 429 Too Many Requests: https://www.rfc-editor.org/rfc/rfc6585.html#section-4
- RFC 9110 §10.2.3 (Retry-After), §15.3.3 (202), §15.5.14 (413), §15.6.4 (503): https://www.rfc-editor.org/rfc/rfc9110.html
- IETF HTTPAPI — RateLimit header fields for HTTP (Internet-Draft): https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/

Terakhir diverifikasi: 2026-12-24.
