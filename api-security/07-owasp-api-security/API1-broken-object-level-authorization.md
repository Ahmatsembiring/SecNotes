---
description: "API1:2023 — Broken Object Level Authorization (BOLA): mengapa setiap endpoint yang menerima identifier objek wajib memeriksa hak subjek atas objek tersebut, akar masalah, komponen yang bertanggung jawab, studi kasus fiktif Perpustakaan Nusantara, desain HTTP dan error yang tidak membocorkan objek, logging defensif, pencegahan, dan mitigasi."
related:
  - owasp-top10/A01-broken-access-control.md
  - owasp-mobile-top10/M03-insecure-authentication-authorization.md
  - http-reference/status-codes/404-not-found.md
  - http-reference/status-codes/403-forbidden.md
  - http-reference/caching-headers/cache-control.md
---

# API1:2023 — Broken Object Level Authorization

Hampir setiap endpoint API menerima identifier objek: `/v1/loans/L-2041`, `/v1/members/M-77`,
`/v1/wallets/W-3301`. Identifier itu dikirim oleh client, artinya **dapat bernilai apa saja**. Broken
Object Level Authorization (BOLA) terjadi ketika server memperlakukan identifier tersebut seolah-olah
pasti merujuk objek milik pengirim request. Kategori ini menempati nomor satu pada edisi 2019 maupun 2023.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) mendefinisikan BOLA dan
> membedakannya dari BFLA (API5) serta BOPLA (API3), (2) menjelaskan mengapa membandingkan ID pengguna
> di token dengan ID di URL tidak cukup, (3) menentukan komponen yang wajib menegakkan otorisasi objek,
> (4) merancang endpoint, response, dan error yang tidak membocorkan keberadaan objek, serta
> (5) menyusun kontrol pencegahan, mitigasi, dan logging untuk BOLA.

> **Prasyarat:** [Model otorisasi: RBAC dan ABAC](../06-authorization/01-model-otorisasi-rbac-abac.md),
> [Otorisasi sisi server](../06-authorization/02-otorisasi-sisi-server.md), dan
> [Anatomi HTTP request](../03-http-request/01-anatomi-http-request.md).

> **Batas cakupan:** Contoh dalam artikel ini statis dan memakai sistem fiktif. Artikel ini tidak
> membahas cara mencari atau menguji kerentanan pada sistem nyata; fokusnya desain, implementasi aman,
> dan deteksi defensif.

## 1. Definisi

OWASP merumuskan prinsip utamanya sebagai berikut: *"Every API endpoint that receives an ID of an object,
and performs any action on the object, should implement object-level authorization checks."*

> **Definisi:** Broken Object Level Authorization (BOLA) adalah kondisi ketika API menjalankan aksi
> (membaca, mengubah, menghapus) terhadap objek yang dirujuk oleh identifier dari client, tanpa
> memastikan bahwa **subjek pengirim request berhak melakukan aksi tersebut terhadap objek itu**.

Istilah lama untuk masalah yang sama adalah **Insecure Direct Object Reference (IDOR)**. OWASP IDOR
Prevention Cheat Sheet mendefinisikannya sebagai kerentanan yang *"arises when attackers can access or
modify objects by manipulating identifiers"*. Nama BOLA menekankan bahwa yang rusak adalah
**otorisasinya**, bukan identifier-nya.

Peringkat risiko menurut halaman resmi OWASP:

| Faktor | Nilai |
|---|---|
| Exploitability | Easy |
| Weakness Prevalence | Widespread |
| Weakness Detectability | Easy |
| Technical Impact | Moderate |
| Business Impact | Business Specific |

CWE yang dirujuk OWASP: **CWE-285** (Improper Authorization) dan **CWE-639** (Authorization Bypass
Through User-Controlled Key).

## 2. Konsep dasar

Setiap request yang menyentuh objek membawa empat unsur keputusan otorisasi yang telah Anda pelajari di
modul 06:

| Unsur | Pertanyaan | Contoh pada `DELETE /v1/reservations/R-5501` |
|---|---|---|
| Subjek | Siapa yang meminta? | Anggota M-77, diketahui dari token yang sudah divalidasi |
| Aksi | Apa yang diminta? | `reservation:cancel` |
| Objek | Terhadap apa? | Reservasi R-5501 |
| Konteks | Dalam kondisi apa? | Status reservasi masih "menunggu", jam layanan, kanal |

**Identifier bukan izin.** Mengetahui bahwa reservasi R-5502 ada tidak membuat seseorang berhak
membatalkannya. Identifier dapat diketahui dari banyak jalan: tautan yang dibagikan, notifikasi, berkas
ekspor, log, atau sekadar karena polanya berurutan. Karena itu keputusan harus selalu menghubungkan
**subjek** dengan **objek**.

OWASP juga mengingatkan bahwa membandingkan ID pengguna dari sesi atau JWT dengan parameter ID di request
*"isn't a sufficient solution"*. Alasannya mudah dilihat dari contoh nyata:

- Endpoint `GET /v1/loans/L-2041` menerima **ID pinjaman**, bukan ID anggota. Tidak ada dua nilai yang
  dapat dibandingkan langsung; server harus memuat pinjaman lalu memeriksa siapa pemiliknya.
- Objek dapat diakses lebih dari satu subjek. Pustakawan P-12 boleh melihat pinjaman anggota **di cabang
  Bandung saja**. Akun keluarga boleh melihat pinjaman anak. Akses semacam ini tidak dapat diwakili oleh
  perbandingan kesamaan dua ID.
- Endpoint bersarang seperti `/v1/members/M-77/loans/L-2041` memerlukan dua pemeriksaan: subjek berhak
  atas M-77, **dan** L-2041 memang milik M-77.

Tiga tingkat otorisasi perlu dibedakan agar Anda tidak salah menamai masalah:

| Tingkat | Pertanyaan | Kategori bila gagal |
|---|---|---|
| Fungsi | Bolehkah subjek memanggil operasi ini sama sekali? | [API5:2023 BFLA](API5-broken-function-level-authorization.md) |
| Objek | Bolehkah subjek melakukan operasi ini **pada objek ini**? | **API1:2023 BOLA** |
| Properti | Properti mana dari objek ini yang boleh dibaca atau diubah? | [API3:2023 BOPLA](API3-broken-object-property-level-authorization.md) |

Halaman OWASP menegaskan pembedaan yang sama: bila pengguna mengakses endpoint yang memang tidak boleh ia
akses sama sekali, masalahnya adalah BFLA, bukan BOLA.

```mermaid
flowchart TD
  R["Request masuk:<br/>aksi + identifier objek"] --> A{"Token valid?"}
  A -- "tidak" --> E401["401 + WWW-Authenticate"]
  A -- "ya" --> F{"Subjek boleh memanggil<br/>fungsi ini? (API5)"}
  F -- "tidak" --> E403["403"]
  F -- "ya" --> L["Muat objek berdasarkan identifier"]
  L --> X{"Objek ada?"}
  X -- "tidak" --> E404["404"]
  X -- "ya" --> P{"Kebijakan: subjek boleh<br/>melakukan aksi ini<br/>pada objek ini? (API1)"}
  P -- "tidak" --> E404B["404 yang identik<br/>(atau 403, lihat bagian 15)"]
  P -- "ya" --> OK["Jalankan aksi lalu kirim<br/>hanya properti yang diizinkan (API3)"]
```

## 3. Mengapa risiko tersebut dapat terjadi

OWASP menjelaskan bahwa masalah ini *"extremely common in API-based applications because the server
component usually does not fully track the client's state"*. Server API umumnya stateless: ia tidak
mengingat objek apa saja yang sebelumnya ditampilkan ke pengguna. Server hanya bergantung pada parameter
yang dikirim client untuk menentukan objek mana yang diproses. Beberapa kebiasaan memperbesar peluangnya:

1. **Desain berorientasi resource memang mengekspos identifier.** REST menempatkan ID di path. Hal ini
   wajar, tetapi berarti setiap endpoint menerima input yang menunjuk data.
2. **Berpikir dari sisi UI.** Pengembang melihat bahwa aplikasi hanya menampilkan pinjaman milik
   pengguna, lalu berasumsi request juga hanya akan merujuk pinjaman milik pengguna.
3. **Pemeriksaan tersebar di banyak handler.** Setiap endpoint baru harus "ingat" memanggil pemeriksaan.
   Satu endpoint yang terlupa sudah cukup untuk membuka akses.
4. **Endpoint yang jarang dipikirkan.** Ekspor, operasi batch, endpoint bersarang, resolver GraphQL per
   objek, dan unduhan berkas sering lolos dari review.
5. **Kepercayaan berlebihan antar layanan.** Layanan internal menganggap gateway sudah "mengurus
   keamanan", padahal gateway hanya memvalidasi token dan tidak mengetahui pemilik objek.
6. **Pengujian hanya memakai satu akun.** Uji fungsional dengan satu pengguna tidak pernah memperlihatkan
   bahwa pengguna A dapat menyentuh objek pengguna B.

## 4. Akar permasalahan

Akar masalah BOLA bukan "ID yang mudah ditebak", melainkan **keputusan otorisasi yang tidak terikat pada
objek**. Gejalanya beragam, tetapi akarnya sedikit:

| Gejala yang terlihat | Akar masalah | Perbaikan struktural |
|---|---|---|
| Handler memuat objek hanya berdasarkan ID dari URL | Lapisan data tidak mengenal subjek | *Query scoping*: objek dicari dalam himpunan yang boleh diakses subjek |
| Satu endpoint baru lupa diperiksa | Otorisasi tidak terpusat dan tidak *deny by default* | Kebijakan terpusat yang wajib dipanggil, ditambah uji otomatis per endpoint |
| Body request membawa `memberId` yang dipercaya | Identitas subjek diambil dari input, bukan dari token | Subjek selalu berasal dari kredensial yang sudah divalidasi |
| Operasi batch hanya memeriksa elemen pertama | Pemeriksaan tidak diterapkan per objek | Kebijakan dievaluasi untuk setiap objek dalam daftar |
| Uji hanya memakai satu akun | Tidak ada matriks otorisasi | Uji dengan minimal dua subjek per peran, diturunkan dari matriks |

## 5. Komponen arsitektur yang bertanggung jawab

| Komponen | Peran terhadap BOLA | Tidak dapat diandalkan untuk |
|---|---|---|
| Client (web, Android) | Menampilkan objek milik pengguna; tidak menegakkan apa pun | Mencegah request ke objek lain |
| API gateway | Memvalidasi token, menolak request tanpa identitas | Mengetahui pemilik objek |
| Handler layanan (PEP) | Memanggil kebijakan dengan subjek, aksi, dan objek | Menjadi satu-satunya tempat aturan bila aturannya tersebar |
| Mesin kebijakan (PDP) | Memutuskan berdasarkan relasi dan atribut | Bekerja tanpa data objek yang benar |
| Lapisan data | Membatasi query pada himpunan objek milik subjek | Menggantikan kebijakan yang kompleks (mis. akses delegasi) |
| Basis data | *Row-level security* pada DBMS yang mendukungnya, sebagai lapisan kedua | Menjadi satu-satunya kontrol |

```mermaid
sequenceDiagram
  autonumber
  participant A as Aplikasi Android (M-77)
  participant G as API gateway
  participant S as Layanan reservasi
  participant P as Kebijakan otorisasi
  participant D as Basis data
  A->>G: DELETE /v1/reservations/R-5501 dengan Bearer token
  G->>G: Validasi token (tanda tangan, iss, aud, exp)
  G->>S: Teruskan + identitas subjek M-77
  S->>D: Muat reservasi R-5501
  D-->>S: Reservasi milik M-77, cabang BDG
  S->>P: can(M-77, reservation:cancel, R-5501)?
  P-->>S: Diizinkan
  S->>D: Batalkan R-5501
  S-->>A: 204 No Content
```

Perhatikan bahwa gateway (langkah 2) tidak dapat memutuskan langkah 5–6. Hanya layanan yang memuat
objek yang mengetahui pemiliknya.

## 6. Analogi sederhana

> **Analogi:** Seorang tamu hotel di kamar 305 menelepon resepsionis: "Tolong kirimkan rincian tagihan
> kamar 307 ke email saya." Tamu itu sah, karena ia memang menginap dan identitasnya sudah diperiksa saat
> check-in (autentikasi). Resepsionis yang baik tidak berhenti di situ. Ia memeriksa apakah penelepon
> berhak atas tagihan kamar 307. Resepsionis yang buruk langsung mengirimkannya karena nomor kamarnya
> benar-benar ada. BOLA adalah resepsionis yang buruk: identitas penelepon sudah diperiksa, tetapi
> **hubungan penelepon dengan kamar yang diminta** tidak diperiksa.

## 7. Studi kasus konseptual fiktif

**Konteks.** Perpustakaan Nusantara menambahkan fitur "Batalkan reservasi" di aplikasi Android versi 4.2
dan di web app. Endpoint barunya `DELETE /v1/reservations/{reservationId}`. Dalam review kode sebelum
rilis, tim keamanan internal menemukan bahwa handler-nya ditulis seperti ini:

```ts
// SEBELUM (bermasalah): objek dicari hanya berdasarkan ID dari URL
async function cancelReservation(req: AuthenticatedRequest): Promise<Response> {
  const reservation = await db.reservations.findById(req.params.reservationId);
  if (!reservation) return problem(404, "tidak-ditemukan");
  await db.reservations.cancel(reservation.id);
  return noContent();
}
```

Token sudah divalidasi oleh middleware, sehingga hanya anggota yang login yang dapat memanggilnya. Namun
tidak ada satu baris pun yang menghubungkan `req.subject` dengan `reservation`. Akibatnya, anggota mana
pun yang login dapat membatalkan reservasi anggota lain bila request-nya merujuk ID reservasi tersebut.

**Perbaikan yang dirancang tim.** Aturan objek "reservation" dipusatkan dalam satu kebijakan. Aturan ini
mencakup hierarki: anggota atas reservasinya sendiri, dan pustakawan atas reservasi di cabangnya.

```ts
// Kebijakan terpusat untuk objek "reservation"
const reservationPolicy: Policy<Reservation> = {
  "reservation:read":   (s, r) => r.memberId === s.memberId || isLibrarianOf(s, r.branchId),
  "reservation:cancel": (s, r) => r.memberId === s.memberId || isLibrarianOf(s, r.branchId),
};

// SESUDAH: subjek dari token, keputusan dari kebijakan, respons tidak membedakan dua kondisi
async function cancelReservation(req: AuthenticatedRequest): Promise<Response> {
  const subject = req.subject; // dari token yang divalidasi, bukan dari body atau URL
  const reservation = await db.reservations.findById(req.params.reservationId);
  if (!reservation) return problem(404, "tidak-ditemukan");
  if (!policy.can(subject, "reservation:cancel", reservation)) {
    audit.authzFail(subject, `reservation/${req.params.reservationId}`);
    return problem(404, "tidak-ditemukan"); // identik dengan objek yang memang tidak ada
  }
  await db.reservations.cancel(reservation.id);
  return noContent();
}
```

Untuk daftar milik sendiri, tim menambahkan `GET /v1/me/reservations`. Query-nya selalu disaring dengan
`memberId = subject.memberId`, sehingga client tidak perlu (dan tidak bisa) menyebut pemilik.

**Langkah lanjutan yang dicatat dalam laporan review:**

| No. | Temuan atau keputusan | Tindakan |
|---|---|---|
| 1 | `DELETE /v1/reservations/{id}` tidak memeriksa pemilik | Kebijakan terpusat + 404 identik |
| 2 | Endpoint ekspor `GET /v1/reservations/{id}/receipt.pdf` memakai pola yang sama | Diperbaiki dengan kebijakan yang sama (aksi `reservation:read`) |
| 3 | Tidak ada uji dengan dua anggota | Uji integrasi baru: M-77 terhadap R-5502 milik M-81 harus menghasilkan 404 tanpa efek samping |
| 4 | ID reservasi berurutan | Diganti UUID untuk data baru sebagai *defense in depth*; kebijakan tetap wajib |
| 5 | Tidak ada pemantauan | Event `authz_fail` dikirim ke SIEM; peringatan bila satu subjek menghasilkan banyak penolakan |

> **Catatan:** Uji nomor 3 tidak hanya memeriksa status `404`. Uji itu juga memastikan R-5502
> **tetap aktif** setelah request. Status code saja tidak membuktikan bahwa tidak terjadi efek samping.

## 8. Dampak terhadap kerahasiaan data

BOLA pada operasi baca langsung membuka data pengguna lain. Di Perpustakaan Nusantara, data itu berupa
riwayat pinjaman, yang mencerminkan minat, keyakinan, atau kondisi kesehatan seseorang. Di DompetKu,
data itu berupa riwayat transaksi dan saldo. Dampaknya membesar karena **agregasi**: satu kelemahan pada
endpoint yang menerima ID dapat menyentuh seluruh objek sejenis di sistem, bukan hanya satu catatan.
Organisasi juga dapat terkena kewajiban pelaporan insiden dan sanksi menurut regulasi pelindungan data
pribadi yang berlaku.

## 9. Dampak terhadap integritas data

Pada operasi tulis, BOLA memungkinkan perubahan objek milik orang lain. Contohnya membatalkan reservasi,
memindahkan cabang pengambilan buku, mengubah alamat pengiriman, atau menghapus dokumen. Halaman OWASP
mencontohkan skenario penghapusan dokumen melalui *mutation* GraphQL tanpa pemeriksaan izin. Perubahan
seperti ini sering tidak disadari pemilik data sampai ada akibatnya, sehingga jejak audit sangat penting
untuk pemulihan.

## 10. Dampak terhadap ketersediaan layanan

BOLA terutama berdampak pada kerahasiaan dan integritas. Dampak ke ketersediaan muncul ketika aksi yang
tidak diotorisasi **menghapus, mengunci, atau membatalkan** objek. Pengguna sah kehilangan reservasinya,
dokumennya, atau akses ke fiturnya. Selain itu, respons insiden atas BOLA sering memaksa tim menonaktifkan
endpoint sementara, yang juga mengurangi ketersediaan bagi semua pengguna.

## 11. Tanggung jawab backend

- Tentukan subjek **hanya** dari kredensial yang sudah divalidasi. Jangan pernah dari `memberId` di body,
  query, atau header buatan client.
- Panggil kebijakan otorisasi terpusat untuk **setiap** aksi pada **setiap** objek, termasuk operasi
  baca, tulis, hapus, ekspor, unduhan berkas, dan setiap elemen dalam operasi batch.
- Gunakan *query scoping*. OWASP IDOR Prevention Cheat Sheet menganjurkan: *"When looking up objects based
  on primary keys, use datasets that users have access to."*
- Terapkan *deny by default*: endpoint tanpa kebijakan eksplisit harus ditolak, bukan diizinkan.
- Pada endpoint bersarang, periksa relasi setiap tingkat (`/members/{m}/loans/{l}`).
- Pada GraphQL, periksa otorisasi di resolver yang memuat objek, bukan hanya di titik masuk query.
- Pastikan pemeriksaan terjadi **sebelum** efek samping apa pun, termasuk pengiriman notifikasi.
- Tulis uji otomatis dengan minimal dua subjek per peran. OWASP menyarankan *"Write tests to evaluate the
  vulnerability of the authorization mechanism."*

## 12. Tanggung jawab frontend

- Perlakukan penyembunyian tombol dan *route guard* sebagai fitur pengalaman pengguna, bukan kontrol
  keamanan.
- Gunakan endpoint `/me/...` untuk data milik sendiri, sehingga URL tidak perlu memuat ID pemilik.
- Tangani `404` dan `403` dengan pesan yang jelas tanpa mencoba ulang secara otomatis.
- Bersihkan data pengguna dari state, cache, dan storage saat logout atau berganti akun. Tujuannya agar
  objek milik akun sebelumnya tidak tampil untuk akun berikutnya di browser yang sama.
- Jangan menaruh identifier sensitif di URL yang mudah tersebar (dibagikan, tercatat di riwayat) bila
  tidak diperlukan.

## 13. Tanggung jawab Android client

- Aplikasi tidak memiliki otoritas apa pun atas objek. Request dapat dibuat tanpa aplikasi, sehingga
  logika "hanya tampilkan milik sendiri" di aplikasi tidak melindungi data.
- Identifier yang datang dari *deep link* atau notifikasi (mis. `perpustakaan://reservations/R-5501`)
  adalah input. Aplikasi cukup memintanya ke server dengan token pengguna saat ini, lalu server yang
  memutuskan.
- Pisahkan cache lokal (Room, berkas) per akun dan hapus saat logout. Jangan sampai perangkat yang
  dipakai bergantian menampilkan objek milik akun sebelumnya.
- Jangan mencatat token beserta identifier objek ke Logcat pada build rilis.
- Tangani `404` sebagai "data tidak ditemukan atau tidak tersedia untuk akun Anda", tanpa membedakan
  kedua kemungkinan tersebut.

## 14. Desain komunikasi HTTP yang aman

Desain endpoint dapat mengurangi peluang kesalahan, walaupun tidak pernah menggantikan pemeriksaan
otorisasi:

| Pilihan desain | Manfaat | Batasannya |
|---|---|---|
| `GET /v1/me/loans` untuk daftar milik sendiri | Pemilik diambil dari token, bukan dari URL | Endpoint objek tunggal tetap perlu pemeriksaan |
| Identifier acak yang sulit ditebak (UUID) | Mempersulit penebakan; disarankan OWASP sebagai lapisan tambahan | ID tetap dapat bocor; IDOR Cheat Sheet menegaskan *"even with complex identifiers, access control checks are essential"* |
| Pemilik objek baru ditentukan server | Client tidak dapat membuat objek atas nama orang lain | — |
| Operasi batch mengembalikan hasil per elemen | Penolakan per objek terlihat jelas | Tetap wajib diperiksa per elemen |

Contoh statis: anggota M-77 meminta pinjamannya sendiri.

```http
GET /v1/loans/L-2041 HTTP/1.1
Host: api.perpustakaan.example
Authorization: Bearer <token-akses-M-77>
Accept: application/json
```

```http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-store

{"id": "L-2041", "book": {"id": "B-1024", "title": "Sejarah Rempah Nusantara"}, "dueDate": "2027-01-07", "status": "dipinjam"}
```

Request ke pinjaman L-2042 milik anggota M-81, dengan token M-77, dijawab sama persis seperti pinjaman
yang tidak pernah ada:

```http
HTTP/1.1 404 Not Found
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/tidak-ditemukan", "title": "Data tidak ditemukan", "status": 404}
```

## 15. Penanganan error yang sesuai

**403 atau 404?** RFC 9110 §15.5.4 mengizinkan server menyembunyikan keberadaan resource: *"An origin
server that wishes to "hide" the current existence of a forbidden target resource MAY instead respond with
a status code of 404 (Not Found)."* Pedoman praktisnya:

| Situasi | Pilihan yang dianjurkan | Alasan |
|---|---|---|
| Subjek tidak punya hubungan apa pun dengan objek | `404` | Tidak mengonfirmasi bahwa objek ada |
| Subjek sah mengetahui objek, tetapi aksinya tidak diizinkan (mis. anggota keluarga hanya boleh melihat, tidak boleh membatalkan) | `403` | Pesan lebih jujur dan membantu, tanpa membocorkan hal baru |
| Objek memang tidak ada | `404` | Semantik standar |

Selain status, pastikan **body, header, dan perilaku lainnya identik** untuk "tidak ada" dan "bukan hak
Anda". Pesan seperti "Reservasi ini milik anggota lain" membocorkan keberadaan objek. Pesan seperti
"Reservasi tidak ditemukan" sudah cukup.

> **Penting:** Status code saja tidak dapat dipakai untuk menyimpulkan ada atau tidaknya BOLA. Respons
> `200` untuk request lintas pemilik bisa sah, misalnya pustakawan cabang yang memang berwenang atau objek
> yang dibagikan. Sebaliknya, respons `404` tidak membuktikan keamanan, karena efek samping bisa saja
> sudah terjadi sebelum error dikirim, atau endpoint lain membocorkan objek yang sama. Kesimpulan hanya
> dapat ditarik dari pemahaman kebijakan, kode, dan pengujian di lingkungan sendiri.

## 16. Header yang relevan apabila memang berlaku

**Tidak ada header HTTP yang dapat mencegah BOLA.** Otorisasi objek adalah logika aplikasi. Meski begitu,
beberapa header berperan dalam desain di sekitarnya:

| Header | Peran | Berlaku untuk | Bukan untuk |
|---|---|---|---|
| `Authorization` atau `Cookie` | Membawa kredensial yang menjadi dasar identitas subjek | Semua client | Menyatakan hak atas objek tertentu |
| `Cache-Control: no-store` atau `private` | Mencegah response berisi objek milik seseorang tersimpan di cache bersama lalu tersaji ke orang lain | Semua client dan semua perantara cache | Menggantikan pemeriksaan otorisasi |

Dasar teknis baris kedua: RFC 9111 §3.5 menyatakan *"A shared cache MUST NOT use a cached response to a
request with an Authorization header field"*, kecuali response memuat directive yang mengizinkannya
(`must-revalidate`, `public`, atau `s-maxage`). Karena itu jangan menambahkan `public` pada response
data pribadi. RFC 9111 tidak punya aturan serupa untuk `Cookie`. Bila API memakai sesi cookie, tandai
response per pengguna secara eksplisit dengan `private` atau `no-store`, dan jangan bergantung pada
perilaku bawaan CDN. Penjelasan lengkap ada di [Cache-Control](../../http-reference/caching-headers/cache-control.md).

## 17. Logging dan monitoring defensif

OWASP Logging Vocabulary Cheat Sheet mendefinisikan event `authz_fail[:userid,resource]` dengan level
CRITICAL untuk *"An attempt was made to access a resource which was unauthorized"*. Contoh catatan statis
dari layanan reservasi:

```json
{
  "datetime": "2026-12-24T09:15:02+07:00",
  "appid": "perpustakaan.api.reservasi",
  "event": "authz_fail:M-77,reservation/R-5502",
  "level": "CRITICAL",
  "description": "Anggota M-77 meminta pembatalan reservasi yang tidak dapat ia akses",
  "source_ip": "192.0.2.10",
  "request_uri": "/v1/reservations/R-5502",
  "request_method": "DELETE"
}
```

Prinsip yang diterapkan:

- **Jangan mencatat token, ID sesi, atau isi objek.** Logging Cheat Sheet memasukkan *access tokens* dan
  *session identification values* ke daftar data yang biasanya tidak dicatat langsung.
- **Pantau pola, bukan kejadian tunggal.** Satu penolakan bisa berasal dari tautan kedaluwarsa. Satu
  subjek yang menghasilkan banyak penolakan atas banyak objek berbeda dalam waktu singkat layak memicu
  peringatan.
- **Pantau juga akses yang berhasil tetapi tidak wajar.** Contohnya pustakawan yang membaca ribuan
  pinjaman di luar cabangnya. Kebijakan yang terlalu longgar tidak menghasilkan `authz_fail` sama sekali.

## 18. Pencegahan

Rekomendasi OWASP untuk API1:2023, ditulis ulang dan dilengkapi:

1. **Mekanisme otorisasi yang bertumpu pada kebijakan dan hierarki pengguna.** OWASP menulis: *"Implement
   a proper authorization mechanism that relies on the user policies and hierarchy."*
2. **Periksa setiap fungsi yang memakai input client untuk mengakses record.** Mekanisme otorisasi harus
   memastikan pengguna yang login berhak melakukan aksi tersebut pada record tersebut.
3. **Identifier acak dan sulit ditebak** (*"Prefer the use of random and unpredictable values as GUIDs
   for records' IDs."*) sebagai lapisan tambahan, bukan pengganti.
4. **Uji otomatis mekanisme otorisasi**, diturunkan dari matriks otorisasi dan dijalankan di CI.
5. **Query scoping** dan penentuan pengguna dari informasi sesi, sesuai IDOR Prevention Cheat Sheet.
6. **Review desain dan kode** dengan daftar periksa: setiap parameter yang merujuk objek harus punya
   pemeriksaan yang dapat ditunjukkan.

## 19. Mitigasi

Bila pencegahan suatu saat gagal, lapisan berikut membatasi kerugian:

- **Lapisan kedua di basis data**, misalnya *row-level security*, agar query yang lupa disaring tetap
  dibatasi.
- **Minimisasi data dalam response** (lihat API3). Objek yang bocor sebaiknya memuat sesedikit mungkin
  data sensitif.
- **Pembatasan laju per subjek** pada endpoint objek, sehingga akses massal membutuhkan waktu lama dan
  terlihat di monitoring.
- **Deteksi dan respons:** peringatan atas pola `authz_fail`, kemampuan menonaktifkan endpoint lewat
  *feature flag*, pencabutan token yang terlibat, dan analisis log untuk mengetahui objek mana yang
  terdampak.
- **Pemulihan:** jejak audit yang cukup untuk mengembalikan objek yang diubah atau dibatalkan, serta
  prosedur pemberitahuan kepada pengguna terdampak.

## 20. Kesalahan pemahaman yang umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Pengguna sudah login, jadi aman." | Autentikasi menjawab *siapa*; BOLA tentang *boleh atau tidak atas objek ini*. |
| "UUID membuat pemeriksaan tidak perlu." | UUID mempersulit penebakan, tetapi ID dapat bocor. Pemeriksaan tetap wajib. |
| "Cukup bandingkan userId di token dengan userId di URL." | OWASP menyebutnya tidak cukup. Banyak objek tidak dirujuk lewat ID pengguna, dan akses sering bersifat hierarkis. |
| "Gateway sudah memeriksa token." | Gateway tidak mengetahui pemilik objek. Pemeriksaan objek terjadi di layanan. |
| "Hanya endpoint GET yang berbahaya." | Operasi tulis dan hapus juga terdampak, sering dengan dampak lebih besar. |
| "Kalau responsnya 404, berarti aman." | Status code saja bukan bukti. Efek samping dan endpoint lain harus diperiksa. |

## 21. Ringkasan

BOLA terjadi ketika server memproses objek berdasarkan identifier dari client tanpa memeriksa hubungan
subjek dengan objek itu. Akar masalahnya adalah keputusan otorisasi yang tidak terikat pada objek.
Penyelesaiannya ada di server: kebijakan terpusat, *query scoping*, subjek dari token, dan uji otomatis
dengan banyak akun. Client hanya membantu dari sisi pengalaman pengguna.

> **Poin kunci:**
> - Setiap endpoint yang menerima identifier objek dan melakukan aksi terhadapnya wajib memeriksa
>   otorisasi tingkat objek.
> - Identifier bukan izin. Subjek diambil dari token, objek dimuat oleh server, keputusan dibuat oleh
>   kebijakan.
> - UUID hanya lapisan tambahan; pemeriksaan otorisasi tetap wajib.
> - Jawab "tidak ada" dan "bukan hak Anda" secara identik bila keberadaan objek tidak boleh terungkap.
> - Catat `authz_fail` tanpa token, pantau polanya, dan uji dengan minimal dua akun per peran.

## 22. Pertanyaan evaluasi

1. Jelaskan mengapa perbandingan `token.memberId === params.memberId` tidak menyelesaikan BOLA pada
   endpoint `GET /v1/loans/{loanId}`.
2. Pada studi kasus, mengapa uji integrasi perlu memeriksa bahwa R-5502 tetap aktif, bukan hanya bahwa
   statusnya `404`?
3. Bedakan BOLA, BFLA, dan BOPLA menggunakan tiga contoh request pada sistem Perpustakaan Nusantara.
4. Kapan `403` lebih tepat daripada `404` untuk penolakan otorisasi objek? Berikan contoh.
5. Rancang kebijakan untuk aksi `loan:read` yang mengizinkan anggota pemilik, anggota keluarga yang
   ditautkan, dan pustakawan cabang yang sama.
6. Mengapa endpoint `/v1/me/loans` mengurangi risiko, dan mengapa endpoint itu tidak menghilangkan
   kebutuhan pemeriksaan pada `/v1/loans/{loanId}`?

## 23. Referensi resmi

- OWASP API Security Top 10 2023 — API1:2023 Broken Object Level Authorization: https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/
- OWASP Authorization Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP Authorization Testing Automation Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Testing_Automation_Cheat_Sheet.html
- OWASP Insecure Direct Object Reference Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html
- OWASP Logging Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- OWASP Logging Vocabulary Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html
- CWE-285: Improper Authorization: https://cwe.mitre.org/data/definitions/285.html
- CWE-639: Authorization Bypass Through User-Controlled Key: https://cwe.mitre.org/data/definitions/639.html
- RFC 9110 §15.5.4 — 403 Forbidden: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.4
- RFC 9111 §3.5 — Storing Responses to Authenticated Requests: https://www.rfc-editor.org/rfc/rfc9111.html#section-3.5
- OWASP ASVS 5.0.0 — V8 Authorization: https://github.com/OWASP/ASVS/tree/v5.0.0/5.0/en

Terakhir diverifikasi: 2026-12-24.
