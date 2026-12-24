---
description: "Peta keterkaitan antara materi OWASP Top 10 Web (edisi 2021), OWASP Mobile Top 10 (2024), OWASP API Security Top 10 (2023), dan HTTP Reference Center: dasar teknis setiap keterkaitan, padanan kategori Web 2021 ke edisi 2025, serta cara metadata crossLinks menautkan materi lama tanpa mengubah dokumen aslinya."
crossLinks:
  owasp-top10/A01-broken-access-control.md:
    - api-security/07-owasp-api-security/API1-broken-object-level-authorization.md
    - api-security/07-owasp-api-security/API3-broken-object-property-level-authorization.md
    - api-security/07-owasp-api-security/API5-broken-function-level-authorization.md
    - api-security/06-authorization/01-model-otorisasi-rbac-abac.md
    - api-security/06-authorization/02-otorisasi-sisi-server.md
    - http-reference/status-codes/403-forbidden.md
    - http-reference/status-codes/404-not-found.md
  owasp-top10/A02-cryptographic-failures.md:
    - api-security/01-fundamentals/02-dari-domain-ke-koneksi-aman.md
    - api-security/05-authentication/03-json-web-token.md
    - api-security/05-authentication/02-cookie-api-key-basic-bearer.md
    - api-security/07-owasp-api-security/API2-broken-authentication.md
    - api-security/09-web-android-integration/01-cross-platform-security-concepts.md
    - http-reference/security-headers/strict-transport-security.md
  owasp-top10/A03-injection.md:
    - api-security/03-http-request/03-parameter-body-dan-content-negotiation.md
    - api-security/07-owasp-api-security/API10-unsafe-consumption-of-apis.md
    - api-security/02-api-architecture/02-graphql-soap-grpc.md
    - http-reference/content-types/content-type.md
    - http-reference/status-codes/415-unsupported-media-type.md
    - http-reference/status-codes/422-unprocessable-content.md
  owasp-top10/A04-insecure-design.md:
    - api-security/08-secure-api-design/01-prinsip-desain-api-aman.md
    - api-security/07-owasp-api-security/API4-unrestricted-resource-consumption.md
    - api-security/07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md
    - api-security/09-web-android-integration/01-cross-platform-security-concepts.md
    - http-reference/status-codes/429-too-many-requests.md
    - http-reference/response-headers/retry-after.md
  owasp-top10/A05-security-misconfiguration.md:
    - api-security/07-owasp-api-security/API8-security-misconfiguration.md
    - api-security/10-error-handling/01-desain-penanganan-error-api.md
    - api-security/04-http-response/03-standard-error-response-rfc-9457.md
    - http-reference/security-headers/INDEX.md
    - http-reference/cors-headers/INDEX.md
    - http-reference/status-codes/405-method-not-allowed.md
    - http-reference/status-codes/500-internal-server-error.md
  owasp-top10/A06-vulnerable-components.md:
    - api-security/07-owasp-api-security/API9-improper-inventory-management.md
    - api-security/07-owasp-api-security/API8-security-misconfiguration.md
    - http-reference/response-headers/server.md
    - http-reference/status-codes/410-gone.md
  owasp-top10/A07-auth-failures.md:
    - api-security/07-owasp-api-security/API2-broken-authentication.md
    - api-security/05-authentication/01-identifikasi-autentikasi-dan-sesi.md
    - api-security/05-authentication/02-cookie-api-key-basic-bearer.md
    - api-security/05-authentication/04-oauth2-dan-openid-connect.md
    - api-security/05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md
    - http-reference/status-codes/401-unauthorized.md
    - http-reference/authentication-headers/www-authenticate.md
    - http-reference/response-headers/set-cookie.md
    - http-reference/request-headers/host.md
  owasp-top10/A08-integrity-failures.md:
    - api-security/07-owasp-api-security/API10-unsafe-consumption-of-apis.md
    - api-security/02-api-architecture/03-websocket-webhook-sse.md
    - api-security/05-authentication/03-json-web-token.md
  owasp-top10/A09-logging-monitoring.md:
    - api-security/11-logging-monitoring/01-logging-dan-monitoring-api.md
    - api-security/10-error-handling/01-desain-penanganan-error-api.md
    - api-security/07-owasp-api-security/API8-security-misconfiguration.md
  owasp-top10/A10-ssrf.md:
    - api-security/07-owasp-api-security/API7-server-side-request-forgery.md
    - api-security/07-owasp-api-security/API10-unsafe-consumption-of-apis.md
    - api-security/02-api-architecture/03-websocket-webhook-sse.md
    - http-reference/response-headers/location.md
    - http-reference/status-codes/307-temporary-redirect.md
    - http-reference/status-codes/308-permanent-redirect.md
  owasp-mobile-top10/M01-improper-credential-usage.md:
    - api-security/05-authentication/02-cookie-api-key-basic-bearer.md
    - api-security/05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md
    - api-security/07-owasp-api-security/API2-broken-authentication.md
    - api-security/09-web-android-integration/01-cross-platform-security-concepts.md
    - http-reference/authentication-headers/authorization.md
  owasp-mobile-top10/M02-inadequate-supply-chain-security.md:
    - api-security/07-owasp-api-security/API10-unsafe-consumption-of-apis.md
    - api-security/07-owasp-api-security/API9-improper-inventory-management.md
  owasp-mobile-top10/M03-insecure-authentication-authorization.md:
    - api-security/07-owasp-api-security/API1-broken-object-level-authorization.md
    - api-security/07-owasp-api-security/API2-broken-authentication.md
    - api-security/07-owasp-api-security/API5-broken-function-level-authorization.md
    - api-security/05-authentication/04-oauth2-dan-openid-connect.md
    - api-security/06-authorization/02-otorisasi-sisi-server.md
    - http-reference/status-codes/401-unauthorized.md
    - http-reference/status-codes/403-forbidden.md
  owasp-mobile-top10/M04-insufficient-input-output-validation.md:
    - api-security/03-http-request/03-parameter-body-dan-content-negotiation.md
    - api-security/07-owasp-api-security/API10-unsafe-consumption-of-apis.md
    - api-security/09-web-android-integration/01-cross-platform-security-concepts.md
    - http-reference/status-codes/400-bad-request.md
    - http-reference/status-codes/422-unprocessable-content.md
  owasp-mobile-top10/M05-insecure-communication.md:
    - api-security/01-fundamentals/02-dari-domain-ke-koneksi-aman.md
    - api-security/09-web-android-integration/01-cross-platform-security-concepts.md
    - api-security/07-owasp-api-security/API8-security-misconfiguration.md
    - http-reference/security-headers/strict-transport-security.md
  owasp-mobile-top10/M06-inadequate-privacy-controls.md:
    - api-security/07-owasp-api-security/API3-broken-object-property-level-authorization.md
    - api-security/11-logging-monitoring/01-logging-dan-monitoring-api.md
    - http-reference/caching-headers/cache-control.md
  owasp-mobile-top10/M07-insufficient-binary-protections.md:
    - api-security/08-secure-api-design/01-prinsip-desain-api-aman.md
    - api-security/05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md
    - api-security/09-web-android-integration/01-cross-platform-security-concepts.md
    - api-security/07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md
  owasp-mobile-top10/M08-security-misconfiguration.md:
    - api-security/07-owasp-api-security/API8-security-misconfiguration.md
    - api-security/09-web-android-integration/01-cross-platform-security-concepts.md
    - http-reference/cors-headers/INDEX.md
  owasp-mobile-top10/M09-insecure-data-storage.md:
    - api-security/09-web-android-integration/01-cross-platform-security-concepts.md
    - api-security/05-authentication/02-cookie-api-key-basic-bearer.md
    - api-security/04-http-response/02-redirect-caching-dan-pagination.md
    - http-reference/caching-headers/cache-control.md
  owasp-mobile-top10/M10-insufficient-cryptography.md:
    - api-security/05-authentication/03-json-web-token.md
    - api-security/01-fundamentals/02-dari-domain-ke-koneksi-aman.md
    - api-security/09-web-android-integration/01-cross-platform-security-concepts.md
    - api-security/07-owasp-api-security/API2-broken-authentication.md
---

# Peta Keterkaitan Web, Android, dan API

Repositori ini memuat tiga keluarga materi: **OWASP Top 10 Web** (dokumen asli, edisi 2021), **OWASP
Mobile Top 10** (dokumen asli, edisi 2024), dan jalur **API Security** beserta **HTTP Reference Center**.
Ketiganya membahas sistem yang sama dari sudut berbeda. Website dan aplikasi Android adalah client,
sedangkan API adalah tempat sebagian besar aturan keamanan ditegakkan. Artikel ini memetakan keterkaitan
itu, **lengkap dengan dasar teknisnya**.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menemukan materi API dan HTTP
> yang relevan untuk setiap kategori Web dan Mobile, (2) menjelaskan dasar teknis setiap keterkaitan,
> (3) memetakan kategori Web 2021 ke edisi 2025, serta (4) menambahkan keterkaitan baru melalui metadata
> tanpa mengubah dokumen asli.

> **Prasyarat:** [Indeks OWASP API Security Top 10](../07-owasp-api-security/INDEX.md) dan
> [Cross-Platform Security Concepts](01-cross-platform-security-concepts.md).

> **Batas cakupan:** Peta ini hanya menunjuk materi defensif di jalur API Security dan HTTP Reference
> Center. Dokumen asli Web dan Mobile tidak diubah. Keterkaitan ditambahkan melalui metadata di artikel
> ini.

## Tiga edisi, tiga sudut pandang

| Keluarga materi | Edisi di repositori | Fokus | Status edisi |
|---|---|---|---|
| OWASP Top 10 (Web) | 2021 | Risiko aplikasi web secara umum | Edisi terbaru adalah **2025**; dokumen asli tetap 2021 |
| OWASP Mobile Top 10 | 2024 | Risiko aplikasi mobile, termasuk penyimpanan di perangkat | Edisi yang dipakai |
| OWASP API Security Top 10 | 2023 | Risiko yang khas pada API | Edisi terbaru |

Ketiga daftar dibuat dengan metodologi berbeda, sehingga kategorinya **tidak setara satu banding satu**.
Satu kategori Web dapat berkaitan dengan beberapa kategori API, dan sebaliknya.

> **Peringatan:** Keterkaitan dengan **status code** atau **header** di peta ini menunjukkan mekanisme
> HTTP yang dipakai saat kontrol bekerja, misalnya `403` saat otorisasi menolak. Status code saja **tidak
> dapat dipakai untuk menyimpulkan** ada atau tidaknya kerentanan. `404` dapat berarti objek tidak ada
> atau sengaja disembunyikan, dan `200` dapat merupakan response yang benar.

## Cara metadata menautkan materi

Dokumen asli tidak boleh diubah. Karena itu, keterkaitan disimpan di frontmatter **artikel ini** dalam
field `crossLinks`, yaitu peta dari dokumen sumber ke daftar dokumen tujuan:

```yaml
crossLinks:
  owasp-top10/A01-broken-access-control.md:
    - api-security/07-owasp-api-security/API1-broken-object-level-authorization.md
    - http-reference/status-codes/403-forbidden.md
```

Mesin konten website membaca metadata ini dan membuat keterkaitan **dua arah**. Halaman A01 menampilkan
bagian "Materi terkait lintas jalur" yang berisi API1 dan `403`, dan halaman API1 menampilkan A01. Skrip
pemeriksa konten melaporkan error bila salah satu path tidak ditemukan.

```mermaid
flowchart LR
  META["Frontmatter crossLinks<br/>(artikel ini)"] --> IDX["Mesin konten<br/>(relasi dua arah)"]
  IDX --> WEB["Halaman A01-A10<br/>Materi terkait lintas jalur"]
  IDX --> MOB["Halaman M01-M10<br/>Materi terkait lintas jalur"]
  IDX --> API["Halaman API dan HTTP<br/>Materi terkait lintas jalur"]
```

## Peta OWASP Top 10 Web (2021)

| Kategori Web 2021 | Materi API Security | HTTP Reference | Dasar teknis keterkaitan |
|---|---|---|---|
| [A01 Broken Access Control](../../owasp-top10/A01-broken-access-control.md) | [API1](../07-owasp-api-security/API1-broken-object-level-authorization.md), [API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md), [API5](../07-owasp-api-security/API5-broken-function-level-authorization.md), [Model otorisasi](../06-authorization/01-model-otorisasi-rbac-abac.md), [Otorisasi sisi server](../06-authorization/02-otorisasi-sisi-server.md) | [403](../../http-reference/status-codes/403-forbidden.md), [404](../../http-reference/status-codes/404-not-found.md) | Kontrol akses pada API dipecah per objek, properti, dan fungsi. `403` dan `404` adalah response yang dipilih saat kebijakan menolak; RFC 9110 mengizinkan `404` untuk menyembunyikan keberadaan objek |
| [A02 Cryptographic Failures](../../owasp-top10/A02-cryptographic-failures.md) | [Dari domain ke koneksi aman](../01-fundamentals/02-dari-domain-ke-koneksi-aman.md), [JSON Web Token](../05-authentication/03-json-web-token.md), [Cookie dan token](../05-authentication/02-cookie-api-key-basic-bearer.md), [API2](../07-owasp-api-security/API2-broken-authentication.md), [Cross-platform](01-cross-platform-security-concepts.md) | [Strict-Transport-Security](../../http-reference/security-headers/strict-transport-security.md) | TLS melindungi data dalam perjalanan, tanda tangan JWT bergantung pada kunci yang benar, dan penyimpanan kata sandi memakai fungsi hash khusus. HSTS relevan untuk client browser |
| [A03 Injection](../../owasp-top10/A03-injection.md) | [Parameter, body, content negotiation](../03-http-request/03-parameter-body-dan-content-negotiation.md), [API10](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md), [GraphQL, SOAP, gRPC](../02-api-architecture/02-graphql-soap-grpc.md) | [Content-Type](../../http-reference/content-types/content-type.md), [415](../../http-reference/status-codes/415-unsupported-media-type.md), [422](../../http-reference/status-codes/422-unprocessable-content.md) | Input API divalidasi menurut tipe konten dan skema. Data dari API pihak ketiga juga input. SOAP memakai XML, sehingga relevan untuk XXE |
| [A04 Insecure Design](../../owasp-top10/A04-insecure-design.md) | [Prinsip desain API yang aman](../08-secure-api-design/01-prinsip-desain-api-aman.md), [API4](../07-owasp-api-security/API4-unrestricted-resource-consumption.md), [API6](../07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md), [Cross-platform](01-cross-platform-security-concepts.md) | [429](../../http-reference/status-codes/429-too-many-requests.md), [Retry-After](../../http-reference/response-headers/retry-after.md) | Batas sumber daya dan perlindungan alur bisnis adalah keputusan desain. Penegakan di sisi client adalah *trust boundary violation*. `429` dipakai saat batas laju tercapai |
| [A05 Security Misconfiguration](../../owasp-top10/A05-security-misconfiguration.md) | [API8](../07-owasp-api-security/API8-security-misconfiguration.md), [Desain penanganan error](../10-error-handling/01-desain-penanganan-error-api.md), [RFC 9457](../04-http-response/03-standard-error-response-rfc-9457.md) | [Security headers](../../http-reference/security-headers/INDEX.md), [CORS](../../http-reference/cors-headers/INDEX.md), [405](../../http-reference/status-codes/405-method-not-allowed.md), [500](../../http-reference/status-codes/500-internal-server-error.md) | Error yang terlalu rinci, method yang tidak perlu, CORS yang longgar, dan header yang tidak sesuai jenis client adalah kesalahan konfigurasi. Header keamanan diterapkan sesuai kebutuhan, tidak semuanya wajib |
| [A06 Vulnerable and Outdated Components](../../owasp-top10/A06-vulnerable-components.md) | [API9](../07-owasp-api-security/API9-improper-inventory-management.md), [API8](../07-owasp-api-security/API8-security-misconfiguration.md) | [Server](../../http-reference/response-headers/server.md), [410](../../http-reference/status-codes/410-gone.md) | Inventaris komponen dan versi API mencegah komponen usang terlupakan. Header `Server` yang rinci membuka informasi versi. `410` dipakai saat versi lama benar-benar dihentikan |
| [A07 Identification and Authentication Failures](../../owasp-top10/A07-auth-failures.md) | [API2](../07-owasp-api-security/API2-broken-authentication.md), [Identifikasi dan sesi](../05-authentication/01-identifikasi-autentikasi-dan-sesi.md), [Cookie dan token](../05-authentication/02-cookie-api-key-basic-bearer.md), [OAuth dan OIDC](../05-authentication/04-oauth2-dan-openid-connect.md), [Siklus token](../05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md) | [401](../../http-reference/status-codes/401-unauthorized.md), [WWW-Authenticate](../../http-reference/authentication-headers/www-authenticate.md), [Set-Cookie](../../http-reference/response-headers/set-cookie.md), [Host](../../http-reference/request-headers/host.md) | Autentikasi API memakai sesi, token, atau OAuth. `401` disertai `WWW-Authenticate` menurut RFC 9110. Tautan reset kata sandi tidak boleh dibangun dari header `Host` yang dikirim client |
| [A08 Software and Data Integrity Failures](../../owasp-top10/A08-integrity-failures.md) | [API10](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md), [WebSocket, webhook, SSE](../02-api-architecture/03-websocket-webhook-sse.md), [JSON Web Token](../05-authentication/03-json-web-token.md) | — | Webhook dan data dari mitra harus diverifikasi tanda tangannya; token ditolak bila tanda tangannya tidak valid |
| [A09 Security Logging and Monitoring Failures](../../owasp-top10/A09-logging-monitoring.md) | [Logging dan monitoring API](../11-logging-monitoring/01-logging-dan-monitoring-api.md), [Desain penanganan error](../10-error-handling/01-desain-penanganan-error-api.md), [API8](../07-owasp-api-security/API8-security-misconfiguration.md) | — | Event keamanan API dicatat dengan kosakata yang konsisten, tanpa data sensitif, dan dikorelasikan antarlayanan |
| [A10 Server-Side Request Forgery](../../owasp-top10/A10-ssrf.md) | [API7](../07-owasp-api-security/API7-server-side-request-forgery.md), [API10](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md), [WebSocket, webhook, SSE](../02-api-architecture/03-websocket-webhook-sse.md) | [Location](../../http-reference/response-headers/location.md), [307](../../http-reference/status-codes/307-temporary-redirect.md), [308](../../http-reference/status-codes/308-permanent-redirect.md) | Fitur yang membuat server mengambil URL, termasuk webhook. Redirect yang diikuti tanpa validasi dapat mengarahkan request ke tujuan lain |

## Padanan kategori Web 2021 ke edisi 2025

Dokumen Web di repositori ini memakai edisi 2021. Halaman *Introduction* OWASP Top 10:2025 menyebut
*"two new categories and one consolidation"* dan menjelaskan perubahan peringkat. Tabel berikut membantu
pembaca menemukan padanannya:

| Edisi 2021 | Edisi 2025 | Perubahan menurut OWASP |
|---|---|---|
| A01 Broken Access Control | **A01:2025** Broken Access Control | SSRF *"has been rolled into this category"* |
| A02 Cryptographic Failures | **A04:2025** Cryptographic Failures | Turun dari #2 ke #4 |
| A03 Injection | **A05:2025** Injection | Turun dari #3 ke #5 |
| A04 Insecure Design | **A06:2025** Insecure Design | Turun dari #4 ke #6 |
| A05 Security Misconfiguration | **A02:2025** Security Misconfiguration | Naik dari #5 ke #2 |
| A06 Vulnerable and Outdated Components | **A03:2025** Software Supply Chain Failures | *"an expansion of A06:2021-Vulnerable and Outdated Components"* |
| A07 Identification and Authentication Failures | **A07:2025** Authentication Failures | Perubahan nama kecil |
| A08 Software and Data Integrity Failures | **A08:2025** Software or Data Integrity Failures | Nama pada daftar 2025 |
| A09 Security Logging and Monitoring Failures | **A09:2025** Security Logging and Alerting Failures | Nama diubah untuk menekankan *alerting* |
| A10 Server-Side Request Forgery | Digabung ke **A01:2025** | Konsolidasi |
| — | **A10:2025** Mishandling of Exceptional Conditions | *"a new category for 2025"* |

Kategori baru A10:2025 berfokus pada *"improper error handling, logical errors, failing open"*. Materi
paling dekat di jalur ini adalah [Desain penanganan error API](../10-error-handling/01-desain-penanganan-error-api.md).

## Peta OWASP Mobile Top 10 (2024)

| Kategori Mobile 2024 | Materi API Security | HTTP Reference | Dasar teknis keterkaitan |
|---|---|---|---|
| [M01 Improper Credential Usage](../../owasp-mobile-top10/M01-improper-credential-usage.md) | [Cookie, API key, Basic, Bearer](../05-authentication/02-cookie-api-key-basic-bearer.md), [Siklus token](../05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md), [API2](../07-owasp-api-security/API2-broken-authentication.md), [Cross-platform](01-cross-platform-security-concepts.md) | [Authorization](../../http-reference/authentication-headers/authorization.md) | Kredensial di dalam APK harus dianggap publik. API key mengautentikasi aplikasi, bukan pengguna. Token dikirim melalui header `Authorization` dan disimpan terenkripsi |
| [M02 Inadequate Supply Chain Security](../../owasp-mobile-top10/M02-inadequate-supply-chain-security.md) | [API10](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md), [API9](../07-owasp-api-security/API9-improper-inventory-management.md) | — | SDK pihak ketiga sering memanggil API pihak ketiga. Inventaris aliran data dan perlakuan terhadap data mitra sebagai input tidak tepercaya berlaku di backend |
| [M03 Insecure Authentication/Authorization](../../owasp-mobile-top10/M03-insecure-authentication-authorization.md) | [API1](../07-owasp-api-security/API1-broken-object-level-authorization.md), [API2](../07-owasp-api-security/API2-broken-authentication.md), [API5](../07-owasp-api-security/API5-broken-function-level-authorization.md), [OAuth dan OIDC](../05-authentication/04-oauth2-dan-openid-connect.md), [Otorisasi sisi server](../06-authorization/02-otorisasi-sisi-server.md) | [401](../../http-reference/status-codes/401-unauthorized.md), [403](../../http-reference/status-codes/403-forbidden.md) | Pemeriksaan di aplikasi dapat diubah; keputusan autentikasi dan otorisasi harus dibuat server. Login OAuth di aplikasi native memakai browser eksternal (RFC 8252) |
| [M04 Insufficient Input/Output Validation](../../owasp-mobile-top10/M04-insufficient-input-output-validation.md) | [Parameter, body, content negotiation](../03-http-request/03-parameter-body-dan-content-negotiation.md), [API10](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md), [Cross-platform](01-cross-platform-security-concepts.md) | [400](../../http-reference/status-codes/400-bad-request.md), [422](../../http-reference/status-codes/422-unprocessable-content.md) | Validasi di aplikasi membantu pengguna, tetapi server mengulanginya. Aplikasi juga memvalidasi response JSON sebelum dipakai |
| [M05 Insecure Communication](../../owasp-mobile-top10/M05-insecure-communication.md) | [Dari domain ke koneksi aman](../01-fundamentals/02-dari-domain-ke-koneksi-aman.md), [Cross-platform](01-cross-platform-security-concepts.md), [API8](../07-owasp-api-security/API8-security-misconfiguration.md) | [Strict-Transport-Security](../../http-reference/security-headers/strict-transport-security.md) | Network Security Configuration mengatur *cleartext* dan *trust anchor* di aplikasi. HSTS hanya relevan untuk konten yang dimuat mesin web, misalnya WebView |
| [M06 Inadequate Privacy Controls](../../owasp-mobile-top10/M06-inadequate-privacy-controls.md) | [API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md), [Logging dan monitoring API](../11-logging-monitoring/01-logging-dan-monitoring-api.md) | [Cache-Control](../../http-reference/caching-headers/cache-control.md) | API hanya mengirim properti yang diperlukan. Log tidak memuat data pribadi. `no-store` mencegah data pribadi tersimpan di cache HTTP |
| [M07 Insufficient Binary Protections](../../owasp-mobile-top10/M07-insufficient-binary-protections.md) | [Prinsip desain API yang aman](../08-secure-api-design/01-prinsip-desain-api-aman.md), [Siklus token dan identitas perangkat](../05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md), [Cross-platform](01-cross-platform-security-concepts.md), [API6](../07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md) | — | Prinsip *open design*: keamanan API tidak boleh bergantung pada kerahasiaan isi APK. Sinyal integritas aplikasi hanya masukan penilaian risiko di server |
| [M08 Security Misconfiguration](../../owasp-mobile-top10/M08-security-misconfiguration.md) | [API8](../07-owasp-api-security/API8-security-misconfiguration.md), [Cross-platform](01-cross-platform-security-concepts.md) | [CORS](../../http-reference/cors-headers/INDEX.md) | Konfigurasi WebView, NSC, dan manifest. Konten WebView yang memanggil API lintas origin terkena CORS |
| [M09 Insecure Data Storage](../../owasp-mobile-top10/M09-insecure-data-storage.md) | [Cross-platform](01-cross-platform-security-concepts.md), [Cookie dan token](../05-authentication/02-cookie-api-key-basic-bearer.md), [Redirect, caching, pagination](../04-http-response/02-redirect-caching-dan-pagination.md) | [Cache-Control](../../http-reference/caching-headers/cache-control.md) | Token dienkripsi dengan kunci Keystore. Cache HTTP aplikasi menghormati `no-store`, tetapi data *offline* tetap tanggung jawab aplikasi |
| [M10 Insufficient Cryptography](../../owasp-mobile-top10/M10-insufficient-cryptography.md) | [JSON Web Token](../05-authentication/03-json-web-token.md), [Dari domain ke koneksi aman](../01-fundamentals/02-dari-domain-ke-koneksi-aman.md), [Cross-platform](01-cross-platform-security-concepts.md), [API2](../07-owasp-api-security/API2-broken-authentication.md) | — | Algoritma tanda tangan token, TLS, kunci di Android Keystore, dan penyimpanan kata sandi di server |

## Peta konsep lintas jalur

Peta berikut mengelompokkan keterkaitan menurut konsep. Satu konsep dapat dipelajari dari tiga sudut:
risikonya di web, di perangkat, dan di API.

```mermaid
flowchart TB
  subgraph AKSES["Kontrol akses"]
    A01["A01 Web"] --- M03["M03 Mobile"] --- API1["API1, API3, API5"]
  end
  subgraph IDENTITAS["Identitas dan kredensial"]
    A07["A07 Web"] --- M01["M01 Mobile"] --- API2["API2"]
  end
  subgraph DESAIN["Desain dan sumber daya"]
    A04["A04 Web"] --- M07["M07 Mobile"] --- API46["API4, API6"]
  end
  subgraph KONFIG["Konfigurasi dan komunikasi"]
    A05["A05 Web"] --- M08["M08, M05 Mobile"] --- API8["API8"]
  end
  subgraph DATA["Data dari luar"]
    A03["A03, A08, A10 Web"] --- M04["M04, M02 Mobile"] --- API710["API7, API10"]
  end
```

| Konsep | Web 2021 | Mobile 2024 | API 2023 | Artikel penghubung |
|---|---|---|---|---|
| Kontrol akses di server | A01 | M03 | API1, API3, API5 | [Otorisasi sisi server](../06-authorization/02-otorisasi-sisi-server.md) |
| Autentikasi dan kredensial | A07, A02 | M01, M03 | API2 | [Identifikasi, autentikasi, dan sesi](../05-authentication/01-identifikasi-autentikasi-dan-sesi.md) |
| Batas sumber daya dan alur bisnis | A04 | M07 | API4, API6 | [Prinsip desain API yang aman](../08-secure-api-design/01-prinsip-desain-api-aman.md) |
| Konfigurasi dan komunikasi | A05, A02 | M08, M05 | API8 | [Cross-Platform Security Concepts](01-cross-platform-security-concepts.md) |
| Inventaris dan komponen | A06 | M02 | API9 | [API9](../07-owasp-api-security/API9-improper-inventory-management.md) |
| Data dari pihak luar | A03, A08, A10 | M04, M02 | API7, API10 | [API10](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md) |
| Penyimpanan data | A02 | M09, M10 | API3 | [Cross-Platform Security Concepts](01-cross-platform-security-concepts.md) |
| Visibilitas | A09 | M06 | (lintas kategori) | [Logging dan monitoring API](../11-logging-monitoring/01-logging-dan-monitoring-api.md) |

## Menambahkan keterkaitan baru

1. Pastikan ada **dasar teknis** yang dapat dijelaskan dalam satu kalimat. Jangan menautkan kategori ke
   header atau status code hanya karena keduanya sering muncul bersama.
2. Tambahkan path tujuan ke daftar di `crossLinks` pada frontmatter artikel ini. Path ditulis relatif
   terhadap akar repositori.
3. Tambahkan baris atau sel yang sesuai di tabel artikel ini, lengkap dengan alasannya.
4. Jalankan pemeriksa konten (`npm run content:check` di folder `website`) untuk memastikan semua path
   ditemukan.

## Pertimbangan keamanan

- **Peta bukan daftar periksa pengujian.** Peta ini membantu belajar dan merancang kontrol, bukan
  menggantikan analisis risiko sistem Anda sendiri.
- **Edisi berbeda, istilah berbeda.** Saat merujuk kategori, selalu sebut kode dan tahunnya, misalnya
  A01:2021 atau API1:2023.
- **Status code dan header adalah mekanisme, bukan bukti.** Gunakan keduanya untuk memahami cara kontrol
  bekerja, bukan untuk menyimpulkan ada atau tidaknya kerentanan.

## Kesalahan pemahaman umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Setiap kategori Web punya tepat satu padanan API." | Metodologi tiap daftar berbeda; keterkaitannya banyak ke banyak. |
| "A10:2021 SSRF hilang dari edisi 2025." | SSRF digabung ke A01:2025 Broken Access Control. |
| "Status `403` di sebuah endpoint berarti ada masalah A01." | `403` adalah response yang benar saat otorisasi menolak; status code saja tidak membuktikan kerentanan. |
| "Header keamanan terkait A05 wajib dipasang di semua API." | Header dipilih sesuai jenis response dan client; sebagian tidak berpengaruh pada client native. |
| "Materi Mobile tidak relevan untuk tim backend." | M01, M03, dan M04 sangat bergantung pada keputusan di backend. |

## Poin kunci

> **Poin kunci:**
> - Keterkaitan antara Web 2021, Mobile 2024, dan API 2023 bersifat banyak ke banyak dan selalu disertai
>   dasar teknis.
> - Metadata `crossLinks` menautkan dokumen asli ke materi baru secara dua arah tanpa mengubah dokumen
>   asli.
> - Edisi Web terbaru adalah 2025: SSRF digabung ke A01, A06 diperluas menjadi supply chain, dan
>   *Mishandling of Exceptional Conditions* menjadi kategori baru.
> - Status code dan header di peta ini menjelaskan mekanisme, bukan bukti adanya kerentanan.

## Pertanyaan evaluasi

1. Mengapa A01:2021 dipetakan ke tiga kategori API sekaligus? Jelaskan perbedaan ketiganya.
2. Seorang anggota tim menulis "A10:2021 tidak ada lagi di 2025". Bagaimana Anda meluruskannya?
3. Mengapa keterkaitan M07 (*binary protections*) dengan materi API justru menekankan prinsip *open
   design*?
4. Pilih satu baris di tabel Mobile, lalu jelaskan dasar teknis keterkaitannya dengan kata-kata Anda
   sendiri.
5. Usulkan satu keterkaitan baru yang belum ada di peta ini, lengkap dengan dasar teknisnya.
6. Mengapa status code tidak dapat dipakai sebagai bukti kerentanan, walaupun peta ini menautkannya?

## Referensi

- OWASP Top 10:2025 — Introduction: https://top10.owasp.org/2025/0x00_2025-Introduction/
- OWASP Top 10:2025 — A01 Broken Access Control: https://top10.owasp.org/2025/A01_2025-Broken_Access_Control/
- OWASP Top 10:2025 — A10 Mishandling of Exceptional Conditions: https://top10.owasp.org/2025/A10_2025-Mishandling_of_Exceptional_Conditions/
- OWASP API Security Top 10 2023: https://api-security.owasp.org/editions/2023/en/0x11-t10
- OWASP Mobile Top 10: https://owasp.org/www-project-mobile-top-10/
- RFC 9110 — HTTP Semantics, §15.5.4 (404 Not Found): https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.4

Terakhir diverifikasi: 2026-12-24.
