---
description: "JSON Web Token (RFC 7519) secara mendalam: struktur JWS, klaim terdaftar, algoritma simetris dan asimetris, langkah validasi menurut RFC 8725, profil access token RFC 9068, masalah pencabutan, ID token vs access token, serta penyimpanan JWT di browser dan Android."
---

# JSON Web Token (JWT)

JWT adalah format token yang paling sering ditemui di API modern — dan juga salah satu yang paling
sering salah dipahami. Banyak tim memakainya karena "standar industri" tanpa memahami bahwa keamanan
JWT hampir sepenuhnya bergantung pada **cara token itu divalidasi**.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menguraikan struktur JWT
> yang ditandatangani, (2) menjelaskan arti dan cara validasi klaim terdaftar, (3) membedakan
> algoritma simetris dan asimetris beserta konsekuensinya, (4) menyusun langkah validasi JWT di
> resource server sesuai RFC 8725, (5) menjelaskan keterbatasan pencabutan JWT, dan (6) menentukan
> cara menyimpan JWT di browser dan aplikasi Android.

> **Prasyarat:** [Cookie, API key, Basic, dan Bearer](02-cookie-api-key-basic-bearer.md), serta
> perbandingan session dan token mandiri di
> [Siklus request–response dan state](../01-fundamentals/04-siklus-request-response-dan-state.md).

## Masalah yang diselesaikan JWT

Pada arsitektur dengan banyak layanan, setiap layanan perlu tahu siapa pemanggilnya. Bila setiap
request harus menanyakan penyimpanan sesi pusat, layanan itu menjadi titik macet. **RFC 7519**
(Mei 2015) mendefinisikan JWT: cara ringkas dan aman-URL untuk merepresentasikan **klaim** (*claims*)
yang dipertukarkan antarpihak. Bila klaim ditandatangani penerbit tepercaya, setiap layanan dapat
memverifikasinya sendiri tanpa bertanya ke pusat.

JWT adalah bagian dari keluarga **JOSE**:

| Spesifikasi | Isi |
|---|---|
| RFC 7515 — JWS (JSON Web Signature) | Konten yang **ditandatangani**: integritas dan keaslian |
| RFC 7516 — JWE (JSON Web Encryption) | Konten yang **dienkripsi**: kerahasiaan |
| RFC 7517 — JWK (JSON Web Key) | Representasi kunci dalam JSON, termasuk himpunan kunci (JWKS) |
| RFC 7518 — JWA (JSON Web Algorithms) | Daftar algoritma, misalnya `HS256`, `RS256`, `ES256` |

Hampir semua JWT di API adalah **JWS**: ditandatangani, **tidak** dienkripsi.

> **Analogi:** JWS seperti surat keterangan yang dicap basah: siapa pun dapat **membaca** isinya,
> tetapi cap membuktikan surat itu dikeluarkan kantor yang sah dan tidak diubah. Bila isinya rahasia,
> surat harus dimasukkan ke amplop tersegel — itulah JWE.

## Struktur JWT yang ditandatangani

Bentuk ringkas (*compact serialization*) terdiri dari tiga bagian yang di-encode **base64url** dan
dipisahkan titik: `header.payload.signature`.

```text
eyJhbGciOiJFUzI1NiIsInR5cCI6ImF0K2p3dCIsImtpZCI6IjIwMjYtMTItazEifQ
.eyJpc3MiOiJodHRwczovL2F1dGgucGVycHVzdGFrYWFuLmV4YW1wbGUiLCJzdWIiOiJNLTc3IiwiYXVkIjoiaHR0cHM6Ly9hcGkucGVycHVzdGFrYWFuLmV4YW1wbGUiLCJjbGllbnRfaWQiOiJwZXJwdXMtYW5kcm9pZCIsInNjb3BlIjoiYm9va3M6cmVhZCBsb2FuczpyZWFkIiwiaWF0IjoxNzk4MDgxMjAwLCJleHAiOjE3OTgwODE4MDAsImp0aSI6ImI3ZTFjMGRlLTVhM2MtNGMxZS05ZjAwLTJmN2ExZDljNGUyMSJ9
.<tanda-tangan-fiktif>
```

Dua bagian pertama di atas adalah base64url sungguhan dari data fiktif berikut; bagian ketiga sengaja
tidak diisi tanda tangan nyata.

```json
{
  "alg": "ES256",
  "typ": "at+jwt",
  "kid": "2026-12-k1"
}
```

```json
{
  "iss": "https://auth.perpustakaan.example",
  "sub": "M-77",
  "aud": "https://api.perpustakaan.example",
  "client_id": "perpus-android",
  "scope": "books:read loans:read",
  "iat": 1798081200,
  "exp": 1798081800,
  "jti": "b7e1c0de-5a3c-4c1e-9f00-2f7a1d9c4e21"
}
```

Nilai `iat` dan `exp` adalah detik sejak epoch Unix: `1798081200` = 24 Desember 2026 pukul 03.00 UTC,
dan token kedaluwarsa sepuluh menit kemudian.

```mermaid
flowchart LR
  H["Header JSON<br/>alg, typ, kid"] --> HB["base64url"]
  P["Payload JSON<br/>klaim"] --> PB["base64url"]
  HB --> SI["Signing input:<br/>header + '.' + payload"]
  PB --> SI
  K["Kunci privat penerbit"] --> SG["Tanda tangan (ES256)"]
  SI --> SG
  SG --> SB["base64url"]
  HB --> T["header.payload.signature"]
  PB --> T
  SB --> T
```

> **Penting:** Base64url adalah **encoding**. Siapa pun yang memegang token dapat membaca header dan
> payload tanpa kunci apa pun. Jangan menaruh data rahasia atau data pribadi yang tidak diperlukan di
> payload JWS.

## Klaim terdaftar (RFC 7519 §4.1)

| Klaim | Nama | Arti | Yang harus divalidasi penerima |
|---|---|---|---|
| `iss` | Issuer | Penerbit token | Sama persis dengan penerbit yang dipercaya |
| `sub` | Subject | Subjek token, misalnya ID pengguna | Dipakai sebagai identitas; unik dalam lingkup penerbit |
| `aud` | Audience | Penerima yang dituju | Berisi pengenal API ini; tolak token untuk audiens lain |
| `exp` | Expiration Time | Batas waktu berlaku | Waktu sekarang belum melewati `exp` (toleransi jam kecil) |
| `nbf` | Not Before | Belum berlaku sebelum waktu ini | Waktu sekarang sudah melewati `nbf` |
| `iat` | Issued At | Waktu diterbitkan | Masuk akal (tidak di masa depan, tidak terlalu lama) |
| `jti` | JWT ID | Pengenal unik token | Dapat dipakai untuk daftar pencabutan atau deteksi pemakaian ulang |

RFC 7519 menegaskan bahwa tidak satu pun klaim tersebut wajib dalam semua kasus. Kewajiban datang dari
**profil**. Contohnya, **RFC 9068** (JWT Profile for OAuth 2.0 Access Tokens, Oktober 2021)
mewajibkan `iss`, `exp`, `aud`, `sub`, `client_id`, `iat`, dan `jti`, serta header `typ` bernilai
`at+jwt` agar access token tidak tertukar dengan jenis JWT lain.

## Algoritma: siapa yang dapat membuat token?

| Jenis | Contoh | Kunci | Konsekuensi |
|---|---|---|---|
| Simetris (HMAC) | `HS256` | Satu rahasia bersama untuk menandatangani **dan** memverifikasi | Setiap pihak yang dapat memverifikasi juga dapat **membuat** token. Hanya cocok bila penerbit dan pemverifikasi adalah sistem yang sama. |
| Asimetris | `RS256`, `ES256`, `EdDSA` | Kunci privat menandatangani; kunci publik memverifikasi | Layanan lain cukup memegang kunci publik, biasanya dari endpoint JWKS penerbit. Cocok untuk sistem terdistribusi. |
| Tanpa tanda tangan | `none` | — | JWT "tanpa pengaman". OWASP JWT Cheat Sheet meminta agar `"alg":"none"` **tidak pernah** diterima parser. |

Risiko klasik pada JWT bukanlah kriptografinya, melainkan **pemilihan algoritma oleh token itu
sendiri**. Bila library memakai nilai `alg` dari header untuk memutuskan cara verifikasi, token dapat
membuat verifier memakai algoritma atau kunci yang tidak dimaksudkan. Karena itu RFC 8725 meminta
verifier menentukan algoritma yang diharapkan **dari konfigurasinya sendiri** dan mengikatnya ke kunci
tertentu.

## Validasi JWT di resource server

RFC 8725 (JWT Best Current Practices, Februari 2020, BCP 225) merangkum praktik terbaik dalam dua belas
butir, antara lain *Perform Algorithm Verification*, *Validate All Cryptographic Operations*,
*Validate Issuer and Subject*, *Use and Validate Audience*, *Do Not Trust Received Claims*,
*Use Explicit Typing*, dan *Use Mutually Exclusive Validation Rules for Different Kinds of JWTs*.

```mermaid
flowchart TD
  A["Token diterima"] --> B{"Format compact valid?"}
  B -->|Tidak| X["Tolak: 401 invalid_token"]
  B -->|Ya| C{"typ sesuai jenis yang diharapkan?<br/>(mis. at+jwt)"}
  C -->|Tidak| X
  C -->|Ya| D{"alg ada di allowlist<br/>untuk penerbit ini?"}
  D -->|Tidak| X
  D -->|Ya| E{"kid dikenal di JWKS<br/>penerbit tepercaya?"}
  E -->|Tidak| X
  E -->|Ya| F{"Tanda tangan valid?"}
  F -->|Tidak| X
  F -->|Ya| G{"iss, aud, exp, nbf valid?"}
  G -->|Tidak| X
  G -->|Ya| H{"Dicabut? (bila ada daftar pencabutan)"}
  H -->|Ya| X
  H -->|Tidak| I["Identitas = sub + client_id<br/>lanjut ke OTORISASI"]
```

Catatan untuk setiap langkah:

1. **Explicit typing.** Periksa `typ` agar ID token, access token, dan token lain tidak dapat saling
   menggantikan.
2. **Allowlist algoritma.** Algoritma ditetapkan konfigurasi server, bukan header token. `none` selalu ditolak.
3. **Pemilihan kunci.** `kid` hanya dipakai untuk mencari kunci di JWKS milik penerbit yang dipercaya.
   RFC 8725 §3.10 (*Do Not Trust Received Claims*) mengingatkan agar aplikasi memvalidasi dan/atau
   menyanitasi nilai `kid` supaya pencarian kunci tidak menimbulkan SQL atau LDAP injection. Bagian yang
   sama menyatakan bahwa mengikuti URL dari header `jku` atau `x5u` secara membabi buta *"could result in
   server-side request forgery (SSRF) attacks"*, dan menganjurkan (SHOULD) pencocokan URL dengan daftar
   lokasi yang diizinkan.
4. **Tanda tangan.** Diverifikasi oleh library yang terawat, dengan konfigurasi eksplisit.
5. **Klaim.** `iss` sama persis, `aud` memuat API ini, `exp`/`nbf` diperiksa dengan toleransi jam kecil.
6. **Pencabutan.** Bila desain membutuhkannya, periksa `jti` terhadap daftar pencabutan.
7. **Setelah valid, otorisasi tetap berjalan.** Klaim `scope` membatasi jenis operasi, tetapi
   keputusan "bolehkah `M-77` membaca pinjaman `L-2041`?" tetap diambil dari data di server.

## JWT atau token opaque?

| Aspek | JWT (self-contained) | Token opaque (reference) |
|---|---|---|
| Validasi | Lokal di setiap layanan (tanda tangan + klaim) | Bertanya ke authorization server (introspeksi RFC 7662) atau penyimpanan token |
| Pencabutan seketika | Sulit; butuh umur pendek atau daftar pencabutan | Mudah; hapus di penyimpanan |
| Privasi isi | Klaim terbaca pemegang token | Tidak ada isi yang terbaca |
| Ukuran | Lebih besar | Kecil |
| Ketergantungan saat runtime | Hanya JWKS (dapat di-cache) | Authorization server harus tersedia |

Keduanya sah. Banyak sistem memakai JWT berumur pendek untuk access token dan token opaque untuk
refresh token yang disimpan dan dapat dicabut di server.

## Masalah pencabutan

JWS yang sudah diterbitkan tetap valid secara kriptografis sampai `exp`. Strategi untuk logout, blokir
akun, atau token yang bocor:

| Strategi | Cara kerja | Trade-off |
|---|---|---|
| Umur pendek + refresh token | Access token 5–15 menit; refresh token dapat dicabut di server | Jendela penyalahgunaan sebatas umur access token |
| Daftar pencabutan (`jti` denylist) | Layanan memeriksa `jti` terhadap daftar | Menambah lookup pada setiap request |
| Introspeksi untuk operasi sensitif | Operasi bernilai tinggi menanyakan status token ke authorization server | Latensi tambahan hanya pada operasi tertentu |
| Rotasi kunci darurat | Ganti kunci penandatangan sehingga semua token lama tidak valid | Memutus semua pengguna sekaligus — hanya untuk insiden besar |

## ID token bukan access token

OpenID Connect menerbitkan **ID token** — juga berupa JWT — untuk memberi tahu **client** siapa
pengguna yang login. Audiens (`aud`) ID token adalah `client_id` aplikasi, bukan API. Mengirim ID token
ke API sebagai pengganti access token adalah kesalahan desain: API seharusnya hanya menerima token yang
`aud`-nya adalah API itu sendiri dan yang `typ`-nya sesuai, seperti dianjurkan RFC 8725
(*mutually exclusive validation rules*). Lihat [OAuth 2.0 dan OpenID Connect](04-oauth2-dan-openid-connect.md).

## Menyimpan JWT di client

| Client | Rekomendasi |
|---|---|
| Website | Bila memungkinkan, jangan biarkan token terbaca JavaScript: gunakan cookie sesi `HttpOnly` dan biarkan server web memegang token. OWASP HTML5 Security Cheat Sheet mengingatkan bahwa Local Storage selalu dapat diakses JavaScript, sehingga tidak cocok untuk pengenal sesi. |
| Android native | Enkripsi token dengan kunci Android Keystore; jangan menulis token ke log atau crash report; hapus token saat logout dan saat refresh gagal. |
| WebView | Jangan menyuntikkan token ke halaman; konten web di WebView dapat terpapar XSS seperti di browser. |

## Pertimbangan keamanan

- Pakai library JWT yang terawat dan konfigurasikan secara eksplisit: algoritma, penerbit, audiens,
  toleransi jam, dan jenis token.
- Pisahkan kunci per lingkungan (uji dan produksi) dan per jenis token; rotasi kunci terjadwal dengan `kid`.
- Jangan pernah memakai fungsi "decode" sebagai pengganti "verify" — decode hanya membaca, tidak memeriksa.
- Klaim seperti `role` atau `isAdmin` di dalam token tetap harus konsisten dengan data server; untuk
  keputusan sensitif, ambil data terbaru dari server.
- Rujukan kontrol: OWASP ASVS 5.0.0 **V9 Self-contained Tokens**.

## Kesalahan pemahaman umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "JWT terenkripsi." | JWS hanya ditandatangani. Payload dapat dibaca siapa pun yang memegang token. |
| "Token berhasil di-decode berarti valid." | Decode hanyalah membaca base64url. Validasi meliputi tanda tangan, algoritma, penerbit, audiens, dan waktu. |
| "Logout cukup dengan menghapus JWT di client." | Salinan token tetap valid sampai `exp`; perlu umur pendek, refresh token yang dapat dicabut, atau daftar pencabutan. |
| "`HS256` dan `RS256` sama saja." | Pada `HS256`, setiap pemverifikasi dapat membuat token. Pada `RS256`/`ES256`, hanya pemegang kunci privat yang dapat. |
| "REST API wajib memakai JWT." | REST tidak mensyaratkan format token apa pun; token opaque sama sahnya. |
| "Klaim `scope` sudah cukup untuk otorisasi." | Scope membatasi jenis operasi; kepemilikan objek tetap diperiksa di server. |

## Poin kunci

> **Poin kunci:**
> - JWT = `header.payload.signature` dalam base64url; JWS dapat dibaca siapa saja.
> - Klaim kunci: `iss`, `sub`, `aud`, `exp`, `nbf`, `iat`, `jti`; profil RFC 9068 mewajibkan sebagian dan `typ: at+jwt`.
> - Verifier menentukan algoritma sendiri; `none` selalu ditolak; kunci hanya dari JWKS penerbit tepercaya.
> - JWT sulit dicabut: gunakan umur pendek, refresh token yang dapat dicabut, atau daftar pencabutan.
> - ID token untuk client, access token untuk API — jangan saling menggantikan.

## Pertanyaan evaluasi

1. Decode bagian header dan payload contoh di atas (base64url). Sebutkan tiga klaim yang wajib diperiksa
   API Perpustakaan Nusantara beserta nilai yang diharapkan.
2. Layanan katalog dan layanan pinjaman sama-sama memverifikasi access token. Mengapa `ES256` lebih
   tepat daripada `HS256` dalam arsitektur ini?
3. Mengapa pemeriksaan `typ` dan `aud` mencegah ID token dipakai sebagai access token?
4. Seorang anggota melaporkan ponselnya hilang. Rancang langkah agar akses dari ponsel itu berhenti,
   untuk sistem yang memakai JWT access token 10 menit dan refresh token yang disimpan di server.
5. Mengapa mengikuti URL kunci dari header `jku` tanpa allowlist dapat menimbulkan SSRF?

## Referensi

- RFC 7519 — JSON Web Token (JWT): https://www.rfc-editor.org/rfc/rfc7519.html
- RFC 7515 — JSON Web Signature (JWS): https://www.rfc-editor.org/rfc/rfc7515.html
- RFC 7516 — JSON Web Encryption (JWE): https://www.rfc-editor.org/rfc/rfc7516.html
- RFC 7517 — JSON Web Key (JWK): https://www.rfc-editor.org/rfc/rfc7517.html
- RFC 7518 — JSON Web Algorithms (JWA): https://www.rfc-editor.org/rfc/rfc7518.html
- RFC 8725 — JSON Web Token Best Current Practices (BCP 225): https://www.rfc-editor.org/rfc/rfc8725.html
- RFC 9068 — JWT Profile for OAuth 2.0 Access Tokens: https://www.rfc-editor.org/rfc/rfc9068.html
- RFC 7662 — OAuth 2.0 Token Introspection: https://www.rfc-editor.org/rfc/rfc7662.html
- OpenID Connect Core 1.0 (incorporating errata set 2), §2 ID Token: https://openid.net/specs/openid-connect-core-1_0.html
- OWASP JSON Web Token Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html
- OWASP HTML5 Security Cheat Sheet (Local Storage): https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html
- OWASP ASVS 5.0.0 — V9 Self-contained Tokens: https://github.com/OWASP/ASVS/tree/v5.0.0/5.0/en

Terakhir diverifikasi: 2026-12-24.
