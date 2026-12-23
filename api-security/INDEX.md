---
description: "Learning path API Security: dari dasar komunikasi client–server, anatomi HTTP, autentikasi dan otorisasi, hingga OWASP API Security Top 10 (2023), desain API aman, serta integrasinya dengan website dan aplikasi Android."
---

# API Security — Indeks Learning Path

Learning path ini mengajarkan keamanan API **dari bawah ke atas**. Anda tidak langsung
diajak menghafal daftar risiko, tetapi lebih dulu memahami bagaimana sebuah request
lahir di browser atau aplikasi Android, melewati jaringan dan infrastruktur, diproses
backend, lalu kembali sebagai response. Setelah fondasinya kuat, barulah kategori
risiko OWASP API Security Top 10 (2023) dibahas satu per satu — dan Anda akan melihat
bahwa hampir semua risiko itu adalah akibat logis dari keputusan desain yang keliru
pada lapisan-lapisan yang sudah Anda pelajari.

> **Tujuan pembelajaran:** Setelah menyelesaikan jalur ini Anda mampu (1) menjelaskan
> alur komunikasi client–API–backend secara utuh, (2) membaca dan menafsirkan pesan HTTP
> dengan benar, (3) merancang autentikasi dan otorisasi sisi server yang konsisten,
> (4) menjelaskan setiap kategori OWASP API Security Top 10 (2023) beserta pencegahannya,
> dan (5) menentukan tanggung jawab keamanan yang tepat antara backend, website, dan
> aplikasi Android.

## Untuk siapa jalur ini

Jalur ini ditulis untuk mahasiswa dan pengembang yang sudah pernah membuat aplikasi
sederhana (misalnya website dengan form login atau aplikasi Android yang mengambil data
dari internet), tetapi belum pernah mempelajari keamanan API secara sistematis. Tidak
ada prasyarat keamanan; istilah teknis dipertahankan dalam bahasa Inggris dan dijelaskan
saat pertama kali muncul. Bila sebuah istilah terasa asing, buka
[Glosarium API & HTTP](../http-reference/glossary/INDEX.md).

> **Batas cakupan:** Seluruh contoh di jalur ini bersifat **statis dan konseptual**
> memakai sistem fiktif. Materi ini tidak menyediakan payload eksploitasi, prosedur
> bypass, teknik mencari kerentanan, maupun panduan pengujian aktif terhadap sistem
> mana pun. Fokusnya adalah memahami mekanisme, merancang dengan aman, dan memitigasi.

## Sistem fiktif yang dipakai sepanjang materi

| Nama | Domain contoh | Peran dalam materi |
|---|---|---|
| **Perpustakaan Nusantara** | `perpustakaan.example`, `api.perpustakaan.example` | Platform perpustakaan digital: katalog buku, anggota, peminjaman, reservasi. Punya website dan aplikasi Android yang memakai API yang sama. |
| **DompetKu** | `api.dompetku.example` | Dompet digital fiktif untuk membahas transaksi bernilai uang, alur bisnis sensitif, dan identitas perangkat. |

Domain berakhiran `.example` dicadangkan khusus untuk dokumentasi oleh
[RFC 2606](https://www.rfc-editor.org/rfc/rfc2606.html), sehingga tidak akan pernah
menunjuk ke sistem nyata.

## Peta modul

| # | Modul | Fokus | Artikel |
|---|---|---|---|
| 01 | API Fundamentals | Apa itu API, client–server, DNS, TLS, infrastruktur, siklus request–response | [API, client, server, dan resource](01-fundamentals/01-api-client-server-dan-resource.md) · [Dari domain ke koneksi aman](01-fundamentals/02-dari-domain-ke-koneksi-aman.md) · [Komponen infrastruktur API](01-fundamentals/03-komponen-infrastruktur-api.md) · [Siklus request–response dan state](01-fundamentals/04-siklus-request-response-dan-state.md) |
| 02 | API Architecture | REST, GraphQL, SOAP, gRPC, WebSocket, webhook, SSE, monolith vs microservices | [REST dan RESTful](02-api-architecture/01-rest-dan-restful.md) · [GraphQL, SOAP, dan gRPC](02-api-architecture/02-graphql-soap-grpc.md) · [WebSocket, webhook, dan SSE](02-api-architecture/03-websocket-webhook-sse.md) · [Monolith, microservices, dan jenis API](02-api-architecture/04-monolith-microservices-dan-jenis-api.md) |
| 03 | HTTP Request | Anatomi request, method, parameter, body, content negotiation | [Anatomi HTTP request](03-http-request/01-anatomi-http-request.md) · [HTTP methods dan sifatnya](03-http-request/02-http-methods-dan-sifatnya.md) · [Parameter, body, dan content negotiation](03-http-request/03-parameter-body-dan-content-negotiation.md) |
| 04 | HTTP Response | Anatomi response, redirect, caching, pagination, error standar | [Anatomi HTTP response](04-http-response/01-anatomi-http-response.md) · [Redirect, caching, dan pagination](04-http-response/02-redirect-caching-dan-pagination.md) · [Standard error response (RFC 9457)](04-http-response/03-standard-error-response-rfc-9457.md) · [Galeri response per kondisi](04-http-response/04-galeri-response-per-kondisi.md) |
| 05 | Authentication | Identifikasi, autentikasi, sesi, cookie, API key, Basic, Bearer, JWT, OAuth 2.0, OIDC, MFA | [Identifikasi, autentikasi, dan sesi](05-authentication/01-identifikasi-autentikasi-dan-sesi.md) · [Cookie, API key, Basic, dan Bearer](05-authentication/02-cookie-api-key-basic-bearer.md) · [JSON Web Token](05-authentication/03-json-web-token.md) · [OAuth 2.0 dan OpenID Connect](05-authentication/04-oauth2-dan-openid-connect.md) · [Siklus token, MFA, dan identitas perangkat](05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md) |
| 06 | Authorization | RBAC, ABAC, least privilege, otorisasi sisi server | [Model otorisasi: RBAC dan ABAC](06-authorization/01-model-otorisasi-rbac-abac.md) · [Otorisasi sisi server](06-authorization/02-otorisasi-sisi-server.md) |
| 07 | OWASP API Security Top 10 (2023) | Sepuluh kategori risiko API, masing-masing satu artikel mendalam | [Indeks OWASP API Security Top 10](07-owasp-api-security/INDEX.md) |
| 08 | Secure API Design | Prinsip desain, kontrak API, OpenAPI | [Prinsip desain API yang aman](08-secure-api-design/01-prinsip-desain-api-aman.md) · [Membaca dokumentasi API dan OpenAPI](08-secure-api-design/02-membaca-dokumentasi-api-dan-openapi.md) |
| 09 | Web & Android Integration | Perbedaan browser, Android native, WebView; peta keterkaitan dengan materi Web & Mobile | [Cross-Platform Security Concepts](09-web-android-integration/01-cross-platform-security-concepts.md) · [Peta keterkaitan Web–Android–API](09-web-android-integration/02-peta-keterkaitan-web-android-api.md) |
| 10 | Error Handling | Merancang error yang informatif bagi client tetapi tidak membocorkan internal | [Desain penanganan error API](10-error-handling/01-desain-penanganan-error-api.md) |
| 11 | Logging & Monitoring | Audit trail, korelasi request, deteksi penyalahgunaan secara defensif | [Logging dan monitoring API](11-logging-monitoring/01-logging-dan-monitoring-api.md) |
| 12 | Case Studies | Dua studi kasus desain menyeluruh | [Studi kasus perpustakaan digital](12-case-studies/01-studi-kasus-perpustakaan-digital.md) · [Studi kasus dompet digital](12-case-studies/02-studi-kasus-dompet-digital.md) |
| 13 | Learning Evaluation | Kuis interaktif per modul | [Indeks evaluasi & kuis](13-learning-evaluation/INDEX.md) |

Dokumen pendukung: [Roadmap belajar API Security](ROADMAP.md) dan
[Daftar referensi resmi](REFERENCES.md).

## Hubungan dengan HTTP Reference Center

API berbicara dalam bahasa HTTP. Karena itu jalur ini terhubung erat dengan
[HTTP Reference Center](../http-reference/INDEX.md), pusat referensi yang dapat
diakses dari semua learning path. Gunakan modul di jalur ini untuk **memahami konsep
secara berurutan**, lalu gunakan HTTP Reference untuk **mencari detail** sebuah status
code, header, atau method ketika Anda membutuhkannya. Alat interaktif yang tersedia:

- **HTTP Message Explorer** — klik bagian pesan HTTP statis untuk melihat penjelasannya.
- **Status Code Dictionary** — cari status code berdasarkan nomor atau nama.
- **Header Dictionary** — filter header berdasarkan kategori dan relevansi platform.
- **Glosarium** — istilah API & HTTP yang bisa diklik.
- **Kuis interaktif** — soal per modul dengan pembahasan, progres tersimpan di browser.

## Hubungan dengan jalur Web dan Android

API adalah titik temu website dan aplikasi Android. Banyak kelas risiko di
[OWASP Top 10 (Web)](../owasp-top10/INDEX.md) dan
[OWASP Mobile Top 10](../owasp-mobile-top10/INDEX.md) baru benar-benar dapat dicegah
di sisi API. Pemetaannya dijelaskan di
[Peta keterkaitan Web–Android–API](09-web-android-integration/02-peta-keterkaitan-web-android-api.md),
dan setiap halaman kategori Web/Mobile menampilkan tautan "Materi terkait lintas jalur"
yang berasal dari metadata tersebut — tanpa mengubah isi dokumen aslinya.

## Versi standar yang dipakai

| Standar | Versi | Catatan |
|---|---|---|
| OWASP API Security Top 10 | **2023** | Edisi terbaru saat verifikasi (2026-12-23). Edisi sebelumnya: 2019. |
| RFC 9110 HTTP Semantics | Juni 2022 (STD 97) | Dasar semantik method, status code, dan header. |
| RFC 9457 Problem Details | Juli 2023 | Menggantikan RFC 7807. |
| OWASP ASVS | 5.0.0 (Mei 2025) | Dipakai sebagai acuan kontrol verifikasi. |
| OAuth 2.0 Security BCP | RFC 9700 (Januari 2025) | Praktik terbaik OAuth terkini. |

Detail lengkap, termasuk perbedaan antarversi dan materi yang belum dapat diverifikasi,
ada di [REFERENCES.md](REFERENCES.md).

## Cara belajar yang disarankan

1. Ikuti modul **01 → 06 secara berurutan**. Modul 07 (OWASP API Top 10) akan jauh lebih
   mudah dipahami bila Anda sudah mengerti request, response, autentikasi, dan otorisasi.
2. Setelah setiap modul, kerjakan kuisnya di [Modul 13](13-learning-evaluation/INDEX.md).
   Jangan hanya melihat jawaban benar — baca juga mengapa pilihan lain kurang tepat.
3. Biasakan membuka **HTTP Message Explorer** ketika membaca contoh pesan HTTP.
4. Di akhir, kerjakan [studi kasus](12-case-studies/01-studi-kasus-perpustakaan-digital.md)
   dan coba jelaskan desainnya kepada teman dengan kata-kata Anda sendiri. Kemampuan
   menjelaskan adalah ukuran pemahaman yang paling jujur.

Terakhir diverifikasi: 2026-12-23.
