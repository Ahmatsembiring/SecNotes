---
description: "OAuth 2.0 sebagai kerangka delegasi akses dan OpenID Connect sebagai lapisan identitas: empat peran, public vs confidential client, authorization code flow dengan PKCE, redirect untuk aplikasi Android (RFC 8252), praktik terbaik RFC 9700, ID token vs access token, serta kesalahan desain yang umum."
related:
  - http-reference/response-headers/location.md
---

# OAuth 2.0 dan OpenID Connect

OAuth 2.0 adalah salah satu standar yang paling sering dipakai — dan salah satu yang paling sering
disalahpahami sebagai "protokol login". Artikel ini memisahkan dua hal: **OAuth 2.0** untuk
*mendelegasikan akses*, dan **OpenID Connect** untuk *mengetahui siapa pengguna*.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menjelaskan masalah
> delegasi yang diselesaikan OAuth 2.0, (2) menyebutkan empat peran dan dua jenis client,
> (3) menguraikan authorization code flow dengan PKCE langkah demi langkah, (4) menerapkan
> rekomendasi RFC 8252 dan RFC 9700 untuk aplikasi Android, (5) membedakan ID token, access token,
> dan refresh token, serta (6) mengenali kesalahan desain OAuth yang umum.

> **Prasyarat:** [Cookie, API key, Basic, dan Bearer](02-cookie-api-key-basic-bearer.md),
> [JSON Web Token](03-json-web-token.md), dan status code
> [302 Found](../../http-reference/status-codes/302-found.md).

## Masalah: delegasi tanpa berbagi kata sandi

Sebuah aplikasi pihak ketiga, *Rekomendasi Baca*, ingin membaca riwayat pinjaman anggota Perpustakaan
Nusantara untuk menyarankan buku. Tanpa OAuth, satu-satunya cara adalah meminta anggota menyerahkan
kata sandinya kepada aplikasi tersebut. Akibatnya, aplikasi itu mendapat akses **penuh**, **tanpa
batas waktu**, dan **tidak dapat dicabut** tanpa mengganti kata sandi.

**OAuth 2.0** (RFC 6749, Oktober 2012) adalah kerangka **otorisasi** yang memungkinkan aplikasi
memperoleh akses **terbatas** ke layanan HTTP atas nama pemilik resource, melalui **access token**
yang diterbitkan *authorization server*. Anggota memberi izin sempit (`loans:read`), dengan masa
berlaku, dan dapat mencabutnya kapan saja.

> **Analogi:** Kunci valet. Pemilik mobil memberi petugas parkir kunci khusus yang dapat menyalakan
> mesin dan membuka pintu, tetapi tidak dapat membuka bagasi. Pemilik tidak menyerahkan kunci utamanya.

## Empat peran dan dua jenis client

| Peran (RFC 6749 §1.1) | Dalam contoh | Tanggung jawab |
|---|---|---|
| *Resource owner* | Anggota `M-77` | Memberi atau menolak izin |
| *Client* | Aplikasi Android Perpustakaan Nusantara, atau aplikasi *Rekomendasi Baca* | Meminta izin dan memakai token |
| *Authorization server* | `auth.perpustakaan.example` | Mengautentikasi pengguna, meminta persetujuan, menerbitkan token |
| *Resource server* | `api.perpustakaan.example` | Memvalidasi token dan menegakkan otorisasi |

RFC 6749 membedakan **confidential client** (dapat menjaga rahasia, misalnya backend di server) dan
**public client** (tidak dapat menjaga rahasia, misalnya aplikasi native dan aplikasi di browser).
Aplikasi Android adalah **public client**: `client_secret` yang ditanam di APK bukan rahasia. Karena
itu keamanan alur OAuth di aplikasi mobile bertumpu pada **PKCE** dan **redirect URI** yang benar,
bukan pada rahasia client.

## Authorization code flow dengan PKCE

Ini adalah alur yang dianjurkan untuk aplikasi yang melibatkan pengguna, baik website maupun Android.
**PKCE** (*Proof Key for Code Exchange*, RFC 7636) menambahkan rahasia sekali pakai yang dibuat client
untuk setiap login, sehingga *authorization code* yang dicegat tidak dapat ditukar oleh pihak lain.

```mermaid
sequenceDiagram
  participant U as Anggota
  participant App as Aplikasi Android
  participant B as Browser / Custom Tabs
  participant AS as auth.perpustakaan.example
  participant RS as api.perpustakaan.example
  App->>App: Buat code_verifier acak<br/>code_challenge = BASE64URL(SHA256(verifier))
  App->>B: Buka authorization endpoint<br/>(response_type=code, state, code_challenge, S256)
  B->>AS: GET /authorize?...
  AS->>U: Halaman login dan persetujuan (di browser, bukan di aplikasi)
  U->>AS: Autentikasi + setuju untuk scope loans:read
  AS-->>B: 302 Found ke redirect_uri<br/>(membawa code dan state)
  B-->>App: Redirect diterima aplikasi (App Link https)
  App->>App: Cocokkan state dengan yang disimpan
  App->>AS: POST /token (code + code_verifier)
  AS->>AS: SHA256(code_verifier) sama dengan code_challenge?
  AS-->>App: access_token, refresh_token, id_token (no-store)
  App->>RS: GET /v1/loans<br/>Authorization: Bearer access_token
  RS-->>App: 200 OK (hanya data milik M-77)
```

Pesan-pesan pentingnya, memakai nilai contoh dari RFC 7636 (Lampiran B) dan RFC 6749:

```http
GET /authorize?response_type=code&client_id=perpus-android&redirect_uri=https%3A%2F%2Fperpustakaan.example%2Fapp%2Foauth&scope=openid%20loans%3Aread&state=af0ifjsldkj&code_challenge=E9Melhoe2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&code_challenge_method=S256 HTTP/1.1
Host: auth.perpustakaan.example
```

```http
HTTP/1.1 302 Found
Location: https://perpustakaan.example/app/oauth?code=SplxlOBeZQQYbYS6WxSbIA&state=af0ifjsldkj
```

```http
POST /token HTTP/1.1
Host: auth.perpustakaan.example
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&code=SplxlOBeZQQYbYS6WxSbIA&redirect_uri=https%3A%2F%2Fperpustakaan.example%2Fapp%2Foauth&client_id=perpus-android&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
```

```http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-store
Pragma: no-cache

{
  "access_token": "mF_9.B5f-4.1JqM",
  "token_type": "Bearer",
  "expires_in": 600,
  "refresh_token": "tGzv3JOkF0XG5Qx2TlKWIA",
  "scope": "openid loans:read",
  "id_token": "eyJhbGciOiJFUzI1NiIsImtpZCI6IjIwMjYtMTIta2kifQ.<payload>.<signature>"
}
```

RFC 6749 §5.1 mewajibkan response yang berisi token memakai `Cache-Control: no-store` dan
`Pragma: no-cache`.

### Fungsi setiap parameter

| Parameter | Fungsi keamanan |
|---|---|
| `redirect_uri` | Tujuan pengiriman code. RFC 9700 mewajibkan authorization server mencocokkannya dengan **pencocokan string persis** (kecuali nomor port untuk redirect loopback aplikasi native). |
| `state` | Nilai acak yang disimpan client dan dicocokkan saat redirect kembali, sehingga client hanya menerima response dari alur yang ia mulai sendiri (perlindungan CSRF pada redirect). |
| `code_challenge` / `code_verifier` | PKCE. Code yang dicegat tidak berguna tanpa verifier. RFC 9700: *public client* **wajib** memakai PKCE. RFC 7636: client yang mampu memakai `S256` **wajib** memakainya. |
| `scope` | Batas izin yang diminta. Minta seminimal mungkin. |
| `nonce` (OpenID Connect) | Mengaitkan sesi client dengan ID token dan mengurangi serangan *replay*. |

## Redirect untuk aplikasi Android

RFC 8252 (OAuth 2.0 for Native Apps, BCP 212) menetapkan dua hal penting:

1. **Jangan memakai embedded user-agent.** RFC 8252 mensyaratkan agar aplikasi native tidak memakai
   *embedded user-agent* (seperti WebView) untuk permintaan otorisasi. Gunakan browser eksternal atau
   *in-app browser tab* seperti Custom Tabs, yang berbagi cookie jar dengan browser pengguna — sehingga
   pengguna yang sudah login di penyedia identitas tidak perlu mengetik kata sandi lagi, dan aplikasi
   tidak dapat membaca kata sandinya.
2. **Pilih jenis redirect.** RFC 8252 §7 menjelaskan tiga pilihan:

| Pilihan | Contoh | Catatan |
|---|---|---|
| *Private-use URI scheme* | `com.perpustakaan.app:/oauth` | Aplikasi lain dapat mendaftarkan skema yang sama; PKCE melindungi code yang jatuh ke aplikasi yang salah |
| *Claimed "https" scheme URI* | `https://perpustakaan.example/app/oauth` | Di Android diwujudkan dengan **App Links** yang terverifikasi untuk domain milik Anda |
| *Loopback interface* | `http://127.0.0.1:51004/oauth` | Lazim untuk aplikasi desktop, bukan aplikasi ponsel |

## Grant type dan statusnya

| Grant | Untuk | Status menurut RFC 9700 (Januari 2025) |
|---|---|---|
| Authorization code + PKCE | Aplikasi yang melibatkan pengguna (web, Android, SPA) | Dianjurkan; PKCE wajib untuk public client |
| Client credentials | Komunikasi antarlayanan tanpa pengguna | Sah; rahasia client disimpan di server |
| Refresh token | Memperbarui access token | Sah; untuk public client wajib *sender-constrained* atau dirotasi |
| Implicit (`response_type=token`) | Dulu untuk aplikasi browser | **Sebaiknya tidak** dipakai |
| Resource owner password credentials | Client meminta kata sandi pengguna secara langsung | **Tidak boleh** dipakai — kredensial pengguna terpapar ke client |

RFC 9700 juga menganjurkan access token yang **dibatasi audiensnya** ke resource server tertentu.
OAuth 2.1, yang merangkum praktik-praktik ini, masih berstatus Internet-Draft.

## OpenID Connect: lapisan identitas

OAuth 2.0 memberi tahu API **apa** yang boleh dilakukan client. OAuth 2.0 **tidak** dirancang untuk
memberi tahu client **siapa** penggunanya. **OpenID Connect Core 1.0** menambahkan lapisan identitas:
dengan scope `openid`, authorization server — kini disebut *OpenID Provider* — menerbitkan **ID token**.

ID token adalah JWT dengan klaim wajib `iss`, `sub`, `aud`, `exp`, dan `iat`. `auth_time` wajib bila
diminta (misalnya melalui parameter `max_age`), dan `nonce` wajib disertakan bila client mengirimnya
pada permintaan autentikasi. Client memvalidasi tanda tangan, `iss`, `aud` (harus `client_id`-nya
sendiri), `exp`, dan `nonce`.

| Token | Untuk siapa | Isi / fungsi | Dikirim ke |
|---|---|---|---|
| ID token | **Client** | Siapa pengguna dan kapan ia terautentikasi | Tidak dikirim ke API |
| Access token | **Resource server (API)** | Izin dengan scope dan audiens | API, melalui `Authorization` |
| Refresh token | **Authorization server** | Memperoleh access token baru | Hanya token endpoint |

```mermaid
flowchart LR
  AS["OpenID Provider /<br/>Authorization server"] -->|ID token| C["Client<br/>(tahu siapa pengguna)"]
  AS -->|access token| C
  AS -->|refresh token| C
  C -->|access token| API["Resource server<br/>(memutuskan izin)"]
  C -->|refresh token| AS
```

> **Penting:** "Login dengan OAuth" tanpa OpenID Connect — misalnya menganggap pengguna login hanya
> karena client berhasil memperoleh access token — adalah desain yang rapuh. Access token tidak
> ditujukan untuk client dan dapat berasal dari alur untuk aplikasi lain. Gunakan ID token OpenID Connect
> untuk autentikasi pengguna.

## Kesalahan desain yang umum

| Kesalahan | Akibat | Perbaikan |
|---|---|---|
| Halaman login di WebView aplikasi | Aplikasi dapat membaca kredensial; pengguna tidak dapat memverifikasi halaman | Browser eksternal atau Custom Tabs (RFC 8252) |
| `client_secret` ditanam di APK | Rahasia dapat diekstrak; client dapat ditiru | Perlakukan aplikasi sebagai public client; andalkan PKCE |
| Redirect URI dengan wildcard atau pencocokan awalan | Code dapat dikirim ke tujuan yang tidak dimaksud | Pencocokan persis (RFC 9700) |
| Tanpa PKCE | Code yang dicegat dapat ditukar pihak lain | PKCE dengan `S256` |
| Tidak memeriksa `state` atau `nonce` | Response dari alur lain diterima | Simpan dan cocokkan keduanya |
| API menerima ID token | Token untuk client dipakai sebagai izin API | API hanya menerima access token dengan `aud` dan `typ` yang benar |
| Scope luas "agar mudah" | Token bocor berdampak besar | Scope minimal per fitur |
| Access token berumur panjang | Jendela penyalahgunaan lebar | Umur pendek + refresh token yang dirotasi |

## Perbedaan di browser, Android native, dan WebView

| Aspek | Website / SPA | Android native | WebView |
|---|---|---|---|
| Jenis client | Confidential (bila token dipegang server web) atau public (SPA) | Public | Bukan tempat menjalankan alur otorisasi |
| Tempat login pengguna | Redirect penuh ke authorization server | Browser eksternal atau Custom Tabs | **Jangan** (RFC 8252) |
| Redirect | URL HTTPS milik aplikasi web | App Link HTTPS terverifikasi atau private-use scheme | — |
| Penyimpanan token | Sebaiknya di server web (pola cookie sesi) | Dienkripsi dengan kunci Android Keystore | Jangan disuntikkan ke halaman |

## Pertimbangan keamanan

- Authorization server adalah komponen paling kritis; gunakan implementasi yang matang dan
  terstandar, bukan buatan sendiri.
- Validasi token di API meliputi tanda tangan atau introspeksi, `iss`, `aud`, `exp`, dan scope — lalu
  otorisasi per objek.
- Halaman persetujuan harus menampilkan nama aplikasi dan scope dengan bahasa yang dipahami pengguna.
- Sediakan halaman "aplikasi yang terhubung" agar pengguna dapat mencabut izin, dan cabut refresh
  token terkait saat izin dicabut (RFC 7009).
- Rujukan kontrol: OWASP ASVS 5.0.0 **V10 OAuth and OIDC**.

## Kesalahan pemahaman umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "OAuth adalah protokol autentikasi." | OAuth adalah kerangka otorisasi (delegasi). Autentikasi pengguna disediakan OpenID Connect. |
| "PKCE hanya untuk aplikasi tanpa backend." | RFC 9700 mewajibkan PKCE untuk public client dan authorization server wajib mendukungnya; PKCE juga bermanfaat bagi confidential client. |
| "Client secret di aplikasi mobile tetap menambah keamanan." | Rahasia di APK dapat diekstrak; ia tidak membuktikan identitas aplikasi. |
| "WebView membuat login lebih mulus." | Custom Tabs memberi pengalaman mulus **dan** berbagi sesi browser; WebView dilarang untuk alur otorisasi. |
| "Scope sama dengan izin per objek." | Scope membatasi jenis operasi; kepemilikan data tetap diperiksa resource server. |

## Poin kunci

> **Poin kunci:**
> - OAuth 2.0 = delegasi akses terbatas melalui access token; OpenID Connect = identitas pengguna melalui ID token.
> - Aplikasi Android adalah public client: tanpa rahasia, keamanannya bertumpu pada PKCE dan redirect URI.
> - Authorization code + PKCE (`S256`) melalui browser eksternal atau Custom Tabs, bukan WebView.
> - RFC 9700: redirect URI dicocokkan persis, implicit dihindari, password grant dilarang, refresh token public client dirotasi atau terikat pengirim.
> - ID token untuk client, access token untuk API, refresh token hanya untuk authorization server.

## Pertanyaan evaluasi

1. Mengapa aplikasi *Rekomendasi Baca* sebaiknya memakai OAuth daripada meminta kata sandi anggota?
   Sebutkan tiga keuntungan bagi anggota.
2. Jelaskan bagaimana PKCE mencegah code yang dicegat ditukar dengan token oleh aplikasi lain.
3. Mengapa RFC 8252 melarang WebView untuk permintaan otorisasi, dan apa alternatifnya di Android?
4. Sebuah API menerima ID token di header `Authorization`. Jelaskan masalahnya dan pemeriksaan apa
   yang seharusnya dilakukan API.
5. Bandingkan private-use URI scheme dan App Links sebagai redirect URI untuk aplikasi Android.
6. Tim backend ingin memakai password grant agar layar login "lebih menyatu" dengan aplikasi. Apa
   tanggapan Anda berdasarkan RFC 9700?

## Referensi

- RFC 6749 — The OAuth 2.0 Authorization Framework: https://www.rfc-editor.org/rfc/rfc6749.html
- RFC 7636 — Proof Key for Code Exchange (PKCE): https://www.rfc-editor.org/rfc/rfc7636.html
- RFC 8252 — OAuth 2.0 for Native Apps (BCP 212): https://www.rfc-editor.org/rfc/rfc8252.html
- RFC 9700 — Best Current Practice for OAuth 2.0 Security (BCP 240): https://www.rfc-editor.org/rfc/rfc9700.html
- RFC 7009 — OAuth 2.0 Token Revocation: https://www.rfc-editor.org/rfc/rfc7009.html
- RFC 9068 — JWT Profile for OAuth 2.0 Access Tokens: https://www.rfc-editor.org/rfc/rfc9068.html
- OAuth 2.1 (Internet-Draft): https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/
- OpenID Connect Core 1.0 (incorporating errata set 2): https://openid.net/specs/openid-connect-core-1_0.html
- OWASP OAuth 2.0 Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html
- OWASP ASVS 5.0.0 — V10 OAuth and OIDC: https://github.com/OWASP/ASVS/tree/v5.0.0/5.0/en
- Android Developers — Android App Links: https://developer.android.com/training/app-links
- Chrome for Developers — Custom Tabs: https://developer.chrome.com/docs/android/custom-tabs

Terakhir diverifikasi: 2026-12-24.
