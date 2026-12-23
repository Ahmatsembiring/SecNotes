---
group: supporting
description: "Daftar referensi resmi yang dipakai jalur API Security dan HTTP Reference Center: versi, tanggal, tautan, perbedaan antarversi, dan materi yang belum dapat diverifikasi."
---

# Referensi Resmi — API Security & HTTP Reference

Halaman ini mengumpulkan **sumber primer** yang menjadi dasar materi. Setiap artikel
juga mencantumkan referensinya sendiri; daftar ini berguna untuk melihat gambaran besar
dan memeriksa versi. Semua tautan diperiksa pada **2026-12-23**.

> **Catatan:** Materi di learning path ini ditulis ulang dengan bahasa sendiri — bukan
> terjemahan langsung — dan dilengkapi contoh fiktif. Bila menemukan perbedaan antara
> materi dan sumber primer, **sumber primer yang berlaku**. Laporkan perbedaannya dengan
> memperbaiki file Markdown terkait.

## 1. Standar dan proyek OWASP

| Sumber | Versi / status | Dipakai untuk | Tautan |
|---|---|---|---|
| OWASP API Security Top 10 | **2023** (edisi terbaru; edisi lain: 2019). Situs kini berada di `api-security.owasp.org` (alamat lama di `owasp.org/API-Security/` dialihkan otomatis) | Modul 07 | https://api-security.owasp.org/editions/2023/en/0x11-t10 |
| OWASP API Security Project | — | Konteks proyek | https://owasp.org/www-project-api-security/ |
| OWASP Top 10 (Web) | **2025** terbaru; dokumentasi Web di repo ini memakai **2021** | Peta keterkaitan (Modul 09) | https://owasp.org/www-project-top-ten/ |
| OWASP Mobile Top 10 | **2024** | Peta keterkaitan (Modul 09) | https://owasp.org/www-project-mobile-top-10/ |
| OWASP ASVS | **5.0.0** (Mei 2025; rilis berikutnya yang direncanakan 5.0.1) | Acuan kontrol: V4 API and Web Service, V6 Authentication, V7 Session Management, V8 Authorization, V9 Self-contained Tokens, V10 OAuth and OIDC, V16 Security Logging and Error Handling | https://github.com/OWASP/ASVS |
| OWASP MASVS | Grup kontrol STORAGE, CRYPTO, AUTH, NETWORK, PLATFORM, CODE, RESILIENCE, PRIVACY | Sisi Android | https://mas.owasp.org/MASVS/ |
| OWASP MASTG | — | Rujukan pengujian mobile (tidak dibahas sebagai prosedur di sini) | https://mas.owasp.org/MASTG/ |
| OWASP Secure Headers Project | — | Security header | https://owasp.org/www-project-secure-headers/ |

### OWASP Cheat Sheet Series yang dirujuk

Semua berada di `https://cheatsheetseries.owasp.org/cheatsheets/<Nama>.html`.

| Cheat sheet | Topik terkait |
|---|---|
| [REST Security](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html) | Header response API, method allowlist, status code |
| [GraphQL](https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html) | Batasan query, otorisasi per resolver |
| [Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) | Autentikasi, pesan error generik |
| [Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) | Deny by default, least privilege |
| [Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) | Sesi, atribut cookie |
| [JSON Web Token](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html) | Validasi JWT, penyimpanan token |
| [OAuth 2.0](https://cheatsheetseries.owasp.org/cheatsheets/OAuth2_Cheat_Sheet.html) | Alur OAuth yang aman |
| [Multifactor Authentication](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html) | MFA |
| [Insecure Direct Object Reference Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html) | API1 |
| [Mass Assignment](https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html) | API3 |
| [Denial of Service](https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html) | API4 |
| [Server Side Request Forgery Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) | API7 |
| [HTTP Headers](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html) | Rekomendasi security header |
| [HTTP Strict Transport Security](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Strict_Transport_Security_Cheat_Sheet.html) | HSTS |
| [Content Security Policy](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html) | CSP |
| [Cross-Site Request Forgery Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) | CSRF, SameSite, Fetch Metadata |
| [Input Validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html) | Validasi input |
| [Error Handling](https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html) | Modul 10 |
| [Logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) · [Logging Vocabulary](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html) | Modul 11 |
| [Microservices Security](https://cheatsheetseries.owasp.org/cheatsheets/Microservices_Security_Cheat_Sheet.html) | Arsitektur |
| [Web Service Security](https://cheatsheetseries.owasp.org/cheatsheets/Web_Service_Security_Cheat_Sheet.html) | SOAP/XML, ketersediaan |
| [Transport Layer Security](https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html) | TLS |
| [Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) | API key, rahasia server |
| [Transaction Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Transaction_Authorization_Cheat_Sheet.html) | Transaksi sensitif |
| [Mobile Application Security](https://cheatsheetseries.owasp.org/cheatsheets/Mobile_Application_Security_Cheat_Sheet.html) | Sisi Android |
| [Threat Modeling](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html) · [Abuse Case](https://cheatsheetseries.owasp.org/cheatsheets/Abuse_Case_Cheat_Sheet.html) | Modul 08 |

## 2. Spesifikasi HTTP (IETF)

| RFC | Judul | Tanggal / status | Tautan |
|---|---|---|---|
| RFC 9110 | HTTP Semantics | Juni 2022, STD 97 (menggantikan RFC 7231, 7232, 7233, 7235, dll.) | https://www.rfc-editor.org/rfc/rfc9110.html |
| RFC 9111 | HTTP Caching | Juni 2022, STD 98 (menggantikan RFC 7234) | https://www.rfc-editor.org/rfc/rfc9111.html |
| RFC 9112 | HTTP/1.1 | Juni 2022, STD 99 | https://www.rfc-editor.org/rfc/rfc9112.html |
| RFC 9113 | HTTP/2 | Juni 2022 (menggantikan RFC 7540) | https://www.rfc-editor.org/rfc/rfc9113.html |
| RFC 9114 | HTTP/3 | Juni 2022 | https://www.rfc-editor.org/rfc/rfc9114.html |
| RFC 9457 | Problem Details for HTTP APIs | Juli 2023 (menggantikan RFC 7807) | https://www.rfc-editor.org/rfc/rfc9457.html |
| RFC 6585 | Additional HTTP Status Codes (428, 429, 431, 511) | April 2012 | https://www.rfc-editor.org/rfc/rfc6585.html |
| RFC 8297 | 103 Early Hints | Desember 2017 (Experimental) | https://www.rfc-editor.org/rfc/rfc8297.html |
| RFC 8470 | Using Early Data in HTTP (425 Too Early) | September 2018 | https://www.rfc-editor.org/rfc/rfc8470.html |
| RFC 3986 | URI Generic Syntax | Januari 2005, STD 66 | https://www.rfc-editor.org/rfc/rfc3986.html |
| RFC 8259 | JSON | Desember 2017, STD 90 | https://www.rfc-editor.org/rfc/rfc8259.html |
| RFC 7578 | multipart/form-data | Juli 2015 | https://www.rfc-editor.org/rfc/rfc7578.html |
| RFC 6266 | Content-Disposition | Juni 2011 | https://www.rfc-editor.org/rfc/rfc6266.html |
| RFC 6454 | The Web Origin Concept | Desember 2011 | https://www.rfc-editor.org/rfc/rfc6454.html |
| RFC 6265 | HTTP State Management (Cookies) | April 2011 | https://www.rfc-editor.org/rfc/rfc6265.html |
| RFC 6797 | HTTP Strict Transport Security | November 2012 | https://www.rfc-editor.org/rfc/rfc6797.html |
| RFC 7034 | X-Frame-Options | Oktober 2013 (Informational) | https://www.rfc-editor.org/rfc/rfc7034.html |
| RFC 8288 | Web Linking (header `Link`) | Oktober 2017 | https://www.rfc-editor.org/rfc/rfc8288.html |
| RFC 9651 | Structured Field Values for HTTP | September 2024 (menggantikan RFC 8941) | https://www.rfc-editor.org/rfc/rfc9651.html |
| RFC 9745 | The Deprecation HTTP Response Header Field | Maret 2025 | https://www.rfc-editor.org/rfc/rfc9745.html |
| RFC 8594 | The Sunset HTTP Header Field | Mei 2019 (Informational) | https://www.rfc-editor.org/rfc/rfc8594.html |
| RFC 9421 | HTTP Message Signatures | Februari 2024 | https://www.rfc-editor.org/rfc/rfc9421.html |
| RFC 6455 | The WebSocket Protocol | Desember 2011 | https://www.rfc-editor.org/rfc/rfc6455.html |
| RFC 6648 | Deprecating the "X-" Prefix | Juni 2012, BCP 178 | https://www.rfc-editor.org/rfc/rfc6648.html |
| RFC 2606 | Reserved Top Level DNS Names (`.example`) | Juni 1999, BCP 32 | https://www.rfc-editor.org/rfc/rfc2606.html |

## 3. Autentikasi, token, dan identitas

| Sumber | Tanggal / status | Tautan |
|---|---|---|
| RFC 6749 OAuth 2.0 Authorization Framework | Oktober 2012 | https://www.rfc-editor.org/rfc/rfc6749.html |
| RFC 6750 Bearer Token Usage | Oktober 2012 | https://www.rfc-editor.org/rfc/rfc6750.html |
| RFC 7636 PKCE | September 2015 | https://www.rfc-editor.org/rfc/rfc7636.html |
| RFC 8252 OAuth 2.0 for Native Apps | Oktober 2017, BCP 212 | https://www.rfc-editor.org/rfc/rfc8252.html |
| RFC 9700 OAuth 2.0 Security Best Current Practice | Januari 2025, BCP 240 | https://www.rfc-editor.org/rfc/rfc9700.html |
| RFC 7009 Token Revocation | Agustus 2013 | https://www.rfc-editor.org/rfc/rfc7009.html |
| RFC 7662 Token Introspection | Oktober 2015 | https://www.rfc-editor.org/rfc/rfc7662.html |
| RFC 9068 JWT Profile for OAuth 2.0 Access Tokens | Oktober 2021 | https://www.rfc-editor.org/rfc/rfc9068.html |
| RFC 9449 DPoP | September 2023 | https://www.rfc-editor.org/rfc/rfc9449.html |
| RFC 8705 OAuth 2.0 Mutual-TLS | Februari 2020 | https://www.rfc-editor.org/rfc/rfc8705.html |
| RFC 9470 Step Up Authentication Challenge | September 2023 | https://www.rfc-editor.org/rfc/rfc9470.html |
| RFC 9728 OAuth 2.0 Protected Resource Metadata | April 2025 | https://www.rfc-editor.org/rfc/rfc9728.html |
| RFC 7519 JSON Web Token | Mei 2015 | https://www.rfc-editor.org/rfc/rfc7519.html |
| RFC 7515 JSON Web Signature | Mei 2015 | https://www.rfc-editor.org/rfc/rfc7515.html |
| RFC 8725 JWT Best Current Practices | Februari 2020, BCP 225 | https://www.rfc-editor.org/rfc/rfc8725.html |
| RFC 7617 The 'Basic' HTTP Authentication Scheme | September 2015 | https://www.rfc-editor.org/rfc/rfc7617.html |
| OpenID Connect Core 1.0 (errata set 2) | 15 Desember 2023 | https://openid.net/specs/openid-connect-core-1_0.html |

## 4. Spesifikasi web platform (W3C & WHATWG)

| Sumber | Status saat verifikasi | Tautan |
|---|---|---|
| Fetch Standard (CORS protocol, CORP, forbidden header) | WHATWG Living Standard | https://fetch.spec.whatwg.org/ |
| HTML Standard — COOP (§7.1.3) & COEP (§7.1.4) | WHATWG Living Standard | https://html.spec.whatwg.org/multipage/browsers.html |
| HTML Standard — Server-sent events (§9.2) | WHATWG Living Standard | https://html.spec.whatwg.org/multipage/server-sent-events.html |
| Content Security Policy Level 3 | W3C Working Draft, 8 Desember 2026 | https://www.w3.org/TR/CSP3/ |
| Permissions Policy | W3C Working Draft, 22 Desember 2026 | https://www.w3.org/TR/permissions-policy-1/ |
| Fetch Metadata Request Headers | W3C Working Draft, 21 September 2026 | https://www.w3.org/TR/fetch-metadata/ |
| Referrer Policy | W3C Candidate Recommendation, 26 Januari 2017 | https://www.w3.org/TR/referrer-policy/ |
| MDN Web Docs — HTTP | Dokumentasi rujukan (bukan standar) | https://developer.mozilla.org/en-US/docs/Web/HTTP |

## 5. Registry IANA

| Registry | Tautan |
|---|---|
| HTTP Status Code Registry (terakhir diperbarui 2026-12-08) | https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml |
| HTTP Field Name Registry (terakhir diperbarui 2026-12-17) | https://www.iana.org/assignments/http-fields/http-fields.xhtml |
| HTTP Method Registry (terakhir diperbarui 2026-06-17) | https://www.iana.org/assignments/http-methods/http-methods.xhtml |
| HTTP Authentication Scheme Registry (Basic, Bearer, Concealed, Digest, DPoP, GNAP, HOBA, Mutual, Negotiate, OAuth, PrivateToken, SCRAM-SHA-1, SCRAM-SHA-256, vapid) | https://www.iana.org/assignments/http-authschemes/http-authschemes.xhtml |
| Media Types | https://www.iana.org/assignments/media-types/media-types.xhtml |
| HTTP Problem Types (dibentuk oleh RFC 9457; berisi `about:blank` dan beberapa tipe terdaftar) | https://www.iana.org/assignments/http-problem-types/http-problem-types.xhtml |

## 6. Desain API

| Sumber | Versi | Tautan |
|---|---|---|
| OpenAPI Specification | **3.2.1** (versi terbaru di situs resmi) | https://spec.openapis.org/oas/latest.html |
| GraphQL Specification | Rilis terbaru: **September 2026** | https://spec.graphql.org/ |
| gRPC — Introduction | Dokumentasi resmi | https://grpc.io/docs/what-is-grpc/introduction/ |
| SOAP Version 1.2 Part 1: Messaging Framework (Second Edition) | W3C Recommendation, 27 April 2007 | https://www.w3.org/TR/soap12/ |

## 7. Android

| Sumber | Topik | Tautan |
|---|---|---|
| Network security configuration | Cleartext, trust anchor, pinning, Certificate Transparency | https://developer.android.com/privacy-and-security/security-config |
| WebView | Konfigurasi WebView | https://developer.android.com/develop/ui/views/layout/webapps/webview |
| Android Keystore system | Penyimpanan kunci kriptografi | https://developer.android.com/privacy-and-security/keystore |
| Credential Manager | Passkey, password, federated sign-in | https://developer.android.com/identity/sign-in/credential-manager |
| Play integrity and signing services (Play Integrity API) | Sinyal integritas aplikasi dan perangkat | https://developer.android.com/google/play/integrity |
| Android App Links | Verifikasi tautan aplikasi | https://developer.android.com/training/app-links |
| AndroidX Security release notes | Sejak 1.1.0-alpha07 (9 April 2025) seluruh API `security-crypto` ditandai deprecated; pengembang diarahkan ke API platform dan Android Keystore | https://developer.android.com/jetpack/androidx/releases/security |
| Unsafe URI Loading | Risiko memuat URI tak tepercaya di WebView (kategori MASVS-CODE) | https://developer.android.com/privacy-and-security/risks/unsafe-uri-loading |
| Load in-app content | `WebViewAssetLoader` untuk memuat konten lokal secara aman | https://developer.android.com/develop/ui/views/layout/webapps/load-local-content |

## 8. Perbedaan antarversi yang perlu diketahui

**OWASP API Security Top 10: 2019 → 2023.** Edisi 2023 menggabungkan *Excessive Data
Exposure* dan *Mass Assignment* (2019) menjadi **API3:2023 Broken Object Property Level
Authorization**; mengganti nama beberapa kategori (API2 menjadi *Broken Authentication*,
API4 menjadi *Unrestricted Resource Consumption*, API9 menjadi *Improper Inventory
Management*); memindahkan *Security Misconfiguration* dari posisi 7 ke **API8**; serta
menambahkan **API6** (*Unrestricted Access to Sensitive Business Flows*), **API7**
(*Server Side Request Forgery*), dan **API10** (*Unsafe Consumption of APIs*). *Injection*
dan *Insufficient Logging & Monitoring* dari 2019 tidak lagi menjadi kategori tersendiri —
bukan karena tidak penting, tetapi karena pemeringkatan 2023 berfokus pada risiko yang
khas API. Materi ini tetap membahas validasi input dan logging di modul terpisah.

**OWASP Top 10 (Web): 2021 → 2025.** Dokumentasi Web di repositori ini memakai edisi
**2021** (judul A0X:2021) dan tidak diubah. Edisi terbaru adalah **2025**, dengan urutan
dan beberapa nama kategori berbeda (misalnya *Software Supply Chain Failures* dan
*Mishandling of Exceptional Conditions* muncul sebagai kategori 2025). Peta keterkaitan
di Modul 09 menyebutkan kategori 2021 karena itulah yang ada di dokumen asli, dan
menambahkan catatan padanan 2025 bila relevan.

**RFC 7807 → RFC 9457.** Format *problem details* tetap sama (`type`, `title`, `status`,
`detail`, `instance`), tetapi RFC 9457 memperjelas penggunaan beberapa problem
sekaligus, menambahkan registry IANA *HTTP Problem Types*, dan memperbarui panduan.

**RFC 7230–7235 → RFC 9110–9112.** Semantik HTTP disatukan di RFC 9110. Beberapa nama
resmi berubah, misalnya **413 Content Too Large** (sebelumnya *Payload Too Large*) dan
**422 Unprocessable Content** (sebelumnya didefinisikan di WebDAV sebagai *Unprocessable
Entity*).

**RFC 6265 vs draft 6265bis.** Cookie masih distandarkan oleh RFC 6265 (2011). Atribut
`SameSite` dan prefiks cookie (`__Secure-`, `__Host-`) dijelaskan di draft 6265bis yang
sudah berada di antrean RFC Editor tetapi **belum** terbit sebagai RFC saat verifikasi.
Perilaku browser saat ini sudah mengikuti sebagian besar draft tersebut.

**OAuth 2.0 vs OAuth 2.1.** OAuth 2.1 masih **Internet-Draft** (draft-18), bukan RFC.
Praktik terbaik yang sudah final ada di **RFC 9700** (Januari 2025): PKCE untuk public
client, larangan implicit grant dan resource owner password credentials grant,
pencocokan redirect URI secara persis, serta refresh token yang dirotasi atau terikat
pengirim.

**TLS 1.3.** RFC 8446 telah digantikan oleh **RFC 9846** (Juli 2026). Prinsip yang
diajarkan di materi ini tidak berubah; rujukan teknis terbaru sebaiknya memakai RFC 9846.

## 9. Materi yang belum dapat diverifikasi

Pada sesi verifikasi 2026-12-23, hal berikut **tidak dapat dikonfirmasi** dari sumber
primer sehingga materi tidak menyebutkan angka atau perilaku spesifiknya:

- **Nomor versi MASVS dan MASTG** terbaru. Materi hanya merujuk nama grup kontrol MASVS.
- **Nilai default OkHttp** (misalnya batas redirect dan timeout): halaman dokumentasi
  resmi tidak dapat diakses saat verifikasi. Materi hanya membahas perilaku
  `HttpURLConnection` yang terdokumentasi di Android Developers.
- **Default kebijakan cookie pihak ketiga dan `SameSite` di tiap browser.** Perilaku ini
  berbeda antarbrowser dan berubah dari waktu ke waktu; materi hanya menyatakan bahwa
  sebagian browser memperlakukan cookie tanpa `SameSite` sebagai `Lax`.
- **Tanggal rilis OpenAPI 3.2.0 dan 3.1.x**: hanya versi terbaru (3.2.1) yang dicatat.

Terakhir diverifikasi: 2026-12-23.
