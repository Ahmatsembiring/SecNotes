---
description: "Siklus hidup request–response dari ujung ke ujung, sifat stateless HTTP dan cara aplikasi menyimpan state, serialization, idempotency, retry, timeout, konkurensi, dan correlation ID."
related:
  - http-reference/status-codes/409-conflict.md
  - http-reference/status-codes/412-precondition-failed.md
---

# Siklus Request–Response dan State

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menguraikan
> siklus request–response dari ujung ke ujung beserta titik kegagalannya, (2) menjelaskan
> arti "HTTP itu stateless" dan cara aplikasi tetap "mengingat" pengguna, (3) menjelaskan
> risiko keamanan pada serialization, retry, dan konkurensi, serta (4) merancang
> operasi yang aman diulang.

> **Prasyarat:** [Komponen infrastruktur API](03-komponen-infrastruktur-api.md).

## Siklus lengkap dalam dua belas langkah

Misalkan anggota menekan tombol **Pinjam** untuk sebuah e-book di aplikasi Android
Perpustakaan Nusantara. Berikut yang terjadi, beserta kemungkinan kegagalan di setiap
langkah:

| # | Komponen | Apa yang terjadi | Bila gagal (contoh) |
|---|---|---|---|
| 1 | Aplikasi | Menyusun request `POST /v1/loans` berisi `bookId`, melampirkan access token | Validasi form di aplikasi menolak (tidak ada request) |
| 2 | Jaringan | DNS, koneksi, TLS (lihat artikel sebelumnya) | Timeout, sertifikat tidak valid → koneksi dibatalkan |
| 3 | CDN/WAF | Request diteruskan (tidak di-cache karena `POST`) | Diblokir aturan WAF → umumnya `403` dari edge |
| 4 | Gateway | Validasi token dasar, batas laju | Token kedaluwarsa → `401`; terlalu banyak request → `429` |
| 5 | Middleware | Batas ukuran body, parsing JSON | Body terlalu besar → `413`; JSON rusak → `400`; `Content-Type` tidak didukung → `415` |
| 6 | Middleware | Validasi skema input | Field wajib hilang atau tipe salah → `400` atau `422` |
| 7 | Handler | Otorisasi fungsi: apakah anggota aktif boleh meminjam? | Akun diblokir → `403` |
| 8 | Handler | Aturan bisnis: kuota pinjaman, ketersediaan salinan | Kuota habis atau salinan habis → `409` |
| 9 | Database | Transaksi: kurangi stok salinan, buat data pinjaman | Database tidak tersedia → `503`; error tak terduga → `500` |
| 10 | Queue | Kirim pesan "jadwalkan pengingat jatuh tempo" | Gagal publish → dicatat dan dicoba ulang oleh sistem, bukan oleh pengguna |
| 11 | Handler | Membentuk response `201 Created` + `Location` | — |
| 12 | Aplikasi | Menampilkan konfirmasi | Response tidak sampai (koneksi putus) → aplikasi **tidak tahu** apakah pinjaman tercipta |

Perhatikan baris 12. Kondisi "request mungkin sudah diproses tetapi client tidak
menerima jawabannya" adalah kenyataan sehari-hari jaringan seluler. Cara menangani
kondisi ini dibahas di bagian [Idempotency, retry, dan timeout](#idempotency-retry-dan-timeout).

Daftar status code di tabel hanyalah pola yang lazim, bukan aturan mutlak; rincian setiap
kode ada di [Status Code Dictionary](/http-reference/status-codes).

## HTTP bersifat stateless

RFC 9110 membuka definisinya dengan menyebut HTTP sebagai protokol yang **stateless**.
Artinya, setiap request harus membawa semua informasi yang dibutuhkan server untuk
memahaminya. Server tidak wajib mengingat request sebelumnya dari client yang sama —
bahkan request berikutnya bisa saja ditangani instance server yang berbeda di belakang
load balancer.

Namun aplikasi jelas perlu "mengingat": siapa yang sedang login, isi keranjang, langkah
ke berapa dalam proses pendaftaran. State ini disimpan **di atas** HTTP dengan salah satu
dari dua pendekatan utama.

### Pendekatan 1: session di sisi server

Server menyimpan data sesi (misalnya di database atau cache) dan memberi client sebuah
**session ID** acak, biasanya lewat cookie. Pada request berikutnya, client mengirim
session ID, dan server mencari data sesinya.

### Pendekatan 2: token mandiri (self-contained)

Server menerbitkan token yang **berisi** informasi identitas dan masa berlaku, ditandatangani
secara kriptografis (misalnya JWT). Server cukup memverifikasi tanda tangan tanpa
mencari ke penyimpanan sesi.

| Aspek | Session di server | Token mandiri (mis. JWT) |
|---|---|---|
| Letak state | Penyimpanan server | Di dalam token yang dibawa client |
| Pencabutan (logout, blokir akun) | Mudah: hapus sesi | Sulit sebelum token kedaluwarsa; butuh daftar pencabutan atau masa berlaku pendek |
| Skalabilitas | Butuh penyimpanan sesi bersama antar-instance | Verifikasi lokal di setiap instance |
| Ukuran yang dikirim | Kecil (ID acak) | Lebih besar (berisi klaim) |
| Kerahasiaan isi | Isi sesi tidak terlihat client | Isi JWT yang hanya ditandatangani dapat **dibaca** siapa pun yang memegangnya |
| Cocok untuk | Website tradisional dengan cookie | API yang dipakai banyak layanan, arsitektur terdistribusi |

> **Analogi:** Session di server seperti **karcis parkir** bernomor: karcisnya sendiri
> tidak berarti apa-apa, petugas harus mencocokkan nomornya dengan buku catatan. Token
> mandiri seperti **surat izin bertanda tangan pejabat**: penjaga cukup memeriksa keaslian
> tanda tangan dan tanggal berlakunya — tetapi surat yang sudah beredar sulit ditarik
> kembali sebelum masa berlakunya habis.

Keduanya sah dipakai; pilihannya adalah soal trade-off. Detail keamanan masing-masing
dibahas di [Modul 05](../05-authentication/01-identifikasi-autentikasi-dan-sesi.md).

## Serialization dan deserialization

**Serialization** adalah mengubah struktur data di memori menjadi format yang dapat
dikirim (misalnya JSON). **Deserialization** adalah kebalikannya: server membaca JSON dari
body request dan mengubahnya menjadi objek di program.

Tahap ini terlihat sepele, tetapi menjadi sumber beberapa kelas masalah:

- **Properti tak terduga.** Bila framework otomatis memetakan **semua** properti JSON ke
  objek database, client dapat menyisipkan properti yang tidak seharusnya ia ubah —
  misalnya `"role": "librarian"` saat memperbarui profil. Inilah *mass assignment*, bagian
  dari [API3:2023](../07-owasp-api-security/API3-broken-object-property-level-authorization.md).
  Solusinya: tetapkan daftar properti yang boleh ditulis (*allowlist*) per operasi.
- **Data berlebih saat serialization.** Kebalikannya, mengubah seluruh objek database
  menjadi JSON dapat ikut mengirim properti internal (hash kata sandi, catatan internal).
  Bentuk response secara eksplisit.
- **Struktur yang sangat besar atau dalam.** JSON dengan jutaan elemen atau nesting yang
  sangat dalam menghabiskan memori dan CPU parser. Batasi ukuran body dan kedalaman
  (terkait [API4:2023](../07-owasp-api-security/API4-unrestricted-resource-consumption.md)).
- **Deserialization format objek native.** Beberapa bahasa punya mekanisme serialisasi
  objek yang dapat memicu eksekusi kode ketika membaca data tidak tepercaya. Gunakan
  format data sederhana (JSON) dengan parser standar dan validasi skema; hindari
  deserialisasi objek native dari input client.
- **Perbedaan tafsir.** Dua parser dapat menafsirkan JSON yang ambigu secara berbeda
  (misalnya kunci duplikat). RFC 8259 menyatakan nama dalam objek **SHOULD** unik;
  konfigurasikan parser untuk menolak kunci duplikat bila memungkinkan, terutama ketika
  satu request diproses lebih dari satu komponen.

## Idempotency, retry, dan timeout

### Masalah: jaringan tidak pernah sempurna

Ketika request gagal karena timeout, client menghadapi pertanyaan sulit: **apakah server
sudah memprosesnya?** Mengulang request bisa berarti melakukan aksi dua kali.

- Untuk `GET`, mengulang tidak berbahaya — tidak ada perubahan state.
- Untuk `DELETE /v1/reservations/R-88`, mengulang juga aman secara state: reservasi
  tetap terhapus. Method ini **idempotent**.
- Untuk `POST /v1/loans`, mengulang bisa membuat **dua** pinjaman. Pada DompetKu, mengulang
  `POST /v1/transfers` bisa memindahkan uang dua kali.

**Idempotent** berarti efek yang dimaksud di server sama, baik request dikirim sekali
maupun berkali-kali. RFC 9110 menetapkan `PUT`, `DELETE`, dan method *safe* (`GET`,
`HEAD`, `OPTIONS`, `TRACE`) sebagai idempotent; `POST` dan `PATCH` tidak dijamin
idempotent. Pembahasan lengkap ada di
[HTTP methods dan sifatnya](../03-http-request/02-http-methods-dan-sifatnya.md).

### Solusi: kunci idempotensi

Pola yang banyak dipakai untuk operasi `POST` penting adalah **idempotency key**: client
membuat ID unik untuk **satu niat** (misalnya satu kali menekan tombol Pinjam) dan
mengirimkannya bersama request. Server menyimpan hasil pemrosesan per kunci; bila request
dengan kunci yang sama datang lagi, server mengembalikan hasil yang sama tanpa
memproses ulang.

```http
POST /v1/loans HTTP/1.1
Host: api.perpustakaan.example
Authorization: Bearer <access-token-fiktif>
Content-Type: application/json
Idempotency-Key: "5b1d2c9e-6f0a-4a57-9d2e-7c1b3a4f8e21"

{"bookId": "B-2041", "durationDays": 14}
```

Header `Idempotency-Key` sedang distandarkan oleh IETF dalam bentuk **Internet-Draft**
(belum menjadi RFC saat verifikasi). Draft tersebut mendefinisikan nilainya sebagai *String* dalam
format Structured Field (RFC 9651), sehingga ditulis di dalam tanda kutip seperti contoh di atas.
Banyak API sudah memakainya, tetapi perilakunya tetap
harus didokumentasikan di kontrak API Anda: berapa lama kunci disimpan, apa yang terjadi
bila kunci sama dipakai dengan body berbeda (umumnya ditolak), dan apa jawaban bila
request pertama masih diproses.

Dari sisi keamanan, kunci idempotensi harus diikat ke **identitas pemanggil**. Kunci
milik anggota A tidak boleh dapat dipakai untuk melihat hasil operasi anggota B.

### Timeout dan retry yang bertanggung jawab

- **Client** menetapkan timeout yang wajar dan mengulang hanya operasi yang aman diulang
  (method idempotent atau operasi dengan idempotency key).
- Ulangi dengan **jeda yang makin panjang** (*exponential backoff*) ditambah sedikit
  keacakan (*jitter*), agar ribuan client tidak mengulang serentak dan memperparah
  gangguan.
- Hormati header **`Retry-After`** pada response `429` atau `503`.
- **Server** juga menetapkan timeout ke database dan layanan lain, agar satu
  ketergantungan yang lambat tidak menghabiskan seluruh thread.

## Konkurensi: dua request di waktu yang sama

Perpustakaan Nusantara punya tepat **satu** salinan e-book tersisa. Dua anggota menekan
Pinjam pada detik yang sama. Bila server melakukan "cek stok" lalu "kurangi stok" sebagai
dua langkah terpisah tanpa penguncian, keduanya bisa lolos pemeriksaan — dan stok menjadi
minus. Kondisi ini disebut **race condition**.

```mermaid
sequenceDiagram
    participant A as Anggota A
    participant B as Anggota B
    participant S as Server
    participant D as Database
    A->>S: POST /v1/loans (B-2041)
    B->>S: POST /v1/loans (B-2041)
    S->>D: Cek stok untuk A → 1
    S->>D: Cek stok untuk B → 1
    S->>D: Kurangi stok untuk A → 0
    S->>D: Kurangi stok untuk B → -1 (seharusnya ditolak)
```

Pencegahannya ada di sisi server:

- **Operasi atomik** di database (misalnya pembaruan bersyarat "kurangi bila stok > 0")
  atau transaksi dengan penguncian yang tepat.
- **Constraint** di database sebagai jaring pengaman terakhir.
- Untuk pembaruan dokumen oleh pengguna (misalnya pustakawan mengedit data buku),
  gunakan **optimistic concurrency**: response `GET` menyertakan `ETag`, lalu request
  pembaruan mengirim `If-Match` dengan nilai tersebut. Bila data sudah berubah, server
  menolak dengan **`412 Precondition Failed`** sehingga perubahan orang lain tidak
  tertimpa diam-diam.
- Untuk konflik aturan bisnis (salinan sudah habis), jawab dengan **`409 Conflict`** dan
  pesan yang menjelaskan keadaan resource.

Race condition bukan hanya masalah keandalan. Pada sistem bernilai uang, ia bisa menjadi
masalah keamanan: saldo terpakai dua kali, kupon dipakai berulang, atau batas transaksi
terlampaui. Pengendaliannya adalah bagian dari desain alur bisnis yang aman
([API6:2023](../07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md)).

## Correlation ID dan observability

Satu klik pengguna dapat melibatkan gateway, beberapa service, dan worker. Agar
kejadiannya dapat ditelusuri, setiap request diberi **correlation ID** yang diteruskan ke
semua komponen dan dicatat di setiap log. Ada konvensi header non-standar seperti
`X-Request-ID`, serta spesifikasi W3C **Trace Context** (header `traceparent`) untuk
tracing terdistribusi.

Correlation ID juga berguna untuk pengguna dan tim dukungan: response error dapat
menyertakan ID tersebut (misalnya di field `instance` pada format RFC 9457) sehingga
laporan "transaksi saya gagal" dapat dicocokkan dengan log tanpa meminta pengguna
mengirim data sensitif. Lihat [Modul 11](../11-logging-monitoring/01-logging-dan-monitoring-api.md).

## Pertimbangan keamanan

- Jangan menyimpan keputusan keamanan di state yang dikendalikan client (misalnya field
  tersembunyi `isAdmin=false` di form atau klaim yang tidak ditandatangani).
- Batasi ukuran dan kompleksitas body sebelum deserialization.
- Rancang operasi bernilai tinggi agar aman diulang dan aman terhadap request bersamaan.
- Timeout dan retry harus dirancang dari dua sisi; retry tanpa batas adalah serangan
  ketersediaan yang dibuat sendiri.

## Kesalahan pemahaman umum

- **"Stateless berarti server tidak boleh menyimpan apa pun."** Stateless adalah sifat
  protokol; aplikasi tetap boleh menyimpan state di database atau penyimpanan sesi.
- **"JWT lebih aman daripada session karena terenkripsi."** JWT yang umum dipakai hanya
  **ditandatangani**, bukan dienkripsi; isinya dapat dibaca pemegang token.
- **"Kalau timeout, ulangi saja requestnya."** Aman untuk operasi idempotent; berbahaya
  untuk `POST` tanpa idempotency key.
- **"Race condition hanya terjadi di sistem besar."** Dua request bersamaan sudah cukup;
  aplikasi kecil dengan pengguna aktif pun dapat mengalaminya.

## Poin kunci

> **Poin kunci:** Setiap langkah siklus request–response punya titik gagal dan status code
> yang lazim. HTTP stateless; state aplikasi disimpan lewat session di server atau token
> mandiri, masing-masing dengan trade-off pencabutan dan skalabilitas. Deserialization
> harus dibatasi dan memakai allowlist properti. Operasi yang tidak idempotent perlu
> idempotency key, dan operasi bernilai tinggi harus aman terhadap request bersamaan.

## Pertanyaan evaluasi

1. Mengapa kondisi "koneksi putus setelah request terkirim" berbahaya bagi operasi
   `POST /v1/transfers` di DompetKu? Rancang solusinya.
2. Bandingkan session di server dan token mandiri dari sisi kemampuan memaksa logout
   seluruh perangkat seorang pengguna.
3. Apa itu mass assignment, dan pada tahap mana dari siklus request ia terjadi?
4. Dua pustakawan mengedit data buku yang sama secara bersamaan. Jelaskan bagaimana
   `ETag`, `If-Match`, dan `412 Precondition Failed` mencegah *lost update*.
5. Mengapa idempotency key harus terikat pada identitas pemanggil?

## Referensi

- RFC 9110 — HTTP Semantics (abstrak: HTTP sebagai protokol stateless; §9.2.2 *Idempotent
  Methods*; §13.1.1 *If-Match*; §15.5.13 *412 Precondition Failed*): https://www.rfc-editor.org/rfc/rfc9110.html
- RFC 8259 — The JavaScript Object Notation (JSON) Data Interchange Format: https://www.rfc-editor.org/rfc/rfc8259.html
- IETF Internet-Draft — The Idempotency-Key HTTP Header Field: https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/
- W3C Trace Context: https://www.w3.org/TR/trace-context/
- OWASP Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- OWASP Deserialization Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Deserialization_Cheat_Sheet.html
- OWASP Mass Assignment Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html

Terakhir diverifikasi: 2026-12-23.
