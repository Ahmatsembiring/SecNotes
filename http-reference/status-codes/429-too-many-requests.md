---
status: 429
name: Too Many Requests
description: "Pengguna telah mengirim terlalu banyak request dalam jangka waktu tertentu (rate limiting). Response sebaiknya menjelaskan kondisinya dan boleh menyertakan `Retry-After`."
analogy: "Seperti mesin antrean yang berkata 'Anda sudah mengambil 30 nomor dalam satu menit — tunggu 60 detik sebelum mengambil lagi'."
client: "Berhenti sementara: hormati `Retry-After` bila ada; bila tidak, gunakan exponential backoff dengan jitter. Jangan langsung retry, karena retry agresif memperpanjang pembatasan."
compare:
  - code: 503
    note: "`503 Service Unavailable` menyatakan server sedang kelebihan beban atau pemeliharaan secara umum; `429` menyatakan **client tertentu** melampaui kuotanya."
  - code: 403
    note: "`403` berarti ditolak karena izin; `429` berarti diizinkan tetapi terlalu sering — akan berhasil lagi setelah menunggu."
spec:
  - label: "RFC 6585 §4 — 429 Too Many Requests"
    url: "https://www.rfc-editor.org/rfc/rfc6585.html#section-4"
  - label: "RFC 9110 §10.2.3 — Retry-After"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.3"
  - label: "MDN: 429 Too Many Requests"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429"
related:
  - api-security/07-owasp-api-security/API4-unrestricted-resource-consumption.md
  - http-reference/response-headers/retry-after.md
---

# 429 Too Many Requests

| Atribut | Nilai |
|---|---|
| Nama resmi | 429 Too Many Requests |
| Kelas | 4xx Client Error |
| Didefinisikan di | RFC 6585 §4 (April 2012) |
| Cache | **Tidak boleh** disimpan cache (MUST NOT be stored) |
| Header terkait | `Retry-After` (opsional) |

## Definisi

Pengguna telah mengirim **terlalu banyak request dalam jangka waktu tertentu** ("rate
limiting"). Representation response sebaiknya menjelaskan kondisinya dan boleh menyertakan
`Retry-After`. RFC 6585 tidak menentukan cara server mengenali pengguna maupun cara
menghitung request — bisa per resource, per server, per kredensial, atau per cookie.
Response `429` tidak boleh disimpan oleh cache.

## Makna sederhana

"Pelan-pelan. Anda sudah terlalu sering meminta; tunggu sebentar."

## Kondisi penggunaan

- Kuota per pengguna atau per token (30 pencarian/menit).
- Pembatasan endpoint sensitif seperti login, kirim OTP, atau reset kata sandi.
- Pembatasan per alamat IP untuk request tanpa autentikasi.

## Komponen yang biasanya menghasilkan

**API gateway** atau **reverse proxy** dengan modul rate limiting, layanan perlindungan di
tepi jaringan, atau **aplikasi** untuk batas yang bergantung pada logika bisnis.

## Contoh response standar

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 60
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/batas-permintaan", "title": "Terlalu banyak permintaan", "status": 429, "detail": "Batas 30 pencarian per menit tercapai. Coba lagi dalam 60 detik."}
```

## Header yang relevan

- **`Retry-After`** — detik atau tanggal HTTP kapan boleh mencoba lagi.
- Header informasi kuota: sebagian API memakai header non-standar. IETF HTTPAPI Working Group
  menyusun header standar — antara lain `RateLimit-Policy` dan `RateLimit` — di
  `draft-ietf-httpapi-ratelimit-headers`. Per verifikasi, dokumen ini masih **Internet-Draft**
  (revisi -12, 20 November 2026), belum RFC, sehingga detailnya masih dapat berubah.

## Cara client menangani

1. Hentikan request ke endpoint yang sama.
2. Tunggu sesuai `Retry-After`; bila tidak ada, gunakan exponential backoff dengan jitter.
3. Tampilkan pesan yang menjelaskan bahwa pengguna perlu menunggu.

## Penerapan pada website

Tampilkan hitung mundur pada form login atau OTP. Hindari fitur yang memicu banyak request
otomatis (misalnya pencarian di setiap ketukan tanpa *debounce*).

## Penerapan pada aplikasi Android

Gabungkan request, gunakan cache lokal, dan pastikan logika retry tidak membentuk badai
request ketika banyak perangkat kembali daring bersamaan.

## Kesalahan pemahaman umum

- **"Rate limit cukup per alamat IP."** Banyak pengguna seluler berbagi IP (CGNAT), sementara
  pelaku dapat berganti IP; kombinasikan dengan identitas akun/token dan batas per alur bisnis.
- **"Rate limiting menyelesaikan API4 dan API6 sepenuhnya."** Ia salah satu kontrol; batas
  ukuran, timeout, kuota biaya, dan perlindungan alur bisnis tetap diperlukan.
- **"`429` boleh di-cache agar hemat."** RFC 6585 melarangnya.

## Referensi RFC

- RFC 6585 §4 — 429 Too Many Requests: https://www.rfc-editor.org/rfc/rfc6585.html#section-4
- RFC 9110 §10.2.3 — Retry-After: https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.3
- IETF HTTPAPI — RateLimit header fields for HTTP (Internet-Draft -12): https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/
- MDN Web Docs — 429 Too Many Requests: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429

Terakhir diverifikasi: 2026-12-23.
