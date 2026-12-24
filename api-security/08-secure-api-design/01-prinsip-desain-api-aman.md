---
description: "Prinsip desain API yang aman: perbedaan desain tidak aman dan implementasi cacat, delapan prinsip klasik Saltzer dan Schroeder, prinsip OWASP Secure Product Design, threat modeling empat pertanyaan dengan STRIDE, contoh merancang endpoint perpanjangan pinjaman dari awal, serta daftar periksa review desain yang terhubung ke OWASP API Security Top 10 dan ASVS 5.0.0."
related:
  - owasp-top10/A04-insecure-design.md
---

# Prinsip Desain API yang Aman

Modul 07 membahas sepuluh cara API dapat gagal. Modul ini membalik arah pandangnya: **bagaimana merancang
API agar kegagalan itu tidak muncul sejak awal**. Pembedaan ini penting. OWASP Top 10:2025, pada kategori
A06 Insecure Design, menegaskan bahwa *"An insecure design cannot be fixed by a perfect implementation"*,
karena kontrol keamanan yang dibutuhkan memang tidak pernah dirancang.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) membedakan desain yang tidak
> aman dari implementasi yang cacat, (2) menerapkan delapan prinsip desain klasik dan prinsip OWASP
> Secure Product Design pada API, (3) menjalankan threat modeling sederhana dengan kerangka empat
> pertanyaan dan STRIDE, (4) merancang satu endpoint dari awal dengan keputusan keamanan yang eksplisit,
> serta (5) memakai daftar periksa review desain yang terhubung ke OWASP API Security Top 10 dan ASVS.

> **Prasyarat:** [Indeks OWASP API Security Top 10 (2023)](../07-owasp-api-security/INDEX.md), terutama
> [API1](../07-owasp-api-security/API1-broken-object-level-authorization.md),
> [API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md), dan
> [API6](../07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md).

> **Batas cakupan:** Threat modeling di artikel ini dilakukan atas **desain sistem sendiri** di atas
> kertas. Artikel ini tidak membahas pengujian terhadap sistem yang sedang berjalan milik pihak lain.

## Desain tidak aman dan implementasi yang cacat

Halaman A06:2025 membedakan dua jenis kegagalan: *"Note that there is a difference between insecure design
and insecure implementation."* Halaman yang sama melanjutkan bahwa *"A secure design can still have
implementation defects leading to vulnerabilities that may be exploited."*

| | Desain tidak aman | Implementasi yang cacat |
|---|---|---|
| Masalahnya | Kontrol yang dibutuhkan tidak pernah dirancang | Kontrol dirancang, tetapi dikodekan keliru |
| Contoh | Pendaftaran kelas "siapa cepat dia dapat" tanpa aturan apa pun ([API6](../07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md)) | Kebijakan otorisasi terpusat sudah ada, tetapi satu handler lupa memanggilnya ([API1](../07-owasp-api-security/API1-broken-object-level-authorization.md)) |
| Ditemukan lewat | Threat modeling, review desain | Review kode, pengujian |
| Diperbaiki dengan | Mengubah desain, kadang juga aturan bisnis | Memperbaiki kode |

Dua jenis kegagalan ini saling berkaitan. Desain yang baik membuat implementasi yang benar lebih mudah.
Kebijakan otorisasi yang terpusat dan *deny by default*, misalnya, membuat satu handler yang lupa
memanggilnya **ditolak**, bukan terbuka.

```mermaid
flowchart LR
  K["Kebutuhan bisnis<br/>dan abuse case"] --> T["Threat modeling"]
  T --> D["Desain dan<br/>review desain"]
  D --> I["Implementasi<br/>dan review kode"]
  I --> V["Verifikasi<br/>(uji otomatis, ASVS)"]
  V --> O["Operasi<br/>(logging, monitoring)"]
  O -->|"temuan dan insiden"| K
```

## Delapan prinsip klasik

Pada tahun 1975, Jerome H. Saltzer dan Michael D. Schroeder menulis *The Protection of Information in
Computer Systems*. Makalah itu memuat delapan prinsip desain yang masih relevan sampai sekarang. Tabel
berikut menerjemahkannya ke konteks API:

| Prinsip | Makna asli | Wujud pada API |
|---|---|---|
| *Economy of mechanism* | Rancangan sesederhana dan sekecil mungkin | Satu modul otorisasi yang mudah dianalisis, bukan pemeriksaan yang tersebar di banyak tempat ([API5](../07-owasp-api-security/API5-broken-function-level-authorization.md)) |
| *Fail-safe defaults* | *"Base access decisions on permission rather than exclusion."* | *Deny by default*; *allow-list* untuk properti ([API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md)) dan tujuan request keluar ([API7](../07-owasp-api-security/API7-server-side-request-forgery.md)) |
| *Complete mediation* | *"Every access to every object must be checked for authority."* | Otorisasi objek pada **setiap** request ([API1](../07-owasp-api-security/API1-broken-object-level-authorization.md)) |
| *Open design* | Keamanan tidak bergantung pada kerahasiaan desain | Keamanan tidak boleh bergantung pada URL admin yang "tidak diketahui" atau API key di dalam APK |
| *Separation of privilege* | Lebih dari satu syarat untuk membuka akses | MFA; persetujuan dua orang untuk aksi admin yang kritis |
| *Least privilege* | Setiap pihak hanya memiliki hak yang dibutuhkan | *Scope* token yang sempit; peran IAM minimum untuk layanan |
| *Least common mechanism* | Minimalkan mekanisme yang dipakai bersama oleh banyak pengguna | Hindari cache bersama untuk data pribadi (`Cache-Control: private`/`no-store`); pisahkan *plane* admin |
| *Psychological acceptability* | Mekanisme keamanan harus mudah dipakai dengan benar | Passkey, pesan error yang jelas; kontrol yang menyulitkan akan dihindari pengguna |

## Prinsip OWASP Secure Product Design

OWASP Secure Product Design Cheat Sheet merumuskan empat prinsip, yang melengkapi prinsip klasik di atas:

| Prinsip | Kutipan | Penerapan pada API |
|---|---|---|
| *Least Privilege and Separation of Duties* | Pengguna *"should only be given the minimum amount of access"* | *Scope* dan peran minimum; pemisahan fungsi staf dan anggota |
| *Defense-in-Depth* | *"if one layer of security fails, the other layers will still be able to protect the asset"* | Otorisasi di layanan **dan** *row-level security*; validasi di gateway **dan** di layanan |
| *Zero Trust* | Semua pengguna, perangkat, dan jaringan *"are untrusted and must be verified"* | Autentikasi antarlayanan; tidak ada "jaringan internal tepercaya" |
| *Security-in-the-Open* | Keamanan dalam pengembangan perangkat lunak *open source* | Kontrak API dan kebijakan keamanan terdokumentasi dan ditinjau secara terbuka di dalam organisasi |

Bagian metodologi cheat sheet yang sama juga meminta tim untuk *"establish secure defaults, minimize the
attack surface area, and fail securely"*. Ketiga frasa ini dapat menjadi pertanyaan cepat untuk setiap
endpoint baru: apakah bawaannya aman, apakah permukaannya sekecil mungkin, dan apakah ia gagal dengan
aman?

## Threat modeling untuk API

### Kerangka empat pertanyaan

OWASP Threat Modeling Cheat Sheet menyatakan bahwa proses threat modeling harus menjawab empat pertanyaan:

1. *"What are we working on?"*: sistem apa yang sedang dirancang?
2. *"What can go wrong?"*: apa yang dapat salah?
3. *"What are we going to do about it?"*: apa yang akan kita lakukan?
4. *"Did we do a good enough job?"*: sudah cukup baikkah pekerjaan kita?

Untuk pertanyaan pertama, cheat sheet menekankan model sistem yang memberi *"a clear view of trust
boundaries, data flows, data stores, processes"*. Untuk pertanyaan kedua, cheat sheet menyarankan:
*"Use STRIDE's six categories as prompts while reviewing the system model."*

### Model sistem dengan batas kepercayaan

Contoh berikut memodelkan fitur **perpanjangan pinjaman** di Perpustakaan Nusantara. Setiap garis yang
melintasi batas kotak adalah tempat data berpindah tingkat kepercayaan, dan di situlah kontrol paling
dibutuhkan.

```mermaid
flowchart LR
  subgraph INTERNET["Batas 1: internet (tidak tepercaya)"]
    APP["Aplikasi Android / web app<br/>anggota M-77"]
  end
  subgraph EDGE["Batas 2: tepi jaringan"]
    GW["API gateway"]
  end
  subgraph LAYANAN["Batas 3: layanan internal"]
    LOAN["Layanan pinjaman"]
    POL["Kebijakan otorisasi"]
    AUD["Log audit"]
  end
  subgraph DATA["Batas 4: penyimpanan"]
    DB[("Basis data pinjaman<br/>dan reservasi")]
  end
  APP -->|"POST /v1/loans/L-2041/renewals"| GW
  GW -->|"identitas tervalidasi"| LOAN
  LOAN --> POL
  LOAN --> DB
  LOAN --> AUD
```

### STRIDE sebagai pemicu pertanyaan

STRIDE adalah akronim enam kategori ancaman. Dalam threat modeling, keenamnya dipakai sebagai **pemicu
pertanyaan**, bukan sebagai pemetaan baku. Contoh untuk endpoint perpanjangan pinjaman:

| Kategori STRIDE | Pertanyaan pada endpoint ini | Kontrol yang dirancang |
|---|---|---|
| *Spoofing* | Dapatkah orang lain bertindak sebagai M-77? | Validasi token lengkap, MFA untuk akun ([API2](../07-owasp-api-security/API2-broken-authentication.md)) |
| *Tampering* | Dapatkah client menentukan tanggal jatuh tempo sendiri? | Tanggal baru **dihitung server** ([API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md)); TLS |
| *Repudiation* | Dapatkah anggota menyangkal telah memperpanjang? | Log audit yang mencatat subjek, objek, dan waktu ([modul 11](../11-logging-monitoring/01-logging-dan-monitoring-api.md)) |
| *Information disclosure* | Apakah respons membocorkan pinjaman orang lain? | `404` identik, response minimal ([API1](../07-owasp-api-security/API1-broken-object-level-authorization.md)) |
| *Denial of service* | Dapatkah endpoint dipanggil berulang untuk membebani sistem? | Rate limit, idempotensi ([API4](../07-owasp-api-security/API4-unrestricted-resource-consumption.md)) |
| *Elevation of privilege* | Dapatkah anggota memperpanjang pinjaman orang lain atau melewati batas perpanjangan? | Otorisasi objek dan aturan bisnis ([API1](../07-owasp-api-security/API1-broken-object-level-authorization.md), [API6](../07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md)) |

## Merancang satu endpoint dari awal

Prinsip baru terasa manfaatnya ketika diterapkan. Berikut keputusan desain untuk fitur perpanjangan
pinjaman, lengkap dengan alasannya:

| Aspek | Keputusan | Prinsip atau kategori |
|---|---|---|
| Pemodelan resource | `POST /v1/loans/{loanId}/renewals` membuat resource perpanjangan. Server menghitung `newDueDate` | Client tidak menentukan nilai turunan. Desain `PATCH /v1/loans/{id}` dengan field `dueDate` akan membuka risiko [API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md) |
| Autentikasi | Bearer access token untuk audiens `https://api.perpustakaan.example` | [API2](../07-owasp-api-security/API2-broken-authentication.md) |
| Otorisasi fungsi | Izin `loan:renew` untuk peran anggota dan pustakawan; rute lain ditolak secara bawaan | *Fail-safe defaults*, [API5](../07-owasp-api-security/API5-broken-function-level-authorization.md) |
| Otorisasi objek | Pinjaman milik subjek, atau pustakawan di cabang yang sama | *Complete mediation*, [API1](../07-owasp-api-security/API1-broken-object-level-authorization.md) |
| Aturan bisnis | Maksimal dua kali perpanjangan; ditolak bila buku sudah direservasi anggota lain | *Abuse case*, [API6](../07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md) |
| Pengulangan aman | Header `Idempotency-Key` opsional; perpanjangan kedua untuk pinjaman yang sama dalam satu menit ditolak | Client Android dapat mencoba ulang setelah *timeout* tanpa memperpanjang dua kali |
| Batas laju | 10 perpanjangan per jam per anggota | [API4](../07-owasp-api-security/API4-unrestricted-resource-consumption.md) |
| Error | `404` identik untuk pinjaman yang tidak dapat diakses; `409` untuk konflik aturan bisnis | [Modul 10](../10-error-handling/01-desain-penanganan-error-api.md) |
| Logging | Event audit perpanjangan dan `authz_fail` | [Modul 11](../11-logging-monitoring/01-logging-dan-monitoring-api.md) |
| Dokumentasi | Operasi OpenAPI dengan persyaratan keamanan dan semua response error | [Membaca dokumentasi API dan OpenAPI](02-membaca-dokumentasi-api-dan-openapi.md) |

Urutan pemeriksaan di layanan pinjaman:

```mermaid
sequenceDiagram
  autonumber
  participant C as Client (M-77)
  participant S as Layanan pinjaman
  participant P as Kebijakan
  participant D as Basis data
  C->>S: POST /v1/loans/L-2041/renewals
  S->>P: Izin fungsi loan:renew untuk peran anggota?
  P-->>S: Ya
  S->>D: Muat pinjaman L-2041
  S->>P: Objek L-2041 dapat diakses M-77?
  P-->>S: Ya
  S->>D: Periksa aturan: jumlah perpanjangan dan reservasi
  D-->>S: Perpanjangan ke-1, tidak ada reservasi
  S->>D: Simpan perpanjangan, hitung tanggal baru
  S->>S: Catat event audit
  S-->>C: 201 Created
```

Contoh statis request dan response yang berhasil. Nilai `Idempotency-Key` berbentuk String Structured
Field, sehingga ditulis dalam tanda kutip:

```http
POST /v1/loans/L-2041/renewals HTTP/1.1
Host: api.perpustakaan.example
Authorization: Bearer <token-akses-M-77>
Idempotency-Key: "8e0f5a52-3c1d-4d8e-9b7a-2f4c6d8e0a11"
Content-Length: 0
```

```http
HTTP/1.1 201 Created
Location: /v1/loans/L-2041/renewals/RN-3302
Content-Type: application/json
Cache-Control: no-store

{"id": "RN-3302", "loanId": "L-2041", "newDueDate": "2027-01-21", "renewalCount": 1}
```

Contoh statis penolakan karena aturan bisnis:

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/buku-sedang-direservasi", "title": "Pinjaman tidak dapat diperpanjang", "status": 409, "detail": "Buku ini sudah direservasi anggota lain. Silakan kembalikan sesuai tanggal jatuh tempo."}
```

> **Catatan:** Header `Idempotency-Key` masih dibahas di IETF sebagai Internet-Draft
> (`draft-ietf-httpapi-idempotency-key-header`, revisi -09, 21 November 2026), belum menjadi RFC. Banyak
> API sudah memakainya, tetapi detail perilakunya dapat berubah. Dokumentasikan perilaku API Anda
> sendiri secara eksplisit.

## Daftar periksa review desain

Gunakan daftar berikut untuk meninjau desain endpoint atau fitur baru sebelum implementasi. Kolom
terakhir menunjuk bab OWASP ASVS 5.0.0 yang memuat persyaratan terukur untuk topik tersebut.

| Kelompok | Pertanyaan review | Kategori API Top 10 | Bab ASVS 5.0.0 |
|---|---|---|---|
| Identitas | Semua alur yang membuat atau mengubah identitas sudah dipetakan dan dilindungi setara? | API2 | V6, V7, V9, V10 |
| Otorisasi | Setiap method + rute punya kebijakan eksplisit? Setiap objek diperiksa? Setiap properti punya aturan baca/tulis? | API5, API1, API3 | V8 |
| Input dan output | Ukuran, tipe, dan format input dibatasi? Response hanya memuat properti yang diperlukan? | API3, API4 | V1, V2, V4 |
| Sumber daya | Ada batas ukuran, pagination, *timeout*, rate limit, dan batas biaya? | API4 | V4 |
| Alur bisnis | *Abuse case* sudah ditulis bersama tim bisnis? | API6 | V2 |
| Interaksi keluar | Request keluar memakai allow-list, tanpa redirect buta, dengan *timeout*? Data mitra divalidasi? | API7, API10 | V1, V12 |
| Konfigurasi | Bawaan aman, TLS di semua jalur, method dan tipe konten dibatasi, error seragam? | API8 | V12, V13, V16 |
| Inventaris | Host, versi, pemilik, dan rencana penghentian tercatat? | API9 | V13, V15 |
| Observabilitas | Event keamanan apa yang dicatat, dan siapa yang menerima peringatan? | (lintas kategori) | V16 |

Bab V4 *API and Web Service* di ASVS 5.0.0 berisi empat bagian: V4.1 Generic Web Service Security, V4.2
HTTP Message Structure Validation, V4.3 GraphQL, dan V4.4 WebSocket. Tujuan bab itu dinyatakan sebagai
pertimbangan yang *"apply specifically to applications that expose APIs for use by web browsers or other
consumers"*.

## Pertimbangan keamanan

- **Desain adalah keputusan yang tercatat.** Simpan hasil threat modeling dan keputusan desain bersama
  kode, agar alasan di balik setiap kontrol tetap diketahui ketika tim berganti.
- **Libatkan tim bisnis.** Aturan seperti batas perpanjangan dan kebijakan pembatalan bukan keputusan
  teknis semata.
- **Ulangi threat modeling saat desain berubah.** Fitur baru, integrasi baru, atau perubahan alur bisnis
  memunculkan ancaman baru.
- **Uji keputusan desain.** Setiap kontrol yang dirancang perlu uji otomatis yang membuktikan kontrol itu
  benar-benar ada, misalnya uji dua akun untuk otorisasi objek.

## Kesalahan pemahaman umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Keamanan diurus nanti saat pengujian." | Desain yang tidak aman tidak dapat diperbaiki dengan implementasi yang sempurna. |
| "Threat modeling butuh alat khusus dan waktu lama." | Empat pertanyaan di papan tulis untuk satu fitur sudah sangat bermanfaat. |
| "STRIDE adalah daftar periksa yang harus dicentang." | STRIDE adalah pemicu pertanyaan, bukan pemetaan baku. |
| "Prinsip tahun 1975 sudah usang." | *Fail-safe defaults* dan *complete mediation* adalah dasar *deny by default* dan otorisasi per objek. |
| "Client boleh mengirim nilai turunan asalkan divalidasi." | Lebih aman bila server yang menghitung nilai turunan, karena aturan tetap berada di satu tempat. |

## Poin kunci

> **Poin kunci:**
> - Bedakan desain yang tidak aman dari implementasi yang cacat; yang pertama hanya dapat diperbaiki
>   dengan mengubah desain.
> - *Fail-safe defaults* dan *complete mediation* adalah dasar dari *deny by default* dan otorisasi per
>   objek.
> - Threat modeling empat pertanyaan dengan STRIDE sebagai pemicu dapat dilakukan untuk setiap fitur.
> - Modelkan aksi sebagai resource dengan nilai turunan yang dihitung server.
> - Hubungkan review desain dengan OWASP API Security Top 10 untuk risikonya dan ASVS untuk persyaratan
>   terukurnya.

## Pertanyaan evaluasi

1. Jelaskan perbedaan desain yang tidak aman dan implementasi yang cacat menggunakan dua contoh dari
   modul 07.
2. Mengapa desain `PATCH /v1/loans/{id}` dengan field `dueDate` lebih berisiko daripada
   `POST /v1/loans/{id}/renewals`? Prinsip mana yang dilanggar?
3. Terapkan kerangka empat pertanyaan pada fitur "transfer saldo antar-pengguna" DompetKu. Tuliskan
   jawaban singkat untuk setiap pertanyaan.
4. Pilih tiga dari delapan prinsip Saltzer dan Schroeder, lalu tunjukkan pelanggaran masing-masing pada
   desain API yang pernah Anda lihat.
5. Mengapa STRIDE sebaiknya diperlakukan sebagai pemicu pertanyaan, bukan pemetaan baku ke kategori
   OWASP?
6. Susun daftar periksa review desain untuk endpoint `POST /v1/events/{id}/registrations` dari studi kasus
   API6.

## Referensi

- OWASP Top 10:2025 — A06 Insecure Design: https://top10.owasp.org/2025/A06_2025-Insecure_Design/
- Saltzer, J. H., & Schroeder, M. D. (1975). *The Protection of Information in Computer Systems*: https://web.mit.edu/Saltzer/www/publications/protection/
- OWASP Secure Product Design Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Secure_Product_Design_Cheat_Sheet.html
- OWASP Threat Modeling Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html
- OWASP API Security Top 10 2023: https://api-security.owasp.org/editions/2023/en/0x11-t10
- OWASP ASVS 5.0.0 — V4 API and Web Service: https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/en/0x13-V4-API-and-Web-Service.md
- IETF HTTPAPI — The Idempotency-Key HTTP Header Field (Internet-Draft): https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/

Terakhir diverifikasi: 2026-12-24.
