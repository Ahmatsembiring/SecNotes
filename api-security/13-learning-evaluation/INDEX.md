---
description: "Gerbang evaluasi pembelajaran jalur API Security: 13 kuis interaktif (satu per modul ditambah evaluasi akhir lintas modul) dengan lima jenis soal, pembahasan untuk setiap pilihan, progres yang tersimpan di browser, serta panduan menambah soal dari VS Code."
---

# Evaluasi Pembelajaran: Kuis per Modul

Membaca materi berbeda dengan memahaminya. Kuis di modul ini membantu Anda memeriksa pemahaman setelah
setiap modul. Setiap pilihan jawaban disertai pembahasan, sehingga pilihan yang salah pun tetap memberi
pelajaran tentang **mengapa** pilihan itu kurang tepat.

> **Tujuan pembelajaran:** Setelah mengerjakan kuis di modul ini Anda dapat (1) mengukur pemahaman Anda
> terhadap setiap modul, (2) menemukan konsep yang perlu dibaca ulang, serta (3) melatih kemampuan
> menafsirkan pesan HTTP dan membuat keputusan desain keamanan.

> **Prasyarat:** Selesaikan modul yang bersangkutan terlebih dahulu. Kuis evaluasi akhir sebaiknya
> dikerjakan setelah semua modul selesai.

> **Batas cakupan:** Semua soal memakai contoh statis dan sistem fiktif. Tidak ada soal yang meminta Anda
> menguji sistem nyata.

## Daftar kuis

| No | Kuis | Modul yang diuji |
|---|---|---|
| 01 | [Kuis 01 — Fundamentals](kuis-01-fundamentals.md) | API, client-server, URL, TLS, infrastruktur, state, idempotensi |
| 02 | [Kuis 02 — API Architecture](kuis-02-api-architecture.md) | REST, GraphQL, SOAP, gRPC, WebSocket, webhook, SSE, microservices |
| 03 | [Kuis 03 — HTTP Request](kuis-03-http-request.md) | Anatomi request, method, parameter, body, content negotiation |
| 04 | [Kuis 04 — HTTP Response](kuis-04-http-response.md) | Status code, redirect, caching, pagination, problem details |
| 05 | [Kuis 05 — Authentication](kuis-05-authentication.md) | Sesi, cookie, API key, bearer, JWT, OAuth, OIDC, MFA |
| 06 | [Kuis 06 — Authorization](kuis-06-authorization.md) | RBAC, ABAC, PEP/PDP, otorisasi sisi server, `403` vs `404` |
| 07 | [Kuis 07 — OWASP API Security Top 10](kuis-07-owasp-api-security.md) | API1 sampai API10 edisi 2023 |
| 08 | [Kuis 08 — Secure API Design](kuis-08-secure-api-design.md) | Prinsip desain, threat modeling, OpenAPI |
| 09 | [Kuis 09 — Web & Android Integration](kuis-09-web-android-integration.md) | Browser, Android native, WebView, peta keterkaitan |
| 10 | [Kuis 10 — Error Handling](kuis-10-error-handling.md) | Desain error, *failing closed*, error dari hulu |
| 11 | [Kuis 11 — Logging & Monitoring](kuis-11-logging-monitoring.md) | Event, data yang dikecualikan, korelasi, alert |
| 12 | [Kuis 12 — Case Studies](kuis-12-case-studies.md) | Studi kasus perpustakaan digital dan dompet digital |
| 13 | [Kuis 13 — Evaluasi Akhir](kuis-13-evaluasi-akhir.md) | Gabungan seluruh modul dan HTTP Reference Center |

## Lima jenis soal

| Jenis | Yang dilatih |
|---|---|
| Pilihan ganda | Memahami konsep dan membedakannya dari konsep yang mirip |
| Benar/salah | Mengenali miskonsepsi yang sering muncul |
| Mencocokkan | Menghubungkan istilah dengan makna atau penerapannya |
| Interpretasi HTTP | Membaca pesan HTTP statis dan menafsirkan maknanya |
| Studi kasus desain | Memilih keputusan desain yang paling aman untuk sebuah skenario |

## Cara mengerjakan

1. Baca soal dan pilih jawaban. Untuk soal mencocokkan, pilih pasangan untuk setiap baris.
2. Periksa jawaban, lalu baca pembahasan **semua** pilihan, bukan hanya pilihan yang benar.
3. Bila jawaban Anda salah, buka kembali bagian materi yang ditautkan di halaman kuis.
4. Ulangi kuis beberapa hari kemudian. Mengingat kembali setelah jeda membantu pemahaman bertahan lebih
   lama.

## Progres tersimpan di browser

Jawaban Anda disimpan di LocalStorage browser yang sedang dipakai, bersama progres membaca, *bookmark*,
dan catatan. Ringkasan seluruh kuis tersedia di halaman **Kuis Interaktif** pada jalur API Security. Data
ini tidak dikirim ke server mana pun. Gunakan fitur ekspor dan impor di halaman Progres untuk
memindahkannya ke perangkat lain.

> **Catatan:** Skor kuis adalah alat bantu belajar, bukan sertifikasi. Pemahaman yang sesungguhnya
> terlihat ketika Anda dapat menjelaskan sebuah keputusan desain kepada orang lain dengan kata-kata
> sendiri.

## Menambah atau memperbaiki soal

Soal ditulis langsung di file Markdown sebagai blok kode berbahasa `quiz` yang berisi YAML. Contoh soal
benar/salah:

```yaml
id: api-m01-q09
type: truefalse
level: dasar
statement: "Pernyataan yang dinilai benar atau salah."
answer: false
explanation: "Penjelasan mengapa pernyataan itu benar atau salah."
```

Aturan yang diperiksa otomatis oleh pemeriksa konten:

- `id` unik di seluruh situs dan hanya berisi huruf, angka, titik, garis bawah, atau tanda hubung.
- `type` adalah `single`, `http`, `case`, `truefalse`, atau `matching`.
- Soal pilihan ganda (`single`, `http`, `case`) memiliki 2 sampai 6 opsi dengan **tepat satu** opsi
  `correct: true`, dan setiap opsi memiliki `why`.
- Soal `http` wajib memiliki `code` berisi pesan HTTP statis; soal `case` wajib memiliki `scenario`.
- Soal `matching` memiliki 2 sampai 8 pasangan dengan nilai kanan yang unik.

Setelah mengubah soal, jalankan `npm run content:check` di folder `website`.

Terakhir diverifikasi: 2026-12-24.
