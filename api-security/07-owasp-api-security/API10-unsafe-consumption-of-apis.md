---
description: "API10:2023 — Unsafe Consumption of APIs: memperlakukan data dan perilaku API pihak ketiga sebagai input tak tepercaya, batas kepercayaan di lapisan adapter integrasi, TLS, validasi skema, batas waktu dan ukuran, redirect 307/308 yang mengirim ulang body, verifikasi webhook masuk, studi kasus fiktif Katalog Nasional dan mitra pembayaran DompetKu, logging, pencegahan, dan mitigasi."
related:
  - owasp-top10/A08-integrity-failures.md
  - owasp-top10/A03-injection.md
  - owasp-mobile-top10/M04-insufficient-input-output-validation.md
  - http-reference/status-codes/308-permanent-redirect.md
  - http-reference/status-codes/307-temporary-redirect.md
  - http-reference/status-codes/502-bad-gateway.md
---

# API10:2023 — Unsafe Consumption of APIs

Sembilan kategori sebelumnya memandang API Anda sebagai **server** yang menerima request dari client.
Kategori terakhir membalik sudut pandangnya: API Anda juga menjadi **client** bagi API lain, misalnya
penyedia katalog, gateway pembayaran, layanan SMS, atau layanan internal tim lain. OWASP mencatat bahwa
*"Developers tend to trust data received from third-party APIs more than user input."* Kepercayaan
berlebih inilah yang dipersoalkan kategori ini. Kategori ini baru pada edisi 2023.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menjelaskan mengapa data dari
> API pihak ketiga harus diperlakukan sebagai input tak tepercaya, (2) merancang batas kepercayaan di
> lapisan adapter integrasi, (3) mengonfigurasi request keluar yang aman: TLS, *timeout*, batas ukuran,
> dan kebijakan redirect, (4) memverifikasi webhook masuk dari mitra, serta (5) menyusun logging,
> pencegahan, dan mitigasi untuk integrasi.

> **Prasyarat:** [API7:2023 — Server Side Request Forgery](API7-server-side-request-forgery.md),
> [Redirect, caching, dan pagination](../04-http-response/02-redirect-caching-dan-pagination.md), dan
> [WebSocket, webhook, dan SSE](../02-api-architecture/03-websocket-webhook-sse.md).

> **Batas cakupan:** Contoh dalam artikel ini statis dan memakai sistem fiktif. Artikel ini tidak memuat
> payload injeksi, cara menyusupi penyedia pihak ketiga, maupun cara menguji integrasi milik pihak lain.

## 1. Definisi

> **Definisi:** Unsafe Consumption of APIs adalah kondisi ketika API mengonsumsi API lain (pihak ketiga
> atau internal) dengan persyaratan keamanan yang lebih lemah daripada terhadap input pengguna. Contohnya
> kanal tanpa TLS, data tanpa validasi, redirect yang diikuti begitu saja, atau tanpa batas waktu dan
> sumber daya. Akibatnya, gangguan atau penyusupan di pihak lain merambat ke sistem Anda.

OWASP menyatakan bahwa API mungkin rentan bila:

| No. | Ciri (ditulis ulang dari OWASP) |
|---|---|
| 1 | Berinteraksi dengan API lain melalui kanal tanpa enkripsi |
| 2 | Tidak memvalidasi dan menyanitasi data dari API lain sebelum memprosesnya atau meneruskannya ke komponen hilir |
| 3 | Mengikuti redirect secara buta |
| 4 | Tidak membatasi sumber daya untuk memproses response dari layanan pihak ketiga |
| 5 | Tidak menerapkan *timeout* untuk interaksi dengan layanan pihak ketiga |

| Faktor | Nilai |
|---|---|
| Exploitability | Easy |
| Weakness Prevalence | Common |
| Weakness Detectability | Average |
| Technical Impact | Severe |
| Business Impact | Business Specific |

Menurut OWASP, dampaknya *"varies according to what the target API does with pulled data"*, mulai dari
paparan informasi sensitif sampai berbagai jenis injeksi dan penolakan layanan. CWE yang dirujuk:
**CWE-20** (Improper Input Validation), **CWE-200** (Exposure of Sensitive Information to an Unauthorized
Actor), dan **CWE-319** (Cleartext Transmission of Sensitive Information).

## 2. Konsep dasar

### API Anda sebagai client

```mermaid
flowchart LR
  U["Client pengguna"] -->|"input tak tepercaya<br/>(sudah divalidasi)"| API["API Anda"]
  API --> AD["Adapter integrasi<br/>(batas kepercayaan)"]
  AD -->|"request keluar:<br/>TLS, timeout, tanpa redirect buta"| EXT["API pihak ketiga"]
  EXT -->|"response: juga input tak tepercaya"| AD
  AD -->|"hanya data yang lolos<br/>validasi skema"| API
  API --> DB[("Basis data")]
```

Prinsipnya sederhana: **arah data tidak menentukan tingkat kepercayaan**. Data yang masuk dari response
API pihak ketiga melewati batas kepercayaan, sama seperti data dari pengguna.

### Jenis integrasi dan risikonya bila dipercaya buta

| Integrasi (fiktif) | Data yang diterima | Risiko bila tidak divalidasi |
|---|---|---|
| Katalog Nasional (metadata buku) | Judul, penulis, sinopsis, URL sampul | Konten berbahaya tersimpan lalu tampil di web atau Android; URL sampul diambil server tanpa kontrol SSRF |
| Mitra pembayaran DompetKu | Status pembayaran (lewat webhook dan API) | Status palsu diterima sebagai benar; transaksi tercatat lunas padahal tidak |
| Layanan verifikasi alamat | Alamat terstandardisasi | Data dipakai mentah dalam query, seperti skenario pertama OWASP |
| Layanan internal tim lain | Data profil | Dianggap "pasti benar" karena internal, padahal layanan itu bisa keliru atau disusupi |

## 3. Mengapa risiko tersebut dapat terjadi

1. **Reputasi penyedia dijadikan jaminan.** "Ini penyedia besar, datanya pasti benar." OWASP mencatat
   bahwa pengembang cenderung memercayai endpoint pihak ketiga dan mengadopsi standar keamanan yang
   lebih lemah untuknya.
2. **SDK menyembunyikan detail HTTP.** Pengembang tidak menyadari bahwa SDK mengikuti redirect, tidak
   memiliki *timeout*, atau membaca response tanpa batas ukuran.
3. **Data pihak ketiga dianggap "data sistem".** Data itu tidak melewati validasi yang sama dengan input
   pengguna.
4. **Kontrak berubah tanpa pemberitahuan.** Penyedia menambah field, mengubah format, atau memindahkan
   endpoint.
5. **Penyedia dapat disusupi.** Penyerang tidak perlu menyerang Anda secara langsung bila dapat
   memengaruhi layanan yang Anda percayai.

## 4. Akar permasalahan

Akar masalahnya adalah **tidak adanya batas kepercayaan eksplisit pada titik integrasi**. Tidak ada satu
lapisan yang bertanggung jawab memeriksa kanal, membatasi sumber daya, dan memvalidasi data sebelum data
pihak ketiga menyebar ke seluruh sistem.

| Gejala | Akar masalah | Perbaikan struktural |
|---|---|---|
| Data mitra langsung masuk ke query | Tidak ada validasi dan *query* berparameter | Validasi skema di adapter + *query* berparameter di seluruh sistem |
| Layanan macet saat mitra lambat | Tidak ada *timeout* dan *circuit breaker* | *Timeout*, *circuit breaker*, *fallback* |
| Data sensitif terkirim ke host lain | Redirect diikuti otomatis | Redirect tidak diikuti kecuali ke tujuan dalam allow-list |
| Status pembayaran palsu diterima | Webhook tidak diverifikasi | Verifikasi tanda tangan + konfirmasi ulang lewat API mitra |

## 5. Komponen arsitektur yang bertanggung jawab

| Komponen | Tanggung jawab |
|---|---|
| Adapter integrasi (*anti-corruption layer*) | Satu-satunya tempat yang berbicara dengan mitra; memvalidasi, memetakan, dan membatasi |
| HTTP client keluar | TLS dengan verifikasi sertifikat, *timeout*, batas ukuran, kebijakan redirect |
| Validator skema | Menolak data di luar kontrak |
| Lapisan penyimpanan | *Query* berparameter; tidak ada konkatenasi string dari data mana pun |
| Lapisan presentasi (web, Android) | *Output encoding* sesuai konteks |
| Manajemen rahasia | Kredensial ke mitra dengan hak minimum dan rotasi |
| Proses pengadaan dan vendor | Menilai postur keamanan API penyedia sebelum integrasi |

## 6. Analogi sederhana

> **Analogi:** Sebuah restoran menerima bahan dari pemasok langganan bertahun-tahun. Koki yang baik tetap
> memeriksa setiap kiriman: segelnya utuh, suhunya sesuai, tanggal kedaluwarsanya masih jauh. Ia tidak
> langsung menyajikannya hanya karena "pemasoknya terpercaya". Bila kurir pemasok berkata, "Pesanan
> berikutnya tolong antarkan ke gudang lain di alamat ini," restoran tidak langsung mengirim uang
> pembayaran ke alamat baru itu tanpa konfirmasi resmi. Itulah redirect yang tidak boleh diikuti secara
> buta.

## 7. Studi kasus konseptual fiktif

**Konteks A — Perpustakaan Nusantara dan Katalog Nasional.** Setiap malam, tugas sinkronisasi mengambil
metadata buku baru dari `api.katalog-nasional.example`. Review integrasi menemukan bahwa rancangan awal
menyimpan sinopsis berformat HTML apa adanya, menampilkannya di web app dan di WebView aplikasi Android,
mengikuti redirect, tanpa *timeout*, serta mengambil URL sampul dari data katalog tanpa kontrol apa pun.

Adapter baru dirancang sebagai batas kepercayaan:

```ts
// Kontrak data yang DITERIMA dari Katalog Nasional; data di luar kontrak ditolak
const KatalogBook = z.object({
  isbn: z.string().regex(/^\d{13}$/),
  title: z.string().min(1).max(300),
  authors: z.array(z.string().min(1).max(120)).max(20),
  synopsis: z.string().max(5000),             // diperlakukan sebagai teks biasa, bukan HTML
  coverUrl: z.string().url().optional(),      // diambil hanya lewat kontrol API7 (allow-list host CDN katalog)
});

async function fetchFromKatalog(isbn: string): Promise<z.infer<typeof KatalogBook>> {
  if (!/^\d{13}$/.test(isbn)) throw new IntegrationError("isbn-tidak-valid");
  const res = await fetch(`https://api.katalog-nasional.example/v1/books/${isbn}`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${await katalogToken()}` },
    redirect: "manual",                  // redirect tidak diikuti otomatis
    signal: AbortSignal.timeout(5_000),  // batas waktu
  });
  if (res.status >= 300 && res.status < 400) throw new IntegrationError("redirect-tidak-diizinkan");
  if (!res.ok) throw new IntegrationError(`status-${res.status}`);
  if (!res.headers.get("content-type")?.startsWith("application/json")) {
    throw new IntegrationError("tipe-konten-tidak-sesuai");
  }
  const body = await readJsonWithLimit(res, 512 * 1024); // batas ukuran 512 KiB
  return KatalogBook.parse(body);
}
```

Keputusan lain:

- Sinopsis disimpan dan ditampilkan sebagai **teks biasa**. Web app memakai *output encoding*; aplikasi
  Android menampilkannya di `TextView` sebagai teks, bukan di WebView.
- `coverUrl` hanya diambil bila host-nya ada di allow-list CDN Katalog Nasional, dengan seluruh kontrol
  [API7](API7-server-side-request-forgery.md).
- Seluruh penyimpanan memakai *query* berparameter. Hal ini berlaku untuk semua data, bukan hanya data
  dari mitra.

**Konteks B — DompetKu dan mitra pembayaran.** Mitra pembayaran mengirim webhook `payment.settled` ke
DompetKu. Rancangan awal langsung menandai transaksi lunas begitu webhook diterima. Rancangan baru:

```mermaid
sequenceDiagram
  autonumber
  participant M as Mitra pembayaran
  participant W as Penerima webhook DompetKu
  participant AD as Adapter mitra
  participant L as Layanan buku besar
  M->>W: POST /webhooks/mitra (payment.settled, event EVT-88120)
  W->>W: Verifikasi tanda tangan dan rentang waktu
  W->>W: Tolak bila EVT-88120 sudah pernah diproses
  W-->>M: 202 Accepted
  W->>AD: Proses EVT-88120 secara asinkron
  AD->>M: GET status transaksi TRX-90812 (TLS, timeout)
  M-->>AD: Status settled
  AD->>AD: Validasi skema dan nominal sesuai catatan internal
  AD->>L: Tandai TRX-90812 lunas
```

Langkah 6–8 adalah inti pola ini. DompetKu **tidak memercayai isi webhook begitu saja**. Webhook hanya
dianggap sebagai pemberitahuan bahwa ada sesuatu yang perlu diperiksa. Status transaksi kemudian
dikonfirmasi ulang lewat API mitra, dan nominalnya dicocokkan dengan catatan internal.

## 8. Dampak terhadap kerahasiaan data

- **Data terkirim ke tujuan yang salah.** Skenario kedua OWASP menggambarkan API yang menerima redirect
  `308` dari integrasi, lalu mengirim ulang data medis sensitif ke host lain karena redirect diikuti
  otomatis.
- **Berbagi data berlebih.** Request ke mitra memuat lebih banyak data pribadi daripada yang diperlukan.
- **Kanal tanpa TLS** membuka data di perjalanan (CWE-319).

## 9. Dampak terhadap integritas data

- Data mitra yang tidak divalidasi dapat memicu injeksi ketika dipakai dalam query, perintah, atau
  ditampilkan. Skenario pertama dan ketiga OWASP menggambarkan data dari layanan pihak ketiga yang
  berujung pada injeksi SQL di sistem konsumennya.
- Status atau nilai palsu, seperti status pembayaran atau kurs, dapat mengubah catatan keuangan.
- Data yang rusak menyebar ke seluruh sistem dan sulit dibersihkan setelahnya.

## 10. Dampak terhadap ketersediaan layanan

- Mitra yang lambat tanpa *timeout* menahan thread dan koneksi, sehingga API Anda ikut lambat.
- Response yang sangat besar tanpa batas ukuran menghabiskan memori.
- Percobaan ulang yang agresif saat mitra bermasalah memperburuk keadaan bagi kedua pihak.

## 11. Tanggung jawab backend

- **Nilai postur keamanan API penyedia** sebelum integrasi. OWASP: *"When evaluating service providers,
  assess their API security posture."*
- **Pastikan semua interaksi API memakai kanal aman (TLS)**, dengan verifikasi sertifikat yang tidak
  dimatikan.
- **Selalu validasi dan sanitasi data** dari API terintegrasi sebelum dipakai.
- **Simpan allow-list lokasi redirect** yang dikenal. OWASP: *"do not blindly follow redirects"*.
- Terapkan **timeout dan batas ukuran response**, serta *circuit breaker*.
- Pusatkan integrasi di **adapter** sehingga semua kontrol berada di satu tempat.
- Kirim **data seminimal mungkin** ke mitra, dan gunakan kredensial berhak minimum untuk setiap mitra.
- Untuk webhook masuk: **verifikasi keaslian**, cegah pemrosesan ulang (*replay*), dan konfirmasi ulang
  status penting melalui API mitra.

## 12. Tanggung jawab frontend

- Data yang berasal dari pihak ketiga, termasuk yang sudah disimpan backend, tetap ditampilkan dengan
  *output encoding* sesuai konteks. Jangan menyisipkannya sebagai HTML mentah.
- Bila konten HTML dari pihak ketiga memang diperlukan, sanitasi dengan pustaka yang terpelihara dan
  dukung dengan Content Security Policy.
- Bila frontend memanggil API pihak ketiga secara langsung, misalnya peta atau pencarian, perlakukan
  response-nya sebagai input tak tepercaya.

## 13. Tanggung jawab Android client

- Tampilkan data dari pihak ketiga sebagai teks biasa bila memungkinkan, alih-alih merendernya sebagai
  HTML di WebView.
- Jangan memuat konten pihak ketiga ke WebView yang memiliki *JavaScript bridge*. Dokumentasi Android
  mengingatkan bahwa objek yang disuntikkan melalui *bridge* tersedia di semua *frame*, dan origin
  pemanggilnya tidak dapat diverifikasi (lihat [CORS](../../http-reference/cors-headers/INDEX.md) bagian
  WebView).
- Bila aplikasi memanggil API pihak ketiga secara langsung: terapkan TLS sesuai Network Security
  Configuration, *timeout*, validasi response, dan jangan menyimpan kredensial mitra di APK.
- Kredensial yang bersifat rahasia untuk API mitra sebaiknya hanya ada di backend. Aplikasi memanggil
  backend, lalu backend memanggil mitra.

## 14. Desain komunikasi HTTP yang aman

| Aspek | Desain request keluar |
|---|---|
| Kanal | HTTPS dengan verifikasi sertifikat dan hostname |
| Tipe yang diharapkan | Header `Accept` eksplisit, lalu periksa `Content-Type` response |
| Waktu | *Timeout* koneksi dan total |
| Ukuran | Batas ukuran body response |
| Redirect | Tidak diikuti otomatis; hanya ke tujuan dalam allow-list setelah diperiksa |
| Percobaan ulang | Hanya untuk operasi idempoten, dengan *backoff* dan menghormati `Retry-After` |

**Mengapa `307` dan `308` perlu perhatian khusus?** RFC 9110 menyatakan bahwa pada `307`, user agent
*"MUST NOT change the request method if it performs an automatic redirection"*. Bagian 15.4 juga
menjelaskan bahwa `308` dibuat *"to unambiguously indicate method-preserving redirects"*. Artinya, bila
HTTP client mengikuti redirect ini secara otomatis untuk request `POST`, **body request, termasuk data
sensitif di dalamnya, dikirim ulang ke lokasi baru**. Inilah mekanisme di balik skenario kedua OWASP.

Contoh statis response dari integrasi yang **tidak** diikuti oleh adapter:

```http
HTTP/1.1 308 Permanent Redirect
Location: https://penerima-lain.example/v2/laporan
Content-Length: 0
```

Adapter mencatat kejadian ini, menandai pengiriman gagal, dan tidak mengirim ulang data ke
`penerima-lain.example` karena host tersebut tidak ada di allow-list. Perubahan alamat resmi mitra
diproses lewat jalur perubahan konfigurasi yang ditinjau, bukan lewat redirect.

## 15. Penanganan error yang sesuai

- **Petakan error mitra ke domain error Anda sendiri.** Jangan meneruskan body error mitra ke client,
  karena dapat memuat detail internal mitra atau informasi yang tidak relevan.
- Bila API Anda tidak dapat melayani karena mitra bermasalah, gunakan status yang konsisten. RFC 9110
  mendefinisikan `502 Bad Gateway` untuk kondisi ketika server *"received an invalid response from an
  inbound server"* dan `504 Gateway Timeout` ketika server *"did not receive a timely response from an
  upstream server"*. `503` + `Retry-After` dapat dipakai bila Anda sengaja menghentikan fitur sementara.
- Pertimbangkan **degradasi bertahap**: tampilkan data terakhir yang tersimpan disertai keterangan
  "diperbarui terakhir pada", alih-alih gagal total.

```http
HTTP/1.1 503 Service Unavailable
Retry-After: 120
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/layanan-mitra-tidak-tersedia", "title": "Data katalog sementara tidak dapat diperbarui", "status": 503, "detail": "Silakan coba lagi beberapa saat lagi."}
```

> **Penting:** Status code saja tidak dapat dipakai untuk menyimpulkan konsumsi API yang tidak aman.
> Respons `502` atau `503` adalah kejadian normal saat mitra bermasalah. Respons `200` yang mulus juga
> tidak menunjukkan apakah data mitra sudah divalidasi atau apakah redirect diikuti secara buta.
> Penilaian dilakukan dengan meninjau adapter, konfigurasi HTTP client, dan alur data.

## 16. Header yang relevan apabila memang berlaku

| Header | Arah | Peran |
|---|---|---|
| `Accept` | Request keluar | Menyatakan tipe yang diharapkan dari mitra |
| `Content-Type` | Response mitra | Dicocokkan dengan tipe yang diharapkan sebelum diurai |
| `Content-Length` | Response mitra | Penolakan awal untuk response terlalu besar; batas tetap ditegakkan saat membaca |
| `Location` | Response mitra | Tidak diikuti otomatis; dibandingkan dengan allow-list |
| `Retry-After` | Response mitra | Dihormati saat mitra membatasi (`429`) atau tidak tersedia (`503`) |
| `Authorization` | Request keluar | Membawa kredensial ke mitra; kredensial berhak minimum dan dirotasi |
| Header tanda tangan webhook | Request masuk dari mitra | Formatnya bergantung pada penyedia. Standar umum untuk tanda tangan pesan HTTP tersedia di RFC 9421 (HTTP Message Signatures, Februari 2024) |

## 17. Logging dan monitoring defensif

Catat setiap interaksi integrasi dengan cukup konteks untuk diagnosis, tanpa mencatat data sensitif:

```json
{
  "datetime": "2026-12-24T02:10:44+07:00",
  "appid": "perpustakaan.sync.katalog",
  "event": "input_validation_fail:synopsis,katalog-nasional",
  "level": "WARN",
  "description": "Data buku dari Katalog Nasional melampaui batas panjang sinopsis; record dikarantina",
  "provider": "katalog-nasional",
  "isbn": "9786020000001",
  "latency_ms": 412,
  "status": 200
}
```

Event `input_validation_fail` diambil dari Logging Cheat Sheet. Di sini posisi `userid` diisi pengenal
mitra, karena sumber datanya adalah mitra, bukan pengguna.

Yang dipantau:

- Tingkat kegagalan validasi per mitra. Lonjakan dapat menandakan perubahan kontrak atau penyusupan di
  pihak mitra.
- Latensi, tingkat error, dan status *circuit breaker* per mitra.
- Redirect yang ditolak dan perubahan sertifikat mitra.
- Webhook yang gagal verifikasi tanda tangan atau terdeteksi sebagai pengiriman ulang.

## 18. Pencegahan

Rekomendasi OWASP untuk API10:2023, ditulis ulang:

1. **Nilai postur keamanan API** penyedia saat mengevaluasi penyedia layanan.
2. **Pastikan semua interaksi API** berlangsung melalui kanal komunikasi yang aman (TLS).
3. **Selalu validasi dan sanitasi** data dari API terintegrasi dengan benar sebelum dipakai.
4. **Simpan allow-list lokasi** yang mungkin menjadi tujuan redirect dari API terintegrasi; jangan
   mengikuti redirect secara buta.

Tambahan praktik: adapter integrasi sebagai batas kepercayaan tunggal, *timeout* dan batas ukuran,
*query* berparameter di seluruh sistem, minimisasi data ke mitra, serta verifikasi webhook disertai
konfirmasi ulang.

## 19. Mitigasi

- ***Circuit breaker* dan *fallback*** agar kegagalan mitra tidak merambat.
- **Karantina data**: record yang gagal validasi disimpan terpisah untuk ditinjau, tidak langsung
  dibuang atau dipakai.
- ***Kill switch* per integrasi** untuk memutus mitra yang diduga disusupi tanpa deploy ulang.
- **Rotasi kredensial mitra** secara berkala dan segera setelah insiden.
- **Pemantauan kontrak**: uji otomatis yang memeriksa response mitra terhadap skema di lingkungan uji.
- **Rencana respons insiden bersama mitra**: kontak darurat, jalur komunikasi, dan kesepakatan
  pemberitahuan.

## 20. Kesalahan pemahaman yang umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Mitra tepercaya, jadi datanya aman." | Mitra dapat keliru, berubah, atau disusupi. Data mitra tetap input tak tepercaya. |
| "HTTPS menjamin datanya benar." | TLS melindungi kanal, bukan kebenaran isi data. |
| "Pengaturan bawaan HTTP client sudah aman." | Kebijakan redirect, *timeout*, dan batas ukuran berbeda antarpustaka. Tetapkan secara eksplisit. |
| "Validasi hanya untuk input pengguna." | Semua data yang melewati batas kepercayaan harus divalidasi. |
| "Redirect dari mitra selalu aman diikuti." | Redirect `307`/`308` mengirim ulang body ke lokasi baru. |
| "Webhook dari mitra pasti asli." | Verifikasi tanda tangan, cegah *replay*, dan konfirmasi ulang status penting. |

## 21. Ringkasan

Unsafe Consumption of APIs terjadi ketika API Anda memperlakukan API lain dengan standar keamanan yang
lebih lemah daripada terhadap pengguna. Akar masalahnya adalah tidak adanya batas kepercayaan eksplisit di
titik integrasi. Penyelesaiannya adalah adapter integrasi yang menegakkan TLS, validasi skema,
*timeout*, batas ukuran, dan kebijakan redirect, ditambah verifikasi webhook, minimisasi data, serta
penilaian postur keamanan penyedia.

> **Poin kunci:**
> - Data dari API lain adalah input tak tepercaya, sama seperti input pengguna.
> - Pusatkan integrasi di adapter yang menjadi batas kepercayaan.
> - TLS, *timeout*, batas ukuran, dan validasi skema wajib untuk setiap request keluar.
> - Jangan mengikuti redirect secara buta; `307`/`308` mengirim ulang body ke lokasi baru.
> - Webhook hanyalah pemberitahuan. Verifikasi keasliannya, lalu konfirmasi ulang status penting lewat
>   API mitra.

## 22. Pertanyaan evaluasi

1. Mengapa OWASP menyoroti kecenderungan pengembang memercayai data pihak ketiga lebih dari input
   pengguna? Berikan contoh dari sistem yang Anda kenal.
2. Jelaskan mekanisme di balik skenario redirect `308` pada halaman OWASP, dan kontrol apa yang
   mencegahnya.
3. Rancang adapter untuk layanan verifikasi alamat yang dipakai DompetKu, lengkap dengan skema,
   *timeout*, dan perilaku saat gagal.
4. Mengapa DompetKu mengonfirmasi ulang status transaksi melalui API mitra walaupun webhook sudah
   terverifikasi tanda tangannya?
5. Bagaimana `coverUrl` dari Katalog Nasional menghubungkan kategori API10 dengan API7?
6. Sebutkan tiga metrik yang perlu dipantau per mitra dan jelaskan apa artinya bila metrik itu melonjak.

## 23. Referensi resmi

- OWASP API Security Top 10 2023 — API10:2023 Unsafe Consumption of APIs: https://api-security.owasp.org/editions/2023/en/0xaa-unsafe-consumption-of-apis/
- OWASP Web Service Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Web_Service_Security_Cheat_Sheet.html
- OWASP Input Validation Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html
- OWASP Injection Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html
- OWASP Transport Layer Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html
- OWASP Unvalidated Redirects and Forwards Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html
- OWASP Logging Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- CWE-20: Improper Input Validation: https://cwe.mitre.org/data/definitions/20.html
- CWE-200: Exposure of Sensitive Information to an Unauthorized Actor: https://cwe.mitre.org/data/definitions/200.html
- CWE-319: Cleartext Transmission of Sensitive Information: https://cwe.mitre.org/data/definitions/319.html
- RFC 9110 §15.4 (Redirection), §15.6.3 (502), §15.6.5 (504): https://www.rfc-editor.org/rfc/rfc9110.html
- RFC 9421 — HTTP Message Signatures: https://www.rfc-editor.org/rfc/rfc9421.html
- Android Developers — Insecure WebView native bridges: https://developer.android.com/privacy-and-security/risks/insecure-webview-native-bridges

Terakhir diverifikasi: 2026-12-24.
