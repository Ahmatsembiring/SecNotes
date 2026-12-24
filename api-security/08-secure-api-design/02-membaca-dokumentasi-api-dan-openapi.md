---
description: "Membaca dokumentasi API dan OpenAPI Specification 3.2.1 secara kritis: anatomi dokumen, Path Item dan Operation, Security Scheme dan Security Requirement (logika AND/OR dan akses anonim), readOnly/writeOnly yang hanya anotasi, hal yang tidak dapat diungkapkan kontrak, serta peran OpenAPI dalam CI/CD, review desain, dan inventaris API."
related:
  - api-security/07-owasp-api-security/API9-improper-inventory-management.md
  - api-security/07-owasp-api-security/API3-broken-object-property-level-authorization.md
---

# Membaca Dokumentasi API dan OpenAPI

Dokumentasi API adalah **kontrak**. Kontrak itu menyebut operasi yang tersedia, data yang diterima dan
dikembalikan, siapa yang boleh memanggil, serta bagaimana kegagalan dilaporkan. Di
[modul 01](../01-fundamentals/01-api-client-server-dan-resource.md) Anda belajar bahwa **hal yang tidak
tertulis cenderung tidak diperiksa**. Artikel ini mengajarkan cara membaca kontrak secara kritis, dengan
fokus pada format yang paling banyak dipakai untuk HTTP API: **OpenAPI Specification (OAS)**.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menjelaskan struktur dokumen
> OpenAPI 3.2, (2) membaca persyaratan keamanan per operasi, termasuk logika AND/OR dan akses anonim,
> (3) menjelaskan mengapa `readOnly` dan `writeOnly` bukan kontrol keamanan, (4) mengenali hal penting
> yang tidak dapat diungkapkan oleh kontrak, serta (5) menempatkan OpenAPI dalam CI/CD, review desain,
> dan inventaris API.

> **Prasyarat:** [Prinsip desain API yang aman](01-prinsip-desain-api-aman.md),
> [Anatomi HTTP request](../03-http-request/01-anatomi-http-request.md), dan
> [OAuth 2.0 dan OpenID Connect](../05-authentication/04-oauth2-dan-openid-connect.md).

> **Batas cakupan:** Artikel ini memakai dokumen OpenAPI fiktif milik Perpustakaan Nusantara. Artikel
> ini tidak membahas pemakaian dokumentasi milik pihak lain untuk mencari kelemahan.

## Mengapa dokumentasi adalah urusan keamanan

Dokumentasi API memengaruhi keamanan melalui tiga jalur:

| Jalur | Penjelasan | Kategori terkait |
|---|---|---|
| Kontrak sebagai sumber aturan | Batas ukuran, tipe data, properti yang boleh ditulis, dan persyaratan keamanan yang tertulis dapat divalidasi otomatis | [API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md), [API4](../07-owasp-api-security/API4-unrestricted-resource-consumption.md) |
| Kontrak sebagai bahan review | *Diff* kontrak memperlihatkan properti baru atau operasi baru sebelum rilis | [API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md), [API5](../07-owasp-api-security/API5-broken-function-level-authorization.md) |
| Kontrak sebagai inventaris | Setiap host, versi, dan operasi tercatat beserta pemiliknya | [API9](../07-owasp-api-security/API9-improper-inventory-management.md) |

Dokumentasi juga membantu konsumen API memakai API dengan benar. Konsumen yang tahu bahwa `429` disertai
`Retry-After`, misalnya, tidak akan mengirim ulang request secara agresif.

## OpenAPI Specification: versi dan aturan penomoran

OpenAPI Specification adalah standar untuk mendeskripsikan HTTP API dalam JSON atau YAML. Riwayat revisi
di Appendix A spesifikasinya mencatat:

| Versi | Tanggal | Catatan |
|---|---|---|
| 3.2.1 | 2026-09-10 | *Patch release* (versi terbaru saat verifikasi) |
| 3.2.0 | 2025-09-19 | Rilis 3.2.0 |
| 3.1.2 | 2025-09-19 | *Patch release* 3.1 |
| 3.1.1 | 2024-10-24 | *Patch release* 3.1 |
| 3.1.0 | 2021-02-15 | Rilis 3.1.0 |

Daftar versi resmi juga memuat seri 3.0 (3.0.0 sampai 3.0.4) dan 2.0. Pada dokumen 2.0, sebagian nama
berbeda: alur yang di 3.x bernama `clientCredentials` dan `authorizationCode` dahulu bernama `application`
dan `accessCode`.

Aturan penomorannya penting bagi alat (*tooling*): *"The patch version SHOULD NOT be considered by tooling,
making no distinction between `3.1.0` and `3.1.1` for example."* Versi patch hanya memperbaiki atau
memperjelas dokumen, bukan menambah fitur. Jadi dokumen berlabel `3.2.0` dan `3.2.1` diperlakukan sama
oleh alat. Lompatan dari 3.1 ke 3.2 menambah fitur baru.

## Anatomi dokumen OpenAPI

### Objek tingkat atas

*OpenAPI Object* adalah akar dokumen. Field tetapnya pada versi 3.2.1:

| Field | Isi | Catatan keamanan |
|---|---|---|
| `openapi` | Versi spesifikasi yang dipakai | — |
| `$self` | URI dokumen itu sendiri | — |
| `info` | Judul, versi API, kontak | Kontak pemilik membantu inventaris |
| `jsonSchemaDialect` | Dialek bawaan untuk Schema Object | — |
| `servers` | Daftar URL server | Jangan cantumkan host internal di dokumentasi publik ([API9](../07-owasp-api-security/API9-improper-inventory-management.md)) |
| `paths` | Path dan operasinya | Inti kontrak |
| `webhooks` | Request yang **dikirim** API ke pihak lain | Perlu tanda tangan dan validasi ([API10](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md)) |
| `components` | Skema, parameter, response, dan skema keamanan yang dapat dipakai ulang | — |
| `security` | Persyaratan keamanan bawaan untuk semua operasi | Nilai bawaan yang aman sangat penting |
| `tags` | Pengelompokan operasi | — |
| `externalDocs` | Tautan dokumentasi tambahan | — |

Spesifikasi menetapkan bahwa *"at least one of the `components`, `paths`, or `webhooks` fields MUST be
present."*

```mermaid
flowchart TD
  ROOT["OpenAPI Object"] --> INFO["info"]
  ROOT --> SERVERS["servers"]
  ROOT --> SEC["security (bawaan)"]
  ROOT --> PATHS["paths"]
  ROOT --> COMP["components"]
  PATHS --> PI["Path Item: /v1/loans/{loanId}"]
  PI --> OPG["Operation: get"]
  PI --> OPP["Operation: delete"]
  OPG --> PAR["parameters"]
  OPG --> RESP["responses"]
  OPG --> OSEC["security (menimpa bawaan)"]
  COMP --> SCH["schemas"]
  COMP --> SS["securitySchemes"]
  OSEC -.->|"merujuk nama"| SS
  RESP -.->|"$ref"| SCH
```

### Path Item dan Operation

*Path Item Object* mendeskripsikan satu path. Field operasinya mengikuti method HTTP: `get`, `put`,
`post`, `delete`, `options`, `head`, `patch`, `trace`, dan, sejak 3.2, `query`. Field `query`
mendeskripsikan method QUERY yang didefinisikan RFC 10008 (*The HTTP QUERY Method*, Standards Track, Juni
2026). Untuk method lain tersedia `additionalOperations`, yaitu peta dengan kunci berupa nama method
persis seperti yang dikirim dalam request.

*Operation Object* berisi `tags`, `summary`, `description`, `externalDocs`, `operationId`, `parameters`,
`requestBody`, `responses`, `callbacks`, `deprecated`, `security`, dan `servers`. Dua field yang sering
terlewat saat review:

- **`deprecated`**: *"Consumers SHOULD refrain from usage of the declared operation."* Penandaan ini
  melengkapi header `Deprecation` dan `Sunset` di level HTTP
  ([API9](../07-owasp-api-security/API9-improper-inventory-management.md)).
- **`servers`** di level operasi: memungkinkan satu operasi diarahkan ke host berbeda. Pastikan host itu
  tercatat di inventaris.

### Parameter

Lokasi parameter (`in`) yang sah pada 3.2.1 adalah `query`, `querystring`, `header`, `path`, dan
`cookie`. Nilai `querystring` baru di 3.2: parameter itu memperlakukan **seluruh** query string sebagai
satu nilai yang wajib dideskripsikan melalui field `content`. Parameter ini tidak boleh dipakai bersama
parameter `in: query` pada operasi yang sama.

## Skema keamanan dan persyaratan keamanan

### Security Scheme Object

Skema keamanan dideklarasikan di `components.securitySchemes`. Nilai `type` yang sah adalah `apiKey`,
`http`, `mutualTLS`, `oauth2`, dan `openIdConnect`.

| `type` | Field penting | Makna |
|---|---|---|
| `apiKey` | `name`, `in` (`query`, `header`, atau `cookie`) | Kunci dikirim di lokasi tertentu |
| `http` | `scheme` (skema autentikasi HTTP, RFC 9110 §16.4.1), `bearerFormat` | Misalnya `Bearer`; `bearerFormat` hanya *"A hint to the client"* |
| `mutualTLS` | — | Client membuktikan identitas dengan sertifikat TLS |
| `oauth2` | `flows`, `oauth2MetadataUrl` | Alur OAuth 2.0; `oauth2MetadataUrl` menunjuk metadata authorization server (RFC 8414) dan *"TLS is required"* |
| `openIdConnect` | `openIdConnectUrl` | Penemuan konfigurasi OpenID Connect |

Objek alur OAuth (*OAuth Flows Object*) mengenal `implicit`, `password`, `clientCredentials`,
`authorizationCode`, dan `deviceAuthorization`. Bahwa sebuah alur **dapat dideskripsikan** tidak
berarti alur itu dianjurkan. Bagian *Security Schemes* (6.3) spesifikasi menyatakan bahwa pencantuman
skema *"does not constitute an endorsement of their use, particularly for highly sensitive data or
operations."* Spesifikasi juga menyebut implicit flow *"is about to be deprecated by OAuth 2.0 Security
Best Current Practice"*. Praktik terbaik itu kini terbit sebagai RFC 9700 (Januari 2025), yang
menganjurkan agar implicit grant tidak dipakai dan melarang resource owner password credentials grant
(lihat [OAuth 2.0 dan OpenID Connect](../05-authentication/04-oauth2-dan-openid-connect.md)).

Pada 3.2.1, Security Scheme Object juga memiliki field `deprecated`: *"Consumers SHOULD refrain from usage
of the declared scheme."* Field ini berguna saat migrasi, misalnya dari API key ke OAuth.

> **Peringatan:** Pengenalan `apiKey` sebagai skema keamanan tidak mengubah pedoman OWASP bahwa API key
> mengautentikasi **aplikasi client**, bukan pengguna
> ([API2](../07-owasp-api-security/API2-broken-authentication.md)). Hindari juga `in: query` untuk
> kredensial, karena URL cenderung tercatat di log dan riwayat.

### Security Requirement: logika AND, OR, dan akses anonim

*Security Requirement Object* *"Lists the required security schemes to execute this operation."* Field
`security` (di tingkat atas maupun operasi) berisi **daftar** objek ini. Aturannya:

| Bentuk | Makna | Dasar |
|---|---|---|
| Beberapa objek dalam daftar | **ATAU**: cukup satu yang terpenuhi | *"only one of the entries in the list needs to be satisfied"* |
| Beberapa skema dalam satu objek | **DAN**: semuanya wajib terpenuhi | *"all schemes MUST be satisfied for a request to be authorized"* |
| Objek kosong `{}` | Akses **anonim** didukung | *"An empty Security Requirement Object (`{}`) indicates anonymous access is supported."* |
| `security` di operasi | Menimpa `security` tingkat atas | *"This definition overrides any declared top-level `security`."* |

Contoh potongan YAML berikut menunjukkan ketiganya:

```yaml
security:                       # bawaan: wajib OAuth
  - perpustakaanOAuth: []
paths:
  /v1/catalog/books:
    get:
      security:                 # ATAU: anonim, atau OAuth untuk hasil yang dipersonalisasi
        - {}
        - perpustakaanOAuth: [catalog:read]
  /v1/admin/branches/{branchId}/reports:
    get:
      security:                 # DAN: token OAuth dengan scope staf serta sertifikat client
        - perpustakaanOAuth: [staff:reports]
          stafMtls: []
```

Saat review, cari setiap `{}` dan tanyakan apakah akses anonim memang disengaja. Satu `{}` yang tertinggal
di daftar membuat seluruh persyaratan menjadi opsional.

## Contoh dokumen: operasi perpanjangan pinjaman

Potongan dokumen berikut mendeskripsikan endpoint perpanjangan dari
[artikel sebelumnya](01-prinsip-desain-api-aman.md). Perhatikan komentar `#` yang menandai keputusan
keamanan.

```yaml
openapi: 3.2.1
info:
  title: API Perpustakaan Nusantara
  version: 1.4.0
  contact:
    name: Tim Platform API
    email: platform-api@perpustakaan.example
servers:
  - url: https://api.perpustakaan.example        # hanya host produksi publik
security:
  - perpustakaanOAuth: []                          # bawaan aman: semua operasi wajib token
paths:
  /v1/loans/{loanId}/renewals:
    post:
      operationId: renewLoan
      summary: Memperpanjang pinjaman
      description: >
        Hanya pemilik pinjaman atau pustakawan di cabang yang sama yang boleh
        memperpanjang. Pinjaman yang tidak dapat diakses dijawab 404.
        Maksimal dua kali perpanjangan per pinjaman.
      security:
        - perpustakaanOAuth: [loan:renew]
      parameters:
        - name: loanId
          in: path
          required: true
          schema:
            type: string
            pattern: '^L-[0-9]{4}$'               # format dibatasi
        - name: Idempotency-Key
          in: header
          required: false
          schema:
            type: string
            maxLength: 64
      responses:
        '201':
          description: Perpanjangan dibuat
          headers:
            Location:
              schema: { type: string }
          content:
            application/json:
              schema: { $ref: '#/components/schemas/LoanRenewal' }
        '401': { $ref: '#/components/responses/Unauthorized' }
        '403': { $ref: '#/components/responses/Forbidden' }
        '404': { $ref: '#/components/responses/NotFound' }
        '409': { $ref: '#/components/responses/Conflict' }
        '429': { $ref: '#/components/responses/TooManyRequests' }
components:
  securitySchemes:
    perpustakaanOAuth:
      type: oauth2
      oauth2MetadataUrl: https://auth.perpustakaan.example/.well-known/oauth-authorization-server
      flows:
        authorizationCode:
          authorizationUrl: https://auth.perpustakaan.example/authorize
          tokenUrl: https://auth.perpustakaan.example/token
          scopes:
            catalog:read: Membaca katalog yang dipersonalisasi
            loan:renew: Memperpanjang pinjaman
            staff:reports: Membaca laporan cabang
  schemas:
    LoanRenewal:                                   # skema response, terpisah dari request
      type: object
      additionalProperties: false
      required: [id, loanId, newDueDate, renewalCount]
      properties:
        id: { type: string }
        loanId: { type: string }
        newDueDate: { type: string, format: date }  # dihitung server
        renewalCount: { type: integer, minimum: 1, maximum: 2 }
```

Beberapa hal yang patut diperhatikan:

- **Bawaan aman.** `security` tingkat atas mewajibkan token. Operasi baru yang lupa mencantumkan
  `security` tetap terlindungi oleh bawaan ini, bukan menjadi publik.
- **Request tanpa body.** Client tidak dapat mengirim `newDueDate` karena operasi ini memang tidak
  menerima body. Nilai turunan dihitung server.
- **Error terdokumentasi.** Konsumen tahu bahwa `404` dapat muncul walaupun pinjaman ada, dan `429`
  dapat muncul bila terlalu sering.
- **Aturan objek ditulis di `description`.** Bagian ini dibahas di bawah.

## readOnly dan writeOnly bukan kontrol keamanan

JSON Schema menyediakan kata kunci `readOnly` (hanya muncul di response) dan `writeOnly` (hanya dikirim di
request, misalnya kata sandi). Banyak orang mengira kata kunci ini mencegah client mengubah properti.
Spesifikasi OpenAPI 3.2.1 menegaskan sebaliknya: *"The `readOnly` and `writeOnly` keywords are
annotations, as JSON Schema is not aware of how the data it is validating is being used."* Pemilik resource
pun *"MAY either ignore a `readOnly` field or treat it as an error."* Perilaku `readOnly` di 3.2 juga
berbeda dari versi 3.0.

Konsekuensinya bagi [API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md):

| Pendekatan | Kekuatan |
|---|---|
| Satu skema `Member` untuk request dan response, dengan `readOnly: true` pada `role` | Lemah: hanya anotasi; server tetap harus menolak `role` di kodenya |
| Skema request terpisah (`UpdateProfileRequest`) yang tidak memuat `role`, dengan `additionalProperties: false` | Kuat: properti asing ditolak saat validasi, dan DTO di kode mengikuti skema yang sama |

Schema Object di OpenAPI 3.2 adalah *superset* dari JSON Schema Draft 2020-12. Dialek bawaannya
diidentifikasi dengan URI berbentuk `https://spec.openapis.org/oas/3.2/dialect/YYYY-MM-DD`.

## Hal yang tidak dapat diungkapkan kontrak

OpenAPI mendeskripsikan **bentuk** interaksi, bukan seluruh aturan keamanannya. Bagian *Security Schemes*
spesifikasi menyatakan bahwa dokumen OpenAPI *"describes the security schemes used to protect the resources
it defines"*. Kata kuncinya adalah *mendeskripsikan*, bukan *menegakkan*.

| Aturan | Dapat diungkapkan OpenAPI? | Di mana aturan itu harus ada |
|---|---|---|
| Operasi wajib token dengan scope `loan:renew` | Ya, melalui `security` | Juga ditegakkan oleh gateway dan layanan |
| Pinjaman hanya boleh diakses pemiliknya | Tidak, hanya sebagai teks `description` | Kebijakan otorisasi objek di layanan ([API1](../07-owasp-api-security/API1-broken-object-level-authorization.md)) |
| Properti `role` hanya boleh diubah admin | Sebagian, melalui skema terpisah per peran | Kebijakan properti di layanan ([API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md)) |
| Maksimal dua kali perpanjangan | Tidak, hanya sebagai teks | Aturan bisnis di layanan ([API6](../07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md)) |
| `pageSize` maksimal 50 | Ya, melalui `maximum` | Validasi input di layanan ([API4](../07-owasp-api-security/API4-unrestricted-resource-consumption.md)) |
| Batas laju 10 per jam | Tidak secara baku; dapat ditulis di `description` dan response `429` | Rate limiter di gateway |

Spesifikasi juga menyinggung dokumentasi itu sendiri. Bagian *Security Filtering* (6.4) menyebut bahwa,
walaupun bukan bagian spesifikasi, *"certain libraries MAY choose to allow access to parts of the
documentation based on some form of authentication/authorization."* Prinsip *open design* dari
[artikel sebelumnya](01-prinsip-desain-api-aman.md) tetap berlaku: keamanan API tidak boleh bergantung pada
dokumentasinya dirahasiakan. Membatasi dokumentasi internal tetap wajar untuk mengurangi informasi yang
tidak perlu, tetapi itu bukan kontrol akses.

## OpenAPI dalam siklus pengembangan

```mermaid
flowchart LR
  DES["Desain kontrak<br/>(design-first)"] --> REV["Review desain<br/>dan diff kontrak di PR"]
  REV --> IMP["Implementasi<br/>(DTO dari skema)"]
  IMP --> CT["Uji kontrak di CI<br/>(response sesuai skema)"]
  CT --> PUB["Publikasi dokumentasi<br/>yang dibangkitkan di CI/CD"]
  PUB --> INV["Inventaris<br/>(versi, host, pemilik)"]
  INV -->|"perubahan berikutnya"| DES
```

| Tahap | Praktik | Manfaat keamanan |
|---|---|---|
| Desain | Kontrak ditulis sebelum kode (*design-first*) | Keputusan keamanan dibahas sebelum ada kode |
| Review | *Diff* kontrak menjadi bagian *pull request* | Properti dan operasi baru terlihat oleh reviewer ([API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md)) |
| Implementasi | DTO dan validator dibangkitkan dari skema | Satu sumber kebenaran untuk aturan input |
| Uji | Response diuji terhadap skema di CI pada lingkungan sendiri | Kebocoran properti terdeteksi sebelum rilis |
| Publikasi | Dokumentasi dibangkitkan otomatis di CI/CD | Dokumentasi tidak tertinggal dari kode ([API9](../07-owasp-api-security/API9-improper-inventory-management.md)) |
| Operasi | Validasi skema di gateway sebagai lapisan tambahan | *Defense in depth*, bukan pengganti otorisasi |

## Membaca dokumentasi secara kritis

Saat membaca dokumentasi API, baik sebagai reviewer maupun konsumen, ajukan pertanyaan berikut untuk
setiap operasi:

| Pertanyaan | Hal yang dicari di dokumen |
|---|---|
| Siapa yang boleh memanggil? | `security` operasi; adakah `{}`? |
| Objek siapa yang boleh diakses? | Aturan kepemilikan di `description` |
| Properti apa yang boleh ditulis? | Skema request terpisah; `additionalProperties` |
| Seberapa besar input dan output? | `maxLength`, `maxItems`, `maximum` untuk pagination |
| Bagaimana kegagalan dilaporkan? | Response `4xx`/`5xx` terdokumentasi; format `application/problem+json` |
| Apakah operasi akan dihentikan? | `deprecated: true`, tautan migrasi |
| Host apa yang tercantum? | `servers` hanya berisi host yang memang publik |
| Apakah contoh memuat data asli? | `example`/`examples` harus fiktif, tanpa token atau data pribadi |

## Pertimbangan keamanan

- **Kontrak bukan penegak aturan.** Setiap aturan yang tertulis harus ditegakkan oleh kode dan diuji.
- **Bawaan yang aman.** Tetapkan `security` tingkat atas yang mewajibkan autentikasi; pengecualian
  ditulis eksplisit per operasi.
- **Contoh dan `servers` adalah data yang dipublikasikan.** Jangan menaruh token, data pribadi, atau host
  internal di dalamnya.
- **Webhook juga kontrak.** Dokumentasikan cara verifikasi tanda tangan dan format event
  ([API10](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md)).
- **Satu sumber kebenaran.** Dokumentasi yang ditulis tangan terpisah dari kode cenderung tertinggal.

## Kesalahan pemahaman umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "`readOnly: true` mencegah client mengubah properti." | `readOnly` hanyalah anotasi; server harus menolak properti itu sendiri. |
| "Operasi yang tidak ada di dokumentasi tidak dapat dipanggil." | Dokumentasi tidak membatasi apa pun; rute yang ada di server tetap dapat dipanggil. |
| "Dokumentasi harus dirahasiakan agar aman." | Keamanan tidak boleh bergantung pada kerahasiaan desain (*open design*). |
| "Alur OAuth yang ada di OpenAPI berarti dianjurkan." | Spesifikasi menyatakan pencantuman skema bukan rekomendasi; ikuti RFC 9700. |
| "Beberapa entri di `security` berarti semuanya wajib." | Beberapa entri berarti ATAU; beberapa skema dalam satu entri berarti DAN. |
| "OpenAPI 3.2.0 dan 3.2.1 berbeda fitur." | Versi patch tidak menambah fitur dan tidak dibedakan oleh alat. |

## Poin kunci

> **Poin kunci:**
> - OpenAPI Specification terbaru saat verifikasi adalah 3.2.1 (10 September 2026); versi patch tidak
>   menambah fitur.
> - Daftar `security` berarti ATAU, skema dalam satu objek berarti DAN, dan `{}` berarti akses anonim
>   didukung.
> - `readOnly` dan `writeOnly` hanyalah anotasi; gunakan skema request terpisah dan penegakan di server.
> - Otorisasi objek dan aturan bisnis tidak dapat diungkapkan sebagai aturan formal di OpenAPI; tulis di
>   `description` dan tegakkan di kode.
> - Bangkitkan dokumentasi di CI/CD dan jadikan *diff* kontrak bagian dari review.

## Pertanyaan evaluasi

1. Sebuah operasi memiliki `security: [{}, {perpustakaanOAuth: []}]`. Apa artinya, dan kapan desain ini
   wajar?
2. Apa beda `security: [{a: []}, {b: []}]` dan `security: [{a: [], b: []}]`?
3. Mengapa skema request terpisah lebih kuat daripada `readOnly: true` untuk mencegah
   [API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md)?
4. Sebutkan tiga aturan keamanan yang tidak dapat diungkapkan secara formal oleh OpenAPI, lalu jelaskan
   di mana aturan itu harus ditegakkan.
5. Dokumen OpenAPI publik memuat `servers` dengan `https://staging-api.perpustakaan.example`. Risiko apa
   yang muncul, dan kategori OWASP mana yang relevan?
6. Mengapa alat tidak membedakan dokumen berlabel `3.2.0` dan `3.2.1`?

## Referensi

- OpenAPI Specification v3.2.1 (10 September 2026): https://spec.openapis.org/oas/v3.2.1.html
- Daftar versi OpenAPI Specification: https://spec.openapis.org/oas/
- RFC 10008 — The HTTP QUERY Method (Juni 2026): https://www.rfc-editor.org/rfc/rfc10008.html
- RFC 9700 — Best Current Practice for OAuth 2.0 Security (Januari 2025): https://www.rfc-editor.org/rfc/rfc9700.html
- RFC 8414 — OAuth 2.0 Authorization Server Metadata: https://www.rfc-editor.org/rfc/rfc8414.html
- RFC 9110 — HTTP Semantics, §16.4.1 (Authentication Scheme Registry): https://www.rfc-editor.org/rfc/rfc9110.html#section-16.4.1
- OWASP API Security Top 10 2023 — API9:2023 Improper Inventory Management: https://owasp.org/API-Security/editions/2023/en/0xa9-improper-inventory-management/
- OWASP API Security Top 10 2023 — API3:2023 Broken Object Property Level Authorization: https://owasp.org/API-Security/editions/2023/en/0xa3-broken-object-property-level-authorization/

Terakhir diverifikasi: 2026-12-24.
