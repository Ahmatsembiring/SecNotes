---
description: "Siklus hidup access token dan refresh token — penerbitan, pemakaian, pembaruan, rotasi, kedaluwarsa, pencabutan, dan introspeksi; MFA, passkey, dan step-up authentication (RFC 9470); serta identitas perangkat di Android dengan Android Keystore, BiometricPrompt, dan Play Integrity."
related:
  - http-reference/status-codes/429-too-many-requests.md
---

# Siklus Token, MFA, dan Identitas Perangkat

Menerbitkan token hanyalah awal. Keamanan sistem ditentukan oleh **apa yang terjadi sesudahnya**:
berapa lama token berlaku, bagaimana ia diperbarui, bagaimana ia dicabut, dan seberapa kuat bukti
yang diminta sebelum operasi berisiko dijalankan.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menjelaskan setiap tahap
> siklus hidup access token dan refresh token, (2) merancang rotasi refresh token dan deteksi pemakaian
> ulang, (3) menjelaskan pencabutan dan introspeksi token, (4) membedakan faktor MFA dan menjelaskan
> step-up authentication, serta (5) menjelaskan bagaimana aplikasi Android mengikat identitas ke
> perangkat menggunakan Android Keystore, BiometricPrompt, dan Play Integrity.

> **Prasyarat:** [Cookie, API key, Basic, dan Bearer](02-cookie-api-key-basic-bearer.md),
> [JSON Web Token](03-json-web-token.md), dan [OAuth 2.0 dan OpenID Connect](04-oauth2-dan-openid-connect.md).

## Siklus hidup token

```mermaid
stateDiagram-v2
  [*] --> Diterbitkan: Login atau pertukaran code
  Diterbitkan --> Aktif
  Aktif --> Aktif: Dipakai pada request (divalidasi setiap kali)
  Aktif --> Kedaluwarsa: exp terlewati
  Kedaluwarsa --> Diterbitkan: Refresh berhasil (token baru)
  Aktif --> Dicabut: Logout, ganti kata sandi, perangkat hilang, izin dicabut
  Kedaluwarsa --> [*]: Refresh gagal → login ulang
  Dicabut --> [*]
```

| Tahap | Praktik yang dianjurkan | Dasar |
|---|---|---|
| Penerbitan | Scope minimal; audiens dibatasi ke resource server tertentu; umur access token pendek | RFC 9700 §2.3 (audiens); RFC 6750 §5.3 (umur pendek, satu jam atau kurang) |
| Pemakaian | Hanya melalui TLS; divalidasi pada setiap request; tidak pernah di URL atau log | RFC 6750 §5.3 |
| Pembaruan | Refresh token ditukar di token endpoint, tidak pernah dikirim ke API | RFC 6749 §6 |
| Rotasi | Refresh token untuk public client dirotasi atau terikat pengirim | RFC 9700 §2.2.2 |
| Kedaluwarsa | Access token kedaluwarsa cepat; refresh token juga punya batas umur dan batas tidak aktif | Kebijakan risiko aplikasi |
| Pencabutan | Endpoint pencabutan; pencabutan massal saat kata sandi diganti atau perangkat hilang | RFC 7009 |
| Introspeksi | Resource server menanyakan status token opaque atau status terbaru untuk operasi sensitif | RFC 7662 |

## Memperbarui token dengan rotasi

Pada **rotasi refresh token**, setiap kali refresh token dipakai, authorization server menerbitkan
refresh token **baru** dan membatalkan yang lama. Bila refresh token yang sudah dibatalkan dipakai lagi,
itu tanda bahwa token disalin: salah satu pemakainya bukan client yang sah. Authorization server tidak
dapat mengetahui pihak mana yang sah, sehingga ia mencabut seluruh keluarga token, dan pengguna harus
login ulang.

```mermaid
sequenceDiagram
  participant App as Aplikasi Android
  participant AS as Authorization server
  participant X as Pihak lain (memegang salinan RT1)
  App->>AS: refresh_token=RT1
  AS-->>App: access token baru + RT2 (RT1 dibatalkan)
  X->>AS: refresh_token=RT1 (salinan curian)
  AS->>AS: RT1 sudah dipakai → indikasi kebocoran
  AS-->>X: 400 invalid_grant
  AS->>AS: Cabut seluruh keluarga token (RT2 ikut dicabut)
  App->>AS: refresh_token=RT2
  AS-->>App: 400 invalid_grant → aplikasi meminta login ulang
```

Request refresh dan response-nya (data fiktif):

```http
POST /token HTTP/1.1
Host: auth.perpustakaan.example
Content-Type: application/x-www-form-urlencoded

grant_type=refresh_token&refresh_token=tGzv3JOkF0XG5Qx2TlKWIA&client_id=perpus-android
```

```http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-store
Pragma: no-cache

{
  "access_token": "2YotnFZFEjr1zCsicMWpAA",
  "token_type": "Bearer",
  "expires_in": 600,
  "refresh_token": "Qk9VbmRGcmVzaC0yMDI2"
}
```

### Perilaku client saat access token kedaluwarsa

1. API menjawab `401` dengan `WWW-Authenticate: Bearer error="invalid_token"`.
2. Client menjalankan **satu** proses refresh, walaupun banyak request gagal bersamaan; request lain
   menunggu hasilnya.
3. Bila refresh berhasil, request asli diulang **satu kali**.
4. Bila refresh gagal, client menghapus token lokal dan meminta pengguna login ulang — tidak mencoba
   refresh berulang kali.

## Pencabutan dan introspeksi

**RFC 7009** (Agustus 2013) menambahkan endpoint bagi client untuk memberi tahu authorization server
bahwa refresh token atau access token tidak dibutuhkan lagi — misalnya saat pengguna logout.

```http
POST /revoke HTTP/1.1
Host: auth.perpustakaan.example
Content-Type: application/x-www-form-urlencoded

token=Qk9VbmRGcmVzaC0yMDI2&token_type_hint=refresh_token&client_id=perpus-android
```

**RFC 7662** (Oktober 2015) mendefinisikan cara bagi resource server untuk **menanyakan** status aktif
sebuah token ke authorization server. Introspeksi cocok untuk token opaque, atau sebagai pemeriksaan
tambahan sebelum operasi bernilai tinggi seperti transfer DompetKu.

| Pemicu pencabutan | Yang dicabut |
|---|---|
| Logout di satu perangkat | Refresh token perangkat itu |
| "Keluar dari semua perangkat" | Semua refresh token dan sesi milik pengguna |
| Kata sandi diganti atau akun diambil alih | Semua token pengguna, lalu wajib autentikasi ulang |
| Perangkat dilaporkan hilang | Token dan kunci perangkat yang terdaftar |
| Izin aplikasi pihak ketiga dicabut | Token yang diterbitkan untuk client tersebut |

## Mengikat token ke pemiliknya

Rotasi membatasi umur salinan curian, tetapi tidak mencegah pemakaiannya selama masih berlaku. Token
yang **terikat pengirim** (*sender-constrained*) tidak dapat dipakai tanpa kunci privat client:

- **DPoP** (RFC 9449): setiap request membawa bukti bertanda tangan di header `DPoP`.
- **Mutual TLS** (RFC 8705): token terikat ke sertifikat client.

Di Android, kunci privat untuk DPoP dapat dibuat di **Android Keystore**. Dokumentasi Android
menegaskan bahwa material kunci Keystore tidak pernah masuk ke proses aplikasi, sehingga kunci tidak
dapat sekadar disalin bersama token.

## Multi-factor authentication

| Kategori faktor | Contoh | Ketahanan terhadap phishing |
|---|---|---|
| Diketahui | Kata sandi, PIN | Rendah — dapat diketik di situs tiruan |
| Dimiliki: kode sekali pakai | Kode dari aplikasi autentikator, SMS | Terbatas — kode dapat diteruskan ke situs tiruan selama masih berlaku |
| Dimiliki: kunci kriptografi | **Passkey**, kunci keamanan | Tinggi — kredensial terikat pada domain *relying party*, sehingga tidak berfungsi di domain tiruan |
| Melekat | Sidik jari, wajah | Diverifikasi lokal untuk membuka kunci perangkat atau kredensial |

MFA berarti faktor dari **kategori berbeda**. Kata sandi ditambah pertanyaan rahasia **bukan** MFA,
karena keduanya sesuatu yang diketahui.

> **Analogi:** Brankas bank yang membutuhkan kunci milik nasabah **dan** kunci milik petugas. Satu
> kunci yang hilang belum cukup untuk membukanya.

### Step-up authentication

Tidak semua operasi membutuhkan tingkat bukti yang sama. Melihat katalog cukup dengan sesi biasa,
sedangkan transfer DompetKu di atas batas tertentu membutuhkan autentikasi yang lebih kuat dan baru.
**RFC 9470** (September 2023) menstandarkan cara resource server memberi tahu client bahwa autentikasi
yang menyertai token belum memadai: kode error `insufficient_user_authentication`, dengan parameter
`acr_values` (tingkat autentikasi yang dibutuhkan) dan/atau `max_age` (seberapa baru autentikasi
harus dilakukan).

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer error="insufficient_user_authentication", error_description="Transfer di atas batas memerlukan verifikasi tambahan", acr_values="urn:dompetku:acr:mfa", max_age=300
```

Header ditulis dalam satu baris: pelipatan baris header (*obs-fold*) sudah usang menurut RFC 9112.

Client kemudian menjalankan alur otorisasi baru dengan permintaan tingkat autentikasi tersebut,
memperoleh token baru, lalu mengulang transfer.

Prinsip penting untuk operasi sensitif:

- **Ditegakkan di server.** Menyembunyikan tombol di aplikasi bukan kontrol keamanan.
- **Terikat pada transaksi.** Konfirmasi harus menampilkan dan mengikat detail transaksi (jumlah,
  penerima), bukan sekadar "Ya/Tidak" — lihat OWASP Transaction Authorization Cheat Sheet.
- **Pemulihan akun setara kuatnya.** Alur "lupa kata sandi" atau "ganti nomor ponsel" yang lemah
  meniadakan manfaat MFA.

## Identitas perangkat di Android

Untuk layanan seperti DompetKu, server sering perlu mengetahui bahwa request berasal dari perangkat
yang pernah didaftarkan pengguna. Pola yang umum adalah **device binding** dengan pasangan kunci.

```mermaid
sequenceDiagram
  participant U as Pengguna
  participant App as Aplikasi DompetKu
  participant KS as Android Keystore
  participant API as api.dompetku.example
  Note over App,API: Pendaftaran perangkat (setelah login + MFA)
  App->>KS: Buat pasangan kunci (tidak dapat diekspor,<br/>mewajibkan autentikasi pengguna)
  KS-->>App: Kunci publik
  App->>API: Daftarkan kunci publik untuk perangkat ini
  Note over App,API: Operasi sensitif
  API-->>App: Tantangan acak (challenge)
  App->>U: BiometricPrompt dengan CryptoObject
  U-->>App: Verifikasi biometrik berhasil
  App->>KS: Tandatangani challenge + detail transaksi
  KS-->>App: Tanda tangan
  App->>API: Transfer + tanda tangan
  API->>API: Verifikasi dengan kunci publik terdaftar
  API-->>App: 201 Created atau 403
```

Komponen Android yang terlibat:

| Komponen | Fungsi | Catatan dari dokumentasi Android |
|---|---|---|
| **Android Keystore** | Menyimpan dan memakai kunci kriptografi | Material kunci tidak pernah masuk ke proses aplikasi dan dapat terikat ke perangkat keras aman; kunci dapat diatur agar hanya dapat dipakai bila pengguna baru saja terautentikasi (`setUserAuthenticationParameters()`). StrongBox tersedia, tetapi menurut dokumentasi tidak diperlukan oleh sebagian besar aplikasi. |
| **BiometricPrompt** | Dialog autentikasi biometrik atau kunci layar | Dengan `CryptoObject` (`Signature`, `Cipher`, `Mac`, `KeyAgreement`), aplikasi baru dapat menjalankan operasi kriptografi setelah pengguna berhasil terautentikasi. Jenis autentikator: `BIOMETRIC_STRONG` (Class 3), `BIOMETRIC_WEAK` (Class 2), `DEVICE_CREDENTIAL` (PIN, pola, atau kata sandi layar). |
| **Credential Manager** | Login awal dengan passkey, kata sandi tersimpan, atau login federasi | Dokumentasi biometrik menyarankan Credential Manager untuk login awal. |
| **Play Integrity API** | Sinyal bahwa request berasal dari aplikasi asli di perangkat Android asli | Verdict `appIntegrity` dan `deviceIntegrity` dievaluasi backend. Dokumentasi menegaskan API ini paling baik dipakai bersama sinyal lain, **bukan** sebagai satu-satunya mekanisme anti-penyalahgunaan. |

> **Penting:** Verifikasi biometrik terjadi **di perangkat**. Server tidak pernah menerima sidik jari;
> server hanya menerima **tanda tangan** dari kunci yang hanya dapat dipakai setelah pengguna
> terautentikasi. Tanpa `CryptoObject`, hasil biometrik hanyalah nilai `true` di dalam aplikasi —
> yang tidak dapat diverifikasi server.

Hal yang **bukan** identitas perangkat yang kuat:

- Pengenal seperti Android ID atau nama model: bukan rahasia dan dapat dipalsukan dari perangkat
  yang dikendalikan pihak lain.
- Flag "perangkat tepercaya" yang dikirim aplikasi tanpa bukti kriptografis.
- Verdict integritas yang diperiksa di aplikasi, bukan di server.

## Identitas di browser dan Android: perbandingan

| Aspek | Browser | Android native |
|---|---|---|
| Faktor kuat | Passkey melalui WebAuthn, dari pengelola kredensial platform | Passkey melalui Credential Manager |
| Penyimpanan token | Sebaiknya tidak di JavaScript; cookie sesi `HttpOnly` | Dienkripsi dengan kunci Android Keystore |
| Pengikatan ke perangkat | Terbatas: kunci WebCrypto yang tidak dapat diekspor (misalnya untuk DPoP) | Kunci Keystore, dapat mewajibkan autentikasi pengguna |
| Sinyal integritas client | Tidak ada padanan Play Integrity | Play Integrity API, dievaluasi server |
| Konfirmasi transaksi | Step-up melalui alur OpenID Connect atau WebAuthn | BiometricPrompt + `CryptoObject` + tanda tangan yang diverifikasi server |

## Pertimbangan keamanan

- Access token berumur pendek, refresh token dirotasi atau terikat pengirim, dan semuanya dapat dicabut.
- Setiap peristiwa token penting — refresh, pemakaian ulang refresh token, pencabutan, kegagalan
  step-up — dicatat untuk deteksi penyalahgunaan, tanpa mencatat nilai token.
- Batasi laju endpoint token, verifikasi OTP, dan pemulihan akun; jawab dengan `429` dan `Retry-After`.
- Keputusan MFA dan step-up dibuat dan ditegakkan server berdasarkan bukti yang dapat diverifikasi.
- Rujukan kontrol: OWASP ASVS 5.0.0 **V6 Authentication**, **V9 Self-contained Tokens**, dan
  **V10 OAuth and OIDC**.

## Kesalahan pemahaman umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Refresh token boleh berumur selamanya karena disimpan dengan aman." | Penyimpanan aman mengurangi risiko, tetapi tidak meniadakannya. Batasi umur, rotasi, dan sediakan pencabutan. |
| "Biometrik di aplikasi = MFA yang diverifikasi server." | Tanpa operasi kriptografi yang terikat biometrik dan diverifikasi server, server tidak tahu apa pun tentang biometrik itu. |
| "Play Integrity membuktikan identitas pengguna." | Play Integrity memberi sinyal tentang aplikasi dan perangkat, bukan tentang pengguna, dan bukan satu-satunya pertahanan. |
| "OTP SMS sama kuatnya dengan passkey." | Kode sekali pakai dapat diteruskan ke situs tiruan; passkey terikat pada domain asli. |
| "Logout di aplikasi otomatis mencabut token di server." | Hanya bila aplikasi memanggil endpoint pencabutan atau server mengakhiri sesi. |

## Poin kunci

> **Poin kunci:**
> - Token punya siklus hidup: terbit, dipakai, diperbarui, dirotasi, kedaluwarsa, dicabut.
> - Rotasi refresh token memungkinkan deteksi pemakaian ulang; RFC 9700 mewajibkan rotasi atau pengikatan untuk public client.
> - RFC 7009 untuk pencabutan, RFC 7662 untuk introspeksi, RFC 9470 untuk step-up.
> - MFA = faktor dari kategori berbeda; passkey tahan phishing karena terikat domain.
> - Di Android, identitas perangkat yang kuat = kunci Keystore + BiometricPrompt dengan `CryptoObject`, diverifikasi server; Play Integrity hanya sinyal tambahan.

## Pertanyaan evaluasi

1. Jelaskan bagaimana rotasi refresh token membantu mendeteksi token yang dicuri, dan mengapa pengguna
   sah juga harus login ulang.
2. Rancang perilaku aplikasi Android ketika lima request sekaligus menerima `401 invalid_token`.
3. Mengapa transfer DompetKu sebaiknya meminta step-up authentication, dan informasi apa yang perlu
   diikat ke konfirmasi?
4. Apa perbedaan antara "biometrik berhasil" sebagai nilai boolean di aplikasi dan tanda tangan dari
   kunci Keystore yang mewajibkan autentikasi pengguna?
5. Tim produk ingin memblokir semua request yang tidak membawa verdict Play Integrity sempurna. Apa
   risikonya, dan bagaimana dokumentasi Android menyarankan API ini dipakai?

## Referensi

- RFC 6749 §6 — Refreshing an Access Token: https://www.rfc-editor.org/rfc/rfc6749.html#section-6
- RFC 6750 §5.3 — Summary of Recommendations: https://www.rfc-editor.org/rfc/rfc6750.html#section-5.3
- RFC 9700 — Best Current Practice for OAuth 2.0 Security (§2.2.2 refresh token, §2.3 access token): https://www.rfc-editor.org/rfc/rfc9700.html
- RFC 7009 — OAuth 2.0 Token Revocation: https://www.rfc-editor.org/rfc/rfc7009.html
- RFC 7662 — OAuth 2.0 Token Introspection: https://www.rfc-editor.org/rfc/rfc7662.html
- RFC 9449 — OAuth 2.0 Demonstrating Proof of Possession (DPoP): https://www.rfc-editor.org/rfc/rfc9449.html
- RFC 9470 — OAuth 2.0 Step Up Authentication Challenge Protocol: https://www.rfc-editor.org/rfc/rfc9470.html
- OWASP Multifactor Authentication Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html
- OWASP Transaction Authorization Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html
- W3C Web Authentication (WebAuthn): https://www.w3.org/TR/webauthn/
- Android Developers — Android Keystore system: https://developer.android.com/privacy-and-security/keystore
- Android Developers — Show a biometric authentication dialog: https://developer.android.com/identity/sign-in/biometric-auth
- Android Developers — Credential Manager: https://developer.android.com/identity/sign-in/credential-manager
- Android Developers — Play Integrity API overview: https://developer.android.com/google/play/integrity/overview

Terakhir diverifikasi: 2026-12-24.
