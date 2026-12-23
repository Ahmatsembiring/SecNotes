# Laporan Inventarisasi Konten

> Dihasilkan otomatis oleh `website/scripts/content-report.ts` (`npm run content:report`) pada 2026-12-23.
> Jangan edit manual — jalankan ulang script setelah menambah/mengubah dokumen.

## 1. Ringkasan

| Metrik | Nilai |
|---|---|
| Total file Markdown (di luar `website/` & `reports/`) | **27** |
| Berhasil diproses & ditampilkan | **27** |
| Gagal diproses | 0 |
| Jalur **Web Application Security** | 13 dokumen (10 modul) |
| Jalur **Android & Mobile Application Security** | 13 dokumen (10 modul) |
| Jalur **Dokumentasi Umum** | 1 dokumen (0 modul) |
| Total kata | 51.873 |
| Tabel / code block / diagram Mermaid / gambar | 236 / 297 / 1 / 0 |
| Tautan internal (Markdown link) | 118 (ter-resolve: 118, rusak: 0) |
| Frontmatter | 0 dokumen memakai frontmatter (tidak wajib) |

## 2. Struktur folder aktual

```text
DOKUMENTASI-OWASP-WEB-TOP10-2025/
├── owasp-mobile-top10/
│   ├── INDEX.md
│   ├── M01-improper-credential-usage.md
│   ├── M02-inadequate-supply-chain-security.md
│   ├── M03-insecure-authentication-authorization.md
│   ├── M04-insufficient-input-output-validation.md
│   ├── M05-insecure-communication.md
│   ├── M06-inadequate-privacy-controls.md
│   ├── M07-insufficient-binary-protections.md
│   ├── M08-security-misconfiguration.md
│   ├── M09-insecure-data-storage.md
│   └── M10-insufficient-cryptography.md
├── owasp-top10/
│   ├── A01-broken-access-control.md
│   ├── A02-cryptographic-failures.md
│   ├── A03-injection.md
│   ├── A04-insecure-design.md
│   ├── A05-security-misconfiguration.md
│   ├── A06-vulnerable-components.md
│   ├── A07-auth-failures.md
│   ├── A08-integrity-failures.md
│   ├── A09-logging-monitoring.md
│   ├── A10-ssrf.md
│   └── INDEX.md
├── FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md
├── README.md
├── ROADMAP-SENIOR-MOBILE-PENTEST.md
├── celah-kritis-dan-sinyal-arsitektur.md
├── peta-fitur-wajib-diuji.md
├── website/  (kode website — dikecualikan dari konten)
└── reports/  (laporan ini — dikecualikan dari konten)
```

## 3. Hierarki navigasi & pemetaan file → URL

Urutan modul diambil dari urutan tautan di `INDEX.md` folder jalurnya; file root ditempatkan lewat `website/src/config/site.ts` (`rootFileAssignments`).

### Web Application Security — OWASP Top 10 (2021)

| # | Grup | File sumber | URL | Judul |
|---|---|---|---|---|
| 1 | Pengantar | `owasp-top10/INDEX.md` | `/docs/owasp-top10` | Catatan Belajar — OWASP Top 10 (per Kelas, 1 File per Kelas) |
| 2 | Modul | `owasp-top10/A01-broken-access-control.md` | `/docs/owasp-top10/a01-broken-access-control` | A01:2021 — Broken Access Control (BAC) |
| 3 | Modul | `owasp-top10/A02-cryptographic-failures.md` | `/docs/owasp-top10/a02-cryptographic-failures` | A02:2021 — Cryptographic Failures |
| 4 | Modul | `owasp-top10/A03-injection.md` | `/docs/owasp-top10/a03-injection` | A03:2021 — Injection |
| 5 | Modul | `owasp-top10/A04-insecure-design.md` | `/docs/owasp-top10/a04-insecure-design` | A04:2021 — Insecure Design |
| 6 | Modul | `owasp-top10/A05-security-misconfiguration.md` | `/docs/owasp-top10/a05-security-misconfiguration` | A05:2021 — Security Misconfiguration |
| 7 | Modul | `owasp-top10/A06-vulnerable-components.md` | `/docs/owasp-top10/a06-vulnerable-components` | A06:2021 — Vulnerable and Outdated Components |
| 8 | Modul | `owasp-top10/A07-auth-failures.md` | `/docs/owasp-top10/a07-auth-failures` | A07:2021 — Identification and Authentication Failures |
| 9 | Modul | `owasp-top10/A08-integrity-failures.md` | `/docs/owasp-top10/a08-integrity-failures` | A08:2021 — Software and Data Integrity Failures |
| 10 | Modul | `owasp-top10/A09-logging-monitoring.md` | `/docs/owasp-top10/a09-logging-monitoring` | A09:2021 — Security Logging and Monitoring Failures |
| 11 | Modul | `owasp-top10/A10-ssrf.md` | `/docs/owasp-top10/a10-ssrf` | A10:2021 — Server-Side Request Forgery (SSRF) |
| 12 | Dokumentasi Pendukung | `celah-kritis-dan-sinyal-arsitektur.md` | `/docs/celah-kritis-dan-sinyal-arsitektur` | Catatan Belajar: Celah Kritis & Sinyal Arsitektur |
| 13 | Dokumentasi Pendukung | `peta-fitur-wajib-diuji.md` | `/docs/peta-fitur-wajib-diuji` | Peta Fitur Wajib Diuji — Dari Sudut Pandang Fitur, Bukan Kelas Kerentanan |

### Android & Mobile Application Security — OWASP Mobile Top 10 (2024)

| # | Grup | File sumber | URL | Judul |
|---|---|---|---|---|
| 1 | Pengantar | `owasp-mobile-top10/INDEX.md` | `/docs/owasp-mobile-top10` | Catatan Belajar — OWASP Mobile Top 10 (2024), per Kelas, 1 File per Kelas |
| 2 | Roadmap | `ROADMAP-SENIOR-MOBILE-PENTEST.md` | `/docs/roadmap-senior-mobile-pentest` | Roadmap Belajar — Jadi Senior Mobile Penetration Tester (Fokus Mobile Banking) |
| 3 | Modul | `owasp-mobile-top10/M01-improper-credential-usage.md` | `/docs/owasp-mobile-top10/m01-improper-credential-usage` | M01:2024 — Improper Credential Usage |
| 4 | Modul | `owasp-mobile-top10/M02-inadequate-supply-chain-security.md` | `/docs/owasp-mobile-top10/m02-inadequate-supply-chain-security` | M02:2024 — Inadequate Supply Chain Security |
| 5 | Modul | `owasp-mobile-top10/M03-insecure-authentication-authorization.md` | `/docs/owasp-mobile-top10/m03-insecure-authentication-authorization` | M03:2024 — Insecure Authentication/Authorization |
| 6 | Modul | `owasp-mobile-top10/M04-insufficient-input-output-validation.md` | `/docs/owasp-mobile-top10/m04-insufficient-input-output-validation` | M04:2024 — Insufficient Input/Output Validation |
| 7 | Modul | `owasp-mobile-top10/M05-insecure-communication.md` | `/docs/owasp-mobile-top10/m05-insecure-communication` | M05:2024 — Insecure Communication |
| 8 | Modul | `owasp-mobile-top10/M06-inadequate-privacy-controls.md` | `/docs/owasp-mobile-top10/m06-inadequate-privacy-controls` | M06:2024 — Inadequate Privacy Controls |
| 9 | Modul | `owasp-mobile-top10/M07-insufficient-binary-protections.md` | `/docs/owasp-mobile-top10/m07-insufficient-binary-protections` | M07:2024 — Insufficient Binary Protections |
| 10 | Modul | `owasp-mobile-top10/M08-security-misconfiguration.md` | `/docs/owasp-mobile-top10/m08-security-misconfiguration` | M08:2024 — Security Misconfiguration |
| 11 | Modul | `owasp-mobile-top10/M09-insecure-data-storage.md` | `/docs/owasp-mobile-top10/m09-insecure-data-storage` | M09:2024 — Insecure Data Storage |
| 12 | Modul | `owasp-mobile-top10/M10-insufficient-cryptography.md` | `/docs/owasp-mobile-top10/m10-insufficient-cryptography` | M10:2024 — Insufficient Cryptography |
| 13 | Dokumentasi Pendukung | `FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md` | `/docs/fitur-api-wajib-diuji-mobile-banking` | Peta Fitur & API Wajib Diuji — Mobile Banking |

### Dokumentasi Umum

| # | Grup | File sumber | URL | Judul |
|---|---|---|---|---|
| 1 | Pengantar | `README.md` | `/docs/readme` | Dokumentasi OWASP Top 10 — Web & Mobile (2025) |

Halaman lain: `/` (dashboard), `/web-security`, `/android-security`, `/general`, `/search`, `/bookmarks`, `/progress`, `/notes`, `/search-index.json` (indeks pencarian statis).

## 4. Statistik per dokumen

| File | Baris | Kata | Baca | H1 | H2 | H3 | H4 | H5 | H6 | Tabel | Code | Diagram | Gambar |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `README.md` | 170 | 779 | 4m | 1 | 3 | 10 | 0 | 0 | 0 | 2 | 6 | 0 | 0 |
| `owasp-mobile-top10/INDEX.md` | 66 | 417 | 3m | 1 | 3 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| `owasp-top10/INDEX.md` | 43 | 262 | 2m | 1 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| `ROADMAP-SENIOR-MOBILE-PENTEST.md` | 235 | 1794 | 9m | 1 | 11 | 0 | 0 | 0 | 0 | 9 | 0 | 1 | 0 |
| `owasp-mobile-top10/M01-improper-credential-usage.md` | 300 | 1454 | 6m | 1 | 6 | 16 | 0 | 0 | 0 | 3 | 14 | 0 | 0 |
| `owasp-top10/A01-broken-access-control.md` | 307 | 3476 | 18m | 1 | 9 | 21 | 0 | 0 | 0 | 26 | 0 | 0 | 0 |
| `owasp-mobile-top10/M02-inadequate-supply-chain-security.md` | 248 | 1211 | 6m | 1 | 6 | 16 | 0 | 0 | 0 | 3 | 13 | 0 | 0 |
| `owasp-top10/A02-cryptographic-failures.md` | 467 | 2839 | 13m | 7 | 28 | 1 | 0 | 0 | 0 | 17 | 15 | 0 | 0 |
| `owasp-mobile-top10/M03-insecure-authentication-authorization.md` | 290 | 1400 | 6m | 1 | 6 | 15 | 0 | 0 | 0 | 3 | 14 | 0 | 0 |
| `owasp-top10/A03-injection.md` | 1006 | 4991 | 22m | 6 | 24 | 21 | 0 | 0 | 0 | 15 | 58 | 0 | 0 |
| `owasp-mobile-top10/M04-insufficient-input-output-validation.md` | 310 | 1388 | 6m | 1 | 6 | 16 | 0 | 0 | 0 | 3 | 19 | 0 | 0 |
| `owasp-top10/A04-insecure-design.md` | 301 | 2401 | 12m | 4 | 16 | 2 | 0 | 0 | 0 | 11 | 5 | 0 | 0 |
| `owasp-mobile-top10/M05-insecure-communication.md` | 257 | 1130 | 5m | 1 | 6 | 15 | 0 | 0 | 0 | 3 | 14 | 0 | 0 |
| `owasp-top10/A05-security-misconfiguration.md` | 493 | 2926 | 14m | 6 | 24 | 1 | 0 | 0 | 0 | 13 | 18 | 0 | 0 |
| `owasp-mobile-top10/M06-inadequate-privacy-controls.md` | 260 | 1212 | 5m | 1 | 6 | 16 | 0 | 0 | 0 | 3 | 13 | 0 | 0 |
| `owasp-top10/A06-vulnerable-components.md` | 208 | 1710 | 8m | 3 | 12 | 0 | 0 | 0 | 0 | 7 | 6 | 0 | 0 |
| `owasp-mobile-top10/M07-insufficient-binary-protections.md` | 261 | 1198 | 5m | 1 | 6 | 16 | 0 | 0 | 0 | 3 | 14 | 0 | 0 |
| `owasp-top10/A07-auth-failures.md` | 494 | 3238 | 15m | 6 | 26 | 0 | 0 | 0 | 0 | 16 | 16 | 0 | 0 |
| `owasp-mobile-top10/M08-security-misconfiguration.md` | 256 | 1150 | 5m | 1 | 6 | 18 | 0 | 0 | 0 | 3 | 17 | 0 | 0 |
| `owasp-top10/A08-integrity-failures.md` | 308 | 1892 | 9m | 5 | 13 | 1 | 0 | 0 | 0 | 9 | 13 | 0 | 0 |
| `owasp-mobile-top10/M09-insecure-data-storage.md` | 253 | 1214 | 5m | 1 | 6 | 15 | 0 | 0 | 0 | 4 | 15 | 0 | 0 |
| `owasp-top10/A09-logging-monitoring.md` | 291 | 2117 | 10m | 5 | 15 | 0 | 0 | 0 | 0 | 10 | 10 | 0 | 0 |
| `owasp-mobile-top10/M10-insufficient-cryptography.md` | 265 | 1342 | 6m | 1 | 6 | 18 | 0 | 0 | 0 | 4 | 15 | 0 | 0 |
| `owasp-top10/A10-ssrf.md` | 350 | 3310 | 17m | 1 | 11 | 18 | 0 | 0 | 0 | 18 | 2 | 0 | 0 |
| `FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md` | 191 | 2050 | 11m | 1 | 12 | 0 | 0 | 0 | 0 | 10 | 0 | 0 | 0 |
| `celah-kritis-dan-sinyal-arsitektur.md` | 245 | 2725 | 14m | 1 | 7 | 17 | 0 | 0 | 0 | 20 | 0 | 0 | 0 |
| `peta-fitur-wajib-diuji.md` | 216 | 2247 | 12m | 1 | 21 | 0 | 0 | 0 | 0 | 19 | 0 | 0 | 0 |

Bahasa code block: `bash` 95, `kotlin` 50, `javascript` 34, `xml` 23, `http` 18, `(tanpa bahasa)` 15, `python` 13, `java` 10, `php` 8, `sql` 7, `groovy` 5, `yaml` 5, `json` 5, `html` 4, `csharp` 2, `swift` 2, `mermaid` 1, `nginx` 1.

## 5. Hubungan antardokumen

| Dokumen | Tautan keluar (ter-resolve) | Dirujuk oleh |
|---|---:|---|
| `README.md` | 4 | `owasp-mobile-top10/INDEX.md` |
| `owasp-mobile-top10/INDEX.md` | 11 | `FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md`, `README.md`, `ROADMAP-SENIOR-MOBILE-PENTEST.md` |
| `owasp-top10/INDEX.md` | 10 | `README.md` |
| `ROADMAP-SENIOR-MOBILE-PENTEST.md` | 10 | `FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md`, `README.md` |
| `owasp-mobile-top10/M01-improper-credential-usage.md` | 2 | `FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md`, `owasp-mobile-top10/INDEX.md`, `owasp-mobile-top10/M03-insecure-authentication-authorization.md`, `owasp-mobile-top10/M05-insecure-communication.md`, `owasp-mobile-top10/M09-insecure-data-storage.md`, `owasp-mobile-top10/M10-insufficient-cryptography.md`, `ROADMAP-SENIOR-MOBILE-PENTEST.md` |
| `owasp-top10/A01-broken-access-control.md` | 0 | `owasp-top10/INDEX.md` |
| `owasp-mobile-top10/M02-inadequate-supply-chain-security.md` | 3 | `FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md`, `owasp-mobile-top10/INDEX.md`, `owasp-mobile-top10/M06-inadequate-privacy-controls.md`, `ROADMAP-SENIOR-MOBILE-PENTEST.md` |
| `owasp-top10/A02-cryptographic-failures.md` | 0 | `owasp-top10/INDEX.md` |
| `owasp-mobile-top10/M03-insecure-authentication-authorization.md` | 2 | `FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md`, `owasp-mobile-top10/INDEX.md`, `owasp-mobile-top10/M04-insufficient-input-output-validation.md`, `owasp-mobile-top10/M07-insufficient-binary-protections.md`, `ROADMAP-SENIOR-MOBILE-PENTEST.md` |
| `owasp-top10/A03-injection.md` | 0 | `owasp-top10/INDEX.md` |
| `owasp-mobile-top10/M04-insufficient-input-output-validation.md` | 1 | `FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md`, `owasp-mobile-top10/INDEX.md`, `owasp-mobile-top10/M03-insecure-authentication-authorization.md`, `owasp-mobile-top10/M08-security-misconfiguration.md`, `ROADMAP-SENIOR-MOBILE-PENTEST.md` |
| `owasp-top10/A04-insecure-design.md` | 0 | `owasp-top10/INDEX.md` |
| `owasp-mobile-top10/M05-insecure-communication.md` | 2 | `FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md`, `owasp-mobile-top10/INDEX.md`, `owasp-mobile-top10/M01-improper-credential-usage.md`, `owasp-mobile-top10/M07-insufficient-binary-protections.md`, `ROADMAP-SENIOR-MOBILE-PENTEST.md` |
| `owasp-top10/A05-security-misconfiguration.md` | 0 | `owasp-top10/INDEX.md` |
| `owasp-mobile-top10/M06-inadequate-privacy-controls.md` | 2 | `FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md`, `owasp-mobile-top10/INDEX.md`, `owasp-mobile-top10/M02-inadequate-supply-chain-security.md` |
| `owasp-top10/A06-vulnerable-components.md` | 0 | `owasp-top10/INDEX.md` |
| `owasp-mobile-top10/M07-insufficient-binary-protections.md` | 2 | `owasp-mobile-top10/INDEX.md`, `owasp-mobile-top10/M02-inadequate-supply-chain-security.md`, `owasp-mobile-top10/M05-insecure-communication.md`, `ROADMAP-SENIOR-MOBILE-PENTEST.md` |
| `owasp-top10/A07-auth-failures.md` | 0 | `owasp-top10/INDEX.md` |
| `owasp-mobile-top10/M08-security-misconfiguration.md` | 2 | `FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md`, `owasp-mobile-top10/INDEX.md`, `owasp-mobile-top10/M09-insecure-data-storage.md`, `ROADMAP-SENIOR-MOBILE-PENTEST.md` |
| `owasp-top10/A08-integrity-failures.md` | 0 | `owasp-top10/INDEX.md` |
| `owasp-mobile-top10/M09-insecure-data-storage.md` | 3 | `FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md`, `owasp-mobile-top10/INDEX.md`, `owasp-mobile-top10/M01-improper-credential-usage.md`, `owasp-mobile-top10/M02-inadequate-supply-chain-security.md`, `owasp-mobile-top10/M06-inadequate-privacy-controls.md`, `owasp-mobile-top10/M08-security-misconfiguration.md`, `owasp-mobile-top10/M10-insufficient-cryptography.md`, `ROADMAP-SENIOR-MOBILE-PENTEST.md` |
| `owasp-top10/A09-logging-monitoring.md` | 0 | `owasp-top10/INDEX.md` |
| `owasp-mobile-top10/M10-insufficient-cryptography.md` | 2 | `FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md`, `owasp-mobile-top10/INDEX.md`, `owasp-mobile-top10/M09-insecure-data-storage.md`, `ROADMAP-SENIOR-MOBILE-PENTEST.md` |
| `owasp-top10/A10-ssrf.md` | 0 | `owasp-top10/INDEX.md` |
| `FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md` | 11 | `README.md` |
| `celah-kritis-dan-sinyal-arsitektur.md` | 0 | — |
| `peta-fitur-wajib-diuji.md` | 0 | — |

## 6. Temuan & permasalahan

### 6.1 Issue dari content engine

- Tidak ada: tidak ada tautan internal rusak, slug/ID duplikat, gambar hilang, atau file gagal diproses.

### 6.2 Dokumen yang tidak dirujuk dokumen lain

Dokumen berikut tetap tampil di navigasi website (otomatis), tetapi tidak ditautkan dari README/INDEX/dokumen lain di sumber:

- `celah-kritis-dan-sinyal-arsitektur.md`
- `peta-fitur-wajib-diuji.md`

### 6.3 Referensi file `.md` di dalam inline code yang tidak ada di repositori

Teks seperti `` `AGENTS.md` `` merujuk file di repositori lain. Website menampilkannya apa adanya (tidak dijadikan tautan). Referensi yang **ada** di repo (mis. `` `_catatan-belajar/owasp-top10/A01-….md` ``) otomatis dijadikan tautan.

| Referensi | Muncul di |
|---|---|
| `AGENTS.md` | `celah-kritis-dan-sinyal-arsitektur.md`, `FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md`, `owasp-mobile-top10/M03-insecure-authentication-authorization.md`, `owasp-mobile-top10/M04-insufficient-input-output-validation.md`, `owasp-top10/A01-broken-access-control.md`, `owasp-top10/A02-cryptographic-failures.md`, `owasp-top10/A03-injection.md`, `owasp-top10/A04-insecure-design.md`, `owasp-top10/A05-security-misconfiguration.md`, `owasp-top10/A06-vulnerable-components.md`, `owasp-top10/A07-auth-failures.md`, `owasp-top10/A08-integrity-failures.md`, `owasp-top10/A09-logging-monitoring.md`, `owasp-top10/A10-ssrf.md`, `owasp-top10/INDEX.md`, `peta-fitur-wajib-diuji.md`, `ROADMAP-SENIOR-MOBILE-PENTEST.md` |
| `_playbooks/auth-bypass.md` | `celah-kritis-dan-sinyal-arsitektur.md` |
| `_playbooks/sso-saml-jwt.md` | `celah-kritis-dan-sinyal-arsitektur.md`, `owasp-top10/A07-auth-failures.md`, `owasp-top10/A08-integrity-failures.md` |
| `_playbooks/ssrf-csrf-xss-cors.md` | `celah-kritis-dan-sinyal-arsitektur.md`, `owasp-top10/A10-ssrf.md` |
| `_playbooks/rce.md` | `celah-kritis-dan-sinyal-arsitektur.md`, `owasp-top10/A03-injection.md`, `owasp-top10/A06-vulnerable-components.md`, `owasp-top10/A08-integrity-failures.md` |
| `TRACKING-MATRIX.md` | `owasp-top10/A01-broken-access-control.md` |
| `_playbooks/info-disclosure-transport.md` | `owasp-top10/A02-cryptographic-failures.md`, `owasp-top10/A05-security-misconfiguration.md` |
| `reports/hr.prosus.com-02-insecure-session-cookie.md` | `owasp-top10/A02-cryptographic-failures.md` |
| `launchdarkly/findings/2026-11-15-approval-selfapprove-service-token.md` | `owasp-top10/A04-insecure-design.md` |
| `reports/vtcprodapi.maf.ae-01-wcf-debug-stacktrace-exposure.md` | `owasp-top10/A05-security-misconfiguration.md` |
| `reports/newus.id/LAPORAN-FINAL-newus.id.md` | `owasp-top10/A05-security-misconfiguration.md` |
| `newus-id/TRACKING-MATRIX.md` | `owasp-top10/A05-security-misconfiguration.md` |
| `/CHANGELOG.md` | `owasp-top10/A06-vulnerable-components.md` |
| `/README.md` | `owasp-top10/A06-vulnerable-components.md` |
| `reports/itera-labif-2026-09-29.md` | `owasp-top10/A06-vulnerable-components.md` |
| `telenor-ywh/findings/F-01-hardcoded-apiclient-credential.md` | `owasp-top10/A07-auth-failures.md` |
| `maf-fashion/TRACKING-MATRIX.md` | `owasp-top10/A07-auth-failures.md` |
| `maf-fashion/findings/oauth-code-leak-thirdparty-ads.md` | `owasp-top10/A07-auth-failures.md` |
| `excentia/findings/ssrf-filter-bypass-localhost.md` | `owasp-top10/A10-ssrf.md` |
| `owasp-top10/A0X-*.md` | `peta-fitur-wajib-diuji.md` |

### 6.4 Struktur heading

Dokumen dengan lebih dari satu H1 (dipecah per **BAGIAN**). Website menampilkan H1 pertama sebagai judul halaman, H1 berikutnya sebagai pemisah bagian, dan memasukkannya ke Table of Contents:

- `owasp-top10/A02-cryptographic-failures.md` — 7 H1
- `owasp-top10/A03-injection.md` — 6 H1
- `owasp-top10/A04-insecure-design.md` — 4 H1
- `owasp-top10/A05-security-misconfiguration.md` — 6 H1
- `owasp-top10/A06-vulnerable-components.md` — 3 H1
- `owasp-top10/A07-auth-failures.md` — 6 H1
- `owasp-top10/A08-integrity-failures.md` — 5 H1
- `owasp-top10/A09-logging-monitoring.md` — 5 H1

Lompatan level heading (mis. H2 langsung ke H4):

- Tidak ada.

Judul heading duplikat di dalam satu dokumen (anchor tetap unik: sufiks `-1`, `-2`, … otomatis):

- `README.md`: Web — OWASP Top 10 (2021) (2×); Mobile — OWASP Mobile Top 10 (2024) (2×)
- `owasp-top10/A02-cryptographic-failures.md`: 1. Mekanisme & Root Cause (6×); 2. Pemetaan Target (6×); 5. Remediasi (2×); 3. Metodologi (5×); 4. Remediasi (4×)
- `owasp-top10/A03-injection.md`: 1. Mekanisme & Akar Masalah (Root Cause) (2×); 2. Pemetaan Target: Fitur & Endpoint yang Wajib Diincar (2×); 3. Metodologi & Teknik Eksploitasi (3×); 5. Remediasi & Mitigasi Teknis (2×); 1. Mekanisme & Akar Masalah (2×); 2. Pemetaan Target (2×); Indikator di Recon (2×); 4. Studi Kasus & PoC (Ilustratif) (2×); 5. Remediasi (2×)
- `owasp-top10/A04-insecure-design.md`: 1. Mekanisme & Root Cause (3×); 2. Pemetaan Target (2×); 3. Metodologi & Eksploitasi (3×); 5. Remediasi (2×)
- `owasp-top10/A05-security-misconfiguration.md`: 1. Mekanisme & Root Cause (5×); 2. Pemetaan Target (4×); 3. Metodologi & Eksploitasi (3×); 5. Remediasi (4×)
- `owasp-top10/A06-vulnerable-components.md`: 1. Mekanisme & Root Cause (2×); 2. Pemetaan Target (2×); 3. Metodologi & Eksploitasi (2×); 5. Remediasi (2×)
- `owasp-top10/A07-auth-failures.md`: 1. Mekanisme & Root Cause (5×); 2. Pemetaan Target (4×); 3. Metodologi & Eksploitasi (5×); 5. Remediasi (4×)
- `owasp-top10/A08-integrity-failures.md`: 1. Mekanisme & Root Cause (3×); 2. Pemetaan Target (2×)
- `owasp-top10/A09-logging-monitoring.md`: 1. Mekanisme & Root Cause (3×)

### 6.5 Judul dokumen duplikat

- Tidak ada judul dokumen yang sama persis.

### 6.6 Versi standar yang tercantum

| Dokumen | Tahun di judul |
|---|---|
| `README.md` | 2025 |
| `owasp-mobile-top10/INDEX.md` | 2024 |
| `owasp-mobile-top10/M01-improper-credential-usage.md` | 2024 |
| `owasp-top10/A01-broken-access-control.md` | 2021 |
| `owasp-mobile-top10/M02-inadequate-supply-chain-security.md` | 2024 |
| `owasp-top10/A02-cryptographic-failures.md` | 2021 |
| `owasp-mobile-top10/M03-insecure-authentication-authorization.md` | 2024 |
| `owasp-top10/A03-injection.md` | 2021 |
| `owasp-mobile-top10/M04-insufficient-input-output-validation.md` | 2024 |
| `owasp-top10/A04-insecure-design.md` | 2021 |
| `owasp-mobile-top10/M05-insecure-communication.md` | 2024 |
| `owasp-top10/A05-security-misconfiguration.md` | 2021 |
| `owasp-mobile-top10/M06-inadequate-privacy-controls.md` | 2024 |
| `owasp-top10/A06-vulnerable-components.md` | 2021 |
| `owasp-mobile-top10/M07-insufficient-binary-protections.md` | 2024 |
| `owasp-top10/A07-auth-failures.md` | 2021 |
| `owasp-mobile-top10/M08-security-misconfiguration.md` | 2024 |
| `owasp-top10/A08-integrity-failures.md` | 2021 |
| `owasp-mobile-top10/M09-insecure-data-storage.md` | 2024 |
| `owasp-top10/A09-logging-monitoring.md` | 2021 |
| `owasp-mobile-top10/M10-insufficient-cryptography.md` | 2024 |
| `owasp-top10/A10-ssrf.md` | 2021 |

Catatan: judul `README.md` menyebut **(2025)**, sedangkan isi kelas web memakai **OWASP Top 10 2021** dan mobile **OWASP Mobile Top 10 2024**. Website menampilkan setiap versi apa adanya dari sumber (badge “Edisi 2021/2024” diambil dari judul A0X:2021 / M0X:2024) dan tidak mengubah teks asli.

### 6.7 Format Markdown lain

- Code block tanpa label bahasa: `owasp-top10/A02-cryptographic-failures.md` (1), `owasp-top10/A03-injection.md` (4), `owasp-top10/A05-security-misconfiguration.md` (2), `owasp-mobile-top10/M06-inadequate-privacy-controls.md` (1), `owasp-top10/A07-auth-failures.md` (1), `owasp-top10/A09-logging-monitoring.md` (3), `owasp-mobile-top10/M10-insufficient-cryptography.md` (1), `owasp-top10/A10-ssrf.md` (2) — ditampilkan sebagai teks biasa.
- Tidak ada HTML mentah di luar code block, footnote, gambar, maupun frontmatter di sumber saat ini (semuanya tetap didukung renderer).
- Penanda callout di sumber: blockquote yang diawali label tebal (`**Catatan kejujuran**`). GFM alert (`> [!NOTE]`) didukung tetapi belum dipakai.
- Bagian “Struktur” di `README.md` baru mendaftarkan A01 secara eksplisit untuk seri web (A02–A10 tidak dicantumkan satu per satu); navigasi website tetap lengkap karena dibuat otomatis dari folder & INDEX.md.
