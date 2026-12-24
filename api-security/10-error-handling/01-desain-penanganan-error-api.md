---
description: "Merancang penanganan error API yang informatif bagi client tetapi tidak membocorkan internal: dua audiens error, taksonomi kondisi error, global error handler, katalog problem type, pemilihan status code, pencegahan kebocoran melalui perbedaan response, failing closed (OWASP A10:2025), error dari layanan hulu, error di gateway, hubungan dengan logging, dan studi kasus fiktif."
related:
  - api-security/04-http-response/03-standard-error-response-rfc-9457.md
  - http-reference/status-codes/perbandingan-status-code.md
---

# Desain Penanganan Error API

Setiap API pasti mengalami error. Input salah, token kedaluwarsa, basis data lambat, atau layanan mitra
tidak merespons. Yang membedakan API yang aman bukanlah ketiadaan error, melainkan **cara error
dirancang**. Error yang baik memberi tahu client apa yang harus dilakukan. Error yang buruk memberi tahu
siapa pun bagaimana sistem dibangun, atau lebih buruk lagi, membuat sistem tetap berjalan dalam keadaan
yang tidak aman.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) membedakan kebutuhan dua
> audiens error, yaitu client dan tim internal, (2) merancang global error handler dan katalog problem
> type, (3) memilih status code dan header yang tepat untuk setiap kondisi, (4) mencegah kebocoran
> informasi melalui perbedaan response, (5) menerapkan prinsip *failing closed*, serta (6) menangani
> error dari layanan hulu dan lapisan infrastruktur secara konsisten.

> **Prasyarat:** [Standard error response (RFC 9457)](../04-http-response/03-standard-error-response-rfc-9457.md),
> [Perbandingan status code](../../http-reference/status-codes/perbandingan-status-code.md), dan
> [API8:2023 Security Misconfiguration](../07-owasp-api-security/API8-security-misconfiguration.md).

> **Batas cakupan:** Semua contoh bersifat statis dan fiktif. Pengujian jalur error dibahas hanya untuk
> sistem milik sendiri di lingkungan pengembangan.

## Fundamental: error adalah bagian dari kontrak

Error memiliki **dua audiens** dengan kebutuhan yang berbeda:

| Audiens | Yang dibutuhkan | Saluran |
|---|---|---|
| Program client | Status code dan `type` yang stabil untuk menentukan reaksi | Response HTTP |
| Pengguna akhir | Pesan yang dapat ditindaklanjuti | Response HTTP, lalu ditampilkan client |
| Pengembang client | Field mana yang salah dan aturannya | Response HTTP, dokumentasi |
| Tim operasi | *Stack trace*, query, nama dependensi, waktu | **Log internal** |
| Tim keamanan | Event keamanan seperti kegagalan otorisasi | **Log internal dan alert** |

> **Analogi:** Petugas loket perpustakaan yang menolak perpanjangan berkata, "Buku ini sudah direservasi
> anggota lain. Mohon dikembalikan sesuai jadwal." Petugas tidak membacakan catatan internal tentang
> antrean reservasi, nama anggota lain, atau gangguan sistem di gudang. Catatan itu ditulis di buku
> internal dengan nomor tiket. Bila anggota mengeluh, nomor tiket itulah yang menghubungkan keluhan
> dengan catatan.

OWASP Error Handling Cheat Sheet merumuskan tujuan yang sama. Aplikasi perlu *"configure a global error
handler as part of your application's runtime configuration"* sehingga *"a generic response is returned
by the application but the error details are logged server side"*.

## Taksonomi kondisi error

| Kelompok | Contoh di Perpustakaan Nusantara | Status yang lazim | Siapa yang dapat memperbaiki |
|---|---|---|---|
| Input tidak valid | `durationDays` bernilai 90 | `400` atau `422` | Client |
| Tidak terautentikasi | Token kedaluwarsa | `401` + `WWW-Authenticate` | Client (perbarui token atau login) |
| Tidak diizinkan | Anggota membuka laporan cabang | `403`, atau `404` untuk menyembunyikan objek | Tidak ada, kecuali hak akses diubah |
| Tidak ditemukan atau dihentikan | Pinjaman tidak ada; API v1 sudah dihentikan | `404`, `410` | — |
| Konflik keadaan bisnis | Buku sudah direservasi orang lain | `409` | Pengguna |
| Bentuk request tidak didukung | Method tidak diizinkan; tipe konten salah; body terlalu besar | `405` + `Allow`, `415`, `413` | Client |
| Terlalu sering | Melebihi batas laju | `429` + `Retry-After` bila memungkinkan | Client menunggu |
| Kesalahan tak terduga | *Bug*, *null* yang tidak diperkirakan | `500` | Tim backend |
| Dependensi bermasalah | Layanan katalog lambat atau mati | `502`, `503`, `504` | Tim operasi |

Ada satu kelompok yang lebih luas: **kondisi luar biasa**, yaitu keadaan yang tidak diperkirakan sama
sekali. OWASP Top 10:2025 menjadikannya kategori baru, A10:2025 *Mishandling of Exceptional Conditions*,
yang *"focuses on improper error handling, logical errors, failing open, and other related scenarios"*.

## Mekanisme internal: perjalanan sebuah exception

```mermaid
flowchart TD
  H["Handler endpoint"] -->|"melempar error"| G{"Global error handler"}
  G -->|"error domain yang dikenal<br/>(ApiProblem)"| P["Petakan ke status, type,<br/>title, detail, header"]
  G -->|"error tak terduga"| U["Response generik 500<br/>detail hanya ke log"]
  P --> L1["Log event (info atau keamanan)<br/>dengan correlation ID"]
  U --> L2["Log error dengan stack trace<br/>dengan correlation ID"]
  P --> R["application/problem+json<br/>dengan instance berisi ID"]
  U --> R
  R --> GW["Gateway atau proxy<br/>(error bawaan juga diganti)"]
  GW --> C["Client"]
```

Contoh implementasi dalam TypeScript, ditulis tanpa bergantung pada *framework* tertentu:

```ts
/** Error yang sudah dirancang dan aman ditampilkan ke client. */
class ApiProblem extends Error {
  constructor(
    readonly status: number,
    readonly type: string,
    readonly title: string,
    readonly detail?: string,
    readonly extensions: Record<string, unknown> = {},
    readonly headers: Record<string, string> = {},
  ) {
    super(title);
  }
}

const PROBLEM_BASE = "https://perpustakaan.example/problems/";

function handleError(err: unknown, ctx: RequestContext): HttpResponse {
  const instance = `urn:perpustakaan:insiden:${ctx.correlationId}`;
  const baseHeaders = { "Content-Type": "application/problem+json", "Cache-Control": "no-store" };

  if (err instanceof ApiProblem) {
    ctx.log.info({ event: "request_rejected", status: err.status, type: err.type, correlationId: ctx.correlationId });
    return {
      status: err.status,
      headers: { ...baseHeaders, ...err.headers },
      body: { type: err.type, title: err.title, status: err.status, detail: err.detail, instance, ...err.extensions },
    };
  }

  // Error tak terduga: detail teknis hanya masuk ke log internal
  ctx.log.error({ event: "unhandled_exception", correlationId: ctx.correlationId, error: toSafeLogObject(err) });
  return {
    status: 500,
    headers: baseHeaders,
    body: { type: `${PROBLEM_BASE}kesalahan-server`, title: "Terjadi kesalahan pada server", status: 500, instance },
  };
}

// Pemakaian di handler perpanjangan pinjaman
if (loan.renewalCount >= 2) {
  throw new ApiProblem(409, `${PROBLEM_BASE}batas-perpanjangan`, "Batas perpanjangan tercapai",
    "Pinjaman ini sudah diperpanjang dua kali.", { maxRenewals: 2 });
}
```

Dua keputusan penting di kode ini:

- **Daftar putih, bukan daftar hitam.** Hanya `ApiProblem`, yaitu error yang sudah dirancang, yang
  isinya dikirim ke client. Error lain selalu menjadi response generik.
- **Satu titik keluar.** Semua jalur error melewati satu fungsi, sehingga format, header, dan logging
  konsisten.

## Katalog problem type

Perlakukan setiap `type` sebagai bagian kontrak yang **stabil** dan terdokumentasi. Katalog kecil untuk
Perpustakaan Nusantara:

| `type` (di bawah `https://perpustakaan.example/problems/`) | Status | Kapan dipakai | Extension member |
|---|---|---|---|
| `validasi-gagal` | `422` | Body JSON valid tetapi melanggar aturan | `errors` (daftar `pointer` dan `detail`) |
| `kuota-pinjaman-penuh` | `409` | Pinjaman aktif sudah maksimal | `activeLoans`, `maxLoans` |
| `batas-perpanjangan` | `409` | Perpanjangan sudah dua kali | `maxRenewals` |
| `buku-sedang-direservasi` | `409` | Ada reservasi anggota lain | — |
| `batas-laju` | `429` | Melebihi batas permintaan | — (waktu tunggu di `Retry-After`) |
| `layanan-tidak-tersedia` | `503` | Dependensi penting sedang gangguan | — (waktu tunggu di `Retry-After`) |
| `kesalahan-server` | `500` | Semua error tak terduga | — |

Client membuat keputusan berdasarkan `type` dan status, bukan teks `title` atau `detail` yang dapat
berubah dan diterjemahkan. Katalog ini sebaiknya ikut didokumentasikan di kontrak
[OpenAPI](../08-secure-api-design/02-membaca-dokumentasi-api-dan-openapi.md).

## Memilih status code dan header

| Kondisi | Status | Header yang relevan | Catatan |
|---|---|---|---|
| Sintaks request rusak (JSON tidak valid) | `400` | — | Pesan singkat tanpa memantulkan isi body |
| Aturan validasi dilanggar | `422` atau `400` | — | Pilih satu konvensi dan konsisten |
| Tidak ada atau tidak sahnya kredensial | `401` | `WWW-Authenticate` (wajib menurut RFC 9110) | Pesan generik |
| Terautentikasi tetapi tidak berhak atas fungsi | `403` | — | Tidak menyebut peran yang dibutuhkan bila itu membuka informasi sensitif |
| Objek milik orang lain | `404` | — | Identik dengan objek yang memang tidak ada (RFC 9110 mengizinkan) |
| Method tidak didukung | `405` | `Allow` (wajib menurut RFC 9110) | — |
| Body terlalu besar | `413` | `Retry-After` hanya bila kondisinya sementara | — |
| Tipe konten tidak didukung | `415` | `Accept` atau dokumentasi | — |
| Konflik keadaan | `409` | — | Jelaskan cara menyelesaikannya |
| Batas laju | `429` | `Retry-After` (opsional menurut RFC 6585) | — |
| Error tak terduga | `500` | — | Generik, dengan `instance` |
| Dependensi memberi response tidak valid | `502` | — | Jangan teruskan body dari hulu |
| Layanan sementara tidak tersedia | `503` | `Retry-After` | Gunakan untuk *circuit breaker* yang terbuka |
| Dependensi tidak merespons tepat waktu | `504` | — | Klarifikasi apakah operasi mungkin sudah terjadi |

> **Penting:** Status code adalah alat komunikasi dengan client. Status code saja **tidak dapat dipakai
> untuk menyimpulkan** ada atau tidaknya kerentanan. `500` dapat muncul pada sistem yang dirancang
> dengan baik, dan `404` dapat sengaja dipakai untuk menyembunyikan objek.

Untuk response error pada endpoint terautentikasi, tambahkan `Cache-Control: no-store`. Beberapa status,
termasuk `404`, tergolong *heuristically cacheable* menurut RFC 9110, sehingga cache dapat menyimpannya
bila tidak ada kebijakan eksplisit.

## Isi pesan: yang dikirim dan yang disimpan

| Boleh dikirim ke client | Hanya di log internal |
|---|---|
| Status code dan `type` yang stabil | *Stack trace*, nama kelas, nomor baris |
| `title` dan `detail` yang dapat ditindaklanjuti | Query SQL, nama tabel, isi parameter internal |
| Field mana yang salah dan aturannya | Nama host internal, alamat IP, port |
| Batas yang relevan bagi pengguna (misalnya `maxLoans`) | Versi *framework*, pustaka, dan server |
| ID korelasi di `instance` | Response mentah dari layanan hulu |
| Waktu tunggu (`Retry-After`) | Token, kata sandi, data pribadi |

Dua kebiasaan tambahan:

- **Jangan memantulkan input mentah.** Pesan seperti `"Nilai '<isi field>' tidak valid"` dapat
  berbahaya bila client web menampilkannya sebagai HTML. Cukup sebutkan field dan aturannya.
- **Jangan membocorkan logika keamanan.** Pesan "Token ditolak karena klaim `aud` salah" membantu
  pengembang, tetapi juga menjelaskan cara kerja validasi. Simpan alasan rinci di log.

## Mencegah kebocoran melalui perbedaan response

Kebocoran tidak hanya terjadi melalui isi pesan. **Perbedaan** antara dua response juga memberi
informasi.

| Fitur | Response yang membocorkan | Response yang aman |
|---|---|---|
| Login | "Nomor anggota tidak terdaftar" vs "Kata sandi salah" | Satu pesan generik untuk semua penyebab |
| Pemulihan kata sandi | "Email tidak ditemukan" | "Bila email terdaftar, tautan pemulihan sudah dikirim" |
| Pendaftaran | "Email sudah dipakai" di response | Pesan seragam; pemberitahuan dikirim ke email pemilik |
| Objek milik orang lain | `403` untuk milik orang lain, `404` untuk yang tidak ada | `404` identik untuk keduanya |

OWASP Authentication Cheat Sheet menganjurkan pesan login yang generik, apa pun penyebabnya: kata sandi
salah, akun tidak ada, atau akun terkunci.

Contoh statis: anggota M-77 meminta pinjaman yang tidak ada (`L-9999`) dan pinjaman milik M-81
(`L-2042`). Kedua response harus identik, termasuk status, header, dan bentuk body:

```http
HTTP/1.1 404 Not Found
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "about:blank", "title": "Not Found", "status": 404}
```

Satu-satunya pembeda yang boleh muncul adalah di **log internal**, misalnya event `authz_fail` untuk
permintaan `L-2042` ([API1](../07-owasp-api-security/API1-broken-object-level-authorization.md)).

## Gagal dengan aman (failing closed)

Halaman A10:2025 menggambarkan masalahnya sebagai sistem yang *"fail to prevent, detect, and respond to
unusual and unpredictable situations"*. Untuk transaksi yang gagal di tengah jalan, halaman itu
menganjurkan untuk *"roll back every part of the transaction and start again (also known as failing
closed)"*.

| Situasi | Gagal terbuka (berbahaya) | Gagal tertutup (aman) |
|---|---|---|
| Layanan kebijakan otorisasi tidak merespons | Permintaan diizinkan | Permintaan ditolak dengan `503` |
| Pemeriksaan *fraud* melewati batas waktu | Transaksi disetujui | Transaksi ditahan dengan status "menunggu" |
| Format token tidak dikenali | Verifikasi dilewati | Token ditolak dengan `401` |
| Debit berhasil, kredit gagal | Saldo hilang di tengah | *Rollback* atau kompensasi, lalu error |
| Penyimpanan rate limiter tidak tersedia | Tanpa batas sama sekali | Batas lokal yang konservatif untuk endpoint sensitif |

Baris terakhir menunjukkan bahwa *failing closed* tetap perlu pertimbangan. Menolak **semua** request
saat rate limiter gangguan dapat mematikan layanan. Untuk endpoint sensitif seperti login, batas lokal
yang ketat lebih aman. Untuk endpoint katalog publik, batas lokal yang longgar mungkin cukup. Keputusan
ini dibuat saat desain, bukan saat insiden.

Contoh transfer saldo DompetKu yang gagal dengan aman:

```mermaid
sequenceDiagram
  autonumber
  participant C as Aplikasi DompetKu
  participant T as Layanan transfer
  participant L as Ledger
  participant R as Penyimpanan idempotensi
  C->>T: POST /v1/transfers dengan Idempotency-Key
  T->>R: Kunci belum pernah dipakai, catat sebagai diproses
  T->>L: Mulai transaksi (debit W-3301, kredit penerima)
  L-->>T: Kredit gagal (penyimpanan tidak tersedia)
  T->>L: Rollback seluruh transaksi
  T->>R: Tandai kunci sebagai gagal dan dapat diulang
  T-->>C: 503 problem details dengan Retry-After
  C->>T: Ulangi dengan Idempotency-Key yang sama
  T->>L: Transaksi berhasil
  T->>R: Simpan hasil untuk kunci ini
  T-->>C: 201 Created
```

## Error dari layanan hulu dan pihak ketiga

Ketika API memanggil layanan lain, misalnya Katalog Nasional, error dari layanan itu **tidak boleh
diteruskan mentah-mentah**:

- Body error dari hulu dapat memuat informasi internal pihak lain, atau konten yang tidak tepercaya
  ([API10](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md)).
- Status hulu belum tentu bermakna sama untuk client Anda. `401` dari mitra berarti **kredensial
  server Anda** bermasalah, bukan kredensial pengguna.

| Keadaan hulu | Response ke client | Catatan log internal |
|---|---|---|
| Response tidak valid atau tidak sesuai skema | `502` dengan problem type sendiri | Status dan potongan aman dari response hulu |
| Tidak merespons dalam batas waktu | `504`, atau `503` bila fitur dimatikan sementara | Durasi, nama dependensi |
| *Circuit breaker* terbuka | `503` + `Retry-After` | Status *circuit breaker* |
| `401`/`403` dari mitra | `502` atau `503`, bukan `401` | Alert untuk tim operasi: kredensial server bermasalah |

Untuk operasi yang mengubah data, `504` menyisakan pertanyaan apakah operasi sudah terjadi. Rancang
operasi agar dapat diulang dengan aman memakai `Idempotency-Key`, dan sediakan cara memeriksa status
operasi ([504 Gateway Timeout](../../http-reference/status-codes/504-gateway-timeout.md)).

## Error di tepi: gateway, proxy, dan framework

Error tidak hanya dihasilkan kode aplikasi. Load balancer, API gateway, *reverse proxy*, dan *framework*
memiliki halaman error bawaan yang sering berbentuk HTML dan menyebut nama serta versi perangkat lunak.

| Lapisan | Contoh error bawaan | Penanganan |
|---|---|---|
| Load balancer | `502` atau `503` saat semua *backend* tidak sehat | Ganti dengan body problem details yang seragam |
| *Reverse proxy* | `413` untuk body yang melebihi batas | Body problem details; batas didokumentasikan |
| *Framework* | Halaman *debug* dengan *stack trace* | Mode *debug* mati di produksi; global error handler |
| Server HTTP | Header `Server` dengan versi | Hapus atau samarkan versinya ([Server](../../http-reference/response-headers/server.md)) |

Urutan pemeriksaan juga memengaruhi informasi yang terlihat. Bila autentikasi diperiksa sebelum routing
yang rinci, client tanpa token menerima `401` yang sama untuk rute yang ada maupun yang tidak ada.
Keputusan ini adalah pilihan desain yang perlu didokumentasikan.

## Error dan logging

Setiap error menghasilkan dua artefak yang dihubungkan oleh **correlation ID**: response untuk client
dan catatan log untuk tim. Contoh statis catatan log untuk error tak terduga:

```json
{
  "datetime": "2026-12-24T09:15:02.418Z",
  "appid": "perpustakaan.loan-service",
  "event": "unhandled_exception",
  "level": "ERROR",
  "correlationId": "7f3c2a",
  "route": "POST /v1/loans/{loanId}/renewals",
  "subject": "M-77",
  "error": {
    "class": "RenewalRepositoryError",
    "message": "timeout setelah 3000 ms",
    "stack": "(disimpan hanya di sistem log internal)"
  }
}
```

Perhatikan bahwa catatan ini memakai **template rute**, bukan URL lengkap, sehingga parameter query
yang mungkin sensitif tidak ikut tercatat. Desain logging lengkap ada di
[Logging dan monitoring API](../11-logging-monitoring/01-logging-dan-monitoring-api.md).

## Studi kasus konseptual: error yang terlalu jujur

**Konteks.** Tim Perpustakaan Nusantara meninjau semua response error sebelum merilis API v2. Semua
temuan dan data bersifat fiktif.

Response `500` sebelum perbaikan, saat basis data lambat:

```http
HTTP/1.1 500 Internal Server Error
Content-Type: text/html
Server: ExampleHTTPd/2.4.1

<h1>RenewalRepositoryError</h1>
<pre>timeout saat query ke db-pinjaman-02.internal.perpustakaan.example:5432
  at RenewalRepository.save (renewal-repository.ts:88)</pre>
```

Response setelah perbaikan:

```http
HTTP/1.1 500 Internal Server Error
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/kesalahan-server", "title": "Terjadi kesalahan pada server", "status": 500, "instance": "urn:perpustakaan:insiden:7f3c2a"}
```

Temuan review selengkapnya:

| No | Temuan | Risiko | Perbaikan |
|---|---|---|---|
| 1 | `500` memuat *stack trace*, nama host basis data, dan versi server | Informasi arsitektur terbuka (CWE-209) | Global error handler; header `Server` tanpa versi |
| 2 | Login membedakan "nomor anggota tidak terdaftar" dan "kata sandi salah" | Daftar anggota dapat ditebak | Pesan generik untuk semua penyebab |
| 3 | `403` untuk pinjaman milik orang lain, `404` untuk yang tidak ada | Keberadaan pinjaman terungkap | `404` identik; `authz_fail` di log |
| 4 | Error validasi memantulkan isi field ke pesan | Teks dari pengguna dapat tampil sebagai HTML di client web | Sebutkan field dan aturan, bukan nilainya |
| 5 | Error dari Katalog Nasional diteruskan apa adanya, termasuk HTML-nya | Konten hulu yang tidak tepercaya sampai ke client | `502` dengan problem type sendiri |
| 6 | Saat layanan kebijakan otorisasi gangguan, *middleware* mengizinkan request | Kontrol akses lumpuh diam-diam (*failing open*) | Tolak dengan `503`; alert ke tim operasi |

## Pengujian jalur error milik sendiri

- **Uji tabel pemetaan.** Setiap `ApiProblem` menghasilkan status, `type`, dan header yang diharapkan.
- **Uji kontrak.** Semua response error di lingkungan uji cocok dengan skema problem details di
  OpenAPI.
- **Uji keseragaman.** Dua akun uji memastikan response untuk objek milik orang lain identik dengan
  response untuk objek yang tidak ada.
- **Uji kegagalan dependensi.** Di lingkungan uji sendiri, simulasikan dependensi yang lambat atau mati
  untuk memastikan sistem gagal tertutup.
- **Review konfigurasi.** Pastikan halaman error bawaan gateway, proxy, dan *framework* sudah diganti.

## Pencegahan dan mitigasi

| Pencegahan (mencegah kelemahan muncul) | Mitigasi (membatasi dampak dan mempercepat respons) |
|---|---|
| Global error handler dengan daftar putih error domain | Correlation ID di setiap response dan log |
| Katalog problem type di kontrak API | Alert untuk lonjakan `5xx` dan `authz_fail` |
| Pesan generik untuk autentikasi dan objek tersembunyi | *Circuit breaker* dan `Retry-After` untuk dependensi |
| Desain *failing closed* untuk otorisasi dan transaksi | Idempotensi agar pengulangan aman |
| Mode *debug* mati dan error bawaan diganti di produksi | Runbook insiden yang memakai `instance` untuk penelusuran |

## Pertimbangan keamanan

- **Error adalah antarmuka.** Rancang, dokumentasikan, dan uji error seperti response sukses.
- **Generik untuk client, rinci untuk log.** Keduanya dihubungkan dengan correlation ID.
- **Keseragaman adalah kontrol keamanan.** Perbedaan kecil antar-response dapat membuka informasi.
- **Gagal tertutup dirancang di awal.** Tentukan perilaku setiap dependensi yang gagal sebelum insiden
  terjadi.

## Kesalahan pemahaman umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Pesan error rinci memudahkan semua orang." | Rincian teknis membantu tim, sehingga tempatnya di log, bukan di response. |
| "`500` berarti ada kerentanan." | `500` menandakan error tak terduga; status code saja tidak membuktikan kerentanan. |
| "Cukup mengganti error dari kode aplikasi." | Gateway, proxy, dan *framework* juga menghasilkan error bawaan. |
| "Saat dependensi gagal, lebih baik izinkan saja agar pengguna tidak terganggu." | Itu *failing open*. Kontrol keamanan harus gagal tertutup. |
| "`403` lebih jujur daripada `404`." | Untuk objek milik orang lain, `404` yang identik mencegah kebocoran keberadaan objek. |
| "Error validasi sebaiknya mengulang nilai yang salah." | Menyebut field dan aturan sudah cukup; memantulkan nilai dapat berbahaya di client web. |

## Poin kunci

> **Poin kunci:**
> - Error memiliki dua audiens: client menerima pesan generik yang dapat ditindaklanjuti, tim menerima
>   detail di log.
> - Gunakan global error handler, daftar putih error domain, dan katalog problem type yang stabil.
> - Pilih status code dan header sesuai RFC 9110; status code saja tidak membuktikan kerentanan.
> - Seragamkan response untuk login, pemulihan akun, dan objek yang disembunyikan.
> - Rancang *failing closed* untuk otorisasi dan transaksi, sesuai A10:2025.
> - Jangan teruskan error dari hulu mentah-mentah; petakan ke `502`, `503`, atau `504`.

## Pertanyaan evaluasi

1. Mengapa global error handler sebaiknya memakai daftar putih error domain, bukan daftar hitam error
   yang disembunyikan?
2. Rancang tiga problem type untuk fitur transfer DompetKu, lengkap dengan status dan extension member.
3. Layanan kebijakan otorisasi Perpustakaan Nusantara tidak merespons selama dua menit. Jelaskan
   perilaku yang benar dan response yang dikirim ke client.
4. Mengapa `401` dari layanan mitra tidak boleh diteruskan sebagai `401` ke client Anda?
5. Sebutkan dua cara response login dapat membocorkan informasi walaupun pesannya generik.
6. Mengapa catatan log memakai template rute seperti `/v1/loans/{loanId}/renewals`, bukan URL lengkap?
7. Kapan `failing closed` untuk rate limiter justru merugikan? Bagaimana Anda memutuskannya?

## Referensi

- OWASP Error Handling Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html
- OWASP Top 10:2025 — A10 Mishandling of Exceptional Conditions: https://top10.owasp.org/2025/A10_2025-Mishandling_of_Exceptional_Conditions/
- RFC 9457 — Problem Details for HTTP APIs: https://www.rfc-editor.org/rfc/rfc9457.html
- RFC 9110 — HTTP Semantics, §15 (Status Codes): https://www.rfc-editor.org/rfc/rfc9110.html#section-15
- RFC 6585 — Additional HTTP Status Codes (429): https://www.rfc-editor.org/rfc/rfc6585.html
- OWASP REST Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
- OWASP Authentication Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- OWASP API Security Top 10 2023 — API8:2023 Security Misconfiguration: https://api-security.owasp.org/editions/2023/en/0xa8-security-misconfiguration/
- CWE-209 — Generation of Error Message Containing Sensitive Information: https://cwe.mitre.org/data/definitions/209.html

Terakhir diverifikasi: 2026-12-24.
