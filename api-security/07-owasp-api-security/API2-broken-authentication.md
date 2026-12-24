---
description: "API2:2023 — Broken Authentication: seluruh permukaan autentikasi API (login, pemulihan akun, token, antarlayanan), batas yang sering disalahpahami (OAuth bukan autentikasi, API key bukan identitas pengguna), studi kasus fiktif DompetKu, desain HTTP dan error yang generik, logging event autentikasi, pencegahan, dan mitigasi."
related:
  - owasp-top10/A07-auth-failures.md
  - owasp-mobile-top10/M01-improper-credential-usage.md
  - owasp-mobile-top10/M03-insecure-authentication-authorization.md
  - http-reference/status-codes/401-unauthorized.md
  - http-reference/authentication-headers/www-authenticate.md
  - http-reference/status-codes/429-too-many-requests.md
---

# API2:2023 — Broken Authentication

Autentikasi adalah pintu depan API, dan pintu itu menghadap ke seluruh internet. OWASP menuliskannya
dengan lugas: *"The authentication mechanism is an easy target for attackers since it's exposed to
everyone."* Bila pintu ini rusak, semua kontrol di belakangnya ikut runtuh. Otorisasi yang sempurna pun
tidak berarti apa-apa bila penyerang dapat masuk **sebagai** pengguna lain.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) memetakan seluruh permukaan
> autentikasi sebuah API, termasuk alur yang sering terlupa, (2) menjelaskan batas konsep yang sering
> disalahpahami: OAuth, API key, dan autentikasi, (3) mengidentifikasi akar masalah dari setiap ciri API
> yang rentan menurut OWASP, (4) merancang respons dan error autentikasi yang tidak membocorkan informasi,
> serta (5) menyusun kontrol pencegahan, mitigasi, dan logging autentikasi.

> **Prasyarat:** Modul 05: [identifikasi, autentikasi, dan sesi](../05-authentication/01-identifikasi-autentikasi-dan-sesi.md),
> [JSON Web Token](../05-authentication/03-json-web-token.md),
> [OAuth 2.0 dan OpenID Connect](../05-authentication/04-oauth2-dan-openid-connect.md), dan
> [siklus token, MFA, dan identitas perangkat](../05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md).

> **Batas cakupan:** Contoh dalam artikel ini statis dan memakai sistem fiktif. Artikel ini tidak memuat
> teknik menebak kredensial, daftar kata sandi, atau prosedur menguji mekanisme login milik pihak lain.

## 1. Definisi

> **Definisi:** Broken Authentication adalah kelemahan pada mekanisme yang memverifikasi identitas dan
> menerbitkan atau memvalidasi kredensial (kata sandi, token, kunci). Kelemahan ini memungkinkan pihak
> lain bertindak **sebagai** pengguna atau layanan yang sah.

OWASP membuka bagian *Is the API Vulnerable?* dengan kalimat: *"Authentication endpoints and flows are
assets that need to be protected."* Kata kuncinya adalah **flows**. Yang perlu dilindungi bukan hanya
endpoint login, tetapi setiap alur yang menghasilkan atau mengubah identitas.

| Faktor | Nilai |
|---|---|
| Exploitability | Easy |
| Weakness Prevalence | Common |
| Weakness Detectability | Easy |
| Technical Impact | Severe |
| Business Impact | Business Specific |

Akar kelemahannya menurut OWASP adalah *"Software and security engineers' misconceptions regarding
authentication boundaries"*. Dampaknya: *"Attackers can gain complete control of other users' accounts in
the system"*. CWE yang dirujuk: **CWE-204** (Observable Response Discrepancy) dan **CWE-307** (Improper
Restriction of Excessive Authentication Attempts).

## 2. Konsep dasar

### Permukaan autentikasi

Daftar berikut memuat alur yang termasuk permukaan autentikasi. Kelemahan pada **satu** alur cukup
untuk mengambil alih akun.

```mermaid
flowchart LR
  L["Login<br/>(kata sandi, passkey, federasi)"] --> AK(("Akun pengguna"))
  R["Pemulihan akun<br/>(lupa kata sandi)"] --> AK
  M["Pendaftaran dan<br/>reset faktor MFA"] --> AK
  C["Ubah email, nomor HP,<br/>atau kata sandi"] --> AK
  T["Penerbitan dan<br/>refresh token"] --> AK
  V["Validasi token di<br/>setiap layanan"] --> AK
  S["Panggilan antarlayanan<br/>(microservices)"] --> AK
```

### Batas konsep yang sering disalahpahami

OWASP menulis: *"OAuth is not authentication, and neither are API keys."*

| Mekanisme | Fungsinya yang sebenarnya | Bukan untuk |
|---|---|---|
| OAuth 2.0 | Kerangka **otorisasi terdelegasi**: client memperoleh access token untuk memanggil API atas izin pemilik resource | Membuktikan identitas pengguna kepada client. Itu peran OpenID Connect melalui ID token |
| OpenID Connect | Lapisan **autentikasi** di atas OAuth 2.0 | Menggantikan validasi access token di resource server |
| API key | Mengidentifikasi **aplikasi atau proyek** client | Mengidentifikasi pengguna. OWASP: *"API keys should not be used for user authentication. They should only be used for API clients authentication."* |
| Access token | Bukti otorisasi untuk memanggil API tertentu | Bukti bahwa pengguna baru saja hadir dan memverifikasi diri |

### Ciri API yang rentan menurut OWASP

| Ciri (ditulis ulang dari OWASP) | Akar masalah | Dibahas di |
|---|---|---|
| Mengizinkan *credential stuffing* | Tidak ada pembatasan dan deteksi otomasi yang memadai | Bagian 11, 18 |
| Mengizinkan percobaan berulang pada satu akun tanpa captcha atau penguncian | Tidak ada pembatasan per akun | Bagian 11, 18 |
| Mengizinkan kata sandi lemah | Tidak ada kebijakan kata sandi dan pemeriksaan kata sandi yang bocor | Bagian 18 |
| Mengirim detail autentikasi sensitif (token, kata sandi) di URL | URL tercatat di log, riwayat, dan header `Referer` | Bagian 14 |
| Mengizinkan perubahan email, kata sandi, atau operasi sensitif tanpa konfirmasi kata sandi | Tidak ada re-autentikasi untuk operasi sensitif | Bagian 7, 14 |
| Tidak memvalidasi keaslian token; menerima JWT tanpa tanda tangan atau bertanda tangan lemah; tidak memvalidasi masa berlaku JWT | Validasi token tidak lengkap | [JSON Web Token](../05-authentication/03-json-web-token.md) |
| Menyimpan kata sandi dalam bentuk teks, tidak terenkripsi, atau di-hash dengan lemah | Penyimpanan kredensial keliru | Bagian 11 |
| Memakai kunci enkripsi yang lemah | Manajemen kunci keliru | Bagian 11 |
| Layanan mikro dapat diakses layanan lain tanpa autentikasi | Asumsi "jaringan internal tepercaya" | Bagian 7 |
| Memakai token lemah atau mudah ditebak untuk autentikasi | Pembangkitan token tidak memakai sumber acak yang kuat | Bagian 11 |

## 3. Mengapa risiko tersebut dapat terjadi

1. **Terekspos ke semua orang.** Endpoint login harus dapat dipanggil sebelum ada identitas, sehingga
   tidak dapat disembunyikan di balik kontrol akses.
2. **Banyak alur, kualitas tidak merata.** Login utama dirancang dengan cermat, tetapi pemulihan akun,
   perubahan nomor HP, atau API versi lama mendapat perhatian jauh lebih sedikit.
3. **Membangun sendiri.** Tim menulis skema token, hashing, atau alur pemulihan sendiri, alih-alih memakai
   komponen yang matang. OWASP menyarankan: *"Don't reinvent the wheel in authentication, token
   generation, or password storage."*
4. **Salah paham batas tanggung jawab.** Layanan internal menganggap gateway sudah memvalidasi token;
   gateway menganggap layanan memvalidasi ulang. Akhirnya tidak ada yang memvalidasi lengkap.
5. **Kebocoran kredensial di luar sistem.** Kata sandi yang dipakai ulang dan bocor dari layanan lain
   membuat pembatasan per IP saja tidak cukup.
6. **Kemudahan diutamakan.** Operasi sensitif tanpa konfirmasi ulang terasa lebih mulus bagi pengguna,
   tetapi menghapus satu lapisan pertahanan.

## 4. Akar permasalahan

Seluruh ciri di bagian 2 bermuara pada empat akar:

| Akar masalah | Wujudnya |
|---|---|
| Permukaan autentikasi tidak dipetakan | Ada alur yang tidak dilindungi setara dengan login |
| Verifikasi tidak lengkap | Token di-*decode* tetapi tidak diverifikasi; `exp`, `aud`, atau `iss` tidak diperiksa |
| Tidak ada kendali atas percobaan berulang | Tidak ada pembatasan per akun dan per sumber, tidak ada deteksi otomasi |
| Kredensial dan kunci ditangani keliru | Kata sandi disimpan dengan hash cepat; kunci lemah atau tersimpan di kode |

## 5. Komponen arsitektur yang bertanggung jawab

| Komponen | Tanggung jawab |
|---|---|
| Identity provider / authorization server | Login, MFA, penerbitan token, pemulihan akun, penyimpanan kredensial |
| Endpoint login dan pemulihan | Pembatasan percobaan, pesan generik, deteksi otomasi |
| Middleware validasi token di **setiap** resource server | Tanda tangan, `iss`, `aud`, `exp`, jenis token |
| API gateway | Validasi awal token, pembatasan laju; bukan pengganti validasi di layanan |
| Mesh atau infrastruktur antarlayanan | Autentikasi layanan ke layanan (mis. mTLS atau OAuth *client credentials*) |
| Manajemen kunci (KMS/HSM) | Kunci penandatanganan token dan kunci enkripsi |
| Client (web, Android) | Menyimpan kredensial dengan aman dan memakai alur yang benar |

## 6. Analogi sederhana

> **Analogi:** Sebuah gedung perkantoran punya satpam di pintu depan yang memeriksa kartu identitas
> dengan teliti. Namun pintu samping (pemulihan akun) hanya menanyakan nama, satpamnya menerima fotokopi
> kartu tanpa memeriksa hologram (token tanpa tanda tangan), kartu yang sudah kedaluwarsa tetap diterima
> (tidak memeriksa `exp`), dan siapa pun boleh mencoba seribu kombinasi PIN di papan tombol tanpa
> ditegur (tidak ada pembatasan percobaan). Keamanan gedung ditentukan oleh **pintu terlemahnya**, bukan
> pintu depannya.

## 7. Studi kasus konseptual fiktif

**Konteks.** DompetKu, dompet digital fiktif, melakukan review arsitektur autentikasi sebelum membuka API
untuk mitra merchant. Tim memetakan seluruh alur autentikasi dan menemukan enam masalah desain.

| No. | Temuan desain | Ciri OWASP terkait | Perbaikan |
|---|---|---|---|
| 1 | Pembatasan percobaan login hanya per alamat IP | *Credential stuffing* dan percobaan berulang | Pembatasan per akun **dan** per sumber, jeda bertahap, MFA, deteksi kata sandi yang bocor |
| 2 | Pemulihan akun memakai kode OTP pendek tanpa batas percobaan | Alur pemulihan lebih lemah dari login | Perlakukan seperti login: batas percobaan, masa berlaku singkat, sekali pakai |
| 3 | Ubah nomor HP tanpa konfirmasi apa pun | Operasi sensitif tanpa re-autentikasi | *Step-up authentication*, notifikasi ke kontak lama, masa tunggu transaksi besar |
| 4 | `notification-service` menerima request dari jaringan internal tanpa autentikasi | Layanan mikro tanpa autentikasi | Autentikasi antarlayanan dengan mTLS dan token berlingkup layanan |
| 5 | Integrasi merchant memakai API key ditambah parameter `userId` untuk bertindak atas nama pengguna | API key dipakai sebagai autentikasi pengguna | OAuth 2.0 *authorization code* + PKCE dengan persetujuan pengguna; API key hanya mengidentifikasi merchant |
| 6 | `transaction-service` hanya men-*decode* JWT karena "gateway sudah memeriksa" | Keaslian token tidak divalidasi | Setiap layanan memvalidasi token, atau hanya menerima identitas internal bertanda tangan melalui mTLS dari gateway |

Desain ulang alur ubah nomor HP (temuan 3) memakai pola *step-up authentication* RFC 9470:

```mermaid
sequenceDiagram
  autonumber
  participant A as Aplikasi Android DompetKu
  participant API as api.dompetku.example
  participant AS as auth.dompetku.example
  A->>API: PUT /v1/me/phone (access token sesi biasa)
  API-->>A: 401 + challenge insufficient_user_authentication
  A->>AS: Autentikasi ulang (passkey atau PIN + biometrik)
  AS-->>A: Access token baru dengan acr lebih tinggi
  A->>API: PUT /v1/me/phone (token baru)
  API->>API: Validasi acr dan auth_time, simpan perubahan
  API-->>A: 200 OK
  API->>API: Kirim notifikasi ke nomor dan email lama
```

> **Catatan:** Notifikasi ke kontak **lama** (langkah 8) adalah kontrol mitigasi yang penting. Bila
> perubahan dilakukan oleh pihak lain, pemilik akun masih memiliki kesempatan untuk bereaksi.

## 8. Dampak terhadap kerahasiaan data

Pengambilalihan akun membuka **seluruh** data yang dapat diakses pengguna tersebut: profil, riwayat
transaksi, dokumen, dan data pihak lain yang dapat ia lihat. Kredensial yang dikirim di URL juga dapat
bocor ke log server, log proxy, dan riwayat browser tanpa ada serangan aktif sama sekali. REST Security
Cheat Sheet menyebutkan bahwa kata sandi, token keamanan, dan API key *"should not appear in the URL, as
this can be captured in web server logs"*.

## 9. Dampak terhadap integritas data

Penyerang yang masuk sebagai pengguna dapat melakukan apa pun yang diizinkan bagi pengguna itu: transfer
dana, mengubah alamat pengiriman, menghapus data, atau mengganti email dan nomor HP sehingga pemilik asli
terkunci di luar. Halaman OWASP mencontohkan skenario perubahan email tanpa konfirmasi kata sandi, yang
kemudian dipakai untuk mereset kata sandi dan mengambil alih akun. Bila layanan internal dapat dipanggil
tanpa autentikasi, integritas data seluruh sistem ikut terancam.

## 10. Dampak terhadap ketersediaan layanan

- **Penyalahgunaan penguncian akun.** Penguncian permanen setelah beberapa kegagalan dapat dipakai siapa
  pun yang mengetahui username untuk mengunci pemilik asli. Karena itu banyak desain memilih jeda
  bertahap atau penguncian sementara.
- **Beban dari otomasi.** Lalu lintas login otomatis dalam jumlah besar membebani identity provider dan
  basis data kredensial. Hashing kata sandi memang sengaja dibuat lambat dan mahal.
- **Biaya kanal OTP.** Setiap pengiriman SMS berbayar; irisan dengan [API4:2023](API4-unrestricted-resource-consumption.md).
- **Respons insiden.** Reset massal kata sandi dan pencabutan token mengganggu pengguna sah.

## 11. Tanggung jawab backend

- **Gunakan komponen yang matang**: identity provider, pustaka OAuth/OIDC, dan pustaka JWT yang
  terpelihara. Jangan membuat skema sendiri.
- **Petakan dan lindungi semua alur.** OWASP: *"Make sure you know all the possible flows to authenticate
  to the API"*, dan *"Credential recovery/forgot password endpoints should be treated as login
  endpoints"*.
- **Simpan kata sandi dengan algoritma hashing yang lambat.** Password Storage Cheat Sheet menempatkan
  Argon2id sebagai pilihan utama. Gunakan scrypt bila Argon2id tidak tersedia, bcrypt hanya untuk sistem
  lama, dan PBKDF2 bila kepatuhan FIPS-140 diwajibkan. Gunakan *salt* unik per kata sandi.
- **Validasi token secara lengkap** di setiap resource server: tanda tangan dengan algoritma yang
  diharapkan, `iss`, `aud`, `exp`, dan jenis token. Tolak `alg: none`.
- **Batasi percobaan per akun dan per sumber**, tambahkan jeda bertahap, dan gunakan deteksi otomasi.
  Terapkan pembatasan yang sama untuk username yang **tidak** terdaftar, agar respons tidak membedakan
  keduanya (CWE-204).
- **Re-autentikasi untuk operasi sensitif** (*"Require re-authentication for sensitive operations"*),
  misalnya mengubah kontak, kata sandi, atau faktor MFA, serta transaksi bernilai besar.
- **Bangkitkan token dari sumber acak yang kuat** (CSPRNG), dan simpan kunci penandatanganan di KMS/HSM.
- **Autentikasi antarlayanan** dengan mTLS atau token berlingkup layanan. Jangan mengandalkan "berada di
  jaringan internal".

## 12. Tanggung jawab frontend

- Kirim kredensial **hanya** di body request POST melalui HTTPS. Jangan menaruhnya di URL.
- Pada arsitektur sesi browser, gunakan cookie dengan atribut `Secure`, `HttpOnly`, dan `SameSite`
  (lihat [cookie, API key, Basic, dan Bearer](../05-authentication/02-cookie-api-key-basic-bearer.md)).
- Dukung pengelola kata sandi dan passkey (WebAuthn). Jangan memblokir *paste* pada kolom kata sandi.
- Tampilkan pesan kegagalan yang generik dan sama untuk semua penyebab.
- Untuk login federasi, gunakan alur *authorization code* + PKCE melalui pustaka yang matang.

## 13. Tanggung jawab Android client

- Gunakan **Credential Manager** untuk passkey, kata sandi tersimpan, dan login federasi. Dokumentasi
  Android menyebutnya *"intended to replace legacy Android authentication APIs"*.
- Jangan menyimpan kata sandi di perangkat. Simpan token dalam penyimpanan terenkripsi dengan kunci di
  **Android Keystore**, yang menjamin *"Key material never enters the application process."*
- Login OAuth/OIDC dilakukan lewat browser eksternal atau Custom Tabs dengan PKCE. RFC 8252 melarang
  *embedded user-agent* (WebView) untuk halaman login.
- API key di dalam APK **dapat diekstrak**. API key itu hanya boleh mengidentifikasi aplikasi, bukan
  pengguna, dan tidak boleh memberi akses yang berbahaya bila bocor.
- Untuk konfirmasi ulang lokal, gunakan `BiometricPrompt` dengan `CryptoObject`, sehingga hasil
  biometrik terikat pada operasi kriptografi, bukan sekadar nilai `true`.
- Play Integrity API dapat menjadi sinyal tambahan, bukan satu-satunya kontrol. Dokumentasinya sendiri
  meminta API itu dipakai bersama sinyal lain.

## 14. Desain komunikasi HTTP yang aman

Prinsip desain:

| Prinsip | Wujud pada HTTP |
|---|---|
| Kredensial tidak di URL | Kata sandi di body `POST`; token di header `Authorization` atau cookie |
| Respons token tidak di-cache | `Cache-Control: no-store` pada setiap response yang memuat token (RFC 6749 §5.1) |
| Token tidak valid ditolak dengan challenge | `401` + `WWW-Authenticate: Bearer error="invalid_token"` (RFC 6750 §3.1) |
| Operasi sensitif meminta autentikasi ulang | Challenge `insufficient_user_authentication` (RFC 9470) |
| Percobaan berulang diperlambat | `429` + `Retry-After` |

Contoh statis *step-up* pada DompetKu. Request mengubah nomor HP dengan token sesi biasa:

```http
PUT /v1/me/phone HTTP/1.1
Host: api.dompetku.example
Authorization: Bearer <token-akses-sesi-biasa>
Content-Type: application/json

{"phoneNumber": "+6281200001180"}
```

Server menolak dan menjelaskan tingkat autentikasi yang dibutuhkan:

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer error="insufficient_user_authentication", error_description="Konfirmasi ulang diperlukan", acr_values="urn:dompetku:acr:mfa", max_age=300
Cache-Control: no-store
```

Contoh pembatasan percobaan login:

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 120
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://dompetku.example/problems/terlalu-banyak-percobaan", "title": "Terlalu banyak percobaan masuk", "status": 429, "detail": "Coba lagi beberapa saat lagi atau gunakan opsi pemulihan akun."}
```

## 15. Penanganan error yang sesuai

- **Pesan generik untuk semua penyebab kegagalan login.** "Username atau kata sandi salah" untuk akun
  yang tidak ada, kata sandi salah, maupun akun terkunci. Authentication Cheat Sheet meminta respons
  generik terlepas dari penyebabnya.
- **Alur pemulihan tidak mengonfirmasi keberadaan akun.** Gunakan pesan seperti "Jika nomor tersebut
  terdaftar, kami telah mengirimkan kode."
- **Konsistensi selain teks.** Header, struktur body, dan perilaku pembatasan juga harus sama untuk
  semua penyebab, karena perbedaan kecil pun dapat membedakan akun terdaftar (CWE-204).
- **Bedakan konteks status code.** Token endpoint OAuth memakai `400` dengan `error: invalid_grant`
  (RFC 6749 §5.2). Resource server memakai `401` untuk token tidak valid dan `403` untuk
  `insufficient_scope` (RFC 6750 §3.1).

> **Penting:** Status code saja tidak dapat dipakai untuk menyimpulkan kelemahan autentikasi. Respons
> `200` setelah banyak percobaan tidak berarti pembatasan tidak ada, karena bisa saja langkah MFA
> menunggu. Respons `429` juga tidak membuktikan perlindungan memadai, karena pembatasannya mungkin hanya
> per IP. Kecukupan kontrol dinilai dari desain dan konfigurasinya, bukan dari satu respons.

## 16. Header yang relevan apabila memang berlaku

| Header | Peran | Berlaku untuk |
|---|---|---|
| `Authorization` | Membawa kredensial (Bearer, DPoP, Basic) ke resource server | Semua client |
| `WWW-Authenticate` | Wajib menyertai `401` (RFC 9110); membawa kode error OAuth dan parameter *step-up* | Semua client |
| `Set-Cookie` (`Secure`, `HttpOnly`, `SameSite`) | Melindungi cookie sesi | Browser dan WebView; client native hanya bila memakai cookie |
| `Cache-Control: no-store` | Mencegah token dan data sesi tersimpan di cache | Semua client dan perantara |
| `Retry-After` | Memberi tahu kapan percobaan boleh diulang | Semua client |
| `Strict-Transport-Security` | Memaksa browser selalu memakai HTTPS untuk host tersebut | Browser dan WebView. Client native menegakkan HTTPS lewat konfigurasinya sendiri (mis. Network Security Configuration) |

Detail tiap header ada di [WWW-Authenticate](../../http-reference/authentication-headers/www-authenticate.md),
[Authorization](../../http-reference/authentication-headers/authorization.md), dan
[Set-Cookie](../../http-reference/response-headers/set-cookie.md).

## 17. Logging dan monitoring defensif

OWASP Logging Vocabulary Cheat Sheet menyediakan nama event autentikasi yang konsisten:

| Event | Level | Kapan dicatat |
|---|---|---|
| `authn_login_success[:userid]` | INFO | Login berhasil |
| `authn_login_successafterfail[:userid,retries]` | INFO | Berhasil setelah beberapa kegagalan |
| `authn_login_fail[:userid]` | WARN | Login gagal |
| `authn_login_fail_max[:userid,maxlimit]` | WARN | Batas kegagalan tercapai |
| `authn_login_lock[:userid,reason]` | WARN | Akun dikunci |
| `authn_password_change[:userid]` | INFO | Kata sandi diubah |
| `authn_impossible_travel[:userid,region1,region2]` | CRITICAL | Login dari dua lokasi berjauhan dalam waktu singkat |
| `authn_token_revoked[:userid,tokenid]` | INFO | Token dicabut |
| `authn_token_reuse[:userid,tokenid]` | CRITICAL | Token yang sudah dicabut dipakai lagi |

Contoh catatan statis:

```json
{
  "datetime": "2026-12-24T10:02:11+07:00",
  "appid": "dompetku.auth",
  "event": "authn_login_fail_max:D-1180,5",
  "level": "WARN",
  "description": "Batas kegagalan login tercapai; jeda bertahap diterapkan",
  "source_ip": "192.0.2.10",
  "request_uri": "/v1/login",
  "request_method": "POST"
}
```

Prinsip:

- **Jangan pernah mencatat kata sandi, OTP, atau token.** Logging Cheat Sheet memasukkan *authentication
  passwords* dan *access tokens* ke daftar data yang tidak dicatat langsung.
- **Pantau dua pola berbeda.** Banyak kegagalan pada satu akun menandakan tebakan terarah. Sedikit
  kegagalan pada banyak akun dari banyak sumber menandakan *credential stuffing*.
- **Pantau perubahan identitas.** Perubahan email atau nomor HP yang segera diikuti transaksi besar
  layak mendapat perhatian.

## 18. Pencegahan

Rekomendasi OWASP untuk API2:2023, ditulis ulang:

1. **Kenali semua alur autentikasi** ke API: web, mobile, *deep link*, pemulihan, dan versi lama.
2. **Tanyakan engineer** tentang alur yang mungkin terlewat dari dokumentasi.
3. **Pahami mekanisme yang dipakai.** OAuth dan API key bukan autentikasi pengguna.
4. **Jangan membangun ulang roda** untuk autentikasi, pembangkitan token, dan penyimpanan kata sandi;
   gunakan standar.
5. **Perlakukan endpoint pemulihan kredensial seperti endpoint login**: pembatasan percobaan, penguncian,
   dan deteksi otomasi yang sama.
6. **Minta autentikasi ulang** untuk operasi sensitif.
7. **Ikuti OWASP Authentication Cheat Sheet.**
8. **Terapkan MFA** sedapat mungkin. Credential Stuffing Prevention Cheat Sheet menyebut MFA *"by far the
   best defense against the majority of password-related attacks"*.
9. **Terapkan mekanisme anti-otomasi** untuk mengurangi *credential stuffing* dan tebakan kata sandi.
10. **Terapkan penguncian akun atau captcha** untuk mencegah percobaan berulang pada pengguna tertentu.
11. **Gunakan API key hanya untuk autentikasi aplikasi client**, bukan pengguna.

## 19. Mitigasi

- **Deteksi kata sandi yang bocor** saat pendaftaran dan login, lalu minta penggantian.
- **Beri tahu pengguna tentang kejadian keamanan yang tidak biasa**, sesuai salah satu rekomendasi
  Credential Stuffing Prevention Cheat Sheet: login dari perangkat baru, perubahan kontak, atau reset
  kata sandi.
- **Cabut semua refresh token** ketika kata sandi diubah atau pengambilalihan terdeteksi (lihat
  [siklus token](../05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md)).
- **Ikat token ke pemiliknya** (DPoP atau mTLS) agar token yang bocor tidak dapat dipakai di tempat lain.
- **Masa berlaku token yang singkat** dan rotasi refresh token dengan deteksi pemakaian ulang.
- **Masa tunggu setelah perubahan identitas.** Misalnya, transaksi besar ditahan 24 jam setelah nomor HP
  diubah.
- **Runbook insiden**: reset paksa, pencabutan sesi massal, dan komunikasi kepada pengguna.

## 20. Kesalahan pemahaman yang umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Kami memakai OAuth, jadi autentikasi sudah beres." | OAuth adalah otorisasi terdelegasi. Autentikasi pengguna memerlukan OIDC atau mekanisme login yang benar. |
| "API key cukup untuk mengenali pengguna." | API key mengidentifikasi aplikasi, dan di aplikasi publik dapat diekstrak. |
| "Pembatasan per IP sudah cukup." | Percobaan dapat tersebar ke banyak sumber. Batasi juga per akun dan gunakan MFA. |
| "JWT bisa di-*decode*, jadi valid." | *Decode* bukan verifikasi. Tanda tangan dan klaim wajib diperiksa. |
| "Lupa kata sandi bukan bagian dari login." | OWASP meminta endpoint pemulihan diperlakukan seperti endpoint login. |
| "Layanan internal tidak perlu autentikasi." | Layanan internal dapat terekspos atau dipanggil dari komponen yang sudah disusupi. |

## 21. Ringkasan

Broken Authentication mencakup seluruh alur yang membuat atau mengubah identitas, bukan hanya login.
Sumber masalahnya adalah kesalahpahaman batas konsep, validasi yang tidak lengkap, percobaan berulang
yang tidak dikendalikan, dan penanganan kredensial yang keliru. Penyelesaiannya adalah memetakan semua
alur, memakai standar yang matang, menerapkan MFA dan re-autentikasi, serta memantau event autentikasi
secara konsisten.

> **Poin kunci:**
> - Permukaan autentikasi mencakup login, pemulihan, perubahan kontak, token, dan panggilan
>   antarlayanan. Pintu terlemah menentukan keamanan.
> - OAuth bukan autentikasi dan API key bukan identitas pengguna.
> - Validasi token lengkap di setiap resource server; *decode* tidak sama dengan verifikasi.
> - MFA adalah pertahanan terbaik terhadap serangan berbasis kata sandi; tambahkan pembatasan per akun
>   dan per sumber.
> - Pesan kegagalan harus generik dan perilaku respons konsisten untuk semua penyebab.

## 22. Pertanyaan evaluasi

1. Petakan permukaan autentikasi DompetKu. Alur mana yang menurut Anda paling sering terlupakan, dan
   mengapa?
2. Jelaskan mengapa OWASP menyatakan *"OAuth is not authentication"*. Komponen apa yang menambahkan
   autentikasi di atas OAuth 2.0?
3. Sebuah merchant meminta integrasi sederhana: "Cukup kirim API key kami ditambah `userId`." Jelaskan
   risikonya dan rancang alternatif yang benar.
4. Mengapa pembatasan percobaan juga harus diterapkan pada username yang tidak terdaftar?
5. Rancang alur perubahan email yang aman, lengkap dengan *step-up*, notifikasi, dan masa tunggu.
6. Mengapa penguncian akun permanen dapat menimbulkan masalah ketersediaan, dan apa alternatifnya?

## 23. Referensi resmi

- OWASP API Security Top 10 2023 — API2:2023 Broken Authentication: https://api-security.owasp.org/editions/2023/en/0xa2-broken-authentication/
- OWASP Authentication Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- OWASP Password Storage Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
- OWASP Credential Stuffing Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html
- OWASP Key Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html
- OWASP Credential Stuffing (deskripsi serangan): https://owasp.org/www-community/attacks/Credential_stuffing
- OWASP REST Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
- OWASP Logging Vocabulary Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html
- CWE-204: Observable Response Discrepancy: https://cwe.mitre.org/data/definitions/204.html
- CWE-307: Improper Restriction of Excessive Authentication Attempts: https://cwe.mitre.org/data/definitions/307.html
- RFC 6749 — The OAuth 2.0 Authorization Framework: https://www.rfc-editor.org/rfc/rfc6749.html
- RFC 6750 — Bearer Token Usage: https://www.rfc-editor.org/rfc/rfc6750.html
- RFC 8252 — OAuth 2.0 for Native Apps: https://www.rfc-editor.org/rfc/rfc8252.html
- RFC 8725 — JSON Web Token Best Current Practices: https://www.rfc-editor.org/rfc/rfc8725.html
- RFC 9470 — OAuth 2.0 Step Up Authentication Challenge Protocol: https://www.rfc-editor.org/rfc/rfc9470.html
- Android Developers — Credential Manager: https://developer.android.com/identity/sign-in/credential-manager
- Android Developers — Android Keystore system: https://developer.android.com/privacy-and-security/keystore
- OWASP ASVS 5.0.0 — V6 Authentication, V7 Session Management, V9 Self-contained Tokens: https://github.com/OWASP/ASVS/tree/v5.0.0/5.0/en

Terakhir diverifikasi: 2026-12-24.
