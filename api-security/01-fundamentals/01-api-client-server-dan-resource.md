---
description: "Apa itu API, peran client dan server, konsep resource dan representation, pembagian tugas frontend–backend, serta alur komunikasi website dan aplikasi Android ke API."
related:
  - http-reference/glossary/INDEX.md
  - http-reference/http-messages/INDEX.md
---

# API, Client, Server, dan Resource

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) mendefinisikan
> API sebagai kontrak, bukan sekadar "URL yang mengembalikan JSON", (2) membedakan
> client, server, endpoint, resource, dan representation, (3) menggambar alur
> komunikasi website dan aplikasi Android ke backend, dan (4) menjelaskan mengapa
> semua keputusan keamanan penting harus dibuat di sisi server.

> **Prasyarat:** Pernah memakai browser dan aplikasi mobile. Pengalaman membuat website
> sederhana membantu, tetapi tidak wajib.

## Mengapa memulai dari sini

Banyak orang belajar keamanan API dengan langsung membaca daftar kerentanan. Hasilnya
sering berupa hafalan tanpa pemahaman: mereka tahu nama "Broken Object Level
Authorization", tetapi tidak tahu **di komponen mana** kesalahan itu terjadi dan
**siapa** yang seharusnya mencegahnya. Artikel ini membangun model mental paling dasar:
siapa yang berbicara dengan siapa, apa yang dipertukarkan, dan di mana batas
kepercayaan berada. Hampir semua materi berikutnya adalah penajaman model ini.

## Apa itu API

**API (Application Programming Interface)** adalah antarmuka yang memungkinkan satu
program meminta layanan dari program lain melalui aturan yang sudah disepakati. Kata
kuncinya adalah **disepakati**: API adalah sebuah **kontrak**. Kontrak itu menyatakan
permintaan apa yang boleh diajukan, dalam format apa, dengan syarat apa, dan jawaban
seperti apa yang akan diberikan — termasuk jawaban ketika terjadi kesalahan.

Dalam konteks web dan mobile, "API" hampir selalu berarti **web API**: layanan yang
dipanggil melalui jaringan menggunakan protokol HTTP. Contohnya, aplikasi Perpustakaan
Nusantara meminta daftar buku dengan mengirim request ke
`https://api.perpustakaan.example/v1/books`, lalu menerima daftar buku dalam format JSON.

> **Analogi:** Bayangkan loket layanan di perpustakaan. Anda tidak boleh masuk ke gudang
> buku sendiri. Anda mengisi formulir peminjaman (request) sesuai format yang
> ditentukan, menunjukkan kartu anggota (kredensial), lalu petugas memeriksa apakah Anda
> berhak, mengambilkan buku, dan memberikan tanda terima (response). Loket itulah API.
> Gudang buku adalah database. Yang membuat sistem ini aman bukan temboknya, melainkan
> **petugas yang memeriksa setiap permintaan** — bukan hanya permintaan pertama.

### API sebagai kontrak

Sebuah kontrak API yang baik minimal menjawab hal-hal berikut:

| Unsur kontrak | Pertanyaan yang dijawab | Contoh di Perpustakaan Nusantara |
|---|---|---|
| Lokasi | Ke mana request dikirim? | `https://api.perpustakaan.example/v1` |
| Operasi | Aksi apa yang tersedia? | Melihat katalog, meminjam buku, membatalkan reservasi |
| Format input | Data apa yang wajib dikirim, dengan tipe apa? | Body JSON `{"bookId": "...", "durationDays": 14}` |
| Format output | Data apa yang dikembalikan? | Objek peminjaman dengan `loanId`, `dueDate`, `status` |
| Syarat akses | Siapa yang boleh memanggil? | Hanya anggota aktif yang sudah login |
| Perilaku error | Apa yang terjadi bila gagal? | `409 Conflict` bila buku sedang dipinjam orang lain |
| Batasan | Berapa banyak, seberapa sering? | Maksimal 5 pinjaman aktif; batas laju request per menit |
| Versi | Bagaimana perubahan dikomunikasikan? | Prefiks `/v1`, header `Deprecation` saat versi lama dihentikan |

Kontrak ini biasanya didokumentasikan dalam format seperti **OpenAPI** (dibahas di
[Modul 08](../08-secure-api-design/02-membaca-dokumentasi-api-dan-openapi.md)). Dari sisi
keamanan, kontrak yang jelas penting karena **setiap hal yang tidak tertulis cenderung
tidak diperiksa**. Bila kontrak tidak menyebut batas jumlah item per halaman, misalnya,
implementasi sering lupa membatasinya.

### Kartu konsep: sepuluh pertanyaan tentang API

| Pertanyaan | Jawaban |
|---|---|
| Apa itu? | Kontrak komunikasi antarprogram; untuk web API, kontrak itu diwujudkan melalui HTTP. |
| Mengapa diperlukan? | Agar banyak client (website, Android, iOS, sistem mitra) dapat memakai satu logika bisnis yang sama tanpa mengakses database secara langsung. |
| Masalah yang diselesaikan? | Duplikasi logika, akses langsung ke penyimpanan data, dan ketergantungan antara tampilan dan data. |
| Cara kerja internal? | Client mengirim request HTTP → infrastruktur meneruskan → backend memvalidasi, memeriksa hak akses, menjalankan logika, mengakses data → mengembalikan response. |
| Siapa bertanggung jawab? | Tim backend atas logika dan keamanan; tim infrastruktur atas jalur dan konfigurasi; tim client atas penggunaan yang benar dan pengalaman pengguna. |
| Kapan digunakan? | Setiap kali dua program perlu bertukar data atau memicu aksi melewati batas proses atau jaringan. |
| Hubungan dengan komponen lain? | Berada di antara client dan sumber data; dilindungi gateway/proxy; bergantung pada sistem identitas untuk autentikasi. |
| Konsekuensi salah konfigurasi? | Data bocor, aksi dilakukan oleh pihak yang tidak berhak, atau layanan tumbang karena dibanjiri request. |
| Implementasi aman? | Validasi semua input, autentikasi setiap request, otorisasi setiap objek dan fungsi, batasi sumber daya, kembalikan data seperlunya. |
| Cara menjelaskan ke orang lain? | "API itu loket layanan: client mengajukan permintaan sesuai formulir, server memeriksa dan melayani. Keamanannya ada pada pemeriksaan di loket, bukan pada tampilan aplikasinya." |

## Client dan server

**Client** adalah pihak yang **memulai** komunikasi dengan mengirim request.
**Server** adalah pihak yang **menunggu** request dan mengirim response. Peran ini
ditentukan per interaksi, bukan per mesin: backend Perpustakaan Nusantara adalah server
bagi aplikasi Android, tetapi menjadi client ketika ia memanggil API layanan pembayaran
milik pihak lain. (Kondisi kedua ini penting dan dibahas di
[API10:2023 Unsafe Consumption of APIs](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md).)

Contoh client yang umum:

- **Browser** yang menjalankan JavaScript website (misalnya `fetch()` ke API).
- **Aplikasi Android native** yang memakai HTTP library.
- **WebView** di dalam aplikasi Android — komponen browser yang ditanam di aplikasi.
- **Server lain** (integrasi antarsistem, *server-to-server*).
- **Alat baris perintah** atau skrip otomatis.

### Prinsip terpenting: client berada di luar kendali Anda

Inilah konsep yang paling sering disalahpahami pemula. Ketika Anda menerbitkan website
atau aplikasi Android, kode client berjalan di perangkat **milik pengguna**. Pengguna —
atau siapa pun yang menguasai perangkat itu — dapat membaca kode tersebut, mengubah
perilakunya, atau mengirim request HTTP tanpa memakai aplikasi Anda sama sekali.
Akibatnya:

- Pembatasan yang hanya ada di tampilan (tombol disembunyikan, field dinonaktifkan)
  **bukan** kontrol keamanan.
- Rahasia yang ditanam di aplikasi Android atau JavaScript **bukan rahasia** lagi.
- Validasi di client berguna untuk kenyamanan pengguna, tetapi server tetap wajib
  memvalidasi ulang.

Garis yang memisahkan wilayah yang Anda kendalikan (server, database, jaringan internal)
dari wilayah yang tidak Anda kendalikan (perangkat pengguna, internet) disebut **trust
boundary**. Setiap data yang melintasi garis ini menuju server harus diperlakukan sebagai
masukan yang belum tepercaya.

## Endpoint, resource, dan representation

Tiga istilah ini sering dipakai bergantian, padahal maknanya berbeda.

**Resource** adalah "sesuatu" yang dikelola sistem dan dapat diidentifikasi: buku dengan
ID tertentu, data seorang anggota, sebuah transaksi peminjaman. RFC 9110 mendefinisikan
resource secara sangat umum sebagai target dari sebuah request HTTP, yang diidentifikasi
oleh URI.

**Representation** adalah wujud resource yang dikirim melalui jaringan pada suatu
waktu — misalnya JSON berisi judul dan penulis buku. Resource yang sama dapat memiliki
beberapa representation (JSON untuk aplikasi, HTML untuk browser, CSV untuk ekspor).
Bila Anda memahami perbedaan ini, header seperti `Accept` dan `Content-Type` akan terasa
masuk akal: client dan server sedang **bernegosiasi tentang representation**, bukan
tentang resource-nya.

**Endpoint** adalah istilah praktis (tidak didefinisikan secara formal di RFC) untuk
kombinasi **method + path** yang menyediakan satu operasi. `GET /v1/books/{bookId}` dan
`DELETE /v1/books/{bookId}` memakai path yang sama, tetapi merupakan dua endpoint
dengan aturan otorisasi yang berbeda: semua orang boleh melihat buku, hanya pustakawan
yang boleh menghapusnya.

| Konsep | Contoh | Catatan keamanan |
|---|---|---|
| Collection resource | `/v1/loans` | Harus difilter: anggota hanya melihat pinjamannya sendiri. |
| Item resource | `/v1/loans/7f3c…` | Setiap akses wajib diperiksa kepemilikannya (lihat API1). |
| Sub-resource | `/v1/members/{memberId}/loans` | `memberId` datang dari client; jangan dipercaya sebagai identitas pemanggil. |
| Representation | JSON `{"loanId": "7f3c…", "dueDate": "2027-01-06"}` | Kirim hanya properti yang boleh dilihat pemanggil (lihat API3). |

Perhatikan bahwa ID di path (`7f3c…`) **dipilih oleh client**. Siapa pun dapat mengganti
nilainya. Karena itu, server tidak boleh beranggapan bahwa "client hanya akan meminta ID
miliknya sendiri". Pemeriksaan ini adalah inti dari
[API1:2023 Broken Object Level Authorization](../07-owasp-api-security/API1-broken-object-level-authorization.md).

## Frontend dan backend

**Frontend** adalah bagian aplikasi yang berinteraksi dengan pengguna: halaman website
di browser atau layar aplikasi Android. **Backend** adalah bagian yang berjalan di
server: logika bisnis, akses database, integrasi dengan layanan lain.

Pembagian tugas yang sehat terlihat seperti ini:

| Tugas | Frontend (website / Android) | Backend (API) |
|---|---|---|
| Validasi input | Untuk umpan balik cepat (UX) | **Wajib** — satu-satunya validasi yang dapat diandalkan |
| Autentikasi | Mengumpulkan kredensial, menyimpan token dengan aman | Memverifikasi kredensial dan token pada **setiap** request |
| Otorisasi | Menyembunyikan menu yang tidak relevan (UX) | **Wajib** memutuskan boleh/tidaknya setiap aksi dan objek |
| Menampilkan data | Merender data yang diterima | Menentukan data apa yang boleh dikirim |
| Menangani error | Menampilkan pesan yang dapat dipahami pengguna | Mengirim status code dan error terstruktur yang konsisten |
| Membatasi pemakaian | Mencegah klik ganda (UX) | **Wajib** menerapkan batas laju dan kuota |

Pola yang terlihat jelas: frontend menangani **pengalaman**, backend menangani
**keputusan**.

## Alur komunikasi: website

Diagram berikut menggambarkan anggota yang membuka halaman "Pinjaman Saya" di website
Perpustakaan Nusantara.

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser (website)
    participant S as Backend API
    participant D as Database
    B->>S: GET /v1/loans?status=active (cookie sesi terlampir otomatis)
    S->>S: Validasi sesi → identitas: anggota A-1029
    S->>S: Otorisasi: anggota hanya boleh melihat pinjamannya sendiri
    S->>D: Ambil pinjaman WHERE member_id = 'A-1029' AND status = 'active'
    D-->>S: 2 baris data
    S->>S: Bentuk representation: hanya field yang boleh dilihat anggota
    S-->>B: 200 OK + JSON daftar pinjaman
    B->>B: JavaScript merender tabel di halaman
```

Hal yang patut diperhatikan:

1. **Langkah 1** — browser melampirkan cookie sesi secara otomatis karena aturan cookie
   (dibahas di [Modul 05](../05-authentication/02-cookie-api-key-basic-bearer.md)).
   Perilaku otomatis inilah yang membuat website perlu perlindungan CSRF, sementara
   client yang memakai header `Authorization` secara eksplisit tidak terpapar dengan cara
   yang sama.
2. **Langkah 2–3** — identitas diambil dari **kredensial yang diverifikasi server**,
   bukan dari parameter yang dikirim client. Query `status=active` hanya filter, bukan
   penentu siapa pemiliknya.
3. **Langkah 4** — query database dibatasi oleh identitas pemanggil. Inilah wujud nyata
   otorisasi tingkat objek.
4. **Langkah 6** — backend menyaring properti. Jangan mengirim seluruh baris database
   lalu berharap frontend menyembunyikan sisanya.
5. **Langkah 8** — browser juga menerapkan kebijakan keamanannya sendiri (Same-Origin
   Policy, CORS, CSP). Kebijakan ini melindungi **pengguna browser**, bukan API.

## Alur komunikasi: aplikasi Android

Aplikasi Android Perpustakaan Nusantara mengakses API yang sama, tetapi melalui
**API gateway** yang juga melayani mitra lain.

```mermaid
sequenceDiagram
    autonumber
    participant A as Aplikasi Android
    participant G as API Gateway
    participant S as Backend API
    participant D as Database
    A->>G: GET /v1/loans?status=active + Authorization: Bearer <access token>
    G->>G: Terminasi TLS, cek batas laju, validasi dasar token
    G->>S: Teruskan request (+ identitas hasil validasi)
    S->>S: Otorisasi tingkat objek tetap dilakukan di sini
    S->>D: Ambil pinjaman milik anggota tersebut
    D-->>S: Data
    S-->>G: 200 OK + JSON
    G-->>A: 200 OK + JSON
    A->>A: Tampilkan di layar (RecyclerView/Compose)
```

Perbedaan penting dibanding browser:

- **Tidak ada Same-Origin Policy dan CORS.** Keduanya adalah aturan browser. HTTP
  library di aplikasi Android native tidak menerapkannya, sehingga konfigurasi CORS di
  server sama sekali tidak membatasi aplikasi native (atau program lain apa pun).
- **Kredensial dikirim secara eksplisit**, biasanya sebagai `Authorization: Bearer …`.
  Token disimpan oleh aplikasi; tempat penyimpanannya menjadi tanggung jawab tim Android
  (lihat [Modul 05](../05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md)).
- **Aplikasi dapat dibongkar.** APK yang terpasang di perangkat dapat dianalisis.
  Endpoint, parameter, dan apa pun yang ditanam di aplikasi harus dianggap dapat
  diketahui orang lain.
- **Gateway tidak menggantikan backend.** Gateway berguna untuk kontrol umum (TLS, batas
  laju, validasi token dasar), tetapi tidak mengetahui aturan bisnis seperti "anggota
  hanya boleh melihat pinjamannya sendiri". Pemeriksaan itu tetap di backend (langkah 4).

## Siapa bertanggung jawab atas apa

| Komponen | Tanggung jawab keamanan utama |
|---|---|
| Backend API | Autentikasi setiap request, otorisasi objek/properti/fungsi, validasi input, pembatasan sumber daya, error yang aman, audit log |
| API gateway / reverse proxy | Terminasi TLS, batas laju global, ukuran request maksimum, penerusan header yang benar, pemblokiran endpoint yang tidak dipublikasikan |
| Database | Prinsip least privilege untuk akun aplikasi, enkripsi data sensitif, backup |
| Website (frontend) | Mencegah XSS, menyimpan sesi dengan aman (cookie `HttpOnly`, `Secure`, `SameSite`), menerapkan CSP |
| Aplikasi Android | Menyimpan token secara aman, memakai TLS dengan benar, tidak menanam rahasia server, memvalidasi deep link |
| Tim operasional | Konfigurasi aman, inventaris API, pemantauan, penanganan insiden |

## Pertimbangan keamanan

- **Batas kepercayaan ada di server.** Semua input dari client — path, query, header,
  body, bahkan nilai yang "seharusnya" hanya dibuat oleh aplikasi resmi — harus divalidasi
  dan diotorisasi di server.
- **Satu API, banyak client, satu aturan.** Bila website dan aplikasi Android memakai
  endpoint berbeda untuk operasi yang sama, pastikan aturan otorisasinya identik.
  Perbedaan aturan antar-endpoint adalah sumber kerentanan yang umum.
- **Kirim data seperlunya.** Representation yang dikirim adalah keputusan server.
  Data yang tidak dikirim tidak dapat bocor.
- **Rahasia milik server tetap di server.** Kunci layanan pihak ketiga, kredensial
  database, dan sejenisnya tidak boleh berada di kode client.

## Kesalahan pemahaman umum

- **"Endpoint yang tidak ditampilkan di aplikasi tidak bisa dipanggil."** Keliru.
  Endpoint dapat dipanggil siapa saja yang mengetahui alamatnya; menyembunyikan tombol
  tidak sama dengan membatasi akses.
- **"Hanya aplikasi resmi kami yang memanggil API ini."** Tidak dapat dijamin. Program
  apa pun dapat mengirim HTTP request. Sinyal seperti Play Integrity dapat membantu
  menilai risiko, tetapi tidak menggantikan otorisasi.
- **"Validasi sudah ada di form, jadi aman."** Validasi di client mudah dilewati karena
  berjalan di perangkat pengguna.
- **"Sudah pakai HTTPS, berarti API aman."** HTTPS melindungi data **selama perjalanan**.
  HTTPS tidak memeriksa apakah pemanggil berhak atas data yang diminta.
- **"CORS melindungi API dari akses yang tidak sah."** CORS adalah mekanisme browser untuk
  **melonggarkan** Same-Origin Policy secara terkendali; ia tidak membatasi client
  non-browser.

## Cara menjelaskan kepada orang lain

Coba jelaskan dengan urutan ini: (1) API adalah loket yang melayani banyak jenis client;
(2) client berada di tangan pengguna sehingga apa pun yang dikirimnya bisa dimodifikasi;
(3) karena itu loket harus memeriksa identitas dan hak akses pada **setiap** permintaan;
(4) tampilan aplikasi hanyalah formulir — penentu keamanannya adalah petugas di loket.

## Poin kunci

> **Poin kunci:** API adalah kontrak antara client dan server. Client tidak dapat
> dipercaya karena berjalan di perangkat pengguna, sehingga autentikasi, otorisasi,
> validasi, dan penyaringan data **wajib** dilakukan di server untuk setiap request.
> Resource diidentifikasi URI, dikirim sebagai representation, dan diakses melalui
> endpoint (method + path) yang masing-masing butuh aturan akses sendiri. Browser punya
> kebijakan keamanan bawaan (SOP, CORS, CSP) yang tidak berlaku bagi aplikasi Android native.

## Pertanyaan evaluasi

1. Jelaskan dengan kata-kata Anda sendiri mengapa API disebut sebagai "kontrak". Unsur
   kontrak apa yang paling berpengaruh terhadap keamanan?
2. Apa perbedaan resource dan representation? Berikan contoh satu resource dengan dua
   representation.
3. `GET /v1/books/{id}` dan `DELETE /v1/books/{id}` memakai path yang sama. Mengapa
   keduanya harus diperlakukan sebagai endpoint berbeda dari sisi otorisasi?
4. Pada alur Android di atas, mengapa backend tetap harus melakukan otorisasi walaupun
   API gateway sudah memvalidasi token?
5. Seorang rekan berkata, "Kita tidak perlu validasi di server karena aplikasi Android
   sudah memvalidasi form." Bagaimana Anda menanggapinya?
6. Mengapa konfigurasi CORS tidak dapat dipakai untuk membatasi akses dari aplikasi
   Android native?

## Referensi

- RFC 9110 — HTTP Semantics, §3 *Terminology and Core Concepts* (resource,
  representation, client, server, intermediary): https://www.rfc-editor.org/rfc/rfc9110.html#section-3
- RFC 3986 — Uniform Resource Identifier (URI): Generic Syntax: https://www.rfc-editor.org/rfc/rfc3986.html
- OWASP API Security Top 10 (2023): https://api-security.owasp.org/editions/2023/en/0x11-t10
- OWASP ASVS 5.0.0, bab V4 *API and Web Service*: https://github.com/OWASP/ASVS
- MDN Web Docs — Cross-Origin Resource Sharing (CORS): https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS
- RFC 2606 — Reserved Top Level DNS Names (`.example`): https://www.rfc-editor.org/rfc/rfc2606.html

Terakhir diverifikasi: 2026-12-23.
