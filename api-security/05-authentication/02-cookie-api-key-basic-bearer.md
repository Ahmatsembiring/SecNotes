---
description: "Empat cara kredensial dibawa pada setiap request — cookie sesi, API key, Basic authentication, dan Bearer token: mekanisme, siapa yang diwakili, kapan cocok dipakai, risiko utama, serta perilakunya di browser, Android native, dan WebView."
related:
  - http-reference/authentication-headers/www-authenticate.md
  - http-reference/response-headers/set-cookie.md
---

# Cookie, API Key, Basic, dan Bearer

Setelah identitas terbukti, **setiap request berikutnya** harus membawa bukti bahwa ia berasal dari
pihak yang sama. Ada beberapa "kendaraan" untuk bukti tersebut. Masing-masing mewakili entitas yang
berbeda, dikirim dengan cara berbeda, dan gagal dengan cara berbeda.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menjelaskan cara kerja
> cookie sesi, API key, Basic authentication, dan Bearer token, (2) menentukan entitas yang diwakili
> setiap mekanisme, (3) memilih mekanisme yang tepat untuk website, aplikasi Android, dan komunikasi
> antarlayanan, serta (4) menyebutkan risiko utama dan kontrol defensif masing-masing.

> **Prasyarat:** [Identifikasi, autentikasi, dan sesi](01-identifikasi-autentikasi-dan-sesi.md),
> header [Authorization](../../http-reference/authentication-headers/authorization.md),
> [WWW-Authenticate](../../http-reference/authentication-headers/www-authenticate.md), dan
> [Cookie](../../http-reference/request-headers/cookie.md).

## Peta mekanisme

| Mekanisme | Yang dibawa | Lokasi di request | Dikirim otomatis? | Mewakili | Risiko utama |
|---|---|---|---|---|---|
| Cookie sesi | Pengenal sesi acak | Header `Cookie` | **Ya**, oleh browser | Pengguna (melalui sesi di server) | CSRF; pencurian bila dapat dibaca skrip |
| API key | Kunci statis berumur panjang | Header khusus, misalnya `X-Api-Key` | Tidak | **Aplikasi atau proyek**, bukan pengguna | Bocor dan sulit dikendalikan; sering disalahpahami sebagai identitas pengguna |
| Basic | `user-id:password` dalam Base64 | `Authorization: Basic …` | Browser dapat mengulangnya setelah dialog login | Akun (pengguna atau akun layanan) | Kata sandi ikut di **setiap** request |
| Bearer | Access token | `Authorization: Bearer …` | Tidak | Pengguna dan/atau client, dengan cakupan terbatas | Siapa pun yang memegang token dapat memakainya |

```mermaid
flowchart TD
  Q1{"Siapa client-nya?"} -->|Website di domain sendiri| W["Cookie sesi HttpOnly<br/>+ SameSite + perlindungan CSRF"]
  Q1 -->|Aplikasi Android / SPA lintas domain| T["Bearer access token berumur pendek<br/>+ refresh token yang dirotasi"]
  Q1 -->|Layanan backend lain| S{"Perlu identitas pengguna?"}
  S -->|Tidak| CC["Client credentials OAuth atau mutual TLS<br/>(API key bila sederhana dan dibatasi)"]
  S -->|Ya| D["Teruskan token pengguna<br/>atau token-exchange yang terkendali"]
  Q1 -->|Alat internal sederhana| B["Basic melalui TLS<br/>dengan kata sandi acak yang kuat"]
```

## Cookie sesi

Server memberikan pengenal sesi melalui `Set-Cookie`. Browser menyimpannya dan mengirimkannya kembali
melalui header `Cookie` ke setiap request yang cocok dengan domain dan path cookie tersebut.

```http
HTTP/1.1 303 See Other
Location: /beranda
Set-Cookie: __Host-sid=Yk3v9QhT0aP2xL7c; Secure; HttpOnly; SameSite=Lax; Path=/
```

```http
GET /akun/pinjaman HTTP/1.1
Host: perpustakaan.example
Cookie: __Host-sid=Yk3v9QhT0aP2xL7c
```

| Atribut | Fungsi keamanan |
|---|---|
| `Secure` | Cookie hanya dikirim melalui HTTPS |
| `HttpOnly` | JavaScript tidak dapat membaca cookie, sehingga XSS tidak dapat langsung mencurinya |
| `SameSite=Lax` atau `Strict` | Membatasi pengiriman cookie pada request yang dipicu situs lain; lapisan pertahanan terhadap CSRF |
| Tanpa `Domain` | Cookie hanya berlaku untuk host yang menetapkannya (*host-only*), tidak untuk semua subdomain |
| Prefiks `__Host-` | Browser hanya menerima cookie ini bila `Secure`, dari halaman aman, tanpa `Domain`, dan `Path=/` |
| `Max-Age` / `Expires` | Tanpa atribut ini cookie menjadi *session cookie* di browser; batas waktu sesi yang sebenarnya tetap ditegakkan server |

> **Catatan:** Cookie distandarkan oleh RFC 6265. Atribut `SameSite` dan prefiks cookie dijelaskan di
> draft 6265bis yang belum terbit sebagai RFC, tetapi sudah diikuti browser modern. Perilaku bawaan
> untuk cookie tanpa `SameSite` berbeda antarbrowser, sehingga selalu tetapkan nilainya secara eksplisit.

**Kapan cocok:** website yang halaman dan API-nya berada di site yang sama. **Risiko khas:** karena
dikirim otomatis, cookie membawa risiko CSRF bila tidak dilindungi `SameSite`, token anti-CSRF, atau
pemeriksaan `Origin`/Fetch Metadata.

**Di Android:** `HttpURLConnection` baru mengelola cookie bila aplikasi memasang `CookieHandler`,
misalnya `CookieManager` dari paket `java.net`. Untuk API yang dipakai aplikasi native, token di header
`Authorization` biasanya lebih sederhana dan tidak membawa risiko CSRF. WebView memakai
`android.webkit.CookieManager` miliknya sendiri, dengan cookie pihak ketiga diblokir secara bawaan
untuk aplikasi yang menargetkan API level 21 ke atas.

## API key

API key adalah **rahasia statis** yang mengidentifikasi aplikasi, proyek, atau mitra pemanggil.

```http
GET /v1/books?q=sejarah HTTP/1.1
Host: api.perpustakaan.example
X-Api-Key: pk_mitra_7Hq2Lr0WbN
```

Fungsi yang tepat untuk API key:

- **Identifikasi pemanggil** untuk kuota, penagihan, dan pemantauan pemakaian.
- **Autentikasi client** yang sederhana, misalnya mitra yang mengambil katalog publik.

Yang **bukan** fungsinya: membuktikan identitas **pengguna**. API key tidak mengatakan siapa orang yang
sedang memakai aplikasi, tidak memiliki konsep sesi, dan biasanya berumur sangat panjang.

Praktik defensif:

- Kirim di header, bukan di query string, agar tidak tercatat di log dan riwayat.
- Simpan di server dalam bentuk *hash* (seperti kata sandi), dengan awalan yang dapat dibaca untuk
  identifikasi, misalnya `pk_mitra_7Hq…`.
- Batasi cakupan (hanya baca katalog), lingkungan (uji atau produksi), dan laju pemakaian per kunci.
- Sediakan rotasi tanpa downtime (dua kunci aktif sementara) dan pencabutan seketika.
- **Jangan menanam kunci bernilai tinggi di aplikasi Android.** Panduan keamanan Android meminta agar
  API key tidak pernah di-commit ke repositori kode sumber dan dikelola dengan Android Keystore. Karena
  APK dapat dibongkar, kunci di dalamnya harus dianggap publik. Panggil API pihak ketiga yang
  sensitif melalui backend Anda sendiri.

## Basic authentication

**RFC 7617** (September 2015) mendefinisikan skema `Basic`. Client menggabungkan user-id, satu tanda
titik dua, dan kata sandi, lalu meng-*encode* hasilnya dengan **Base64**.

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Basic realm="admin-perpustakaan", charset="UTF-8"
```

```http
GET /internal/laporan HTTP/1.1
Host: admin.perpustakaan.example
Authorization: Basic QWxhZGRpbjpvcGVuIHNlc2FtZQ==
```

Nilai di atas adalah contoh dari RFC 7617 untuk user-id `Aladdin` dan kata sandi `open sesame`.
Base64 adalah **encoding**, bukan enkripsi: siapa pun yang melihat header dapat mengembalikannya ke
kata sandi aslinya. Karena itu RFC 7617 menyatakan skema ini tidak dianggap aman kecuali dipakai
bersama sistem pengaman eksternal seperti TLS. Parameter `charset` hanya boleh bernilai `UTF-8`.

| Aspek | Konsekuensi |
|---|---|
| Kata sandi ada di setiap request | Setiap kebocoran log, proxy, atau memori client membocorkan kata sandi asli |
| Tidak ada konsep sesi atau kedaluwarsa | Pencabutan berarti mengganti kata sandi |
| Dialog login bawaan browser | Tampilan tidak dapat dikendalikan dan tidak ada mekanisme logout standar |
| Tidak mendukung MFA secara alami | Tidak cocok untuk akun pengguna akhir |

**Kapan masih wajar:** alat internal atau akun layanan di balik TLS, dengan kata sandi acak panjang
yang dikelola sistem — misalnya kredensial untuk menerima webhook dari mitra. **Tidak cocok** untuk
login pengguna akhir di aplikasi Android, karena aplikasi harus menyimpan kata sandi pengguna.

## Bearer token

**RFC 6750** (Oktober 2012) mendefinisikan cara memakai *bearer token* — access token yang dapat
dipakai siapa pun yang memegangnya tanpa membuktikan kepemilikan kunci kriptografi.

```http
GET /v1/loans HTTP/1.1
Host: api.perpustakaan.example
Authorization: Bearer mF_9.B5f-4.1JqM
Accept: application/json
```

RFC 6750 mengenal tiga cara mengirim token: header `Authorization` (yang dianjurkan), body
form-encoded, dan query parameter. Cara terakhir **tidak boleh** dipakai kecuali dua cara lain tidak
mungkin, karena URL sangat mungkin tercatat di log.

Bila token bermasalah, server menjawab dengan challenge `Bearer` dan kode error (RFC 6750 §3.1):

| Kode error | Status | Arti |
|---|---|---|
| `invalid_request` | `400` | Request tidak lengkap atau salah format |
| `invalid_token` | `401` | Token kedaluwarsa, dicabut, rusak, atau tidak valid |
| `insufficient_scope` | `403` | Token valid, tetapi cakupannya tidak cukup untuk resource ini |

```http
HTTP/1.1 403 Forbidden
WWW-Authenticate: Bearer realm="perpustakaan", error="insufficient_scope", scope="loans:write"
Content-Type: application/problem+json
```

### Rekomendasi RFC 6750 §5.3

| Rekomendasi | Makna praktis |
|---|---|
| *Safeguard bearer tokens* | Client wajib menjaga agar token tidak bocor ke pihak yang tidak dituju |
| *Validate TLS certificate chains* | Client wajib memvalidasi rantai sertifikat TLS |
| *Always use TLS (https)* | Token hanya dikirim melalui TLS |
| *Don't store bearer tokens in cookies* | Token tidak boleh disimpan di cookie yang dapat terkirim tanpa enkripsi |
| *Issue short-lived bearer tokens* | Umur pendek — RFC 6750 menyebut satu jam atau kurang |
| *Issue scoped bearer tokens* | Token membawa batasan audiens (dan cakupan) |
| *Don't pass bearer tokens in page URLs* | Token tidak diletakkan di URL halaman, misalnya sebagai query string |

### Mengikat token ke pemiliknya

Kelemahan dasar bearer token adalah "siapa memegang, dia memakai". Dua standar mengikat token ke
kunci milik client sehingga salinan curian tidak cukup:

- **DPoP** (RFC 9449, September 2023): client mengirim bukti bertanda tangan di header `DPoP` pada
  setiap request, dan token dipakai dengan skema `DPoP` alih-alih `Bearer`.
- **Mutual TLS** (RFC 8705, Februari 2020): token terikat pada sertifikat client yang dipakai
  saat koneksi TLS.

### Menyimpan token

| Client | Pendekatan yang dianjurkan |
|---|---|
| Website | Hindari token yang dapat dibaca JavaScript bila memungkinkan: server web memegang token, browser memegang cookie sesi `HttpOnly`. Bila token harus ada di browser, simpan di memori dan berumur pendek. |
| Android native | Enkripsi token dengan kunci Android Keystore — material kunci tidak pernah masuk ke proses aplikasi. Jangan menulis token ke log, crash report, atau penyimpanan yang ikut dicadangkan tanpa enkripsi. |
| WebView | Hindari menyuntikkan token ke halaman web; bila konten web perlu memanggil API, rancang jalur yang memakai cookie sesi atau mekanisme yang dikendalikan aplikasi. |

## Perbandingan perilaku di tiga lingkungan client

| Mekanisme | Browser | Android native | WebView |
|---|---|---|---|
| Cookie sesi | Dikirim otomatis; dilindungi `HttpOnly`, `SameSite` | Perlu `CookieHandler`; jarang dipakai untuk API | Dikirim otomatis dari `CookieManager` WebView |
| API key | Terlihat di kode halaman → anggap publik | Dapat diekstrak dari APK → anggap publik | Sama seperti browser |
| Basic | Dialog bawaan browser; kredensial diulang oleh browser | Aplikasi harus menyimpan kata sandi → hindari | `WebViewClient.onReceivedHttpAuthRequest` — bawaannya membatalkan request |
| Bearer | Ditambahkan JavaScript; rentan dicuri bila ada XSS | Ditambahkan interceptor; disimpan terenkripsi | Hanya bila halaman web sendiri yang mengelolanya |

## Pertimbangan keamanan

- Pilih mekanisme berdasarkan **entitas yang diwakili**: pengguna → sesi atau token; aplikasi atau
  mitra → identitas client; layanan → client credentials atau mutual TLS.
- Kredensial apa pun tidak boleh muncul di URL, log, pesan error, atau analytics.
- Semua mekanisme di atas mensyaratkan HTTPS; Basic dan Bearer tanpa TLS sama dengan mengirim rahasia
  terbuka.
- Validasi di server mencakup umur, status pencabutan, audiens, dan cakupan — lalu otorisasi per objek
  tetap dijalankan.
- Rujukan kontrol: OWASP ASVS 5.0.0 **V6 Authentication**, **V7 Session Management**, dan
  **V9 Self-contained Tokens**.

## Kesalahan pemahaman umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Basic aman karena kata sandinya di-encode." | Base64 dapat dibalik siapa saja; keamanannya sepenuhnya bergantung pada TLS. |
| "API key di aplikasi Android aman bila di-obfuscate." | Obfuscation memperlambat, tidak mencegah ekstraksi. Anggap kunci di APK sebagai publik. |
| "Bearer token di query string sama saja dengan di header." | URL tercatat di log server, proxy, dan riwayat; RFC 6750 meminta cara ini tidak dipakai. |
| "Cookie lebih aman daripada token" (atau sebaliknya). | Keduanya punya ancaman berbeda: cookie → CSRF; token yang terbaca JavaScript → pencurian lewat XSS. Desain menentukan keamanannya. |
| "Token valid berarti request boleh dijalankan." | Token valid hanya membuktikan autentikasi dan cakupan umum; otorisasi per objek tetap wajib. |

## Poin kunci

> **Poin kunci:**
> - Cookie dikirim otomatis (lindungi dari CSRF); token dikirim eksplisit (lindungi dari kebocoran).
> - API key mengidentifikasi aplikasi atau proyek, **bukan** pengguna.
> - Basic membawa kata sandi di setiap request; hanya wajar untuk akun layanan di balik TLS.
> - Bearer token: header `Authorization`, umur pendek, cakupan terbatas, tidak pernah di URL.
> - DPoP dan mutual TLS mengikat token ke kunci client sehingga salinan curian tidak cukup.

## Pertanyaan evaluasi

1. Mengapa cookie sesi rentan terhadap CSRF sedangkan bearer token di header tidak? Dalam kondisi apa
   bearer token tetap dapat dicuri?
2. Mitra Perpustakaan Nusantara ingin memakai API key untuk menampilkan pinjaman milik anggota. Apa
   masalahnya dan apa alternatifnya?
3. Jelaskan mengapa header `Authorization: Basic QWxhZGRpbjpvcGVuIHNlc2FtZQ==` sama berbahayanya dengan
   kata sandi terbuka bila tercatat di log.
4. Tentukan status code dan kode error `Bearer` untuk: (a) token kedaluwarsa, (b) token valid tetapi
   tanpa scope `loans:write`, (c) header `Authorization` tanpa nilai token.
5. Bagaimana DPoP mengurangi dampak access token yang dicuri dari aplikasi Android?

## Referensi

- RFC 7617 — The 'Basic' HTTP Authentication Scheme: https://www.rfc-editor.org/rfc/rfc7617.html
- RFC 6750 — OAuth 2.0 Bearer Token Usage (§2 metode pengiriman, §3.1 kode error, §5.3 rekomendasi): https://www.rfc-editor.org/rfc/rfc6750.html
- RFC 9449 — OAuth 2.0 Demonstrating Proof of Possession (DPoP): https://www.rfc-editor.org/rfc/rfc9449.html
- RFC 8705 — OAuth 2.0 Mutual-TLS Client Authentication and Certificate-Bound Access Tokens: https://www.rfc-editor.org/rfc/rfc8705.html
- RFC 6265 — HTTP State Management Mechanism: https://www.rfc-editor.org/rfc/rfc6265.html
- IETF draft — Cookies: HTTP State Management Mechanism (6265bis): https://datatracker.ietf.org/doc/draft-ietf-httpbis-rfc6265bis/
- OWASP Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- OWASP Secrets Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
- OWASP ASVS 5.0.0: https://github.com/OWASP/ASVS/tree/v5.0.0/5.0/en
- Android Developers — Security tips: https://developer.android.com/privacy-and-security/security-tips
- Android Developers — `HttpURLConnection`: https://developer.android.com/reference/java/net/HttpURLConnection
- Android Developers — `android.webkit.CookieManager`: https://developer.android.com/reference/android/webkit/CookieManager

Terakhir diverifikasi: 2026-12-24.
