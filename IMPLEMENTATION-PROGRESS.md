# Implementation Progress — API Security & HTTP Reference Center

> Pelacak status pengembangan learning path **API Security** dan
> **HTTP Reference Center**. File ini diperbarui setiap kali sebuah
> modul berubah status, sehingga pekerjaan dapat dilanjutkan tanpa
> mengulang dari awal.
>
> Status yang dipakai: `TODO` · `IN PROGRESS` · `COMPLETED` ·
> `NEEDS VERIFICATION`.

Tanggal mulai: 2026-12-23 · Tanggal verifikasi sumber: 2026-12-23 dan 2026-12-24

---

## 1. Ringkasan fase

| Fase | Isi | Status |
|---|---|---|
| Phase 1 | Audit struktur website & dokumentasi yang ada | COMPLETED |
| Phase 2 | Riset & verifikasi referensi resmi | COMPLETED |
| Phase 3 | Penyusunan kurikulum (dokumen ini) | COMPLETED |
| Phase 4 | Materi fundamental API (Modul 01–04) | COMPLETED |
| Phase 5 | HTTP Reference Center | COMPLETED |
| Phase 6 | Authentication & Authorization (Modul 05–06) | COMPLETED |
| Phase 7 | OWASP API Security Top 10 2023 (Modul 07) | COMPLETED |
| Phase 8 | Modul 08–13: secure design, integrasi Web & Android + metadata keterkaitan, error handling, logging, studi kasus, evaluasi | COMPLETED |
| Phase 9 | Fitur interaktif (Explorer, kamus, kuis, glosarium) | COMPLETED |
| Phase 10 | Integrasi website (track, warna, navigasi, dashboard) | COMPLETED |
| Phase 11 | Content review & pengujian | COMPLETED (lihat bagian 8) |
| Phase 12 | Dokumentasi akhir & laporan | COMPLETED |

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
| `01-identifikasi-autentikasi-dan-sesi.md` | COMPLETED |
| `02-cookie-api-key-basic-bearer.md` | COMPLETED |
| `03-json-web-token.md` | COMPLETED |
| `04-oauth2-dan-openid-connect.md` | COMPLETED |
| `05-siklus-token-mfa-dan-identitas-perangkat.md` | COMPLETED |
| **06-authorization/** | |
| `01-model-otorisasi-rbac-abac.md` | COMPLETED |
| `02-otorisasi-sisi-server.md` | COMPLETED |
| **07-owasp-api-security/** | |
| `INDEX.md` | COMPLETED |
| `API1-broken-object-level-authorization.md` | COMPLETED |
| `API2-broken-authentication.md` | COMPLETED |
| `API3-broken-object-property-level-authorization.md` | COMPLETED |
| `API4-unrestricted-resource-consumption.md` | COMPLETED |
| `API5-broken-function-level-authorization.md` | COMPLETED |
| `API6-unrestricted-access-to-sensitive-business-flows.md` | COMPLETED |
| `API7-server-side-request-forgery.md` | COMPLETED |
| `API8-security-misconfiguration.md` | COMPLETED |
| `API9-improper-inventory-management.md` | COMPLETED |
| `API10-unsafe-consumption-of-apis.md` | COMPLETED |
| **08-secure-api-design/** | |
| `01-prinsip-desain-api-aman.md` | COMPLETED |
| `02-membaca-dokumentasi-api-dan-openapi.md` | COMPLETED |
| **09-web-android-integration/** | |
| `01-cross-platform-security-concepts.md` | COMPLETED |
| `02-peta-keterkaitan-web-android-api.md` | COMPLETED (frontmatter `crossLinks` untuk A01–A10 dan M01–M10) |
| **10-error-handling/** | |
| `01-desain-penanganan-error-api.md` | COMPLETED |
| **11-logging-monitoring/** | |
| `01-logging-dan-monitoring-api.md` | COMPLETED |
| **12-case-studies/** | |
| `01-studi-kasus-perpustakaan-digital.md` | COMPLETED |
| `02-studi-kasus-dompet-digital.md` | COMPLETED |
| **13-learning-evaluation/** | |
| `INDEX.md` | COMPLETED |
| `kuis-01` … `kuis-13` (13 file kuis, 106 soal: 8 per modul + 10 evaluasi akhir) | COMPLETED |

### 4.2 HTTP Reference Center (`http-reference/`)

| Bagian | File | Status |
|---|---|---|
| Pengantar | `INDEX.md` | COMPLETED |
| Pesan HTTP | `http-messages/INDEX.md`, `http-messages/galeri-contoh-pesan-http.md` | COMPLETED |
| Method | `http-methods/INDEX.md` | COMPLETED |
| Status code | `status-codes/INDEX.md`, 5 ikhtisar kelas, 33 status code, `perbandingan-status-code.md` | COMPLETED |
| Request headers | `request-headers/INDEX.md` + 12 header | COMPLETED |
| Response headers | `response-headers/INDEX.md` + 7 header | COMPLETED |
| Representation | `content-types/INDEX.md` + 3 header | COMPLETED |
| Caching | `caching-headers/INDEX.md` + 7 header | COMPLETED |
| Authentication | `authentication-headers/INDEX.md` + 2 header | COMPLETED |
| Security headers | `security-headers/INDEX.md` + 9 header | COMPLETED |
| CORS | `cors-headers/INDEX.md` + 8 header (+ 4 soal kuis) | COMPLETED |
| Glosarium | `glossary/INDEX.md` — 70 istilah, setiap istilah memiliki **Terkait** dan **Materi lengkap** | COMPLETED |

### 4.3 Website

| Pekerjaan | Status |
|---|---|
| Track `api` (oranye) & `http` (violet); "Umum" dipindah ke abu-abu | COMPLETED |
| Pengelompokan sidebar per sub-folder modul + urutan dari INDEX bertingkat | COMPLETED |
| Kode `API1:2023` dikenali sebagai kode modul | COMPLETED |
| Metadata keterkaitan lintas jalur (`related` / `crossLinks`) | COMPLETED |
| Blok ```` ```quiz ```` → kuis interaktif + progres LocalStorage | COMPLETED |
| HTTP Status Code Dictionary (`/http-reference/status-codes`) | COMPLETED |
| Header Dictionary (`/http-reference/headers`) | COMPLETED |
| HTTP Message Explorer (`/http-reference/explorer`) | COMPLETED |
| Glosarium interaktif (`/http-reference/glossary`) | COMPLETED |
| Hub kuis (`/api-security/quiz`) | COMPLETED |
| Dashboard, header, menu mobile | COMPLETED |
| Validasi data referensi di `npm run content:check` | COMPLETED |
| Glosarium: paragraf `**Materi lengkap:**` → tautan yang dapat diklik di glosarium interaktif | COMPLETED |
| Unit test & e2e diperbarui (`tests/api-http.test.ts`, skenario API/HTTP di `scripts/e2e.ts`) | COMPLETED |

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
`**Analogi:**`, `**Terkait:**` (daftar istilah dipisah koma; setiap nama harus sama dengan judul
H2 atau alias istilah lain), `**Materi lengkap:**` (tautan Markdown ke artikel atau halaman situs). Explorer memakai istilah
`Request line`, `Status line`, `HTTP method`, `Request target`, `HTTP version`,
`Status code`, `Reason phrase`, `Header field`, `Body`.

**Method** (`http-reference/http-methods/INDEX.md`): satu H2 per method (judul diawali nama
method), paragraf berlabel `**Definisi:**`, `**Safe:**`, `**Idempotent:**`, `**Cacheable:**`, dst.

**Galeri pesan** (`http-reference/http-messages/galeri-contoh-pesan-http.md`): satu H2 per
contoh, satu paragraf konteks, satu blok ```http.

**Kuis**: blok ```quiz berisi YAML (`id` unik, `type: single | truefalse | matching | http | case`).

## 6. Catatan untuk melanjutkan

- Seluruh file di bagian 4 sudah `COMPLETED`. Untuk menambah materi, ikuti bagian 5 dan
  panduan di `api-security/13-learning-evaluation/INDEX.md` (soal kuis) serta
  `api-security/09-web-android-integration/02-peta-keterkaitan-web-android-api.md` (metadata lintas jalur).
- Contoh fiktif yang dipakai lintas materi: platform **Perpustakaan
  Nusantara** (`api.perpustakaan.example`) dan dompet digital fiktif
  **DompetKu** (`api.dompetku.example`). Domain `.example` dicadangkan
  (RFC 2606) sehingga aman dipakai sebagai contoh.
- Setelah menambah file: jalankan `npm run content:check` di folder
  `website/` untuk memastikan tidak ada tautan rusak.

## 7. Item `NEEDS VERIFICATION`

Diperiksa ulang pada 2026-12-24 dari sumber primer. Status per klaim:

| Klaim | Lokasi | Status |
|---|---|---|
| URL Standard: origin skema `file:` diserahkan ke implementasi | `http-reference/cors-headers/INDEX.md` | COMPLETED — dikutip verbatim dari URL Standard §4.7 |
| RFC 8725 §3.10: `kid` divalidasi; `jku`/`x5u` tanpa allow-list dapat menimbulkan SSRF | `05-authentication/03-json-web-token.md` | COMPLETED — kalimat disesuaikan: RFC memakai "should ensure … validating and/or sanitizing" untuk `kid` dan SHOULD untuk allow-list URL |
| OWASP HTML5 Security Cheat Sheet: ID sesi tidak disimpan di Local Storage | `05-authentication/03-json-web-token.md`, `09-web-android-integration/01-…` | COMPLETED — verbatim |
| RFC 9470: challenge step-up memakai `401` | `05-authentication/05-…` | COMPLETED — contoh RFC (Figure 2 dan 3) memakai `HTTP/1.1 401 Unauthorized`; tidak ada kalimat normatif terpisah |
| Nilai bawaan `setAllowFileAccess` / `setAllowContentAccess` per versi | `09-web-android-integration/01-…` | COMPLETED — verbatim dari referensi `WebSettings` |
| RFC 9110: `402` *reserved*, `Allow` pada `405`, `WWW-Authenticate` pada `401`, `404` *heuristically cacheable*, `404` untuk menyembunyikan resource | Modul 04, 06, 10, 13 | COMPLETED — verbatim (§15.1, §15.5.2–§15.5.6) |
| RFC 6585 §4: `Retry-After` pada `429` bersifat MAY | Modul 04, 13 | COMPLETED — verbatim |
| `WebView.clearCache()` berlaku untuk semua WebView di aplikasi | `caching-headers/cache-control.md` | NEEDS VERIFICATION — teks rinci tidak terbaca verbatim; materi diubah menjadi *Catatan kejujuran* dan tidak lagi menyatakan cakupannya |
| Default Safe Browsing pada `WebSettings` | — | NEEDS VERIFICATION — sengaja tidak ditulis di materi |
| Detail publikasi Saltzer & Schroeder (jurnal, volume) | `08-secure-api-design/01-…` | NEEDS VERIFICATION — materi hanya menyebut judul, penulis, tahun |
| Nomor versi MASVS/MASTG; nilai default OkHttp | — | NEEDS VERIFICATION — sengaja tidak ditulis di materi |

Pemeriksaan tautan otomatis (2026-12-24): seluruh 343 URL unik di `api-security/` dan
`http-reference/` diperiksa dengan request GET. 339 menjawab `200`; empat sisanya bukan tautan yang dapat
dibuka (contoh loopback RFC 8252, potongan teks `https://`, dan dua pola URL bertanda `<Nama>` /
`YYYY-MM-DD`). Pemeriksaan ini membuktikan tautan dapat dibuka, bukan bahwa setiap kalimat sudah dibaca
ulang; klaim isi diverifikasi terpisah seperti tabel di atas.

## 8. Hasil validasi akhir (Phase 11) — 2026-12-24

Semua perintah dijalankan di folder `website/` pada Windows 11, Node.js, Microsoft Edge.

| Pemeriksaan | Perintah | Hasil |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | Lulus, 0 error |
| Lint | `npm run lint -- --max-warnings=0` | Lulus, 0 error, 0 warning |
| Unit test | `npm run test` | 5 file, 267 test lulus |
| Validasi konten | `npm run content:check` | 186 dokumen, 0 issue; 33 status code (registry 64), 48 header, 70 istilah, 9 method, 22 contoh pesan, 114 soal kuis |
| Build produksi | `npm run build` | Lulus; 206 halaman statis |
| End-to-end (Edge) | `npm run test:e2e` | 27/27 skenario lulus |
| Tautan eksternal | GET otomatis ke setiap URL unik | 339 dari 343 menjawab `200`; 4 sisanya bukan tautan yang dapat dibuka (lihat bagian 7) |
| Dokumentasi asli tidak berubah | `git status` pada `README.md`, `owasp-top10/`, `owasp-mobile-top10/`, `reports/`, dan file root lama | Tidak ada perubahan |

Catatan jalannya pengujian:

- Run e2e pertama menghasilkan 24/27 karena `net::ERR_NETWORK_IO_SUSPENDED` (jaringan browser
  ditangguhkan sistem operasi) dan dua *timeout* lanjutan. Run ulang tanpa perubahan kode lulus 27/27,
  begitu pula run pada build final.
- Uji yang ditambahkan: `website/tests/api-http.test.ts` (53 test: pemetaan jalur, validitas dan keunikan
  semua soal kuis, 13 file kuis dengan ID `api-mNN-qNN`, jenis soal, pembahasan setiap opsi, keterkaitan
  A01–A10 dan M01–M10 ke materi API/HTTP, relasi dua arah) dan tujuh skenario e2e baru (kamus status code,
  kamus header, Explorer, glosarium, persistensi kuis + hub, materi terkait lintas jalur, *overflow* halaman
  alat dan materi API/HTTP di lima lebar layar).
- Perbaikan selama validasi: test rendering kini menerima tautan ke rute halaman situs
  (`isSitePageLink`), dan `scripts/mark-progress.cjs` diberi pengecualian lint khusus `require()`.
