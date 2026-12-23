# Implementation Progress — API Security & HTTP Reference Center

> Pelacak status pengembangan learning path **API Security** dan
> **HTTP Reference Center**. File ini diperbarui setiap kali sebuah
> modul berubah status, sehingga pekerjaan dapat dilanjutkan tanpa
> mengulang dari awal.
>
> Status yang dipakai: `TODO` · `IN PROGRESS` · `COMPLETED` ·
> `NEEDS VERIFICATION`.

Tanggal mulai: 2026-12-23 · Tanggal verifikasi sumber: 2026-12-23

---

## 1. Ringkasan fase

| Fase | Isi | Status |
|---|---|---|
| Phase 1 | Audit struktur website & dokumentasi yang ada | COMPLETED |
| Phase 2 | Riset & verifikasi referensi resmi | COMPLETED |
| Phase 3 | Penyusunan kurikulum (dokumen ini) | COMPLETED |
| Phase 4 | Materi fundamental API (Modul 01–04) | COMPLETED |
| Phase 5 | HTTP Reference Center | IN PROGRESS |
| Phase 6 | Authentication & Authorization (Modul 05–06) | TODO |
| Phase 7 | OWASP API Security Top 10 2023 (Modul 07) | TODO |
| Phase 8 | Integrasi Web & Android (Modul 09) + metadata keterkaitan | TODO |
| Phase 9 | Fitur interaktif (Explorer, kamus, kuis, glosarium) | IN PROGRESS (kode selesai; menunggu konten & uji) |
| Phase 10 | Integrasi website (track, warna, navigasi, dashboard) | IN PROGRESS (kode selesai; menunggu uji) |
| Phase 11 | Content review & pengujian | TODO |
| Phase 12 | Dokumentasi akhir & laporan | TODO |

---

## 2. Hasil audit (Phase 1)

- Website: Next.js 16.5 (App Router) + React 19 + Tailwind CSS 4, di
  folder `website/`. Konten dibaca langsung dari file Markdown di root
  repo; tidak ada database.
- Jalur yang sudah ada: `owasp-top10/` → Web Security (biru),
  `owasp-mobile-top10/` → Android Security (hijau), file root → jalur
  sesuai `rootFileAssignments` di `website/src/config/site.ts`.
- Fitur yang sudah ada dan dipakai ulang: sidebar, TOC + scroll spy,
  reading time, prev/next, bookmark, catatan pribadi, progress
  (LocalStorage tervalidasi zod), pencarian Fuse.js, dark/light mode,
  Mermaid, callout, tautan antar-dokumen + backlinks, uji Vitest + e2e.
- Keterbatasan yang perlu diubah: tipe `TrackId` hanya `web | android |
  general`; navigasi hanya mengenal grup datar (tidak ada sub-folder
  modul); warna violet dipakai jalur "Umum" (bentrok dengan identitas
  HTTP Reference).

## 3. Hasil riset (Phase 2) — versi standar yang dipakai

| Standar | Versi / status saat verifikasi | Sumber |
|---|---|---|
| OWASP API Security Top 10 | **2023** (edisi terbaru; situs hanya memuat 2019 & 2023) | https://owasp.org/API-Security/ |
| OWASP Top 10 (Web) | **2025** terbaru; dokumentasi Web lama di repo memakai **2021** | https://owasp.org/www-project-top-ten/ |
| OWASP Mobile Top 10 | **2024** | https://owasp.org/www-project-mobile-top-10/ |
| OWASP ASVS | **5.0.0** (30 Mei 2025) | https://asvs.owasp.org/ |
| OWASP MASVS | Grup kontrol MASVS-STORAGE … MASVS-PRIVACY terverifikasi; **nomor versi belum terverifikasi** | https://mas.owasp.org/MASVS/ |
| RFC 9110 HTTP Semantics | Juni 2022, STD 97 | https://www.rfc-editor.org/rfc/rfc9110.html |
| RFC 9111 HTTP Caching | Juni 2022, STD 98 | https://www.rfc-editor.org/rfc/rfc9111.html |
| RFC 9457 Problem Details | Juli 2023, menggantikan RFC 7807 | https://www.rfc-editor.org/rfc/rfc9457.html |
| IANA HTTP Status Code Registry | Terakhir diperbarui 2026-12-08 | https://www.iana.org/assignments/http-status-codes/ |
| OpenAPI Specification | **3.2.1** (versi terbaru di spec.openapis.org) | https://spec.openapis.org/oas/latest.html |
| OAuth 2.0 Security BCP | RFC 9700 (Januari 2025) | https://www.rfc-editor.org/info/rfc9700 |
| OAuth 2.1 | Masih Internet-Draft (draft-18) | https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/ |
| Cookies | RFC 6265; 6265bis masih draft (RFC Editor queue) | https://datatracker.ietf.org/doc/draft-ietf-httpbis-rfc6265bis/ |
| TLS 1.3 | RFC 8446 kini digantikan RFC 9846 (Juli 2026) | https://www.rfc-editor.org/info/rfc9846 |
| CSP Level 3 | W3C Working Draft, 8 Desember 2026 | https://www.w3.org/TR/CSP3/ |
| Permissions Policy | W3C Working Draft, 22 Desember 2026 | https://www.w3.org/TR/permissions-policy-1/ |
| Fetch Metadata Request Headers | W3C Working Draft, 21 September 2026 | https://www.w3.org/TR/fetch-metadata/ |
| Referrer Policy | W3C Candidate Recommendation, 26 Januari 2017 | https://www.w3.org/TR/referrer-policy/ |
| COOP / COEP | HTML Living Standard §7.1.3 (`#cross-origin-opener-policies`) & §7.1.4 (`#coep`) | https://html.spec.whatwg.org/multipage/browsers.html |
| IANA HTTP Field Name Registry | Terakhir diperbarui 2026-12-17 | https://www.iana.org/assignments/http-fields/http-fields.xhtml |
| RFC 6648 (awalan X-) | BCP 178, Juni 2012 | https://www.rfc-editor.org/rfc/rfc6648.html |

Pola URL MDN yang terverifikasi: `/en-US/docs/Web/HTTP/Reference/Headers/<Nama>`,
`/Reference/Status/<kode>`, `/Reference/Methods/<METHOD>`, `/Guides/CORS`,
`/Guides/Caching`.

Item yang **belum dapat diverifikasi** pada sesi riset: nomor versi
MASVS/MASTG, nilai default OkHttp (halaman dokumentasi resmi mengembalikan
404). Materi tidak menyebut nilai spesifik untuk item tersebut.

---

## 4. Kurikulum & status file

### 4.1 Learning path API Security (`api-security/`)

| File | Status |
|---|---|
| `INDEX.md` | COMPLETED |
| `ROADMAP.md` | COMPLETED |
| `REFERENCES.md` | COMPLETED |
| **01-fundamentals/** | |
| `01-api-client-server-dan-resource.md` | COMPLETED |
| `02-dari-domain-ke-koneksi-aman.md` | COMPLETED |
| `03-komponen-infrastruktur-api.md` | COMPLETED |
| `04-siklus-request-response-dan-state.md` | COMPLETED |
| **02-api-architecture/** | |
| `01-rest-dan-restful.md` | COMPLETED |
| `02-graphql-soap-grpc.md` | COMPLETED |
| `03-websocket-webhook-sse.md` | COMPLETED |
| `04-monolith-microservices-dan-jenis-api.md` | COMPLETED |
| **03-http-request/** | |
| `01-anatomi-http-request.md` | COMPLETED |
| `02-http-methods-dan-sifatnya.md` | COMPLETED |
| `03-parameter-body-dan-content-negotiation.md` | COMPLETED |
| **04-http-response/** | |
| `01-anatomi-http-response.md` | COMPLETED |
| `02-redirect-caching-dan-pagination.md` | COMPLETED |
| `03-standard-error-response-rfc-9457.md` | COMPLETED |
| `04-galeri-response-per-kondisi.md` | COMPLETED |
| **05-authentication/** | |
| `01-identifikasi-autentikasi-dan-sesi.md` | TODO |
| `02-cookie-api-key-basic-bearer.md` | TODO |
| `03-json-web-token.md` | TODO |
| `04-oauth2-dan-openid-connect.md` | TODO |
| `05-siklus-token-mfa-dan-identitas-perangkat.md` | TODO |
| **06-authorization/** | |
| `01-model-otorisasi-rbac-abac.md` | TODO |
| `02-otorisasi-sisi-server.md` | TODO |
| **07-owasp-api-security/** | |
| `INDEX.md` | TODO |
| `API1-broken-object-level-authorization.md` | TODO |
| `API2-broken-authentication.md` | TODO |
| `API3-broken-object-property-level-authorization.md` | TODO |
| `API4-unrestricted-resource-consumption.md` | TODO |
| `API5-broken-function-level-authorization.md` | TODO |
| `API6-unrestricted-access-to-sensitive-business-flows.md` | TODO |
| `API7-server-side-request-forgery.md` | TODO |
| `API8-security-misconfiguration.md` | TODO |
| `API9-improper-inventory-management.md` | TODO |
| `API10-unsafe-consumption-of-apis.md` | TODO |
| **08-secure-api-design/** | |
| `01-prinsip-desain-api-aman.md` | TODO |
| `02-membaca-dokumentasi-api-dan-openapi.md` | TODO |
| **09-web-android-integration/** | |
| `01-cross-platform-security-concepts.md` | TODO |
| `02-peta-keterkaitan-web-android-api.md` | TODO |
| **10-error-handling/** | |
| `01-desain-penanganan-error-api.md` | TODO |
| **11-logging-monitoring/** | |
| `01-logging-dan-monitoring-api.md` | TODO |
| **12-case-studies/** | |
| `01-studi-kasus-perpustakaan-digital.md` | TODO |
| `02-studi-kasus-dompet-digital.md` | TODO |
| **13-learning-evaluation/** | |
| `INDEX.md` | TODO |
| `kuis-01` … `kuis-13` (13 file kuis) | TODO |

### 4.2 HTTP Reference Center (`http-reference/`)

| Bagian | File | Status |
|---|---|---|
| Pengantar | `INDEX.md` | COMPLETED |
| Pesan HTTP | `http-messages/INDEX.md`, `http-messages/galeri-contoh-pesan-http.md` | COMPLETED |
| Method | `http-methods/INDEX.md` | COMPLETED |
| Status code | `status-codes/INDEX.md`, 5 ikhtisar kelas, 33 status code, `perbandingan-status-code.md` | COMPLETED |
| Request headers | `request-headers/INDEX.md` + 12 header | TODO |
| Response headers | `response-headers/INDEX.md` + 7 header | TODO |
| Representation | `content-types/INDEX.md` + 3 header | TODO |
| Caching | `caching-headers/INDEX.md` + 7 header | TODO |
| Authentication | `authentication-headers/INDEX.md` + 2 header | TODO |
| Security headers | `security-headers/INDEX.md` + 9 header | TODO |
| CORS | `cors-headers/INDEX.md` + 8 header | TODO |
| Glosarium | `glossary/INDEX.md` | TODO |

### 4.3 Website

| Pekerjaan | Status |
|---|---|
| Track `api` (oranye) & `http` (violet); "Umum" dipindah ke abu-abu | COMPLETED |
| Pengelompokan sidebar per sub-folder modul + urutan dari INDEX bertingkat | COMPLETED |
| Kode `API1:2023` dikenali sebagai kode modul | COMPLETED |
| Metadata keterkaitan lintas jalur (`related` / `crossLinks`) | COMPLETED |
| Blok ```` ```quiz ```` → kuis interaktif + progres LocalStorage | COMPLETED |
| HTTP Status Code Dictionary (`/http-reference/status-codes`) | COMPLETED (perlu konten) |
| Header Dictionary (`/http-reference/headers`) | COMPLETED (perlu konten) |
| HTTP Message Explorer (`/http-reference/explorer`) | COMPLETED (perlu konten) |
| Glosarium interaktif (`/http-reference/glossary`) | COMPLETED (perlu konten) |
| Hub kuis (`/api-security/quiz`) | COMPLETED (perlu konten) |
| Dashboard, header, menu mobile | COMPLETED |
| Validasi data referensi di `npm run content:check` | COMPLETED |
| Unit test & e2e diperbarui | TODO |

---

## 5. Konvensi penulisan (wajib diikuti file baru)

**Artikel umum (API & HTTP).** H1 = judul. Bagian standar (H2): `Tujuan pembelajaran`,
`Prasyarat`, isi konsep → mekanisme internal → contoh → diagram, `Pertimbangan keamanan`,
`Kesalahan pemahaman umum`, `Poin kunci`, `Pertanyaan evaluasi`, `Referensi` (tautan +
"Terakhir diverifikasi: 2026-12-23"). Callout: blockquote yang diawali label tebal, mis.
`> **Analogi:** …`, `> **Batas cakupan:** …`, `> **Catatan:** …`. Frontmatter opsional:
`description`, `related: [path root-relatif]` (keterkaitan lintas jalur dua arah).

**Status code** (`http-reference/status-codes/<kode>-<nama>.md`) — frontmatter wajib:
`status` (angka), `name`, `description`, `analogy`, `client`, `compare: [{code, note}]`,
`spec: [{label, url}]`; isi memuat blok ```http pertama sebagai contoh response dan 12
poin (nama resmi … referensi RFC). Ikhtisar kelas memakai frontmatter `statusClass: "4xx"`
dan tabel berkolom pertama `Kode` (Kode | Nama | Spesifikasi | Ringkasan) → registry kamus.

**Header** (`http-reference/<kategori>/<nama-header>.md`) — frontmatter wajib: `header`,
`description`, `kinds` (request | response | representation | security | auth | caching |
cors | fetch-metadata), `example`, `relevance: {web, android, webview}` bernilai
`tinggi | sedang | rendah | tidak relevan`, `lifecycle` (standard | legacy | deprecated |
experimental), `spec: [{label, url}]`; isi memuat 20 poin (identitas dalam tabel + H2).

**Glosarium** (`http-reference/glossary/INDEX.md`): satu H2 per istilah; paragraf berlabel
`**Definisi:**` (wajib), `**Alias:**`, `**Fungsi:**`, `**Cara kerja:**`, `**Contoh:**`,
`**Analogi:**`, `**Terkait:**` (daftar istilah dipisah koma). Explorer memakai istilah
`Request line`, `Status line`, `HTTP method`, `Request target`, `HTTP version`,
`Status code`, `Reason phrase`, `Header field`, `Body`.

**Method** (`http-reference/http-methods/INDEX.md`): satu H2 per method (judul diawali nama
method), paragraf berlabel `**Definisi:**`, `**Safe:**`, `**Idempotent:**`, `**Cacheable:**`, dst.

**Galeri pesan** (`http-reference/http-messages/galeri-contoh-pesan-http.md`): satu H2 per
contoh, satu paragraf konteks, satu blok ```http.

**Kuis**: blok ```quiz berisi YAML (`id` unik, `type: single | truefalse | matching | http | case`).

## 6. Catatan untuk melanjutkan

- Baca bagian 4 untuk daftar file berikutnya yang masih `TODO`.
- Contoh fiktif yang dipakai lintas materi: platform **Perpustakaan
  Nusantara** (`api.perpustakaan.example`) dan dompet digital fiktif
  **DompetKu** (`api.dompetku.example`). Domain `.example` dicadangkan
  (RFC 2606) sehingga aman dipakai sebagai contoh.
- Setelah menambah file: jalankan `npm run content:check` di folder
  `website/` untuk memastikan tidak ada tautan rusak.
