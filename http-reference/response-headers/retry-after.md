---
header: Retry-After
description: "Response header yang menyatakan berapa lama client sebaiknya menunggu sebelum request berikutnya — dalam detik atau sebagai tanggal HTTP. Lazim pada 503, 429, dan sebagian 3xx."
kinds: [response]
example: "Retry-After: 120"
relevance:
  web: sedang
  android: sedang
  webview: rendah
lifecycle: standard
spec:
  - label: "RFC 9110 §10.2.3 — Retry-After"
    url: "https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.3"
  - label: "RFC 6585 §4 — 429 Too Many Requests"
    url: "https://www.rfc-editor.org/rfc/rfc6585.html#section-4"
  - label: "MDN: Retry-After"
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After"
related:
  - http-reference/status-codes/429-too-many-requests.md
  - http-reference/status-codes/503-service-unavailable.md
---

# Retry-After

| Atribut | Nilai |
|---|---|
| Nama header | `Retry-After` |
| Jenis | Response header |
| Pengirim | Aplikasi, API gateway (rate limiting), load balancer (pemeliharaan) |
| Pemroses | Kode client, HTTP library yang mendukung retry |
| Status | Standar aktif (RFC 9110) |

## Definisi

RFC 9110 §10.2.3: server mengirim `Retry-After` untuk menyatakan **berapa lama user agent
sebaiknya menunggu** sebelum membuat request lanjutan. Pada `503`, nilainya menyatakan perkiraan
lama layanan tidak tersedia; pada 3xx, waktu tunggu **minimum** sebelum mengikuti redirect.

## Fungsi utama

Mengatur ritme retry agar client tidak membebani server yang sedang pulih atau membatasi request.

## Mengapa header ini ada

Tanpa petunjuk, client cenderung mencoba lagi secepat mungkin. Ribuan client yang melakukannya
bersamaan memperparah gangguan.

## Sintaks

```text
Retry-After: <delay-seconds>
Retry-After: <HTTP-date>
```

## Contoh nilai yang valid

```http
Retry-After: 120
Retry-After: Wed, 23 Dec 2026 19:30:00 GMT
```

## Penjelasan setiap nilai

| Nilai | Arti |
|---|---|
| `120` | Tunggu 120 detik sejak response diterima |
| Tanggal HTTP | Coba lagi setelah waktu tersebut (format IMF-fixdate, zona GMT) |

## Mekanisme internal

Client membaca nilai, menghitung waktu tunggu, lalu menjadwalkan ulang request. Header ini
bersifat **saran**: client tetap memutuskan, dan server tetap harus melindungi diri dari client
yang mengabaikannya.

## Hubungan dengan header lain

- **`503 Service Unavailable`** (RFC 9110), **`429 Too Many Requests`** (RFC 6585), **3xx**.
- **`Date`** — acuan bila nilai berupa tanggal dan jam client tidak sinkron.

## Relevansi keamanan

Terkait ketersediaan (*availability*): `Retry-After` yang dihormati client mengurangi lonjakan
beban. Bagi pembela, nilai ini juga bagian dari desain pembatasan request (API4:2023).

## Konsekuensi salah konfigurasi

- Nilai yang sama untuk semua client membuat mereka kembali **bersamaan** (*thundering herd*).
- Client yang menunggu sesuai tanggal tetapi jam perangkatnya salah dapat menunggu terlalu lama
  atau terlalu singkat.

## Rekomendasi konfigurasi defensif

- Server: kirim nilai yang realistis; untuk banyak client, variasikan atau biarkan client
  menambahkan jitter.
- Client: hormati nilai, tambahkan jitter acak, tetapkan batas atas waktu tunggu, dan batasi jumlah retry.
- Untuk operasi tidak idempoten, gabungkan retry dengan idempotency key.

## Relevansi untuk website

Tampilkan hitung mundur pada form yang terkena pembatasan (misalnya login atau kirim OTP).

## Relevansi untuk Android native

Jadwalkan ulang pekerjaan dengan mekanisme kerja latar belakang yang menghormati jeda, alih-alih
loop retry di layar aktif.

## Relevansi untuk WebView

Rendah; navigasi yang gagal menampilkan halaman error tanpa retry otomatis berbasis header ini.

## Referensi resmi

- RFC 9110 §10.2.3 — Retry-After: https://www.rfc-editor.org/rfc/rfc9110.html#section-10.2.3
- RFC 6585 §4 — 429 Too Many Requests: https://www.rfc-editor.org/rfc/rfc6585.html#section-4
- MDN Web Docs — Retry-After: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After

Terakhir diverifikasi: 2026-12-23.
