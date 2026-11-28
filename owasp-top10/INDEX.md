# Catatan Belajar — OWASP Top 10 (per Kelas, 1 File per Kelas)

> Indeks pembahasan tuntas tiap kelas OWASP Top 10. Setiap file berisi:
> definisi, arsitektur yang perlu dipetakan, fitur tempat biasanya
> ditemukan, teknik deteksi/pembuktian, dan studi kasus nyata dari target
> internal kita. Murni belajar — bukan playbook eksekusi (itu tetap di
> `AGENTS.md` + `_playbooks/`).

| # | Kelas OWASP Top 10 (2021) | File | Status |
|---|---|---|---|
| A01 | Broken Access Control | [A01-broken-access-control.md](A01-broken-access-control.md) | ✅ Tuntas |
| A02 | Cryptographic Failures | [A02-cryptographic-failures.md](A02-cryptographic-failures.md) | ✅ Tuntas |
| A03 | Injection (SQLi, SSTI, Command Injection, dll) | [A03-injection.md](A03-injection.md) | ✅ Tuntas |
| A04 | Insecure Design | [A04-insecure-design.md](A04-insecure-design.md) | ✅ Tuntas |
| A05 | Security Misconfiguration | [A05-security-misconfiguration.md](A05-security-misconfiguration.md) | ✅ Tuntas |
| A06 | Vulnerable and Outdated Components | [A06-vulnerable-components.md](A06-vulnerable-components.md) | ✅ Tuntas |
| A07 | Identification and Authentication Failures | [A07-auth-failures.md](A07-auth-failures.md) | ✅ Tuntas |
| A08 | Software and Data Integrity Failures (termasuk Deserialization) | [A08-integrity-failures.md](A08-integrity-failures.md) | ✅ Tuntas |
| A09 | Security Logging and Monitoring Failures | [A09-logging-monitoring.md](A09-logging-monitoring.md) | ✅ Tuntas |
| A10 | Server-Side Request Forgery (SSRF) | [A10-ssrf.md](A10-ssrf.md) | ✅ Tuntas |

## Catatan pemetaan ke katalog internal kita

OWASP Top 10 adalah kategori besar — katalog kelas kerentanan di
`AGENTS.md` §2 lebih granular. Pemetaan kasar:

- **A01 (Broken Access Control)** = BOLA/IDOR, privilege-escalation,
  mass-assignment, BAC-BFLA, multitenant-isolation, workflow-authz-bypass
  → ini **8 sub-kategori BAC** yang jadi fase aktif kita sekarang.
- **A03 (Injection)** = SQLi, SSTI, command-injection, NoSQL injection.
- **A07 (Auth Failures)** = auth/session, JWT-key-confusion, SSO-SAML.
- **A08 (Integrity Failures)** = deserialization, prototype-pollution,
  cache-poisoning (parsial), supply-chain.
- **A10 (SSRF)** = SSRF (satu-satunya kelas yang OWASP kasih kategori
  sendiri karena dampaknya spesifik & sering, terutama di cloud).
- CSRF, CORS, request-smuggling, GraphQL-abuse, race-condition tidak
  punya kategori 1:1 di OWASP Top 10 — mereka tersebar di A01/A04/A05
  tergantung root cause-nya, tapi tetap punya playbook sendiri di
  `_playbooks/`.

Urutan pembahasan file ikut permintaan user — **A01 duluan**, lainnya
menyusul.
