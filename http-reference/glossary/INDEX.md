---
description: "Glosarium istilah API dan HTTP — dari API, endpoint, resource, header, dan status code hingga authentication, authorization, session, token, cookie, origin, CORS, middleware, serialization, idempotency, dan cache. Setiap istilah memuat definisi, fungsi, cara kerja, contoh, istilah terkait, dan tautan ke materi lengkap."
---

# Glosarium API & HTTP

Glosarium ini mengumpulkan istilah teknis yang dipakai di jalur **API Security** dan **HTTP Reference
Center**. Istilah ditulis dalam bahasa Inggris — seperti yang akan Anda temui di spesifikasi,
dokumentasi, dan log — lalu dijelaskan dalam bahasa Indonesia.

> **Tujuan pembelajaran:** Memberi definisi yang konsisten untuk istilah yang dipakai lintas modul,
> sehingga Anda dapat (1) membaca spesifikasi dan dokumentasi API tanpa salah tafsir, (2) membedakan
> istilah yang sering tertukar (misalnya *authentication* vs *authorization*, *origin* vs *site*,
> *safe* vs *idempotent*), dan (3) menjelaskan istilah tersebut kepada orang lain.

> **Catatan:** Versi interaktif tersedia di [Glosarium interaktif](/http-reference/glossary): cari
> istilah, klik untuk membuka penjelasan lengkap, lalu ikuti istilah terkait. Istilah yang sama juga
> dipakai panel penjelasan di [HTTP Message Explorer](/http-reference/explorer).

Setiap entri memakai struktur yang sama: **Definisi**, **Fungsi** atau **Cara kerja**, **Contoh**,
kadang **Analogi**, **Terkait** (istilah lain di glosarium ini), dan **Materi lengkap** (artikel yang
membahasnya secara mendalam). Contoh memakai sistem fiktif *Perpustakaan Nusantara*
(`api.perpustakaan.example`) dan *DompetKu* (`api.dompetku.example`).

## ABAC

**Definisi:** *Attribute-Based Access Control* — model otorisasi yang memutuskan akses berdasarkan
**atribut**: atribut subjek (misalnya cabang tempat pustakawan bertugas), atribut objek (pemilik atau
klasifikasi data), aksi yang diminta, dan kondisi lingkungan (waktu, jenis perangkat).

**Alias:** Attribute-Based Access Control

**Fungsi:** Mengekspresikan aturan yang terlalu rinci untuk model berbasis peran, seperti "pustakawan
hanya boleh mengubah koleksi milik cabangnya sendiri".

**Cara kerja:** Setiap request dievaluasi oleh *policy* yang membandingkan atribut-atribut tersebut.
Keputusan diambil di server — biasanya oleh komponen *policy decision point* — bukan oleh client.

**Contoh:** Aturan "anggota boleh membaca pinjaman bila `loan.memberId` sama dengan `subject.memberId`"
adalah aturan berbasis atribut yang mencegah anggota membaca pinjaman orang lain.

**Terkait:** RBAC, Authorization, Least privilege, BOLA

**Materi lengkap:** [Model otorisasi: RBAC dan ABAC](../../api-security/06-authorization/01-model-otorisasi-rbac-abac.md)

## Access token

**Definisi:** Kredensial yang dipakai client untuk mengakses resource yang dilindungi. RFC 6749
menyebut access token mewakili izin dengan cakupan (*scope*) dan masa berlaku tertentu, dan umumnya
bersifat *opaque* bagi client.

**Alias:** token akses

**Fungsi:** Menggantikan pengiriman kata sandi pada setiap request. Server cukup memeriksa token,
dan token dapat dibatasi cakupan serta umurnya.

**Cara kerja:** Client mengirim token — paling umum melalui `Authorization: Bearer …`. Resource server
memvalidasi token (tanda tangan atau *introspection*), memeriksa masa berlaku, penerbit, audiens, dan
cakupan, lalu tetap menjalankan otorisasi untuk resource yang diminta.

**Contoh:** `Authorization: Bearer mF_9.B5f-4.1JqM` (nilai contoh dari RFC 6750). Umur pendek, misalnya
beberapa menit, membatasi dampak bila token bocor.

**Analogi:** Gelang tiket festival: petugas di setiap pintu cukup memeriksa gelang, tidak perlu
melihat KTP setiap kali, dan gelang itu kedaluwarsa setelah hari acara.

**Terkait:** Refresh token, Bearer token, JWT, OAuth 2.0, Token

**Materi lengkap:** [Siklus token, MFA, dan identitas perangkat](../../api-security/05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md), [Header Authorization](../authentication-headers/authorization.md)

## API

**Definisi:** *Application Programming Interface* — kontrak antarmuka yang memungkinkan satu
perangkat lunak meminta data atau layanan dari perangkat lunak lain tanpa perlu mengetahui
implementasi internalnya. Di materi ini, "API" umumnya berarti **web API** yang diakses melalui HTTP.

**Alias:** Application Programming Interface, web API

**Fungsi:** Memisahkan client (website, aplikasi Android, layanan lain) dari logika dan data di server,
sehingga keduanya dapat berkembang terpisah selama kontraknya dihormati.

**Cara kerja:** Client mengirim request ke endpoint yang didefinisikan API; server memproses request,
menegakkan autentikasi dan otorisasi, lalu mengembalikan response dalam format yang disepakati
(misalnya JSON).

**Contoh:** Aplikasi Android Perpustakaan Nusantara memanggil
`GET https://api.perpustakaan.example/v1/books?q=sejarah` untuk mencari buku.

**Analogi:** Menu dan pelayan restoran: pelanggan memesan dari menu (kontrak), pelayan meneruskannya
ke dapur, dan pelanggan tidak perlu tahu cara dapur bekerja.

**Terkait:** Endpoint, Resource, Request, Response, OpenAPI

**Materi lengkap:** [API, client, server, dan resource](../../api-security/01-fundamentals/01-api-client-server-dan-resource.md)

## API gateway

**Definisi:** Komponen yang menjadi pintu masuk tunggal ke sekumpulan layanan backend: menerima
request dari client, lalu meneruskannya ke layanan yang tepat.

**Alias:** gateway API

**Fungsi:** Memusatkan fungsi lintas layanan seperti terminasi TLS, validasi token, *rate limiting*,
routing, dan logging.

**Cara kerja:** Gateway mencocokkan path dan method dengan aturan routing, menjalankan kebijakan
(misalnya batas request per menit), lalu meneruskan request ke layanan internal.

**Contoh:** `https://api.perpustakaan.example/v1/loans` diteruskan gateway ke layanan peminjaman,
sedangkan `/v1/books` ke layanan katalog.

**Analogi:** Resepsionis gedung perkantoran yang memeriksa tanda pengenal dan mengarahkan tamu ke lantai
yang benar — tetapi setiap kantor tetap memutuskan siapa yang boleh membuka lemari arsipnya.

**Terkait:** Reverse proxy, Middleware, Rate limiting, BOLA

**Materi lengkap:** [Komponen infrastruktur API](../../api-security/01-fundamentals/03-komponen-infrastruktur-api.md)

## API key

**Definisi:** Rahasia statis yang mengidentifikasi **aplikasi atau proyek** pemanggil, bukan pengguna
akhir.

**Alias:** kunci API

**Fungsi:** Mengidentifikasi pemanggil untuk kuota, penagihan, dan pemantauan; kadang dipakai sebagai
autentikasi antarlayanan yang sederhana.

**Cara kerja:** Client menyertakan key pada setiap request (sebaiknya di header, bukan di URL); server
mencocokkannya dengan daftar key yang aktif.

**Contoh:** `X-Api-Key: demo-0000-perpus` (nilai fiktif). API key yang ditanam di aplikasi Android dapat
diekstrak dari paket aplikasi, sehingga tidak boleh diperlakukan sebagai bukti identitas pengguna.

**Terkait:** Authentication, Token, Header field, Least privilege

**Materi lengkap:** [Cookie, API key, Basic, dan Bearer](../../api-security/05-authentication/02-cookie-api-key-basic-bearer.md)

## Authentication

**Definisi:** Proses **membuktikan** bahwa sebuah entitas (pengguna, aplikasi, atau layanan) benar
adalah pihak yang ia klaim.

**Alias:** autentikasi, AuthN

**Fungsi:** Menghasilkan identitas terverifikasi (*principal*) yang kemudian dipakai untuk keputusan
otorisasi, audit, dan personalisasi.

**Cara kerja:** Pengguna atau client menyerahkan bukti — sesuatu yang diketahui (kata sandi),
dimiliki (perangkat, kunci keamanan), atau melekat (biometrik). Server memverifikasinya lalu
menerbitkan sesi atau token untuk request berikutnya.

**Contoh:** Response `401 Unauthorized` dengan `WWW-Authenticate: Bearer …` berarti autentikasi
belum berhasil: server tidak tahu atau tidak percaya siapa pemanggilnya.

**Analogi:** Menunjukkan KTP di pintu masuk: membuktikan Anda adalah orang di foto, belum menentukan
ruangan mana yang boleh Anda masuki.

**Terkait:** Identification, Authorization, MFA, Session, Token

**Materi lengkap:** [Identifikasi, autentikasi, dan sesi](../../api-security/05-authentication/01-identifikasi-autentikasi-dan-sesi.md), [401 Unauthorized](../status-codes/401-unauthorized.md)

## Authorization

**Definisi:** Keputusan apakah sebuah identitas **boleh** melakukan aksi tertentu terhadap resource
tertentu.

**Alias:** otorisasi, AuthZ, access control

**Fungsi:** Menegakkan aturan bisnis tentang siapa boleh membaca, mengubah, atau menghapus apa —
untuk setiap request, di server.

**Cara kerja:** Setelah identitas diketahui, server memeriksa peran, atribut, kepemilikan objek, dan
konteks request. Prinsip yang dianjurkan: tolak secara bawaan (*deny by default*) dan berikan hak
seminimal mungkin.

**Contoh:** Anggota yang sudah login meminta `GET /v1/loans/L-2041`. Autentikasi berhasil, tetapi
server tetap harus memastikan pinjaman `L-2041` milik anggota tersebut. Bila tidak, response yang
tepat adalah `403` atau `404`.

**Analogi:** Kartu akses kantor: semua karyawan sudah dikenali, tetapi kartu hanya membuka ruangan
sesuai jabatan dan tugasnya.

**Terkait:** Authentication, RBAC, ABAC, Least privilege, BOLA

**Materi lengkap:** [Otorisasi sisi server](../../api-security/06-authorization/02-otorisasi-sisi-server.md), [Model otorisasi: RBAC dan ABAC](../../api-security/06-authorization/01-model-otorisasi-rbac-abac.md)

> **Penting:** Nama header `Authorization` menyesatkan. Menurut RFC 9110, header itu dipakai client
> untuk **mengautentikasi** dirinya — isinya kredensial, bukan keputusan otorisasi.

## Bearer token

**Definisi:** Token yang dapat dipakai oleh **siapa pun yang memegangnya**. RFC 6750 menegaskan bahwa
pemegang bearer token dapat memakainya tanpa harus membuktikan kepemilikan kunci kriptografi.

**Alias:** Bearer

**Fungsi:** Skema sederhana untuk mengirim access token melalui header `Authorization`.

**Cara kerja:** Client mengirim `Authorization: Bearer <token>`. Karena token cukup "dipegang", token
harus dilindungi saat transit (TLS) dan saat disimpan, serta tidak boleh diletakkan di URL. Alternatif
yang mengikat token ke pengirimnya antara lain DPoP (RFC 9449) dan mutual TLS (RFC 8705).

**Contoh:** `Authorization: Bearer mF_9.B5f-4.1JqM`

**Analogi:** Uang tunai: siapa pun yang memegangnya dapat membelanjakannya.

**Terkait:** Access token, Token, TLS, Authentication

**Materi lengkap:** [Cookie, API key, Basic, dan Bearer](../../api-security/05-authentication/02-cookie-api-key-basic-bearer.md), [Header Authorization](../authentication-headers/authorization.md)

## BOLA

**Definisi:** *Broken Object Level Authorization* — kategori risiko **API1:2023** dalam OWASP API
Security Top 10: endpoint menerima pengenal objek dari client tanpa memeriksa apakah pemanggil berhak
mengakses objek **tersebut**.

**Alias:** Broken Object Level Authorization, API1:2023

**Fungsi:** Istilah ini menamai kelas kesalahan otorisasi yang paling sering ditemukan pada API.

**Cara kerja:** Server memeriksa bahwa pengguna sudah login, tetapi tidak memeriksa hubungan antara
pengguna dan objek yang diminta, misalnya pinjaman, transaksi, atau dokumen.

**Contoh:** Konseptual: anggota A dapat melihat data pinjaman milik anggota B karena server hanya
memeriksa token, bukan kepemilikan pinjaman. Mitigasinya adalah pemeriksaan izin per objek di server
untuk setiap request.

**Terkait:** Authorization, Path parameter, ABAC, Least privilege

**Materi lengkap:** [API1:2023 — Broken Object Level Authorization](../../api-security/07-owasp-api-security/API1-broken-object-level-authorization.md)

## Body

**Definisi:** Bagian pesan HTTP setelah header yang membawa data utama, misalnya dokumen JSON, berkas
unggahan, atau halaman HTML. RFC 9110 menyebut data ini **content**; RFC 9112 memakai istilah
**message body** untuk urutan byte di HTTP/1.1, yang dapat dikodekan untuk transfer (misalnya
`chunked`).

**Alias:** message body, content, konten

**Fungsi:** Membawa representasi resource (pada response) atau data yang dikirim client (pada request
`POST`, `PUT`, `PATCH`).

**Cara kerja:** Format body dinyatakan `Content-Type`, panjangnya oleh `Content-Length` atau oleh
*transfer coding*. Tidak semua pesan memiliki body: response untuk `HEAD`, response `204` dan `304`,
serta response `1xx` tidak membawa content.

**Contoh:** `{"bookId":"B-1024","memberId":"M-77"}` pada request `POST /v1/loans`.

**Terkait:** Header field, Media type, Request, Response, Serialization

**Materi lengkap:** [Parameter, body, dan content negotiation](../../api-security/03-http-request/03-parameter-body-dan-content-negotiation.md), [Representation & content types](../content-types/INDEX.md)

## Cache

**Definisi:** Penyimpanan lokal berisi response yang dapat dipakai ulang untuk request berikutnya.
RFC 9111 membedakan **private cache** (milik satu pengguna, misalnya cache browser) dan **shared cache**
(dipakai banyak pengguna, misalnya proxy atau CDN).

**Alias:** cache HTTP, HTTP caching

**Fungsi:** Mempercepat aplikasi dan mengurangi beban server.

**Cara kerja:** Server mengatur perilaku cache dengan `Cache-Control`; cache memakai `ETag` atau
`Last-Modified` untuk memvalidasi ulang salinan yang sudah basi, dan `Vary` untuk membedakan variasi
response.

**Contoh:** Katalog publik dapat memakai `Cache-Control: public, max-age=300`, sedangkan data pinjaman
pribadi sebaiknya `Cache-Control: no-store`.

**Analogi:** Fotokopi pengumuman yang ditempel di setiap lantai: cepat dibaca, tetapi harus diganti
saat pengumuman asli berubah — dan dokumen pribadi tidak boleh ikut difotokopi untuk umum.

**Terkait:** CDN, Conditional request, Header field, Reverse proxy

**Materi lengkap:** [Caching headers](../caching-headers/INDEX.md), [Redirect, caching, dan pagination](../../api-security/04-http-response/02-redirect-caching-dan-pagination.md)

## CDN

**Definisi:** *Content Delivery Network* — jaringan server terdistribusi (*edge*) yang menyimpan dan
menyajikan konten dari lokasi yang dekat dengan pengguna.

**Alias:** Content Delivery Network

**Fungsi:** Mengurangi latensi dan beban server asal; banyak CDN juga menyediakan terminasi TLS dan
perlindungan lalu lintas.

**Cara kerja:** CDN berperan sebagai **shared cache** dan *reverse proxy*: response yang boleh di-cache
disimpan di edge, request lain diteruskan ke server asal.

**Contoh:** Sampul buku `files.perpustakaan.example/covers/B-1024.jpg` disajikan dari edge terdekat.

**Terkait:** Cache, Reverse proxy, Server

**Materi lengkap:** [Komponen infrastruktur API](../../api-security/01-fundamentals/03-komponen-infrastruktur-api.md), [Caching headers](../caching-headers/INDEX.md)

## Client

**Definisi:** Program yang membuat koneksi ke server untuk mengirim satu atau lebih request HTTP —
misalnya browser, aplikasi Android, atau layanan backend lain.

**Alias:** klien

**Fungsi:** Memulai komunikasi, menyusun request, dan menafsirkan response untuk pengguna atau sistem.

**Cara kerja:** Client menentukan method, URL, header, dan body; menerima response; lalu menangani
status code — misalnya memperbarui token setelah `401` atau menunggu sesuai `Retry-After`.

**Contoh:** Aplikasi Android DompetKu adalah client bagi `api.dompetku.example`.

**Terkait:** Server, User agent, Request

**Materi lengkap:** [API, client, server, dan resource](../../api-security/01-fundamentals/01-api-client-server-dan-resource.md)

> **Catatan:** Semua yang berasal dari client — termasuk aplikasi resmi buatan Anda sendiri — dapat
> diubah oleh pihak yang menguasai perangkat. Validasi dan otorisasi selalu dilakukan di server.

## Conditional request

**Definisi:** Request yang membawa **prasyarat** (*precondition*) — `If-Match`, `If-None-Match`,
`If-Modified-Since`, `If-Unmodified-Since`, atau `If-Range` — yang dievaluasi server sebelum
memproses request (RFC 9110 §13).

**Alias:** request bersyarat

**Fungsi:** Validasi ulang cache secara hemat (response `304 Not Modified`) dan pencegahan *lost
update* pada pembaruan bersamaan (response `412 Precondition Failed`).

**Cara kerja:** Client menyertakan *validator* dari response sebelumnya (`ETag` atau
`Last-Modified`). Server membandingkannya dengan keadaan resource saat ini.

**Contoh:** `PATCH /v1/books/B-1024` dengan `If-Match: "v7"` hanya diproses bila versi buku masih `"v7"`.

**Terkait:** Cache, Status code, Idempotency

**Materi lengkap:** [ETag](../caching-headers/etag.md), [412 Precondition Failed](../status-codes/412-precondition-failed.md), [304 Not Modified](../status-codes/304-not-modified.md)

## Content negotiation

**Definisi:** Mekanisme pemilihan **representasi** terbaik dari sebuah resource — format, bahasa,
atau encoding — berdasarkan preferensi client (RFC 9110 §12).

**Alias:** negosiasi konten

**Fungsi:** Satu URL dapat melayani beberapa representasi, misalnya JSON dan CSV, atau bahasa Indonesia
dan Inggris.

**Cara kerja:** Pada *proactive negotiation*, client mengirim `Accept`, `Accept-Language`, atau
`Accept-Encoding`, lalu server memilih. Bila tidak ada yang cocok, server dapat menjawab
`406 Not Acceptable` atau mengirim representasi bawaan.

**Contoh:** `Accept: application/json` → server mengirim `Content-Type: application/json`.

**Terkait:** Media type, Representation, Header field

**Materi lengkap:** [Parameter, body, dan content negotiation](../../api-security/03-http-request/03-parameter-body-dan-content-negotiation.md), [Accept](../request-headers/accept.md)

## Cookie

**Definisi:** Data kecil berbentuk `nama=nilai` yang diminta server untuk disimpan *user agent*
melalui `Set-Cookie`, lalu dikirim kembali melalui header `Cookie` pada request berikutnya (RFC 6265).

**Fungsi:** Menjaga *state* di atas HTTP yang stateless — paling sering untuk menyimpan session ID.

**Cara kerja:** Browser mengirim cookie **secara otomatis** ke domain yang cocok, dengan memperhatikan
atribut `Secure`, `HttpOnly`, `SameSite`, `Domain`, `Path`, dan masa berlaku. Pengiriman otomatis
inilah yang membuat CSRF perlu dipertimbangkan. Di Android, `HttpURLConnection` baru mengelola cookie
bila aplikasi memasang `CookieHandler`, sedangkan WebView memakai `android.webkit.CookieManager`.

**Contoh:** `Set-Cookie: __Host-sid=8f2c…; Secure; HttpOnly; SameSite=Lax; Path=/`

**Analogi:** Stempel di tangan pengunjung: setiap kali kembali ke pintu yang sama, stempel itu
terlihat tanpa perlu ditunjukkan secara sengaja.

**Terkait:** Session, CSRF, Site, Origin

**Materi lengkap:** [Cookie](../request-headers/cookie.md), [Set-Cookie](../response-headers/set-cookie.md), [Cookie, API key, Basic, dan Bearer](../../api-security/05-authentication/02-cookie-api-key-basic-bearer.md)

## CORS

**Definisi:** *Cross-Origin Resource Sharing* — protokol berbasis header HTTP dalam Fetch Standard
yang memungkinkan server menyatakan origin lain mana yang boleh **membaca** response-nya melalui
JavaScript di browser.

**Alias:** Cross-Origin Resource Sharing

**Fungsi:** Melonggarkan Same-Origin Policy secara terkendali untuk arsitektur dengan frontend dan API
di origin berbeda.

**Cara kerja:** Browser menambahkan `Origin`, mengirim *preflight* bila perlu, lalu membandingkan
header `Access-Control-Allow-*` dari server. Bila tidak cocok, response ditahan dari JavaScript.
Aplikasi Android native tidak menerapkan CORS.

**Contoh:** `Access-Control-Allow-Origin: https://perpustakaan.example`

**Terkait:** Origin, Same-Origin Policy, Preflight request, CSRF

**Materi lengkap:** [CORS headers](../cors-headers/INDEX.md)

> **Penting:** CORS bukan kontrol akses API. CORS melindungi pengguna browser dari situs lain;
> client non-browser tidak terikat olehnya.

## CSRF

**Definisi:** *Cross-Site Request Forgery* — serangan yang membuat browser korban mengirim request
pengubah data ke situs target, menumpang kredensial yang dikirim browser **secara otomatis** (misalnya
cookie sesi).

**Alias:** Cross-Site Request Forgery

**Fungsi:** Istilah ini menamai risiko pada aplikasi dan API yang mengandalkan cookie untuk autentikasi.

**Cara kerja:** Same-Origin Policy tidak mencegah *pengiriman* request lintas situs. Bila server hanya
mengandalkan cookie, request yang dipicu situs lain tampak sah. API yang memakai header `Authorization`
yang ditambahkan JavaScript tidak terdampak dengan cara yang sama, karena browser tidak menambahkan
header itu secara otomatis.

**Contoh:** Mitigasi berlapis: cookie `SameSite`, token anti-CSRF, serta pemeriksaan `Origin` atau
*Fetch Metadata* untuk request yang mengubah data.

**Terkait:** Cookie, Site, Same-Origin Policy, Fetch Metadata

**Materi lengkap:** [Sec-Fetch-Site](../request-headers/sec-fetch-site.md), [CORS headers](../cors-headers/INDEX.md)

## Endpoint

**Definisi:** Titik akses API untuk satu operasi, yaitu kombinasi **method** dan **path** (atau path
template) yang ditangani server. OpenAPI menyebut kombinasi ini *operation*.

**Fungsi:** Unit yang didokumentasikan, diuji, diberi kebijakan otorisasi, dan dipantau.

**Cara kerja:** Router di server mencocokkan method dan path request dengan daftar endpoint, lalu
memanggil handler yang sesuai.

**Contoh:** `GET /v1/books/{bookId}` (membaca buku) dan `POST /v1/loans` (membuat pinjaman) adalah dua
endpoint berbeda.

**Terkait:** API, Resource, HTTP method, Path parameter, OpenAPI

**Materi lengkap:** [API, client, server, dan resource](../../api-security/01-fundamentals/01-api-client-server-dan-resource.md)

> **Catatan:** Setiap endpoint — termasuk versi lama dan endpoint internal — membutuhkan otorisasinya
> sendiri dan harus tercatat di inventaris API.

## Fetch Metadata

**Definisi:** Sekumpulan request header yang ditambahkan browser untuk menjelaskan **konteks** sebuah
request: `Sec-Fetch-Site`, `Sec-Fetch-Mode`, `Sec-Fetch-Dest`, dan `Sec-Fetch-User`.

**Alias:** Fetch Metadata request headers

**Fungsi:** Memberi server informasi tambahan untuk menolak request lintas situs yang tidak diharapkan,
misalnya sebagai lapisan pertahanan terhadap CSRF.

**Cara kerja:** Header bernama `Sec-` termasuk *forbidden request header*, sehingga JavaScript di halaman
tidak dapat mengubahnya. Client non-browser, termasuk aplikasi Android native, tidak mengirimnya,
sehingga ketiadaan header ini harus ditangani dengan hati-hati.

**Contoh:** `Sec-Fetch-Site: cross-site` dengan `Sec-Fetch-Mode: no-cors` pada request pengubah data
dapat ditolak oleh kebijakan isolasi resource.

**Terkait:** CSRF, Origin, Site, Header field

**Materi lengkap:** [Sec-Fetch-Site](../request-headers/sec-fetch-site.md), [Sec-Fetch-Mode](../request-headers/sec-fetch-mode.md), [Sec-Fetch-Dest](../request-headers/sec-fetch-dest.md)

## Header field

**Definisi:** Pasangan **nama dan nilai** yang membawa metadata pesan HTTP, misalnya
`Content-Type: application/json` (RFC 9110 §5). Nama header tidak peka huruf besar/kecil.

**Alias:** header, HTTP header, field, header HTTP

**Fungsi:** Menjelaskan konten (tipe, panjang, encoding), mengatur cache, membawa kredensial,
mengatur negosiasi, dan meminta browser menerapkan kebijakan keamanan.

**Cara kerja:** Header ditulis setelah *request line* atau *status line*. Di HTTP/2 dan HTTP/3, header
dikompresi dan nama ditulis huruf kecil. Nama header resmi terdaftar di IANA HTTP Field Name Registry.

**Contoh:** `Authorization: Bearer mF_9.B5f-4.1JqM` (request) dan `Cache-Control: no-store` (response).

**Terkait:** Request, Response, Body, Media type

**Materi lengkap:** [Kamus header](/http-reference/headers), [Request headers](../request-headers/INDEX.md), [Response headers](../response-headers/INDEX.md)

## HTTP

**Definisi:** *Hypertext Transfer Protocol* — protokol aplikasi berbasis request/response yang
stateless untuk sistem informasi terdistribusi. Semantiknya didefinisikan di RFC 9110 (Juni 2022).

**Alias:** Hypertext Transfer Protocol

**Fungsi:** Bahasa bersama antara client dan server di web dan di sebagian besar API modern.

**Cara kerja:** Client mengirim request (method, target, header, body); server mengirim response
(status code, header, body). Semantik yang sama dibawa oleh beberapa versi protokol.

**Contoh:** `GET /v1/books HTTP/1.1` → `HTTP/1.1 200 OK`

**Terkait:** HTTPS, Request, Response, HTTP version, Stateless

**Materi lengkap:** [Pesan HTTP](../http-messages/INDEX.md), [HTTP Message Explorer](/http-reference/explorer)

## HTTP method

**Definisi:** Token di awal request yang menyatakan **tujuan** request terhadap resource (RFC 9110 §9).
Nama method peka huruf besar/kecil.

**Alias:** method, metode HTTP, request method

**Fungsi:** Memberi tahu server dan perantara (cache, proxy) apa yang diminta: membaca (`GET`),
membuat atau memproses (`POST`), mengganti (`PUT`), memperbarui sebagian (`PATCH`), menghapus
(`DELETE`), dan lain-lain.

**Cara kerja:** Setiap method memiliki sifat *safe*, *idempotent*, dan *cacheable* yang memengaruhi
retry dan caching. `PATCH` didefinisikan di RFC 5789; daftar lengkap ada di IANA HTTP Method Registry.

**Contoh:** `DELETE /v1/loans/L-2041`

**Terkait:** Request line, Safe method, Idempotency, Endpoint

**Materi lengkap:** [HTTP methods](../http-methods/INDEX.md), [HTTP methods dan sifatnya](../../api-security/03-http-request/02-http-methods-dan-sifatnya.md)

## HTTP version

**Definisi:** Versi protokol yang dipakai untuk mengirim pesan: HTTP/1.1 (RFC 9112), HTTP/2
(RFC 9113), atau HTTP/3 (RFC 9114). Ketiganya membawa semantik yang sama dari RFC 9110.

**Alias:** versi HTTP, protocol version

**Fungsi:** Menentukan cara pesan dibingkai dan dikirim melalui jaringan.

**Cara kerja:** HTTP/1.1 berbentuk teks dan menulis versinya di *request line* dan *status line*.
HTTP/2 memakai framing biner dan multiplexing di satu koneksi TCP. HTTP/3 berjalan di atas QUIC.
Pada HTTP/2 dan HTTP/3, versi dinegosiasikan saat koneksi dibuat dan tidak ditulis di setiap pesan.

**Contoh:** `HTTP/1.1` pada `GET /v1/books HTTP/1.1`

**Terkait:** HTTP, Request line, Status line

**Materi lengkap:** [Pesan HTTP](../http-messages/INDEX.md), [Dari domain ke koneksi aman](../../api-security/01-fundamentals/02-dari-domain-ke-koneksi-aman.md)

## HTTPS

**Definisi:** HTTP yang dijalankan di atas **TLS** — skema URI `https` (RFC 9110 §4.2.2).

**Alias:** HTTP over TLS

**Fungsi:** Menjaga kerahasiaan dan integritas pesan, serta membuktikan identitas server melalui
sertifikat.

**Cara kerja:** Client memverifikasi sertifikat server terhadap *trust anchor*, lalu bertukar pesan
HTTP di kanal terenkripsi. Sejak Android 9 (API 28), lalu lintas cleartext dinonaktifkan secara bawaan
melalui Network Security Configuration.

**Contoh:** `https://api.dompetku.example/v1/transfers`

**Terkait:** TLS, HTTP, Bearer token

**Materi lengkap:** [Dari domain ke koneksi aman](../../api-security/01-fundamentals/02-dari-domain-ke-koneksi-aman.md), [Strict-Transport-Security](../security-headers/strict-transport-security.md)

> **Catatan:** HTTPS membuktikan identitas server dan melindungi kanal, bukan menjamin server atau
> datanya tepercaya.

## Identification

**Definisi:** Tindakan **menyatakan** identitas, misalnya memasukkan username, alamat email, atau nomor
anggota — tanpa bukti.

**Alias:** identifikasi

**Fungsi:** Langkah pertama sebelum autentikasi: sistem perlu tahu identitas mana yang sedang diklaim.

**Cara kerja:** Klaim identitas diikuti pembuktian (autentikasi), lalu keputusan hak akses (otorisasi).
Mencampuradukkan ketiganya — misalnya mempercayai `memberId` dari body request sebagai identitas —
adalah sumber kesalahan otorisasi.

**Contoh:** Mengetik `M-77` di kolom nomor anggota adalah identifikasi; memasukkan kata sandi yang benar
adalah autentikasi.

**Terkait:** Authentication, Authorization

**Materi lengkap:** [Identifikasi, autentikasi, dan sesi](../../api-security/05-authentication/01-identifikasi-autentikasi-dan-sesi.md)

## Idempotency

**Definisi:** Sifat sebuah method ketika beberapa request identik memiliki **efek yang dimaksudkan**
sama terhadap server seperti satu request saja (RFC 9110 §9.2.2).

**Alias:** idempotensi, idempotent, idempoten

**Fungsi:** Menentukan request mana yang aman diulang otomatis setelah timeout atau koneksi terputus.

**Cara kerja:** `PUT`, `DELETE`, dan semua *safe method* bersifat idempotent; `POST` dan `PATCH` tidak
dijamin idempotent. Response dapat berbeda — misalnya `DELETE` kedua menghasilkan `404` — tetapi
keadaan server tetap sama.

**Contoh:** `PUT /v1/members/M-77/preferences` dengan body yang sama dua kali tetap menghasilkan
preferensi yang sama, sedangkan `POST /v1/transfers` dua kali dapat membuat dua transfer.

**Terkait:** HTTP method, Safe method, Idempotency key, Conditional request

**Materi lengkap:** [HTTP methods](../http-methods/INDEX.md), [HTTP methods dan sifatnya](../../api-security/03-http-request/02-http-methods-dan-sifatnya.md)

## Idempotency key

**Definisi:** Nilai unik yang dibuat client dan dikirim melalui header `Idempotency-Key`, agar server
dapat mengenali **pengulangan** request yang tidak idempotent (misalnya `POST`) dan mengembalikan hasil
yang sama tanpa memproses ulang.

**Alias:** Idempotency-Key

**Fungsi:** Mencegah transaksi ganda saat client mengulang request setelah timeout atau error jaringan.

**Cara kerja:** Server menyimpan kunci beserta hasil pemrosesan pertama. Request berikutnya dengan kunci
yang sama mendapat hasil tersimpan. Header ini masih **Internet-Draft** IETF
(draft-ietf-httpapi-idempotency-key-header-09, 21 November 2026), belum RFC.

**Contoh:** `Idempotency-Key: "6f1c2d3e-0000-4a5b-8c9d-0123456789ab"` pada `POST /v1/transfers` (nilainya
berupa *String* Structured Field sehingga ditulis dalam tanda kutip)

**Terkait:** Idempotency, HTTP method, Status code

**Materi lengkap:** [504 Gateway Timeout](../status-codes/504-gateway-timeout.md), [Perbandingan status code](../status-codes/perbandingan-status-code.md)

## JSON

**Definisi:** *JavaScript Object Notation* — format teks untuk data terstruktur berupa object, array,
string, number, boolean, dan `null` (RFC 8259, Desember 2017, STD 90). Media type-nya `application/json`.

**Alias:** JavaScript Object Notation

**Fungsi:** Format pertukaran data yang paling umum di web API.

**Cara kerja:** RFC 8259 mewajibkan JSON yang dipertukarkan antarsistem di luar ekosistem tertutup
memakai UTF-8. RFC 8259 juga menyatakan nama di dalam object **sebaiknya** unik; bila tidak unik,
perilaku penerima tidak dapat diprediksi — alasan untuk memakai parser yang konsisten di semua lapisan.

**Contoh:** `{"id":"B-1024","title":"Sejarah Nusantara","available":true}`

**Terkait:** Media type, Serialization, Body

**Materi lengkap:** [Representation & content types](../content-types/INDEX.md)

## JWT

**Definisi:** *JSON Web Token* — format ringkas dan aman untuk URL yang merepresentasikan *claims*
(pernyataan) yang dipertukarkan antarpihak (RFC 7519, Mei 2015).

**Alias:** JSON Web Token

**Fungsi:** Membawa informasi seperti identitas subjek (`sub`), penerbit (`iss`), audiens (`aud`), dan
masa berlaku (`exp`) yang dapat diverifikasi tanpa menghubungi penerbit pada setiap request.

**Cara kerja:** JWT yang ditandatangani (JWS) terdiri dari `header.payload.signature` yang di-*encode*
base64url. Payload dapat dibaca siapa pun; tanda tangan menjamin **integritas**, bukan kerahasiaan.
Penerima wajib membatasi algoritma yang diterima serta memvalidasi tanda tangan, `exp`, `iss`, dan
`aud` (RFC 8725).

**Contoh:** Struktur konseptual: `eyJhbGciOi…` (header) `.` `eyJzdWIiOi…` (payload) `.` `SflKxw…` (signature)

**Analogi:** Surat keterangan bersegel: isinya dapat dibaca siapa saja, tetapi segel membuktikan surat
tidak diubah dan berasal dari penerbit yang sah.

**Terkait:** Token, Access token, Bearer token, OpenID Connect

**Materi lengkap:** [JSON Web Token](../../api-security/05-authentication/03-json-web-token.md)

## Least privilege

**Definisi:** Prinsip bahwa setiap entitas — pengguna, layanan, API key, token, akun database — hanya
diberi hak **seminimal** yang dibutuhkan untuk tugasnya, selama waktu yang dibutuhkan.

**Alias:** principle of least privilege, prinsip hak akses minimum

**Fungsi:** Membatasi dampak ketika akun, token, atau komponen disalahgunakan.

**Cara kerja:** Diterapkan melalui peran yang sempit, *scope* token yang terbatas, akun layanan
terpisah per fungsi, dan peninjauan hak secara berkala.

**Contoh:** Token aplikasi katalog hanya memiliki scope `books:read`, sehingga tidak dapat dipakai untuk
membuat pinjaman.

**Terkait:** Authorization, RBAC, ABAC, API key

**Materi lengkap:** [Model otorisasi: RBAC dan ABAC](../../api-security/06-authorization/01-model-otorisasi-rbac-abac.md)

## Mass assignment

**Definisi:** Kesalahan ketika API mengikat (*bind*) input client langsung ke properti objek internal,
sehingga client dapat mengubah properti yang seharusnya tidak boleh diubahnya. Dalam OWASP API Security
Top 10 (2023), masalah ini termasuk **API3:2023 — Broken Object Property Level Authorization**.

**Fungsi:** Istilah ini menamai risiko otorisasi pada tingkat **properti**, bukan objek.

**Cara kerja:** Framework memetakan semua field JSON ke model. Bila model memiliki field sensitif
(misalnya `role` atau `isVerified`), field itu ikut terisi dari request.

**Contoh:** Konseptual: endpoint pembaruan profil anggota ikut menerima field `membershipLevel`. Mitigasinya
adalah daftar properti yang boleh ditulis (*allowlist*, misalnya melalui DTO) dan validasi skema.

**Terkait:** Serialization, Authorization, JSON

**Materi lengkap:** [API3:2023 — Broken Object Property Level Authorization](../../api-security/07-owasp-api-security/API3-broken-object-property-level-authorization.md)

## Media type

**Definisi:** Pengenal format data berbentuk `type/subtype` dengan parameter opsional, misalnya
`application/json` atau `text/html; charset=utf-8` (RFC 9110 §8.3.1). Media type resmi terdaftar di IANA.

**Alias:** MIME type, content type, tipe media

**Fungsi:** Memberi tahu penerima cara menafsirkan body.

**Cara kerja:** Dipakai di `Content-Type` (format body yang dikirim) dan `Accept` (format yang diterima).
Sufiks seperti `+json` menunjukkan struktur dasar, misalnya `application/problem+json`.

**Contoh:** `Content-Type: application/problem+json`

**Terkait:** Content negotiation, JSON, Header field, Problem details

**Materi lengkap:** [Representation & content types](../content-types/INDEX.md), [Content-Type](../content-types/content-type.md)

## MFA

**Definisi:** *Multi-factor authentication* — autentikasi yang memakai dua atau lebih faktor dari
**kategori berbeda**: sesuatu yang diketahui (kata sandi, PIN), dimiliki (perangkat, kunci keamanan),
atau melekat pada diri (biometrik).

**Alias:** Multi-factor authentication, autentikasi multifaktor, 2FA

**Fungsi:** Menjaga akun tetap terlindungi walaupun satu faktor bocor.

**Cara kerja:** Setelah faktor pertama, sistem meminta faktor kedua. Untuk operasi sensitif, API dapat
meminta autentikasi yang lebih kuat pada saat itu juga (*step-up authentication*, RFC 9470).

**Contoh:** Transfer DompetKu di atas batas tertentu meminta konfirmasi biometrik di perangkat terdaftar.
Dua kata sandi berbeda **bukan** MFA, karena keduanya dari kategori yang sama.

**Terkait:** Authentication, Token, Session

**Materi lengkap:** [Siklus token, MFA, dan identitas perangkat](../../api-security/05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md)

## Middleware

**Definisi:** Komponen di dalam *pipeline* pemrosesan request pada framework server yang berjalan
**sebelum** handler (memeriksa atau mengubah request) dan/atau **sesudahnya** (mengubah response).

**Fungsi:** Menangani urusan lintas endpoint secara konsisten: autentikasi, logging, CORS, parsing body,
pembatasan ukuran, dan *rate limiting*.

**Cara kerja:** Middleware dijalankan berurutan; urutan menentukan perilaku. Misalnya, preflight CORS
harus dijawab sebelum middleware yang mewajibkan kredensial, sedangkan otorisasi tingkat objek tetap
berada di handler atau lapisan layanan yang mengenal data.

**Contoh:** Urutan konseptual: `requestId → logging → CORS → authentication → rateLimit → handler`

**Analogi:** Pos-pos pemeriksaan berurutan di bandara: setiap pos punya tugas sendiri, dan urutannya penting.

**Terkait:** API gateway, Request, Response, Authentication, CORS

**Materi lengkap:** [Komponen infrastruktur API](../../api-security/01-fundamentals/03-komponen-infrastruktur-api.md), [Siklus request-response dan state](../../api-security/01-fundamentals/04-siklus-request-response-dan-state.md)

## OAuth 2.0

**Definisi:** Kerangka **otorisasi** (RFC 6749, Oktober 2012) yang memungkinkan aplikasi pihak ketiga
memperoleh akses terbatas ke layanan HTTP atas nama pemilik resource, melalui access token yang
diterbitkan *authorization server*.

**Alias:** OAuth, OAuth2

**Fungsi:** Memberi akses tanpa membagikan kata sandi pengguna ke aplikasi client.

**Cara kerja:** Empat peran: *resource owner*, *client*, *authorization server*, dan *resource server*.
Praktik terbaik terkini ada di RFC 9700 (Januari 2025): PKCE, tanpa *implicit grant*, dan pencocokan
redirect URI secara persis. OAuth 2.1 masih Internet-Draft.

**Contoh:** Aplikasi Android Perpustakaan Nusantara membuka halaman login di browser, menerima
*authorization code*, lalu menukarnya dengan access token.

**Terkait:** Access token, Refresh token, OpenID Connect, Authorization

**Materi lengkap:** [OAuth 2.0 dan OpenID Connect](../../api-security/05-authentication/04-oauth2-dan-openid-connect.md)

> **Catatan:** OAuth 2.0 sendiri bukan protokol autentikasi pengguna. Untuk mengetahui *siapa*
> penggunanya, gunakan OpenID Connect.

## OpenAPI

**Definisi:** *OpenAPI Specification* (OAS) — standar yang tidak bergantung bahasa pemrograman untuk
mendeskripsikan HTTP API: path, operation, parameter, skema request dan response, serta skema keamanan,
dalam format JSON atau YAML. Versi terbaru di situs resmi saat verifikasi adalah 3.2.1.

**Alias:** OpenAPI Specification, OAS

**Fungsi:** Menjadi kontrak yang dapat dibaca manusia dan mesin — untuk dokumentasi, pembuatan kode,
validasi, dan inventaris API.

**Cara kerja:** Setiap operation dideskripsikan dengan parameter (`path`, `query`, `header`, `cookie`,
serta `querystring` sejak 3.2), `requestBody`, `responses`, dan `security`. Field `security` hanya
**mendeskripsikan** persyaratan keamanan; penegakannya tetap di server.

**Contoh:** Operation `GET /v1/loans/{loanId}` dengan parameter path `loanId` dan response `200`, `401`,
`403`, `404`.

**Terkait:** API, Endpoint, Path parameter, Query parameter

**Materi lengkap:** [Membaca dokumentasi API dan OpenAPI](../../api-security/08-secure-api-design/02-membaca-dokumentasi-api-dan-openapi.md)

## OpenID Connect

**Definisi:** Lapisan **identitas** di atas OAuth 2.0 (OpenID Connect Core 1.0) yang memungkinkan client
memverifikasi identitas pengguna melalui **ID Token** berformat JWT.

**Alias:** OIDC

**Fungsi:** Menambahkan autentikasi pengguna yang terstandar di atas alur OAuth 2.0 (*single sign-on*,
"Masuk dengan …").

**Cara kerja:** *OpenID Provider* menerbitkan ID Token untuk client dan access token untuk memanggil
API. ID Token ditujukan bagi client, bukan untuk dikirim ke API sebagai pengganti access token.

**Contoh:** Scope `openid profile` pada permintaan otorisasi menandai alur OpenID Connect.

**Terkait:** OAuth 2.0, JWT, Authentication, Access token

**Materi lengkap:** [OAuth 2.0 dan OpenID Connect](../../api-security/05-authentication/04-oauth2-dan-openid-connect.md)

## Origin

**Definisi:** Identitas asal konten web yang terdiri dari **scheme, host, dan port** (RFC 6454). Dua URL
*same-origin* hanya bila ketiganya sama.

**Fungsi:** Dasar Same-Origin Policy dan CORS: browser membatasi interaksi antarorigin.

**Cara kerja:** Browser menyertakan header `Origin` pada request lintas origin dan pada request dengan
method selain `GET`/`HEAD`. Origin juga dapat bersifat *opaque* dan diserialisasi `null`, misalnya
untuk dokumen ber-sandbox.

**Contoh:** `https://perpustakaan.example` dan `https://api.perpustakaan.example` berbeda origin
(host berbeda) tetapi *same-site*.

**Terkait:** Same-Origin Policy, CORS, Site, CSRF

**Materi lengkap:** [Origin](../request-headers/origin.md), [CORS headers](../cors-headers/INDEX.md)

## Path parameter

**Definisi:** Bagian variabel dari path URL yang biasanya mengidentifikasi resource tertentu, misalnya
`{loanId}` pada `/v1/loans/{loanId}`. OpenAPI menyebut lokasi parameter ini `path`, dan parameter
path selalu wajib.

**Alias:** parameter path

**Fungsi:** Menunjuk satu resource atau sub-resource secara langsung.

**Cara kerja:** Router mengekstrak nilai dari path dan meneruskannya ke handler. Nilai ini tetap
**input client**: server harus memvalidasinya dan memeriksa apakah pemanggil berhak atas objek tersebut.

**Contoh:** `GET /v1/loans/L-2041` → `loanId = "L-2041"`

**Terkait:** Query parameter, Request target, BOLA, Endpoint

**Materi lengkap:** [Parameter, body, dan content negotiation](../../api-security/03-http-request/03-parameter-body-dan-content-negotiation.md)

> **Catatan:** ID yang sulit ditebak (misalnya UUID) hanya lapisan tambahan; ID tersebut tidak
> menggantikan pemeriksaan otorisasi per objek.

## Preflight request

**Definisi:** Request `OPTIONS` yang dikirim browser **sebelum** request CORS yang tidak memenuhi syarat
*simple request*, untuk menanyakan apakah method dan header yang akan dipakai diizinkan server.

**Alias:** preflight, CORS preflight

**Fungsi:** Melindungi server lama yang tidak memahami CORS dari request lintas origin yang sebelumnya
tidak mungkin dikirim browser.

**Cara kerja:** Browser mengirim `Origin`, `Access-Control-Request-Method`, dan bila perlu
`Access-Control-Request-Headers`, tanpa kredensial. Request sebenarnya hanya dikirim bila jawaban
server mengizinkan.

**Contoh:** `PATCH` dengan `Content-Type: application/json` dan `Authorization` selalu didahului preflight.

**Terkait:** CORS, Origin, HTTP method

**Materi lengkap:** [CORS headers](../cors-headers/INDEX.md), [Access-Control-Request-Method](../cors-headers/access-control-request-method.md)

## Problem details

**Definisi:** Format standar untuk menyampaikan detail error yang dapat dibaca mesin di response HTTP
API (RFC 9457, Juli 2023, menggantikan RFC 7807), dengan media type `application/problem+json`.

**Alias:** RFC 9457, application/problem+json, problem details for HTTP APIs

**Fungsi:** Menyeragamkan error sehingga client dapat menanganinya secara konsisten.

**Cara kerja:** Anggota standar adalah `type`, `title`, `status`, `detail`, dan `instance`, ditambah
*extension members*. Bila `type` tidak disebut, nilainya dianggap `about:blank`.

**Contoh:** `{"type":"https://perpustakaan.example/problems/loan-limit","title":"Batas pinjaman tercapai","status":409}`

**Terkait:** Status code, Response, Media type

**Materi lengkap:** [Standard error response (RFC 9457)](../../api-security/04-http-response/03-standard-error-response-rfc-9457.md)

> **Catatan:** `detail` ditujukan bagi manusia dan tidak boleh memuat stack trace, query database,
> atau detail infrastruktur internal.

## Query parameter

**Definisi:** Pasangan nama dan nilai setelah tanda `?` pada URL, misalnya `?q=sejarah&page=2`.
RFC 3986 mendefinisikan komponen *query* secara umum; format `nama=nilai&…` adalah konvensi.

**Alias:** query string, parameter query

**Fungsi:** Pencarian, filter, pengurutan, dan pagination.

**Cara kerja:** URL lengkap — termasuk query — sering tercatat di log server dan proxy, riwayat browser,
serta dapat bocor melalui `Referer`. Karena itu rahasia tidak diletakkan di query. RFC 6750 menyarankan
agar access token **tidak** dikirim lewat query kecuali tidak ada cara lain.

**Contoh:** `GET /v1/books?q=sejarah&sort=-year&page=2`

**Terkait:** Path parameter, Request target, URL

**Materi lengkap:** [Parameter, body, dan content negotiation](../../api-security/03-http-request/03-parameter-body-dan-content-negotiation.md)

## Rate limiting

**Definisi:** Pembatasan jumlah request — atau biaya sumber daya — per client, akun, API key, atau alamat
IP dalam rentang waktu tertentu.

**Alias:** pembatasan laju, throttling

**Fungsi:** Menjaga ketersediaan layanan dan membatasi penyalahgunaan alur bisnis.

**Cara kerja:** Saat batas terlampaui, server menjawab `429 Too Many Requests`, sebaiknya dengan
`Retry-After`. Header `RateLimit-Policy` dan `RateLimit` masih Internet-Draft IETF.

**Contoh:** Maksimal 5 percobaan login per akun per 15 menit; maksimal 60 pencarian katalog per menit
per token.

**Terkait:** API gateway, Middleware, Status code

**Materi lengkap:** [429 Too Many Requests](../status-codes/429-too-many-requests.md), [Retry-After](../response-headers/retry-after.md), [API4:2023 — Unrestricted Resource Consumption](../../api-security/07-owasp-api-security/API4-unrestricted-resource-consumption.md)

## RBAC

**Definisi:** *Role-Based Access Control* — model otorisasi yang memberikan izin kepada **peran**,
lalu memberikan peran kepada pengguna.

**Alias:** Role-Based Access Control

**Fungsi:** Menyederhanakan pengelolaan hak untuk banyak pengguna dengan tugas serupa.

**Cara kerja:** Peran seperti `anggota`, `pustakawan`, dan `admin` memiliki daftar izin. Server
memeriksa peran pemanggil untuk setiap fungsi. RBAC saja tidak dapat menyatakan "hanya pinjaman milik
sendiri", sehingga perlu digabung dengan pemeriksaan tingkat objek atau atribut.

**Contoh:** Hanya peran `pustakawan` yang boleh memanggil `POST /v1/books`.

**Terkait:** ABAC, Authorization, Least privilege

**Materi lengkap:** [Model otorisasi: RBAC dan ABAC](../../api-security/06-authorization/01-model-otorisasi-rbac-abac.md)

## Reason phrase

**Definisi:** Teks deskriptif setelah status code pada *status line* HTTP/1.1, misalnya `Not Found`
pada `HTTP/1.1 404 Not Found`.

**Fungsi:** Membantu manusia membaca pesan mentah.

**Cara kerja:** RFC 9112 menyatakan client **sebaiknya mengabaikan** isi reason phrase karena tidak
dapat diandalkan sebagai kanal informasi. HTTP/2 dan HTTP/3 tidak membawanya sama sekali. Logika client
selalu didasarkan pada angka status code.

**Contoh:** `HTTP/1.1 422 Unprocessable Content`

**Terkait:** Status line, Status code

**Materi lengkap:** [Anatomi HTTP response](../../api-security/04-http-response/01-anatomi-http-response.md)

## Redirect

**Definisi:** Response `3xx` yang meminta client melakukan request lain, biasanya ke URI di header
`Location`.

**Alias:** pengalihan, redirection

**Fungsi:** Memindahkan resource, mengarahkan setelah pemrosesan form, atau memaksa HTTPS.

**Cara kerja:** `301` dan `308` bersifat permanen; `302` dan `307` sementara; `303` mengarahkan ke
resource lain dengan `GET`. `307` dan `308` mempertahankan method dan body. Fetch Standard menghapus
header `Authorization` saat redirect berpindah ke origin lain.

**Contoh:** `HTTP/1.1 308 Permanent Redirect` + `Location: https://api.perpustakaan.example/v2/books`

**Terkait:** Status code, Header field, URL

**Materi lengkap:** [Status code 3xx](../status-codes/3xx-redirection.md), [Location](../response-headers/location.md), [Redirect, caching, dan pagination](../../api-security/04-http-response/02-redirect-caching-dan-pagination.md)

> **Catatan:** Tujuan redirect yang diambil dari input pengguna harus divalidasi dengan allowlist untuk
> mencegah *open redirect*.

## Refresh token

**Definisi:** Kredensial untuk memperoleh access token baru ketika access token kedaluwarsa (RFC 6749
§1.5). Refresh token hanya dikirim ke *authorization server*, tidak pernah ke resource server.

**Fungsi:** Memungkinkan access token berumur pendek tanpa memaksa pengguna login berulang kali.

**Cara kerja:** RFC 9700 mensyaratkan refresh token untuk *public client* — termasuk aplikasi Android —
terikat ke pengirim (*sender-constrained*) atau dirotasi setiap kali dipakai. Di Android, simpan di
penyimpanan yang dilindungi kunci Android Keystore.

**Contoh:** `POST /oauth/token` dengan `grant_type=refresh_token` menghasilkan access token baru dan,
bila rotasi aktif, refresh token baru.

**Terkait:** Access token, OAuth 2.0, Token

**Materi lengkap:** [Siklus token, MFA, dan identitas perangkat](../../api-security/05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md)

## Representation

**Definisi:** Informasi yang mencerminkan keadaan resource — masa lalu, sekarang, atau yang
diinginkan — dalam format yang dapat dikirim melalui protokol (RFC 9110 §3.2).

**Alias:** representasi

**Fungsi:** Memisahkan **resource** (konsep, misalnya "buku B-1024") dari **bentuk kirimannya**
(JSON, XML, atau ringkasan bahasa Inggris).

**Cara kerja:** Satu resource dapat memiliki beberapa representasi yang dipilih lewat content
negotiation. Metadata representasi dibawa header seperti `Content-Type`, `Content-Language`, dan `ETag`.

**Contoh:** `GET /v1/books/B-1024` dengan `Accept: application/json` menghasilkan representasi JSON buku.

**Terkait:** Resource, Media type, Content negotiation, REST

**Materi lengkap:** [Representation & content types](../content-types/INDEX.md), [REST dan RESTful](../../api-security/02-api-architecture/01-rest-dan-restful.md)

## Request

**Definisi:** Pesan dari client ke server yang meminta aksi terhadap resource. Request terdiri dari
*request line* (di HTTP/2 dan HTTP/3: *pseudo-header*), header field, dan body opsional.

**Alias:** HTTP request, permintaan

**Fungsi:** Menyampaikan apa yang diminta (method dan target), konteks (header), dan data (body).

**Cara kerja:** Server membaca request, menjalankan middleware (autentikasi, validasi), memanggil
handler, lalu membalas dengan response.

**Contoh:** `GET /v1/books?q=sejarah HTTP/1.1` + `Host: api.perpustakaan.example` + `Accept: application/json`

**Terkait:** Response, Request line, Header field, Body, HTTP method

**Materi lengkap:** [Anatomi HTTP request](../../api-security/03-http-request/01-anatomi-http-request.md), [HTTP Message Explorer](/http-reference/explorer)

## Request line

**Definisi:** Baris pertama request HTTP/1.1 dengan format `method SP request-target SP HTTP-version`
(RFC 9112 §3).

**Fungsi:** Menyatakan method, target, dan versi protokol dalam satu baris.

**Cara kerja:** Di HTTP/2 dan HTTP/3, informasi yang sama dibawa *pseudo-header field* `:method`,
`:scheme`, `:authority`, dan `:path`.

**Contoh:** `POST /v1/loans HTTP/1.1`

**Terkait:** HTTP method, Request target, HTTP version, Request

**Materi lengkap:** [Anatomi HTTP request](../../api-security/03-http-request/01-anatomi-http-request.md), [Pesan HTTP](../http-messages/INDEX.md)

## Request target

**Definisi:** Bagian *request line* yang mengidentifikasi resource tujuan (RFC 9112 §3.2). Bentuk
paling umum adalah *origin-form*: path dan query, misalnya `/v1/books?q=sejarah`.

**Alias:** target request

**Fungsi:** Bersama header `Host`, membentuk URI target yang dimaksud client.

**Cara kerja:** Ada empat bentuk: *origin-form* (umum), *absolute-form* (ke proxy), *authority-form*
(untuk `CONNECT`, misalnya `host:443`), dan *asterisk-form* (`OPTIONS *`). Fragment (`#…`) tidak pernah
dikirim ke server.

**Contoh:** `/v1/loans/L-2041` pada `GET /v1/loans/L-2041 HTTP/1.1`

**Terkait:** URL, Path parameter, Query parameter, Request line

**Materi lengkap:** [Anatomi HTTP request](../../api-security/03-http-request/01-anatomi-http-request.md)

## Resource

**Definisi:** Target request HTTP — apa pun yang dapat diidentifikasi dengan URI, misalnya sebuah buku,
pinjaman, koleksi buku, atau hasil pencarian (RFC 9110 §3.1).

**Alias:** sumber daya

**Fungsi:** Unit konseptual yang diekspos API; client berinteraksi dengannya melalui representasi.

**Cara kerja:** Desain API berorientasi resource memakai URI untuk resource dan method untuk aksi:
`GET /v1/loans` (koleksi), `GET /v1/loans/L-2041` (satu pinjaman).

**Contoh:** Resource "pinjaman L-2041" diidentifikasi oleh `https://api.perpustakaan.example/v1/loans/L-2041`.

**Terkait:** Representation, Endpoint, URL, REST

**Materi lengkap:** [API, client, server, dan resource](../../api-security/01-fundamentals/01-api-client-server-dan-resource.md)

## Response

**Definisi:** Pesan dari server sebagai jawaban atas request. Response terdiri dari *status line*
(di HTTP/2 dan HTTP/3: pseudo-header `:status`), header field, dan body opsional.

**Alias:** HTTP response

**Fungsi:** Menyampaikan hasil pemrosesan (status code), metadata (header), dan data (body).

**Cara kerja:** Setiap request mendapat satu response final, yang dapat didahului response informasional `1xx`.

**Contoh:** `HTTP/1.1 201 Created` + `Location: /v1/loans/L-2041`

**Terkait:** Request, Status line, Status code, Header field, Body

**Materi lengkap:** [Anatomi HTTP response](../../api-security/04-http-response/01-anatomi-http-response.md), [Kamus status code](/http-reference/status-codes)

## REST

**Definisi:** *Representational State Transfer* — gaya arsitektur yang dirumuskan Roy Fielding (disertasi,
2000) dengan batasan: client-server, stateless, cache, uniform interface, layered system, dan
code-on-demand (opsional).

**Alias:** Representational State Transfer, RESTful

**Fungsi:** Memberi prinsip desain untuk sistem terdistribusi yang skalabel; dalam praktik, "RESTful API"
berarti API berorientasi resource yang memakai semantik HTTP.

**Cara kerja:** Resource diidentifikasi URI, dimanipulasi melalui representasi, dan setiap request
membawa informasi yang dibutuhkan untuk memprosesnya.

**Contoh:** `GET /v1/books/B-1024`, `PATCH /v1/books/B-1024`, `DELETE /v1/books/B-1024`

**Terkait:** Resource, Representation, Stateless, HTTP method

**Materi lengkap:** [REST dan RESTful](../../api-security/02-api-architecture/01-rest-dan-restful.md)

> **Catatan:** REST adalah gaya arsitektur, bukan protokol atau standar dengan spesifikasi resmi.

## Reverse proxy

**Definisi:** Server di depan satu atau lebih server asal yang menerima request client atas nama server
asal, lalu meneruskannya.

**Fungsi:** Terminasi TLS, *load balancing*, caching, kompresi, dan penyaringan request.

**Cara kerja:** Proxy biasanya menambahkan informasi client asli melalui header `Forwarded` (RFC 7239)
atau `X-Forwarded-For`. Server hanya boleh mempercayai header ini bila berasal dari proxy yang dikenal.

**Contoh:** Load balancer menerima `https://api.perpustakaan.example` dan meneruskan ke beberapa
instance layanan di jaringan internal.

**Terkait:** API gateway, CDN, Server, Middleware

**Materi lengkap:** [Komponen infrastruktur API](../../api-security/01-fundamentals/03-komponen-infrastruktur-api.md)

## Safe method

**Definisi:** Method yang semantiknya **hanya membaca**: `GET`, `HEAD`, `OPTIONS`, dan `TRACE`
(RFC 9110 §9.2.1). Client tidak meminta perubahan keadaan di server.

**Alias:** method aman

**Fungsi:** Memungkinkan browser, crawler, dan cache melakukan prefetch atau retry tanpa efek samping
yang diminta.

**Cara kerja:** *Safe* bukan berarti *secure*. Bila implementasi membuat `GET` mengubah data (misalnya
`GET /v1/loans/L-2041/cancel`), perantara atau prefetch dapat memicu perubahan yang tidak diinginkan.

**Contoh:** `GET /v1/books` aman; `POST /v1/loans` tidak.

**Terkait:** HTTP method, Idempotency

**Materi lengkap:** [HTTP methods](../http-methods/INDEX.md)

## Same-Origin Policy

**Definisi:** Aturan dasar keamanan browser yang membatasi interaksi antara dokumen atau skrip dari
satu origin dengan resource dari origin lain.

**Alias:** SOP, kebijakan same-origin

**Fungsi:** Mencegah situs lain membaca data yang dapat diakses pengguna di situs Anda.

**Cara kerja:** Menurut MDN, *cross-origin writes* (tautan, redirect, pengiriman form) dan *embedding*
umumnya diizinkan, sedangkan *cross-origin reads* umumnya dilarang. CORS adalah cara server
melonggarkan pembatasan baca.

**Contoh:** Skrip di `https://situs-lain.example` tidak dapat membaca response
`https://api.perpustakaan.example/v1/loans` kecuali API mengizinkannya melalui CORS.

**Terkait:** Origin, CORS, CSRF, Site

**Materi lengkap:** [CORS headers](../cors-headers/INDEX.md)

## Serialization

**Definisi:** Proses mengubah objek di memori menjadi format yang dapat dikirim atau disimpan (misalnya
JSON). Proses kebalikannya disebut *deserialization*.

**Alias:** serialisasi, deserialization, deserialisasi

**Fungsi:** Menjembatani model data di kode dengan body request dan response.

**Cara kerja:** Library mengonversi field objek ke JSON dan sebaliknya. Dua risiko desain muncul di sini:
**over-serialization** (field internal ikut terkirim dalam response) dan **binding** otomatis input ke
objek internal (*mass assignment*). Keduanya dibahas dalam API3:2023.

**Contoh:** Objek `Member` memiliki `passwordHash`; DTO response hanya berisi `id`, `name`, dan
`membershipLevel`.

**Terkait:** JSON, Mass assignment, Media type, Body

**Materi lengkap:** [API3:2023 — Broken Object Property Level Authorization](../../api-security/07-owasp-api-security/API3-broken-object-property-level-authorization.md)

## Server

**Definisi:** Program yang menerima koneksi untuk melayani request HTTP dengan mengirim response.
*Origin server* adalah server yang memiliki resource; di antaranya dapat terdapat perantara seperti proxy,
gateway, dan CDN.

**Fungsi:** Menegakkan aturan bisnis, autentikasi, otorisasi, dan validasi — lapisan yang dikendalikan
pemilik sistem.

**Cara kerja:** Server menerima request, memprosesnya melalui middleware dan handler, lalu mengirim
response dengan status code yang sesuai.

**Contoh:** `api.perpustakaan.example` adalah origin server untuk resource katalog dan pinjaman.

**Terkait:** Client, Reverse proxy, Response

**Materi lengkap:** [API, client, server, dan resource](../../api-security/01-fundamentals/01-api-client-server-dan-resource.md)

## Session

**Definisi:** Rangkaian interaksi antara pengguna dan aplikasi dalam satu periode yang terikat pada satu
keadaan autentikasi.

**Alias:** sesi

**Fungsi:** Menghindari autentikasi ulang pada setiap request.

**Cara kerja:** Pada sesi **stateful**, server menyimpan data sesi dan client hanya membawa session ID
acak, biasanya di cookie. Pada pendekatan berbasis token, sebagian keadaan dibawa dalam token. Session
ID harus diganti setelah login, dibatalkan saat logout, dan memiliki batas waktu.

**Contoh:** `Cookie: __Host-sid=8f2c…` dipetakan server ke data sesi anggota `M-77`.

**Terkait:** Cookie, Token, Authentication, Stateless

**Materi lengkap:** [Identifikasi, autentikasi, dan sesi](../../api-security/05-authentication/01-identifikasi-autentikasi-dan-sesi.md)

## Site

**Definisi:** Gabungan **scheme** dan **registrable domain**, misalnya `https://perpustakaan.example`.
Dua origin dengan registrable domain dan scheme yang sama disebut *same-site*, walaupun host-nya berbeda.

**Alias:** same-site, registrable domain

**Fungsi:** Dasar atribut cookie `SameSite` dan header `Sec-Fetch-Site`.

**Cara kerja:** `https://api.perpustakaan.example` dan `https://perpustakaan.example` adalah
*same-site* tetapi *cross-origin*. Cookie `SameSite=Lax` tetap terkirim pada request same-site.

**Contoh:** `Sec-Fetch-Site: same-site` pada request dari `perpustakaan.example` ke `api.perpustakaan.example`.

**Terkait:** Origin, Cookie, CSRF, Fetch Metadata

**Materi lengkap:** [Sec-Fetch-Site](../request-headers/sec-fetch-site.md), [CORS headers](../cors-headers/INDEX.md)

## Stateless

**Definisi:** Sifat komunikasi ketika setiap request membawa seluruh informasi yang dibutuhkan server
untuk memahaminya, tanpa bergantung pada konteks percakapan yang disimpan server dari request sebelumnya.
Sifat ini adalah salah satu batasan REST.

**Alias:** tanpa status

**Fungsi:** Memudahkan penskalaan: request dapat dilayani instance server mana pun.

**Cara kerja:** HTTP sendiri stateless; keadaan login ditambahkan melalui cookie atau token. Data bisnis
tetap disimpan di database — *stateless* merujuk pada keadaan percakapan, bukan ketiadaan data.

**Contoh:** Setiap request membawa `Authorization: Bearer …`, sehingga instance mana pun dapat memprosesnya.

**Terkait:** REST, Session, Token, HTTP

**Materi lengkap:** [Siklus request-response dan state](../../api-security/01-fundamentals/04-siklus-request-response-dan-state.md)

## Status code

**Definisi:** Bilangan tiga digit (100–599) di response yang menyatakan hasil upaya server memahami dan
memenuhi request (RFC 9110 §15). Digit pertama menentukan kelas: `1xx` informasional, `2xx` berhasil,
`3xx` pengalihan, `4xx` kesalahan client, `5xx` kesalahan server.

**Alias:** kode status, HTTP status code

**Fungsi:** Memberi client ringkasan hasil yang dapat diproses mesin.

**Cara kerja:** Client wajib memahami kelas setiap status code. Kode yang tidak dikenal diperlakukan
seperti kode `x00` di kelasnya, misalnya `499` diperlakukan seperti `400`. Kode resmi terdaftar di IANA.

**Contoh:** `201 Created`, `401 Unauthorized`, `429 Too Many Requests`, `503 Service Unavailable`

**Terkait:** Status line, Reason phrase, Response, Problem details

**Materi lengkap:** [Kamus status code](/http-reference/status-codes), [Status code](../status-codes/INDEX.md), [Perbandingan status code](../status-codes/perbandingan-status-code.md)

> **Penting:** Status code saja tidak dapat dipakai untuk menyimpulkan ada atau tidaknya kerentanan.

## Status line

**Definisi:** Baris pertama response HTTP/1.1 dengan format `HTTP-version SP status-code SP [reason-phrase]`
(RFC 9112 §4).

**Fungsi:** Menyatakan versi protokol dan hasil request.

**Cara kerja:** Di HTTP/2 dan HTTP/3 hanya status code yang dikirim, melalui pseudo-header `:status`;
versi dan reason phrase tidak dibawa.

**Contoh:** `HTTP/1.1 404 Not Found`

**Terkait:** HTTP version, Status code, Reason phrase, Response

**Materi lengkap:** [Anatomi HTTP response](../../api-security/04-http-response/01-anatomi-http-response.md)

## TLS

**Definisi:** *Transport Layer Security* — protokol yang memberikan kerahasiaan, integritas, dan
autentikasi server (serta opsional client) di atas koneksi transport. Spesifikasi TLS 1.3 terbaru adalah
RFC 9846 (Juli 2026), yang menggantikan RFC 8446.

**Alias:** Transport Layer Security

**Fungsi:** Fondasi HTTPS; juga dipakai untuk autentikasi antarlayanan dengan sertifikat client
(*mutual TLS*).

**Cara kerja:** Saat *handshake*, client memverifikasi sertifikat server, kedua pihak menyepakati kunci,
lalu data dienkripsi dan diautentikasi.

**Contoh:** Aplikasi Android menolak koneksi bila sertifikat `api.dompetku.example` tidak dipercaya
oleh trust anchor yang dikonfigurasi.

**Terkait:** HTTPS, Bearer token

**Materi lengkap:** [Dari domain ke koneksi aman](../../api-security/01-fundamentals/02-dari-domain-ke-koneksi-aman.md)

## Token

**Definisi:** String yang diterbitkan sebuah sistem untuk mewakili identitas atau izin, sehingga
kredensial asli tidak perlu dikirim berulang kali.

**Fungsi:** Membawa bukti autentikasi atau otorisasi antarrequest dan antarlayanan.

**Cara kerja:** Token dapat bersifat **opaque** (rujukan ke data di server, divalidasi lewat lookup atau
*introspection*) atau **self-contained** (berisi claims bertanda tangan, misalnya JWT). Jenisnya
berbeda-beda: access token, refresh token, ID token. *CSRF token* adalah konsep lain dengan nama mirip.

**Contoh:** Access token berumur 10 menit dan refresh token berumur 30 hari yang dirotasi.

**Terkait:** Access token, Refresh token, JWT, Session, API key

**Materi lengkap:** [Cookie, API key, Basic, dan Bearer](../../api-security/05-authentication/02-cookie-api-key-basic-bearer.md), [Siklus token, MFA, dan identitas perangkat](../../api-security/05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md)

## URL

**Definisi:** *Uniform Resource Locator* — URI yang mengidentifikasi resource melalui lokasinya. Sintaks
umumnya mengikuti RFC 3986: `scheme://authority/path?query#fragment`.

**Alias:** URI, alamat

**Fungsi:** Memberi alamat yang dapat dipakai client untuk mengakses resource.

**Cara kerja:** Client memecah URL: scheme dan authority menentukan koneksi (DNS, port, TLS); path dan
query menjadi *request target*; fragment hanya diproses di client.

**Contoh:** `https://api.perpustakaan.example:443/v1/books?q=sejarah#hasil`

**Terkait:** Request target, Query parameter, Path parameter, Origin

**Materi lengkap:** [Dari domain ke koneksi aman](../../api-security/01-fundamentals/02-dari-domain-ke-koneksi-aman.md)

## User agent

**Definisi:** Program client apa pun yang memulai request — browser, aplikasi mobile, alat baris
perintah, crawler, atau perangkat IoT (RFC 9110 §3.5).

**Alias:** agen pengguna

**Fungsi:** Bertindak atas nama pengguna atau sistem untuk berinteraksi dengan server.

**Cara kerja:** User agent sering mengidentifikasi dirinya melalui header `User-Agent`. Nilainya mudah
diubah, sehingga tidak boleh dipakai sebagai dasar keputusan keamanan.

**Contoh:** `User-Agent: PerpustakaanNusantara/3.4.0 (Android 15)`

**Terkait:** Client, Header field

**Materi lengkap:** [User-Agent](../request-headers/user-agent.md)

## Webhook

**Definisi:** *HTTP callback*: penyedia layanan mengirim request HTTP — biasanya `POST` — ke URL milik
konsumen ketika suatu peristiwa terjadi.

**Fungsi:** Notifikasi peristiwa secara langsung tanpa polling, misalnya "pembayaran berhasil".

**Cara kerja:** Konsumen harus memverifikasi pengirim (misalnya tanda tangan HMAC atau HTTP Message
Signatures, RFC 9421), menolak pesan lama atau berulang, dan memproses secara idempoten. Di sisi penyedia,
mengirim request ke URL yang didaftarkan pengguna menimbulkan risiko *server-side request forgery*
(API7:2023).

**Contoh:** DompetKu mengirim `POST https://toko.example/hooks/payment` dengan body status transaksi dan
header tanda tangan.

**Terkait:** API, Endpoint, Idempotency, Server

**Materi lengkap:** [WebSocket, webhook, dan SSE](../../api-security/02-api-architecture/03-websocket-webhook-sse.md), [API7:2023 — Server Side Request Forgery](../../api-security/07-owasp-api-security/API7-server-side-request-forgery.md)

## Referensi

- RFC 9110 — HTTP Semantics: https://www.rfc-editor.org/rfc/rfc9110.html
- RFC 9111 — HTTP Caching: https://www.rfc-editor.org/rfc/rfc9111.html
- RFC 9112 — HTTP/1.1: https://www.rfc-editor.org/rfc/rfc9112.html
- RFC 3986 — URI Generic Syntax: https://www.rfc-editor.org/rfc/rfc3986.html
- RFC 6454 — The Web Origin Concept: https://www.rfc-editor.org/rfc/rfc6454.html
- RFC 6265 — HTTP State Management Mechanism: https://www.rfc-editor.org/rfc/rfc6265.html
- RFC 8259 — JSON: https://www.rfc-editor.org/rfc/rfc8259.html
- RFC 9457 — Problem Details for HTTP APIs: https://www.rfc-editor.org/rfc/rfc9457.html
- RFC 6749 — OAuth 2.0: https://www.rfc-editor.org/rfc/rfc6749.html
- RFC 6750 — Bearer Token Usage: https://www.rfc-editor.org/rfc/rfc6750.html
- RFC 9700 — OAuth 2.0 Security Best Current Practice: https://www.rfc-editor.org/rfc/rfc9700.html
- RFC 7519 — JSON Web Token: https://www.rfc-editor.org/rfc/rfc7519.html
- RFC 8725 — JWT Best Current Practices: https://www.rfc-editor.org/rfc/rfc8725.html
- OpenID Connect Core 1.0: https://openid.net/specs/openid-connect-core-1_0.html
- OpenAPI Specification (latest): https://spec.openapis.org/oas/latest.html
- WHATWG Fetch Standard: https://fetch.spec.whatwg.org/
- MDN Web Docs — Same-origin policy: https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy
- OWASP API Security Top 10 (2023): https://api-security.owasp.org/editions/2023/en/0x11-t10
- OWASP Authorization Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html

Terakhir diverifikasi: 2026-12-24.
