---
description: "Studi kasus desain menyeluruh API Perpustakaan Nusantara (fiktif): kebutuhan, aktor dan aset, arsitektur, threat model, autentikasi per client, matriks otorisasi fungsi-objek-properti, desain endpoint, batas sumber daya dan alur bisnis, integrasi Katalog Nasional dan pembayaran denda, konfigurasi dan inventaris, error dan logging, serta pemetaan ke OWASP API Security Top 10 2023."
related:
  - api-security/08-secure-api-design/01-prinsip-desain-api-aman.md
  - api-security/09-web-android-integration/01-cross-platform-security-concepts.md
---

# Studi Kasus: API Perpustakaan Digital Nusantara

Studi kasus ini merangkai seluruh materi jalur API Security menjadi satu desain utuh. Sistemnya adalah
**Perpustakaan Nusantara**, perpustakaan digital fiktif dengan tiga cabang. Anda akan melihat bagaimana
keputusan di setiap modul saling terkait, mulai dari kebutuhan bisnis, threat model, autentikasi,
otorisasi, hingga logging.

> **Tujuan pembelajaran:** Setelah mempelajari studi kasus ini Anda dapat (1) menurunkan kebutuhan
> keamanan dari kebutuhan bisnis, (2) menyusun matriks otorisasi fungsi, objek, dan properti,
> (3) merancang endpoint lengkap dengan batas, error, dan event log, (4) merancang integrasi pihak ketiga
> yang aman, serta (5) memetakan setiap keputusan desain ke OWASP API Security Top 10 2023.

> **Prasyarat:** Modul 01 sampai 11, terutama [Prinsip desain API yang aman](../08-secure-api-design/01-prinsip-desain-api-aman.md),
> [Cross-Platform Security Concepts](../09-web-android-integration/01-cross-platform-security-concepts.md),
> [Desain penanganan error API](../10-error-handling/01-desain-penanganan-error-api.md), dan
> [Logging dan monitoring API](../11-logging-monitoring/01-logging-dan-monitoring-api.md).

> **Batas cakupan:** Seluruh organisasi, domain, data, dan angka dalam studi kasus ini fiktif. Studi kasus
> ini adalah latihan **desain**, bukan laporan pengujian sistem nyata.

## Cara memakai studi kasus ini

1. Baca bagian kebutuhan dan aktor.
2. Sebelum membaca desain, coba rancang sendiri autentikasi, otorisasi, dan tiga endpoint utama.
3. Bandingkan rancangan Anda dengan desain di artikel ini. Perbedaan bukan berarti salah, tetapi
   setiap perbedaan harus dapat Anda jelaskan alasannya.
4. Kerjakan latihan di bagian akhir.

## 1. Latar belakang dan kebutuhan

Perpustakaan Nusantara memiliki cabang Bandung (BDG), Jakarta (JKT), dan Surabaya (SBY). Layanannya
diakses melalui website `https://perpustakaan.example`, aplikasi Android, dan halaman bantuan di WebView.

| No | Kebutuhan bisnis | Kebutuhan keamanan yang diturunkan |
|---|---|---|
| K1 | Siapa pun dapat mencari katalog | Akses anonim hanya untuk data publik; pagination dan batas laju |
| K2 | Anggota meminjam maksimal 5 buku dan memperpanjang maksimal dua kali | Aturan dihitung server; pengulangan request aman |
| K3 | Anggota membuat dan membatalkan reservasi | Anggota hanya dapat mengubah reservasi miliknya |
| K4 | Ruang baca dipesan maksimal dua slot aktif per anggota | Perlindungan alur bisnis dari penimbunan slot |
| K5 | Acara populer dibagikan secara adil | Undian, bukan "siapa cepat dia dapat" |
| K6 | Denda dibayar melalui DompetKu | Status bayar hanya berubah setelah konfirmasi yang terverifikasi |
| K7 | Anggota menulis ulasan buku | Profil publik penulis ulasan tanpa data pribadi |
| K8 | Pustakawan mengelola pinjaman di cabangnya | Otorisasi berbasis peran **dan** cabang |
| K9 | Kepala cabang dapat menghapus denda | Fungsi berisiko tinggi: MFA ulang dan log audit |
| K10 | Kepala cabang mengekspor laporan bulanan | Proses asinkron dengan batas ukuran |
| K11 | Pustakawan mengimpor data buku dari Katalog Nasional | Request keluar hanya ke tujuan tetap; data mitra divalidasi |
| K12 | Aplikasi pihak ketiga "Rekomendasi Baca" membaca riwayat pinjaman atas izin anggota | Delegasi akses dengan *scope* sempit dan persetujuan |

## 2. Aktor, peran, dan aset

| Aktor | Contoh | Cara mengakses |
|---|---|---|
| Tamu | Pengunjung tanpa akun | Website, aplikasi |
| Anggota | M-77, M-81 | Website, aplikasi Android |
| Pustakawan | P-12 (cabang BDG) | Website staf |
| Kepala cabang | Kepala cabang BDG | Website staf dengan MFA |
| Admin pusat | A-01 | Konsol admin terpisah di `admin.perpustakaan.example` |
| Aplikasi pihak ketiga | Rekomendasi Baca | OAuth dengan persetujuan anggota |
| Layanan mitra | Katalog Nasional, DompetKu | Integrasi server ke server |

| Aset | Klasifikasi | Alasan |
|---|---|---|
| Riwayat pinjaman anggota | Rahasia pribadi | Mengungkap minat baca seseorang |
| Data profil (email, nomor telepon, alamat) | Rahasia pribadi | Data pribadi |
| Status denda dan pembayaran | Rahasia, bernilai finansial | Dapat disalahgunakan untuk menghapus kewajiban |
| Katalog buku | Publik | Memang untuk umum |
| Laporan cabang | Internal | Agregat operasional |
| Token dan kredensial | Rahasia tertinggi | Kunci akses ke semua aset di atas |

## 3. Arsitektur

```mermaid
flowchart LR
  subgraph CLIENT["Client"]
    WEB["Website<br/>perpustakaan.example"]
    AND["Aplikasi Android"]
    WV["WebView bantuan"]
    RB["Rekomendasi Baca<br/>(pihak ketiga)"]
  end
  subgraph EDGE["Tepi"]
    GW["API gateway<br/>api.perpustakaan.example"]
    AS["Authorization server<br/>auth.perpustakaan.example"]
  end
  subgraph SVC["Layanan internal"]
    CAT["Katalog"]
    LOAN["Pinjaman dan reservasi"]
    MEM["Anggota"]
    PAY["Adaptor pembayaran"]
    EXP["Ekspor laporan"]
    IMP["Adaptor Katalog Nasional"]
    POL["Kebijakan otorisasi"]
  end
  subgraph EXT["Pihak luar"]
    KN["Katalog Nasional"]
    DK["DompetKu"]
  end
  WEB --> GW
  AND --> GW
  RB --> GW
  AND -.->|"login via Custom Tabs"| AS
  GW --> CAT
  GW --> LOAN
  GW --> MEM
  GW --> PAY
  GW --> EXP
  GW --> IMP
  LOAN --> POL
  MEM --> POL
  EXP --> POL
  IMP -->|"melalui egress proxy"| KN
  PAY -->|"checkout dan konfirmasi"| DK
  DK -->|"webhook bertanda tangan"| GW
```

Keputusan arsitektur yang penting:

- **Satu titik masuk publik.** Semua client melewati gateway. Konsol admin berada di host terpisah yang
  hanya dapat diakses dari jaringan staf.
- **Kebijakan otorisasi terpusat.** Layanan memanggil satu modul kebijakan, sehingga aturan konsisten
  dan mudah diuji ([API5](../07-owasp-api-security/API5-broken-function-level-authorization.md)).
- **Request keluar melalui egress proxy.** Hanya host mitra yang terdaftar yang dapat dihubungi
  ([API7](../07-owasp-api-security/API7-server-side-request-forgery.md)).

## 4. Threat model ringkas

Mengikuti kerangka empat pertanyaan di [modul 08](../08-secure-api-design/01-prinsip-desain-api-aman.md):

**Apa yang sedang dikerjakan?** Arsitektur di atas, dengan batas kepercayaan antara client dan gateway,
gateway dan layanan, serta layanan dan pihak luar.

**Apa yang dapat salah?** Ancaman utama, disusun dengan STRIDE sebagai pemicu pertanyaan:

| Ancaman | Kategori STRIDE | Aset yang terancam | Kategori OWASP API |
|---|---|---|---|
| Anggota membaca atau membatalkan reservasi orang lain | *Elevation of privilege* | Riwayat dan reservasi | API1 |
| Kredensial anggota dipakai pihak lain | *Spoofing* | Semua data anggota | API2 |
| Client mengubah tanggal jatuh tempo atau status denda | *Tampering* | Denda, pinjaman | API3 |
| Ekspor raksasa atau pencarian tanpa batas membebani sistem | *Denial of service* | Ketersediaan | API4 |
| Anggota memanggil fungsi pustakawan | *Elevation of privilege* | Data cabang | API5 |
| Skrip menimbun slot ruang baca | *Denial of service* (pada alur bisnis) | Keadilan layanan | API6 |
| Fitur impor dipakai untuk menjangkau jaringan internal | *Information disclosure* | Jaringan internal | API7 |
| Mode *debug* atau CORS longgar di produksi | *Information disclosure* | Konfigurasi | API8 |
| Host beta lama masih aktif tanpa pemilik | *Information disclosure* | Data produksi | API9 |
| Data buku dari mitra memuat konten berbahaya | *Tampering* | Integritas katalog | API10 |
| Pembayaran denda dipalsukan | *Spoofing*, *Tampering* | Denda | API10, API6 |
| Kepala cabang menyangkal telah menghapus denda | *Repudiation* | Akuntabilitas | (log audit) |

**Apa yang akan dilakukan?** Bagian 5 sampai 12.

**Sudah cukup baikkah?** Bagian 13 dan latihan di akhir.

## 5. Autentikasi per client

| Client | Mekanisme | Alasan |
|---|---|---|
| Website | Cookie sesi `__Host-sesi` (`HttpOnly`, `Secure`, `SameSite=Lax`); request yang mengubah data juga diperiksa `Origin`-nya | Token tidak dapat dibaca JavaScript |
| Aplikasi Android | OAuth 2.0 authorization code + PKCE melalui Custom Tabs; access token 10 menit; refresh token dirotasi; token dienkripsi dengan kunci Android Keystore | Mengikuti RFC 8252 dan RFC 9700 |
| WebView bantuan | Tidak membawa sesi; hanya konten publik | Tidak ada token yang dapat bocor dari konten web |
| Rekomendasi Baca | OAuth dengan *scope* `loan-history:read`; anggota menyetujui di authorization server | Delegasi akses tanpa berbagi kata sandi |
| Staf | Login dengan MFA; aksi berisiko tinggi meminta autentikasi ulang | Akun staf memiliki hak lebih besar |
| Mitra (webhook DompetKu) | Tanda tangan pesan diverifikasi dengan kunci mitra | Mitra bukan pengguna; identitasnya dibuktikan per pesan |

Kebijakan tambahan:

- Pesan login generik untuk semua penyebab kegagalan.
- Batas kegagalan login per akun dan per sumber, dengan jeda bertahap
  ([API2](../07-owasp-api-security/API2-broken-authentication.md)).
- Halaman "perangkat dan sesi aktif" untuk mencabut sesi per perangkat.

## 6. Matriks otorisasi

### Otorisasi fungsi

| Fungsi (method + rute) | Tamu | Anggota | Pustakawan | Kepala cabang | Admin pusat |
|---|---|---|---|---|---|
| `GET /v1/catalog/books` | Ya | Ya | Ya | Ya | Ya |
| `POST /v1/loans` | — | Ya | Ya (atas nama anggota di cabangnya) | Ya | — |
| `POST /v1/loans/{loanId}/renewals` | — | Ya | Ya | Ya | — |
| `DELETE /v1/reservations/{reservationId}` | — | Ya | Ya | Ya | — |
| `GET /v1/branches/{branchId}/loans` | — | — | Ya | Ya | — |
| `PATCH /v1/fines/{fineId}` (hapus denda) | — | — | — | Ya | — |
| `POST /v1/branches/{branchId}/exports` | — | — | — | Ya | — |
| `POST /v1/admin/books/import` | — | — | Ya | Ya | — |
| `POST /v1/admin/staff` | — | — | — | — | Ya (hanya di konsol admin) |

Semua kombinasi yang tidak tercantum **ditolak secara bawaan**.

### Otorisasi objek

| Objek | Aturan |
|---|---|
| Pinjaman, reservasi, denda | Milik subjek, **atau** subjek adalah staf di cabang tempat objek tercatat |
| Data cabang dan laporan | Staf cabang tersebut |
| Ulasan | Semua orang dapat membaca; hanya penulis yang dapat mengubah atau menghapus |
| Riwayat pinjaman untuk Rekomendasi Baca | Hanya milik anggota yang memberi persetujuan, selama persetujuan berlaku |

Pustakawan P-12 di cabang BDG yang meminta pinjaman cabang JKT menerima `404` yang sama dengan objek
yang tidak ada ([API1](../07-owasp-api-security/API1-broken-object-level-authorization.md)).

### Otorisasi properti

| Properti `Member` | Anggota sendiri (baca) | Anggota sendiri (tulis) | Pustakawan cabang (baca) | Profil publik di ulasan |
|---|---|---|---|---|
| `displayName` | Ya | Ya | Ya | Ya |
| `email`, `phone` | Ya | Ya, dengan verifikasi | Ya | — |
| `address` | Ya | Ya | Ya | — |
| `membershipTier` | Ya | — | Ya | — |
| `role` | — | — | — | — |
| `internalNotes` | — | — | Ya | — |

Setiap tampilan memakai DTO yang berbeda, dan body yang memuat properti di luar daftar ditolak dengan
`422` ([API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md)).

## 7. Desain endpoint utama

| Endpoint | Autentikasi | Aturan utama | Batas | Error khusus | Event log |
|---|---|---|---|---|---|
| `GET /v1/catalog/books` | Anonim atau token | Hanya data publik | `pageSize` ≤ 50; 60 request/menit per sumber | `422` untuk parameter tidak valid | `excess_rate_limit_exceeded` |
| `POST /v1/loans` | Ya | Maksimal 5 pinjaman aktif; `Idempotency-Key` wajib | 20 request/jam per anggota | `409` kuota penuh; `400` tanpa kunci idempotensi | Audit pinjaman |
| `POST /v1/loans/{loanId}/renewals` | Ya | Pemilik atau staf cabang; maksimal 2 kali; tidak ada reservasi lain | 10 request/jam | `404`; `409` batas atau reservasi | `authz_fail` bila ditolak |
| `DELETE /v1/reservations/{reservationId}` | Ya | Pemilik atau staf cabang | — | `404` identik | `authz_fail` |
| `POST /v1/rooms/{roomId}/bookings` | Ya | Maksimal 2 slot aktif; pembatalan berulang dibatasi | 10 request/jam | `409` slot penuh | `excess_rate_limit_exceeded`, `sequence_fail` |
| `POST /v1/events/{eventId}/registrations` | Ya | Masuk undian, bukan langsung terdaftar | 1 pendaftaran per acara | `409` sudah terdaftar | Audit pendaftaran |
| `POST /v1/fines/{fineId}/payments` | Ya | Pemilik denda; membuat sesi checkout DompetKu | 5 request/jam | `409` sudah dibayar | Audit pembayaran |
| `PATCH /v1/fines/{fineId}` | Ya + MFA ulang | Kepala cabang di cabang denda | — | `401` challenge autentikasi ulang | `authz_admin`, `sensitive_update` |
| `POST /v1/branches/{branchId}/exports` | Ya | Kepala cabang cabang itu | 3 ekspor/hari; maksimal 12 bulan data | `202` + status; `409` ekspor sedang berjalan | `sensitive_read` |
| `POST /v1/admin/books/import` | Ya | Pustakawan; body hanya `isbn` | 100 impor/jam | `422` ISBN tidak valid; `502` data mitra tidak valid | `input_validation_fail` |

### Contoh: perpanjangan pinjaman

Request statis dari aplikasi Android:

```http
POST /v1/loans/L-2041/renewals HTTP/1.1
Host: api.perpustakaan.example
Authorization: Bearer <token-akses-M-77>
Idempotency-Key: "5d2e8f14-7b3a-4c96-a1e0-3f8b6c2d9e47"
Content-Length: 0
```

Response bila buku sudah direservasi anggota lain:

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/buku-sedang-direservasi", "title": "Pinjaman tidak dapat diperpanjang", "status": 409, "detail": "Buku ini sudah direservasi anggota lain. Silakan kembalikan sesuai tanggal jatuh tempo.", "instance": "urn:perpustakaan:insiden:9b41de"}
```

### Contoh: kunci idempotensi

Perilaku kunci idempotensi didokumentasikan di kontrak API, mengikuti Internet-Draft
`draft-ietf-httpapi-idempotency-key-header-09`:

| Keadaan | Response | Dasar dalam draft |
|---|---|---|
| Kunci tidak dikirim pada endpoint yang mewajibkannya | `400` | *"SHOULD reply with an HTTP `400` status code"* |
| Kunci sama, body berbeda | `422` | *"SHOULD reply with an HTTP `422` status code"* |
| Kunci sama, request pertama masih diproses | `409` | *"SHOULD reply with an HTTP `409` status code"* |
| Kunci sama, body sama, request pertama selesai | Hasil pertama dikirim ulang | Request dikenali sebagai duplikat |

Kunci disimpan sebagai **kunci gabungan** dengan identitas anggota, sesuai saran bagian *Security
Considerations* draft untuk menggabungkan kunci dari client dengan atribut client yang hanya diketahui
server. Kunci milik M-77 tidak pernah dapat dipakai untuk melihat hasil milik M-81. Masa simpan kunci,
yaitu 24 jam, dicantumkan di dokumentasi.

## 8. Batas sumber daya dan alur bisnis

| Area | Kontrol | Kategori |
|---|---|---|
| Pencarian katalog | `pageSize` maksimum 50; panjang kata kunci maksimum 100 karakter; *timeout* query 2 detik | API4 |
| Unggah sampul buku oleh staf | Maksimum 2 MB; tipe konten diperiksa dari isi; diproses asinkron | API4 |
| Ekspor laporan | Asinkron (`202 Accepted`); maksimum 12 bulan; 3 per hari | API4 |
| OTP verifikasi email | 3 per 15 menit per akun; biaya pengiriman dipantau | API4 |
| Ruang baca | 2 slot aktif per anggota; pembatalan berulang dalam waktu singkat dibatasi | API6 |
| Acara populer | Undian setelah pendaftaran ditutup; satu pendaftaran per anggota | API6 |
| Akun baru | Verifikasi email sebelum dapat memesan ruang atau mendaftar acara | API6 |

Pendaftaran acara populer EV-12 menggunakan undian:

```mermaid
sequenceDiagram
  autonumber
  participant A as Anggota M-77
  participant S as Layanan acara
  participant D as Basis data
  A->>S: POST /v1/events/EV-12/registrations
  S->>D: Catat pendaftaran (satu per anggota)
  S-->>A: 202 Accepted (status menunggu undian)
  Note over S,D: Pendaftaran ditutup pada waktu yang diumumkan
  S->>D: Undian acak dari pendaftar yang memenuhi syarat
  S-->>A: Notifikasi hasil undian
```

## 9. Integrasi pihak ketiga

### Impor data buku dari Katalog Nasional

| Keputusan | Alasan |
|---|---|
| Client hanya mengirim `isbn`, bukan URL | Tidak ada URL dari pengguna yang dapat diarahkan ke jaringan internal ([API7](../07-owasp-api-security/API7-server-side-request-forgery.md)) |
| URL dibangun server: `https://api.katalog-nasional.example/v2/isbn/{isbn}` | Host tetap, diperiksa allow-list di egress proxy |
| Redirect tidak diikuti; *timeout* 5 detik; ukuran response maksimum 512 KB | Mencegah pengalihan dan response raksasa ([API10](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md)) |
| Response divalidasi skema; teks disimpan sebagai teks biasa | Data mitra adalah input yang tidak tepercaya |
| Data yang gagal validasi dikarantina, bukan dibuang diam-diam | Tim dapat meninjau dan menghubungi mitra |

### Pembayaran denda melalui DompetKu

```mermaid
sequenceDiagram
  autonumber
  participant M as Anggota M-77
  participant P as API Perpustakaan
  participant D as DompetKu
  M->>P: POST /v1/fines/F-3307/payments
  P->>D: Buat sesi checkout (server ke server)
  D-->>P: URL checkout
  P-->>M: 201 dengan URL checkout
  M->>D: Membayar di halaman DompetKu
  D->>P: Webhook pembayaran (bertanda tangan)
  P->>P: Verifikasi tanda tangan, cegah pengulangan event
  P->>D: Konfirmasi status pembayaran lewat API DompetKu
  P->>P: Tandai F-3307 lunas, catat audit
  P-->>D: 202 Accepted
```

Status denda **tidak pernah** berubah karena client mengirim "sudah dibayar". Perubahan hanya terjadi
setelah webhook terverifikasi **dan** status dikonfirmasi ulang ke DompetKu. Sisi DompetKu dari alur ini
dibahas di [studi kasus dompet digital](02-studi-kasus-dompet-digital.md).

### Aplikasi pihak ketiga: Rekomendasi Baca

- *Scope* `loan-history:read` hanya memberi akses baca riwayat pinjaman, tanpa profil lengkap.
- Persetujuan dapat dicabut anggota kapan saja. Pencabutan langsung membatalkan token aplikasi itu.
- Response untuk aplikasi pihak ketiga memakai DTO khusus yang lebih sempit daripada DTO aplikasi resmi.
- Aliran data ke Rekomendasi Baca tercatat di inventaris ([API9](../07-owasp-api-security/API9-improper-inventory-management.md)).

## 10. Konfigurasi dan inventaris

| Area | Keputusan |
|---|---|
| TLS | TLS di semua jalur, termasuk antarlayanan internal |
| Header untuk response API | `Content-Type` yang benar dan `Cache-Control: no-store` untuk data pribadi; header khusus HTML hanya untuk halaman web |
| CORS | Allow-list persis `https://perpustakaan.example`; tidak ada `*` untuk endpoint berkredensial |
| Method | Hanya method yang terdokumentasi; lainnya `405` dengan `Allow` |
| Error | Global error handler; halaman error bawaan gateway diganti |
| Aplikasi Android | NSC tanpa *cleartext*; CA pengguna hanya di `debug-overrides` |
| Inventaris host | `api.` (produksi), `staging-api.` (hanya jaringan internal), `beta-api.` (dihentikan dan dihapus dari DNS) |
| Versi | v1 berstatus *deprecated* dengan header `Deprecation` dan `Sunset`; v2 aktif |
| Dokumentasi | OpenAPI dibangkitkan di CI/CD; publik hanya memuat host produksi |

## 11. Error handling

Katalog problem type mengikuti [Desain penanganan error API](../10-error-handling/01-desain-penanganan-error-api.md):
`validasi-gagal`, `kuota-pinjaman-penuh`, `batas-perpanjangan`, `buku-sedang-direservasi`,
`slot-ruang-penuh`, `batas-laju`, `layanan-tidak-tersedia`, dan `kesalahan-server`. Keputusan
pentingnya:

- Objek yang tidak boleh diakses dijawab `404` yang identik dengan objek yang tidak ada.
- Error dari Katalog Nasional dipetakan ke `502` atau `504` dengan problem type sendiri.
- Bila layanan kebijakan otorisasi tidak merespons, request ditolak dengan `503` (*failing closed*).

## 12. Logging dan monitoring

| Event | Kapan | Alert |
|---|---|---|
| `authn_login_fail`, `authn_login_fail_max` | Login gagal; batas tercapai | Lonjakan dari banyak akun lewat satu sumber |
| `authz_fail` | Akses objek atau fungsi ditolak | Satu subjek, banyak ID objek berbeda dalam waktu singkat |
| `authz_admin` | Aksi admin | Aksi admin di luar jam kerja cabang |
| `sensitive_update` | Denda dihapus | Setiap penghapusan denda di atas nilai tertentu |
| `sensitive_read` | Ekspor laporan | Ekspor yang tidak biasa ukurannya |
| `excess_rate_limit_exceeded` | Batas laju tercapai | Lonjakan dibanding pola normal |
| `input_validation_fail` | Body ditolak; data mitra tidak valid | Data mitra tidak valid berturut-turut |
| `outbound_request_blocked` (khusus) | Egress proxy menolak tujuan | Setiap kemunculan |
| `sys_monitor_disabled` | Monitoring dimatikan | Prioritas tertinggi |

Semua event membawa correlation ID dan tidak memuat token, kata sandi, atau data pribadi yang tidak
perlu.

## 13. Pemetaan ke OWASP API Security Top 10 2023

| Kategori | Kontrol dalam desain ini | Bagian |
|---|---|---|
| [API1](../07-owasp-api-security/API1-broken-object-level-authorization.md) | Aturan objek terpusat; `404` identik | 6 |
| [API2](../07-owasp-api-security/API2-broken-authentication.md) | Autentikasi per client; PKCE; MFA staf; batas login | 5 |
| [API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md) | Matriks properti; DTO per tampilan; `422` untuk properti asing | 6 |
| [API4](../07-owasp-api-security/API4-unrestricted-resource-consumption.md) | Pagination, ukuran unggahan, ekspor asinkron, batas OTP | 8 |
| [API5](../07-owasp-api-security/API5-broken-function-level-authorization.md) | Matriks fungsi; tolak secara bawaan; konsol admin terpisah | 6 |
| [API6](../07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md) | Undian acara; batas slot ruang; verifikasi akun baru | 8 |
| [API7](../07-owasp-api-security/API7-server-side-request-forgery.md) | ISBN bukan URL; egress proxy; tanpa redirect | 9 |
| [API8](../07-owasp-api-security/API8-security-misconfiguration.md) | TLS, CORS persis, header sesuai client, error seragam, NSC | 10 |
| [API9](../07-owasp-api-security/API9-improper-inventory-management.md) | Inventaris host dan versi; *sunset* v1; aliran data mitra tercatat | 9, 10 |
| [API10](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md) | Validasi data Katalog Nasional; webhook terverifikasi dan dikonfirmasi ulang | 9 |

## Latihan desain

1. **Cabang baru.** Cabang Medan (MDN) bergabung. Bagian mana dari desain yang perlu diubah, dan
   bagaimana memastikan pustakawan MDN tidak dapat melihat data cabang lain?
2. **Fitur baru.** Anggota ingin "meminjamkan" buku pinjamannya kepada anggota lain. Tuliskan tiga
   *abuse case* dan kontrolnya.
3. **Perubahan mitra.** Katalog Nasional memindahkan API-nya ke host baru dan meminta Anda mengikuti
   redirect. Apa keputusan Anda?
4. **Kontrak.** Tulis potongan OpenAPI untuk `PATCH /v1/fines/{fineId}`, lengkap dengan persyaratan
   keamanan dan response error.
5. **Insiden.** Alert menunjukkan 30 event `authz_fail` dari pustakawan P-12 pada pinjaman cabang JKT.
   Susun langkah penelusurannya.

## Pertimbangan keamanan

- **Kebutuhan bisnis menentukan kontrol.** Batas pinjaman, undian, dan kebijakan denda adalah keputusan
  bisnis yang ditegakkan secara teknis.
- **Satu kebijakan, banyak client.** Website, Android, dan aplikasi pihak ketiga melewati otorisasi yang
  sama di server.
- **Pihak luar tidak dipercaya begitu saja.** Data Katalog Nasional divalidasi, webhook DompetKu
  diverifikasi dan dikonfirmasi ulang.
- **Desain perlu ditinjau ulang.** Setiap fitur baru mengulang empat pertanyaan threat modeling.

## Kesalahan pemahaman umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Katalog publik tidak perlu kontrol apa pun." | Tetap perlu pagination dan batas laju agar tidak dipakai untuk membebani sistem. |
| "Pustakawan boleh melihat semua data karena dia staf." | Hak pustakawan dibatasi pada cabangnya. |
| "Webhook dari DompetKu cukup dipercaya karena datang dari mitra." | Tanda tangan diverifikasi dan status dikonfirmasi ulang. |
| "Aplikasi pihak ketiga boleh memakai DTO yang sama dengan aplikasi resmi." | Pihak ketiga hanya menerima data sesuai *scope* yang disetujui. |
| "Undian lebih lambat, jadi lebih buruk daripada siapa cepat dia dapat." | Untuk sumber daya langka, undian mencegah keuntungan bagi otomasi. |

## Poin kunci

> **Poin kunci:**
> - Kebutuhan keamanan diturunkan dari kebutuhan bisnis dan aset yang dilindungi.
> - Matriks fungsi, objek, dan properti membuat otorisasi dapat ditinjau dan diuji.
> - Setiap endpoint memiliki aturan, batas, error, dan event log yang eksplisit.
> - Integrasi pihak ketiga dirancang dengan tujuan tetap, validasi data, dan konfirmasi ulang.
> - Setiap keputusan dapat dipetakan ke kategori OWASP API Security Top 10.

## Pertanyaan evaluasi

1. Mengapa riwayat pinjaman diklasifikasikan sebagai rahasia pribadi, padahal katalog bukunya publik?
2. Jelaskan dua alasan website memakai cookie sesi, sedangkan aplikasi Android memakai OAuth dengan PKCE.
3. Mengapa kunci idempotensi disimpan sebagai kunci gabungan dengan identitas anggota?
4. Apa yang dapat terjadi bila status denda diubah hanya berdasarkan webhook tanpa konfirmasi ulang?
5. Pilih satu baris pada tabel endpoint, lalu jelaskan kaitan setiap kolomnya dengan modul yang pernah
   Anda pelajari.
6. Bagaimana desain ini mencegah fitur impor buku dipakai untuk menjangkau jaringan internal?

## Referensi

- OWASP API Security Top 10 2023: https://api-security.owasp.org/editions/2023/en/0x11-t10
- OWASP Threat Modeling Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html
- IETF HTTPAPI — The Idempotency-Key HTTP Header Field (draft -09): https://datatracker.ietf.org/doc/html/draft-ietf-httpapi-idempotency-key-header-09
- RFC 8252 — OAuth 2.0 for Native Apps: https://www.rfc-editor.org/rfc/rfc8252.html
- RFC 9700 — Best Current Practice for OAuth 2.0 Security: https://www.rfc-editor.org/rfc/rfc9700.html
- RFC 9457 — Problem Details for HTTP APIs: https://www.rfc-editor.org/rfc/rfc9457.html
- OWASP Logging Vocabulary Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html

Terakhir diverifikasi: 2026-12-24.
