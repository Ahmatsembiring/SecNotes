---
group: roadmap
description: "Roadmap belajar API Security dalam lima fase, dari fondasi komunikasi hingga kemampuan merancang dan meninjau desain API secara mandiri."
---

# Roadmap Belajar API Security

Roadmap ini menyusun materi menjadi lima fase. Setiap fase punya **tujuan kemampuan**
(apa yang harus bisa Anda lakukan, bukan sekadar apa yang harus Anda baca), modul yang
dipelajari, dan **checkpoint** untuk menguji diri sendiri sebelum lanjut. Estimasi waktu
adalah perkiraan untuk belajar mandiri sekitar 1–2 jam per hari; sesuaikan dengan ritme Anda.

```mermaid
flowchart LR
  F1["Fase 1<br/>Fondasi komunikasi"] --> F2["Fase 2<br/>Bahasa HTTP"]
  F2 --> F3["Fase 3<br/>Identitas & hak akses"]
  F3 --> F4["Fase 4<br/>Risiko API (OWASP 2023)"]
  F4 --> F5["Fase 5<br/>Desain & integrasi"]
```

## Fase 1 — Fondasi komunikasi (± 1 minggu)

**Tujuan kemampuan:** menggambar alur lengkap dari pengguna menekan tombol di aplikasi
hingga data kembali tampil, dan menyebutkan komponen apa saja yang dilewati.

| Modul | Fokus |
|---|---|
| [01 — API Fundamentals](01-fundamentals/01-api-client-server-dan-resource.md) | Client, server, resource, DNS, TLS, reverse proxy, API gateway, state |
| [02 — API Architecture](02-api-architecture/01-rest-dan-restful.md) | REST, GraphQL, SOAP, gRPC, WebSocket, webhook, SSE, microservices |

**Checkpoint:** tanpa melihat catatan, jelaskan kepada orang lain mengapa HTTPS
melindungi isi komunikasi tetapi **tidak** menjamin bahwa server memeriksa hak akses.
Bila Anda bisa menjelaskan perbedaan itu dengan contoh, Anda siap lanjut.

## Fase 2 — Bahasa HTTP (± 1 minggu)

**Tujuan kemampuan:** membaca sebuah request dan response mentah, lalu menjelaskan arti
setiap baris — method, target, header, body, status code — beserta konsekuensinya.

| Modul | Fokus |
|---|---|
| [03 — HTTP Request](03-http-request/01-anatomi-http-request.md) | Request line, header, body, method safe/idempotent/cacheable |
| [04 — HTTP Response](04-http-response/01-anatomi-http-response.md) | Status code, redirect, caching, pagination, RFC 9457 |
| [HTTP Reference Center](../http-reference/INDEX.md) | Kamus status code dan header sebagai bahan rujukan |

**Checkpoint:** buka [HTTP Message Explorer](/http-reference/explorer) (halaman alat di
website; contoh pesannya berasal dari
[galeri contoh pesan HTTP](../http-reference/http-messages/galeri-contoh-pesan-http.md)),
pilih lima contoh pesan, dan sebelum mengklik penjelasannya, tuliskan dulu tafsiran
Anda. Bandingkan. Kerjakan kuis Modul 03 dan 04.

## Fase 3 — Identitas dan hak akses (± 1,5 minggu)

**Tujuan kemampuan:** membedakan identifikasi, autentikasi, dan otorisasi; memilih
mekanisme kredensial yang tepat untuk website dan aplikasi Android; serta menjelaskan
di mana dan bagaimana pemeriksaan otorisasi harus dilakukan.

| Modul | Fokus |
|---|---|
| [05 — Authentication](05-authentication/01-identifikasi-autentikasi-dan-sesi.md) | Sesi, cookie, API key, Bearer, JWT, OAuth 2.0, OIDC, MFA, siklus token |
| [06 — Authorization](06-authorization/01-model-otorisasi-rbac-abac.md) | RBAC, ABAC, least privilege, otorisasi sisi server |

**Checkpoint:** untuk aplikasi Perpustakaan Nusantara, tuliskan siapa saja aktornya
(anggota, pustakawan, admin), resource apa yang mereka akses, dan aturan otorisasi
untuk setiap kombinasi. Bila ada sel tabel yang tidak bisa Anda isi, kembali ke Modul 06.

## Fase 4 — Risiko API: OWASP API Security Top 10 (2023) (± 2 minggu)

**Tujuan kemampuan:** untuk setiap kategori, menjelaskan akar masalah, komponen yang
bertanggung jawab, dampak terhadap kerahasiaan–integritas–ketersediaan, serta
pencegahan dan mitigasinya.

| Modul | Fokus |
|---|---|
| [07 — OWASP API Security Top 10](07-owasp-api-security/INDEX.md) | API1–API10:2023 |
| [10 — Error Handling](10-error-handling/01-desain-penanganan-error-api.md) | Error yang aman dan konsisten |
| [11 — Logging & Monitoring](11-logging-monitoring/01-logging-dan-monitoring-api.md) | Jejak audit dan deteksi defensif |

Urutan belajar yang disarankan di dalam modul 07: API1 → API3 → API5 (tiga wajah
masalah otorisasi), lalu API2 (autentikasi), API4 dan API6 (konsumsi sumber daya dan
alur bisnis), API7 dan API10 (API sebagai client), API8 dan API9 (konfigurasi dan
inventaris).

**Checkpoint:** jelaskan perbedaan API1, API3, dan API5 hanya dengan satu contoh
sistem yang sama. Bila ketiganya terasa sama, baca ulang bagian "Kesalahan pemahaman
umum" di masing-masing artikel.

## Fase 5 — Desain dan integrasi (± 1,5 minggu)

**Tujuan kemampuan:** merancang API baru dengan mempertimbangkan keamanan sejak awal,
membaca dokumen OpenAPI secara kritis, dan menentukan pembagian tanggung jawab antara
backend, website, aplikasi Android native, dan WebView.

| Modul | Fokus |
|---|---|
| [08 — Secure API Design](08-secure-api-design/01-prinsip-desain-api-aman.md) | Prinsip desain, kontrak, OpenAPI |
| [09 — Web & Android Integration](09-web-android-integration/01-cross-platform-security-concepts.md) | Perbedaan platform, peta keterkaitan |
| [12 — Case Studies](12-case-studies/01-studi-kasus-perpustakaan-digital.md) | Dua studi kasus desain menyeluruh |
| [13 — Learning Evaluation](13-learning-evaluation/INDEX.md) | Evaluasi akhir |

**Checkpoint akhir:** pilih satu fitur dari studi kasus (misalnya transfer saldo di
DompetKu), lalu tuliskan desain endpoint, aturan otorisasi, format error, batasan
sumber daya, dan event yang perlu dicatat. Minta teman mengajukan pertanyaan "bagaimana
jika…" dan pastikan desain Anda punya jawabannya.

## Kebiasaan yang perlu dilatih di semua fase

- **Selalu tanyakan "siapa yang memeriksa?"** Setiap kali melihat data atau aksi,
  tanyakan komponen mana yang memastikan pemanggil berhak. Jawabannya hampir selalu
  harus "server".
- **Bedakan bukti dari asumsi.** Status code, nama header, atau tampilan aplikasi
  bukan bukti keamanan. Yang menentukan adalah logika di sisi server.
- **Catat versi standar.** Ketika membaca sumber lain, periksa tahun dan versinya —
  OWASP API Top 10 2019 dan 2023, misalnya, punya kategori yang berbeda.
- **Jelaskan dengan kata-kata sendiri.** Setiap artikel ditutup dengan pertanyaan
  evaluasi; jawab secara tertulis sebelum melanjutkan.

Terakhir diverifikasi: 2026-12-23.
