# Dokumentasi OWASP Top 10 (2025)

Catatan belajar pribadi tentang kelas-kelas kerentanan OWASP Top 10 —
definisi, arsitektur yang perlu dipetakan, fitur tempat biasanya
ditemukan, teknik deteksi/pembuktian, jebakan umum, dan studi kasus
nyata dari pengalaman pengujian.

> Dokumen murni untuk belajar/referensi pribadi — bukan panduan untuk
> melakukan aktivitas ilegal. Semua studi kasus berasal dari pengujian
> yang dilakukan dengan otorisasi (program bug bounty resmi / scope yang
> diizinkan).

## Struktur

- [`owasp-top10/INDEX.md`](owasp-top10/INDEX.md) — daftar 10 kelas OWASP
  Top 10 2021, link ke tiap pembahasan, dan pemetaan ke taksonomi kelas
  kerentanan yang lebih granular.
- `owasp-top10/A01-broken-access-control.md` — pembahasan tuntas
  Broken Access Control (8 sub-kategori: IDOR, BOLA, BFLA, horizontal
  privesc, vertical privesc, multitenant isolation, mass assignment,
  workflow authz bypass).
- `celah-kritis-dan-sinyal-arsitektur.md` — catatan lintas-kelas: ranking
  bahaya kerentanan secara umum, pendalaman BAC-multitenant-isolation,
  JWT key confusion, SSRF, dan peta sinyal teknologi/arsitektur →
  kelas kerentanan yang kemungkinan menyertainya.
- `peta-fitur-wajib-diuji.md` — peta 18 fitur aplikasi web yang wajib
  diuji, disusun per fitur (bukan per kelas kerentanan): kenapa fitur
  itu secara teknis rawan, kelas kerentanan yang relevan, dan apa yang
  spesifik dicek. Komplemen dari seri `owasp-top10/` — dipakai saat
  menyusuri menu/fitur target baru satu per satu.

## Status Pembahasan

| Kelas | Status |
|---|---|
| A01 — Broken Access Control | ✅ Tuntas |
| A02 — Cryptographic Failures | ✅ Tuntas |
| A03 — Injection | ✅ Tuntas |
| A04 — Insecure Design | ✅ Tuntas |
| A05 — Security Misconfiguration | ✅ Tuntas |
| A06 — Vulnerable and Outdated Components | ✅ Tuntas |
| A07 — Identification and Authentication Failures | ✅ Tuntas |
| A08 — Software and Data Integrity Failures | ✅ Tuntas |
| A09 — Security Logging and Monitoring Failures | ✅ Tuntas |
| A10 — Server-Side Request Forgery (SSRF) | ✅ Tuntas |

Seluruh 10 kelas OWASP Top 10 (2021) sudah dibahas tuntas per
2026-11-28.
