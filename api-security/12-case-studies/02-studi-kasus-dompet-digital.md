---
description: "Studi kasus desain menyeluruh API dompet digital DompetKu (fiktif): kebutuhan dan aset finansial, arsitektur, threat model, autentikasi dengan passkey dan step-up RFC 9470, identitas perangkat, otorisasi pengguna dan merchant, ledger dan state machine transaksi, penanganan 504 pada penarikan ke bank dengan Idempotency-Key, webhook ke merchant, perlindungan alur bisnis, error catalog, logging, dan pemetaan ke OWASP API Security Top 10 2023."
related:
  - http-reference/status-codes/504-gateway-timeout.md
  - api-security/05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md
---

# Studi Kasus: API Dompet Digital DompetKu

**DompetKu** adalah dompet digital fiktif. Penggunanya menyimpan saldo, mengirim uang ke pengguna lain,
membayar merchant, dan menarik saldo ke rekening bank. Berbeda dengan perpustakaan, hampir setiap
kesalahan di sini langsung berarti **uang hilang atau tercatat ganda**. Studi kasus ini menyoroti tiga
hal yang paling menentukan pada sistem finansial: integritas transaksi, penanganan ketidakpastian
(misalnya `504`), dan perlindungan alur bisnis dari otomasi.

> **Tujuan pembelajaran:** Setelah mempelajari studi kasus ini Anda dapat (1) merancang autentikasi
> berlapis dengan passkey, identitas perangkat, dan step-up, (2) merancang otorisasi untuk pengguna dan
> merchant, (3) menjelaskan peran ledger dan state machine transaksi, (4) menangani `504` pada operasi
> yang tidak idempoten tanpa transaksi ganda, (5) merancang webhook yang aman di kedua sisi, serta
> (6) memetakan setiap keputusan ke OWASP API Security Top 10 2023.

> **Prasyarat:** [Studi kasus perpustakaan digital](01-studi-kasus-perpustakaan-digital.md),
> [Siklus token, MFA, dan identitas perangkat](../05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md),
> [504 Gateway Timeout](../../http-reference/status-codes/504-gateway-timeout.md), dan
> [Desain penanganan error API](../10-error-handling/01-desain-penanganan-error-api.md).

> **Batas cakupan:** Seluruh organisasi, data, dan angka fiktif. Studi kasus ini tidak membahas
> ketentuan regulasi keuangan tertentu. Dalam sistem nyata, desain wajib menyesuaikan regulasi yang
> berlaku.

## 1. Latar belakang dan kebutuhan

| No | Kebutuhan bisnis | Kebutuhan keamanan yang diturunkan |
|---|---|---|
| K1 | Pengguna mendaftar dan memverifikasi nomor telepon | Batas pengiriman OTP; akun baru dibatasi fiturnya |
| K2 | Login dengan passkey, OTP sebagai cadangan | Faktor yang tahan *phishing*; batas percobaan |
| K3 | Transfer antarpengguna | Hanya dari dompet milik sendiri; tidak tercatat ganda |
| K4 | Transfer di atas Rp1.000.000 memerlukan konfirmasi tambahan | Step-up authentication |
| K5 | Tarik saldo ke rekening bank melalui Bank Mitra | Ketidakpastian jaringan ditangani tanpa penarikan ganda |
| K6 | Pembayaran ke merchant, termasuk Perpustakaan Nusantara | Merchant hanya melihat transaksinya sendiri |
| K7 | Merchant menerima notifikasi pembayaran (webhook) | Notifikasi dapat diverifikasi dan tidak dapat diulang |
| K8 | Merchant dapat melakukan *refund* | Hanya peran tertentu; batas nilai |
| K9 | Program referral memberi bonus | Tahan terhadap akun palsu dan otomasi |
| K10 | Riwayat dan ekspor mutasi | Pagination; ekspor asinkron |
| K11 | Penyesuaian saldo manual oleh tim operasional | Persetujuan dua orang dan log audit |

## 2. Aktor dan aset

| Aktor | Contoh | Cara mengakses |
|---|---|---|
| Pengguna | D-1180 dengan dompet W-3301 | Aplikasi Android |
| Merchant (pemilik) | MRC-0042 `toko-buku-sejahtera.example` | Dashboard web merchant |
| Merchant (kasir) | Akun kasir MRC-0042 | Dashboard web dengan hak terbatas |
| Tim operasional | Petugas penyesuaian saldo | Konsol internal terpisah |
| Mitra | Bank Mitra (`api.bank-mitra.example`) | Integrasi server ke server |

| Aset | Klasifikasi | Alasan |
|---|---|---|
| Saldo dan ledger | Kritis | Mewakili uang pengguna |
| Riwayat transaksi | Rahasia pribadi | Mengungkap kebiasaan dan relasi keuangan |
| Data identitas (nama, nomor telepon) | Rahasia pribadi | Data pribadi |
| Kunci perangkat dan token | Rahasia tertinggi | Membuka akses ke saldo |
| Rahasia webhook merchant | Rahasia | Memalsukan notifikasi pembayaran |

## 3. Arsitektur

```mermaid
flowchart LR
  subgraph CLIENT["Client"]
    APP["Aplikasi Android DompetKu"]
    MD["Dashboard merchant (web)"]
  end
  subgraph EDGE["Tepi"]
    GW["API gateway<br/>api.dompetku.example"]
    AS["Authorization server<br/>auth.dompetku.example"]
  end
  subgraph CORE["Layanan inti"]
    WAL["Layanan dompet"]
    TRF["Layanan transfer"]
    PAYO["Layanan penarikan"]
    LED[("Ledger")]
    IDEM[("Penyimpanan idempotensi")]
    RISK["Mesin risiko"]
    WH["Pengirim webhook"]
  end
  subgraph EXT["Pihak luar"]
    BANK["Bank Mitra"]
    MER["Server merchant"]
  end
  APP --> GW
  MD --> GW
  APP -.->|"passkey dan token"| AS
  GW --> WAL
  GW --> TRF
  GW --> PAYO
  TRF --> LED
  PAYO --> LED
  TRF --> IDEM
  PAYO --> IDEM
  TRF --> RISK
  PAYO --> RISK
  PAYO -->|"melalui egress proxy"| BANK
  WH -->|"melalui egress proxy"| MER
```

Keputusan arsitektur yang penting:

- **Ledger adalah sumber kebenaran.** Saldo dihitung dari catatan ledger yang hanya bertambah, bukan
  dari satu angka yang ditimpa.
- **Penyimpanan idempotensi terpisah.** Hasil setiap operasi uang disimpan bersama kunci idempotensinya.
- **Mesin risiko sebagai penasihat.** Layanan transfer meminta penilaian risiko, tetapi keputusan akhir
  tetap mengikuti aturan yang terdokumentasi.
- **Semua request keluar melalui egress proxy**, termasuk webhook ke merchant
  ([API7](../07-owasp-api-security/API7-server-side-request-forgery.md)).

## 4. Threat model ringkas

| Ancaman | Kategori STRIDE | Kategori OWASP API |
|---|---|---|
| Pengguna melihat atau mendebit dompet orang lain | *Elevation of privilege* | API1 |
| Akun diambil alih melalui OTP atau perangkat baru | *Spoofing* | API2 |
| Client mengirim `fee` atau `status` sendiri | *Tampering* | API3 |
| OTP dikirim berulang hingga biaya SMS membengkak | *Denial of service* (finansial) | API4 |
| Kasir melakukan *refund* bernilai besar | *Elevation of privilege* | API5 |
| Akun palsu massal memanen bonus referral | Penyalahgunaan alur bisnis | API6 |
| URL webhook merchant diarahkan ke jaringan internal | *Information disclosure* | API7 |
| Endpoint *debug* ledger terbuka di produksi | *Information disclosure* | API8 |
| Versi API lama tanpa step-up masih aktif | *Elevation of privilege* | API9 |
| Callback Bank Mitra dipercaya tanpa verifikasi | *Tampering* | API10 |
| `504` membuat client mengulang penarikan dan dana keluar dua kali | *Tampering* (integritas) | API4, API10 |
| Petugas operasional menyangkal penyesuaian saldo | *Repudiation* | (log audit) |

## 5. Autentikasi dan identitas perangkat

| Lapisan | Desain | Rujukan |
|---|---|---|
| Login | Passkey melalui Credential Manager; OTP SMS hanya cadangan dengan batas ketat | [Siklus token dan MFA](../05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md) |
| Token | Access token 5 menit; refresh token dirotasi dan terikat perangkat | RFC 9700 |
| Identitas perangkat | Pasangan kunci dibuat di Android Keystore saat aktivasi; kunci publik didaftarkan ke server | [Cross-Platform Security Concepts](../09-web-android-integration/01-cross-platform-security-concepts.md) |
| Perangkat baru | Masa tunggu sebelum transfer bernilai besar dapat dilakukan | [API2](../07-owasp-api-security/API2-broken-authentication.md) |
| Step-up | Transfer di atas Rp1.000.000 dan perubahan nomor telepon meminta autentikasi ulang | RFC 9470 |
| Sinyal integritas | Play Integrity sebagai masukan mesin risiko, bukan pengganti autentikasi | [API6](../07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md) |

Contoh statis challenge step-up dengan format RFC 9470. Contoh di RFC 9470 memakai status `401
Unauthorized` dengan error `insufficient_user_authentication`:

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer error="insufficient_user_authentication", error_description="Transfer di atas batas memerlukan verifikasi tambahan", acr_values="urn:dompetku:acr:mfa", max_age=300
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://dompetku.example/problems/autentikasi-tambahan-diperlukan", "title": "Verifikasi tambahan diperlukan", "status": 401}
```

`acr_values` menyebut tingkat autentikasi yang diminta, sedangkan `max_age` menyebut batas waktu
(dalam detik) sejak autentikasi aktif terakhir.

## 6. Otorisasi

### Pengguna

| Fungsi | Aturan objek |
|---|---|
| `GET /v1/wallets/{walletId}` | Dompet milik subjek |
| `POST /v1/transfers` | Dompet sumber **selalu** dompet milik subjek; client tidak mengirim ID dompet sumber |
| `GET /v1/transactions/{transactionId}` | Subjek adalah pengirim atau penerima |
| `POST /v1/payouts` | Rekening tujuan sudah diverifikasi milik subjek |

Keputusan "client tidak mengirim ID dompet sumber" menghapus satu peluang
[API1](../07-owasp-api-security/API1-broken-object-level-authorization.md) sepenuhnya: dompet sumber
ditentukan dari identitas di token, bukan dari body request.

### Merchant

| Fungsi | Pemilik | Kasir |
|---|---|---|
| Melihat transaksi merchant sendiri | Ya | Ya |
| *Refund* hingga Rp500.000 | Ya | Ya |
| *Refund* di atas Rp500.000 | Ya, dengan step-up | — |
| Mengubah URL webhook dan merotasi rahasia | Ya, dengan step-up | — |
| Mengelola akun kasir | Ya | — |

### Properti

| Tampilan | Properti yang dikirim |
|---|---|
| Penerima transfer (sebelum konfirmasi) | Nama tersamar, misalnya "D*** S***", dan tiga digit terakhir nomor telepon |
| Detail transaksi untuk pengirim | Jumlah, biaya, waktu, nama tersamar penerima, status |
| Detail transaksi untuk merchant | Jumlah, waktu, ID pesanan merchant; **tanpa** nomor telepon pengguna |
| Body `POST /v1/transfers` yang diterima | `recipientPhone`, `amount`, `note` saja; `fee`, `status`, dan `sourceWalletId` ditolak `422` |

### Konsol operasional

Penyesuaian saldo manual memerlukan **dua orang**: satu mengajukan, satu menyetujui, dan keduanya tidak
boleh orang yang sama. Konsol ini berada di host internal yang terpisah dan setiap aksinya tercatat
sebagai `authz_admin` ([API5](../07-owasp-api-security/API5-broken-function-level-authorization.md)).

## 7. Ledger dan state machine transaksi

Setiap perpindahan uang dicatat sebagai pasangan entri ledger: debit pada satu akun dan kredit pada akun
lain dengan jumlah yang sama. Saldo dompet adalah hasil penjumlahan entrinya. Entri tidak pernah diubah
atau dihapus. Koreksi dilakukan dengan entri pembalik.

```mermaid
stateDiagram-v2
  [*] --> DIBUAT: request diterima
  DIBUAT --> DIPROSES: validasi dan otorisasi lolos
  DIBUAT --> DITOLAK: saldo kurang atau aturan dilanggar
  DIPROSES --> BERHASIL: entri ledger tersimpan
  DIPROSES --> MENUNGGU_BANK: penarikan dikirim ke Bank Mitra
  MENUNGGU_BANK --> BERHASIL: bank mengonfirmasi
  MENUNGGU_BANK --> GAGAL: bank menolak
  GAGAL --> [*]: entri pembalik mengembalikan saldo
  BERHASIL --> [*]
  DITOLAK --> [*]
```

Aturan state machine:

- Transisi hanya boleh mengikuti panah di diagram. Transisi lain ditolak dan dicatat sebagai
  `sequence_fail`.
- Status hanya diubah oleh layanan inti, tidak pernah oleh client
  ([API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md)).
- Status `MENUNGGU_BANK` adalah keadaan yang sah dan ditampilkan apa adanya kepada pengguna, bukan
  dianggap gagal.

## 8. Menangani 504 pada penarikan ke bank

Penarikan saldo ke rekening bank adalah operasi **tidak idempoten** yang melibatkan pihak luar. Inilah
skenario yang paling rawan transaksi ganda.

### Desain endpoint

```http
POST /v1/payouts HTTP/1.1
Host: api.dompetku.example
Authorization: Bearer <token-akses-D-1180>
Idempotency-Key: "0c7d9a3e-6b21-4f58-9e4a-71d2c8b5f036"
Content-Type: application/json

{"bankAccountId": "BA-4410", "amount": 750000}
```

Layanan penarikan tidak menunggu Bank Mitra sebelum menjawab. Setelah validasi, saldo ditahan dan
response dikirim segera:

```http
HTTP/1.1 202 Accepted
Location: /v1/payouts/PO-6620
Content-Type: application/json
Cache-Control: no-store

{"id": "PO-6620", "status": "MENUNGGU_BANK", "amount": 750000}
```

### Ketika gateway tetap menjawab 504

Walaupun desainnya asinkron, gangguan di jalur internal tetap dapat membuat gateway berhenti menunggu
dan menjawab `504`. Saat itu, client **tidak tahu** apakah penarikan sudah tercatat.

```mermaid
sequenceDiagram
  autonumber
  participant A as Aplikasi (D-1180)
  participant G as API gateway
  participant P as Layanan penarikan
  participant I as Penyimpanan idempotensi
  A->>G: POST /v1/payouts (kunci K)
  G->>P: Teruskan
  P->>I: Kunci K baru, tandai sedang diproses
  Note over G,P: Layanan lambat, gateway berhenti menunggu
  G-->>A: 504 Gateway Timeout
  P->>I: Simpan hasil PO-6620 untuk kunci K
  A->>A: Tampilkan "menunggu konfirmasi", bukan "gagal"
  A->>G: Ulangi POST /v1/payouts dengan kunci K yang sama
  G->>P: Teruskan
  P->>I: Kunci K sudah selesai, body sama
  P-->>A: 202 dengan PO-6620 yang sama (bukan penarikan baru)
```

Perilaku kunci idempotensi mengikuti Internet-Draft `draft-ietf-httpapi-idempotency-key-header-09`
dan didokumentasikan di kontrak API:

| Keadaan saat client mengulang | Response |
|---|---|
| Request pertama sudah selesai, body sama | Hasil yang sama (`202` dengan `PO-6620`) |
| Request pertama masih diproses | `409`; draft: *"SHOULD reply with an HTTP `409` status code"* |
| Kunci sama tetapi body berbeda, misalnya jumlah diubah | `422`; draft: *"SHOULD reply with an HTTP `422` status code"* |
| Kunci tidak dikirim | `400`; endpoint ini mewajibkan kunci |

Keputusan pendukung:

- **Kunci gabungan.** Kunci disimpan bersama ID pengguna, sesuai saran draft untuk menggabungkan kunci
  dari client dengan atribut yang hanya diketahui server.
- **Kunci acak.** Draft menganjurkan *"a UUID [RFC9562] or a similar random identifier"*. Format kunci
  divalidasi sebelum dipakai.
- **Masa berlaku dipublikasikan.** Kunci disimpan 24 jam. Draft menyatakan server *"SHOULD define such
  expiration policy and publish it in the documentation"*.
- **Rekonsiliasi.** Tugas terjadwal mencocokkan status `MENUNGGU_BANK` dengan laporan Bank Mitra.
  Selisih memicu alert.

Pola ini menerapkan panduan di halaman [504 Gateway Timeout](../../http-reference/status-codes/504-gateway-timeout.md):
untuk operasi tidak idempoten, client tidak langsung mengulang dengan request baru, tetapi memeriksa
status atau mengulang dengan kunci yang sama.

## 9. Webhook ke merchant

Ketika pengguna membayar merchant, DompetKu mengirim event ke URL webhook merchant, misalnya `WH-2207`
milik MRC-0042.

| Aspek | Desain |
|---|---|
| Pendaftaran URL | Hanya `https`; host di-resolve dan ditolak bila mengarah ke alamat non-publik; redirect tidak diikuti ([API7](../07-owasp-api-security/API7-server-side-request-forgery.md)) |
| Pengiriman | Melalui egress proxy; *timeout* singkat; diulang dengan jeda bertambah bila gagal |
| Keaslian | Setiap event ditandatangani. RFC 9421 (*HTTP Message Signatures*) adalah salah satu standar yang dapat dipakai |
| Pengulangan | Event membawa ID unik (misalnya `EVT-88120`) dan waktu pembuatan; merchant menolak event yang sudah diproses atau terlalu lama |
| Isi | Data minimum: ID event, ID transaksi, jumlah, status. Merchant mengonfirmasi detail melalui API |
| Rotasi rahasia | Dua rahasia berlaku bersamaan selama masa transisi; rotasi memerlukan step-up |

Pengiriman bersifat *at-least-once*: merchant dapat menerima event yang sama lebih dari sekali dan harus
menangani duplikat berdasarkan ID event. Sisi penerima, yaitu Perpustakaan Nusantara, dibahas di
[studi kasus perpustakaan digital](01-studi-kasus-perpustakaan-digital.md).

## 10. Perlindungan alur bisnis

| Alur | Penyalahgunaan yang diantisipasi | Kontrol |
|---|---|---|
| Referral | Akun palsu massal untuk memanen bonus | Bonus diberikan setelah transaksi nyata pertama penerima; batas referral per perangkat; masa tahan bonus |
| Pendaftaran | Pembuatan akun otomatis | Verifikasi nomor telepon dengan batas; sinyal integritas perangkat sebagai masukan risiko |
| Transfer | Pencucian dana cepat lewat banyak akun | Batas harian; perangkat baru dibatasi; pola dipantau mesin risiko |
| Promo pembayaran | Satu orang memakai banyak akun | Batas per identitas terverifikasi, bukan per akun |
| OTP | Pengiriman berulang yang membebani biaya | 3 OTP per 15 menit per nomor; jeda bertambah ([API4](../07-owasp-api-security/API4-unrestricted-resource-consumption.md)) |

Kontrol ini dirancang bersama tim bisnis, karena ambangnya menyeimbangkan kenyamanan pengguna dan risiko
([API6](../07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md)).

## 11. Error catalog

| `type` (di bawah `https://dompetku.example/problems/`) | Status | Kapan |
|---|---|---|
| `validasi-gagal` | `422` | Body melanggar skema, termasuk properti terlarang |
| `kunci-idempotensi-wajib` | `400` | `Idempotency-Key` tidak dikirim |
| `kunci-idempotensi-tidak-cocok` | `422` | Kunci sama dengan body berbeda |
| `transaksi-sedang-diproses` | `409` | Pengulangan saat request pertama belum selesai |
| `saldo-tidak-cukup` | `409` | Saldo tidak mencukupi |
| `batas-harian-terlampaui` | `409` | Batas transaksi harian tercapai |
| `autentikasi-tambahan-diperlukan` | `401` | Step-up diperlukan, disertai challenge RFC 9470 |
| `batas-laju` | `429` | Terlalu banyak request; `Retry-After` disertakan |
| `bank-mitra-tidak-tersedia` | `503` | *Circuit breaker* ke Bank Mitra terbuka; `Retry-After` disertakan |
| `kesalahan-server` | `500` | Error tak terduga |

Dua catatan:

- Status `402 Payment Required` **tidak** dipakai. RFC 9110 mencadangkannya untuk penggunaan di masa
  depan.
- Pesan `saldo-tidak-cukup` hanya muncul untuk dompet milik subjek. Transfer ke nomor yang tidak
  terdaftar dijawab dengan pesan yang tidak mengungkap apakah nomor itu memiliki akun.

## 12. Logging dan monitoring

| Event | Kapan | Alert |
|---|---|---|
| `authn_login_fail`, `authn_login_fail_max` | Login gagal | Lonjakan dari banyak akun lewat satu sumber |
| `authn_token_reuse` | Refresh token lama dipakai lagi | Setiap kemunculan; seluruh sesi perangkat dicabut |
| `authz_fail` | Akses dompet atau transaksi orang lain ditolak | Satu subjek, banyak objek berbeda |
| `authz_admin` | Penyesuaian saldo manual | Setiap penyesuaian di atas nilai tertentu |
| `sequence_fail` | Transisi status tidak sah | Setiap kemunculan |
| `excess_rate_limit_exceeded` | OTP atau transfer melampaui batas | Lonjakan dibanding pola normal |
| `input_validation_fail` | Callback Bank Mitra tidak valid | Setiap kemunculan |
| Selisih rekonsiliasi (khusus) | Ledger berbeda dengan laporan bank | Prioritas tertinggi |
| Kegagalan verifikasi tanda tangan callback (khusus) | Callback tanpa tanda tangan yang sah | Setiap kemunculan |

Log audit perpindahan uang disimpan di penyimpanan *append-only* dengan deteksi perubahan. Log tidak
pernah memuat token, OTP, atau nomor rekening lengkap
([Logging dan monitoring API](../11-logging-monitoring/01-logging-dan-monitoring-api.md)).

## 13. Keputusan per client

| Client | Keputusan |
|---|---|
| Aplikasi Android | NSC tanpa *cleartext* dan tanpa CA pengguna di rilis; kunci perangkat dan token di Android Keystore; tidak ada data sensitif di `logcat`; login tidak memakai WebView |
| WebView promosi | Hanya memuat `https://dompetku.example/promo`; tanpa jembatan JavaScript; tanpa token |
| Dashboard merchant | Cookie sesi `HttpOnly`, `Secure`, `__Host-`; pemeriksaan `Origin` untuk request yang mengubah data; CORS allow-list persis untuk origin dashboard |
| Server merchant | Menerima webhook, memverifikasi tanda tangan, dan mengonfirmasi melalui API |

## 14. Pemetaan ke OWASP API Security Top 10 2023

| Kategori | Kontrol dalam desain ini | Bagian |
|---|---|---|
| [API1](../07-owasp-api-security/API1-broken-object-level-authorization.md) | Dompet sumber dari token; aturan objek transaksi | 6 |
| [API2](../07-owasp-api-security/API2-broken-authentication.md) | Passkey, identitas perangkat, rotasi refresh token, step-up | 5 |
| [API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md) | Body allow-list; nama tersamar; status hanya diubah layanan inti | 6, 7 |
| [API4](../07-owasp-api-security/API4-unrestricted-resource-consumption.md) | Batas OTP; pagination; ekspor asinkron | 10 |
| [API5](../07-owasp-api-security/API5-broken-function-level-authorization.md) | Peran merchant; konsol operasional dengan persetujuan dua orang | 6 |
| [API6](../07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md) | Referral, promo, dan transfer dilindungi aturan bisnis | 10 |
| [API7](../07-owasp-api-security/API7-server-side-request-forgery.md) | Validasi URL webhook; egress proxy; tanpa redirect | 9 |
| [API8](../07-owasp-api-security/API8-security-misconfiguration.md) | Konsol internal terpisah; NSC; error seragam | 6, 13 |
| [API9](../07-owasp-api-security/API9-improper-inventory-management.md) | Versi lama tanpa step-up dihentikan; inventaris integrasi mitra | 4, 5 |
| [API10](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md) | Callback Bank Mitra diverifikasi; status dikonfirmasi dengan rekonsiliasi | 8, 12 |

## Latihan desain

1. **Transfer terjadwal.** Pengguna ingin menjadwalkan transfer bulanan. Bagaimana step-up diterapkan
   bila transfer dijalankan saat pengguna tidak aktif?
2. **Kehilangan perangkat.** D-1180 kehilangan ponselnya. Rancang alur pemulihan yang tidak dapat
   dipakai pihak lain untuk mengambil alih akun.
3. **Bank Mitra lambat.** Bank Mitra mengalami gangguan selama dua jam. Jelaskan perilaku layanan
   penarikan, pesan yang dilihat pengguna, dan alert yang berbunyi.
4. **Merchant baru.** Sebuah merchant meminta webhook dikirim ke `http://` karena servernya belum
   mendukung TLS. Apa jawaban Anda?
5. **Kontrak.** Tulis potongan OpenAPI untuk `POST /v1/payouts`, termasuk parameter header
   `Idempotency-Key` dan semua response error.

## Pertimbangan keamanan

- **Integritas lebih penting daripada kecepatan.** Jawaban `202` dengan status yang jujur lebih aman
  daripada memaksa client menunggu hasil akhir.
- **Ketidakpastian adalah keadaan normal.** `504`, *timeout*, dan status `MENUNGGU_BANK` harus
  dirancang, bukan dianggap kegagalan langka.
- **Identitas di token, bukan di body.** Data yang menentukan kepemilikan berasal dari sisi server.
- **Pihak luar diverifikasi dua arah.** DompetKu memverifikasi callback Bank Mitra, dan merchant
  memverifikasi webhook DompetKu.

## Kesalahan pemahaman umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "`504` berarti penarikan gagal, jadi aman diulang." | Operasi mungkin sudah tercatat; ulangi dengan kunci idempotensi yang sama atau periksa status. |
| "Kunci idempotensi cukup unik secara global." | Simpan sebagai kunci gabungan dengan identitas pengguna agar tidak dapat dipakai pengguna lain. |
| "Saldo cukup disimpan sebagai satu angka." | Ledger yang hanya bertambah memungkinkan audit dan rekonsiliasi. |
| "Webhook yang tiba pasti asli." | Tanda tangan, ID event, dan waktu harus diverifikasi; detail dikonfirmasi melalui API. |
| "Play Integrity membuktikan request aman." | Itu hanya sinyal risiko; otorisasi tetap di server. |

## Poin kunci

> **Poin kunci:**
> - Sistem finansial menuntut integritas transaksi: ledger yang hanya bertambah, state machine yang
>   ketat, dan rekonsiliasi.
> - `504` pada operasi tidak idempoten ditangani dengan `Idempotency-Key`, status yang jujur, dan
>   pengecekan status, bukan pengulangan buta.
> - Autentikasi berlapis: passkey, identitas perangkat di Keystore, rotasi token, dan step-up RFC 9470.
> - Kepemilikan ditentukan dari token; client tidak mengirim ID dompet sumber.
> - Webhook diamankan di kedua sisi: validasi URL dan tanda tangan di pengirim, verifikasi dan
>   deduplikasi di penerima.

## Pertanyaan evaluasi

1. Mengapa layanan penarikan menjawab `202 Accepted` alih-alih menunggu konfirmasi Bank Mitra?
2. Jelaskan langkah aplikasi Android setelah menerima `504` untuk `POST /v1/payouts`.
3. Apa yang terjadi bila client mengulang penarikan dengan kunci yang sama tetapi jumlah berbeda?
   Mengapa perilaku itu penting?
4. Bagaimana desain "dompet sumber dari token" mencegah API1 pada transfer?
5. Sebutkan tiga kontrol yang membuat program referral tahan terhadap akun palsu massal.
6. Mengapa `402 Payment Required` tidak dipakai untuk saldo yang tidak cukup?
7. Apa peran rekonsiliasi bila semua komponen lain sudah dirancang dengan benar?

## Referensi

- IETF HTTPAPI — The Idempotency-Key HTTP Header Field (draft -09): https://datatracker.ietf.org/doc/html/draft-ietf-httpapi-idempotency-key-header-09
- RFC 9470 — OAuth 2.0 Step Up Authentication Challenge Protocol: https://www.rfc-editor.org/rfc/rfc9470.html
- RFC 9421 — HTTP Message Signatures: https://www.rfc-editor.org/rfc/rfc9421.html
- RFC 9110 — HTTP Semantics, §15.3.3 (202 Accepted), §15.6.5 (504 Gateway Timeout): https://www.rfc-editor.org/rfc/rfc9110.html
- RFC 9700 — Best Current Practice for OAuth 2.0 Security: https://www.rfc-editor.org/rfc/rfc9700.html
- OWASP API Security Top 10 2023: https://api-security.owasp.org/editions/2023/en/0x11-t10
- OWASP Logging Vocabulary Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html
- Android Developers — Android Keystore system: https://developer.android.com/privacy-and-security/keystore

Terakhir diverifikasi: 2026-12-24.
