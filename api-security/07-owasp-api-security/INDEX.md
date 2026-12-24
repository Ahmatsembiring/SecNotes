---
description: "Gerbang modul OWASP API Security Top 10 edisi 2023: sepuluh kategori risiko, perubahan dari edisi 2019, cara daftar disusun, cara membaca peringkat risiko beserta keterbatasannya, posisi tiap kategori dalam arsitektur API, serta kedekatan konsep dengan OWASP Top 10 web dan Mobile Top 10."
related:
  - owasp-top10/INDEX.md
  - owasp-mobile-top10/INDEX.md
---

# OWASP API Security Top 10 (2023)

Modul ini membahas sepuluh kategori risiko dalam **OWASP API Security Top 10 edisi 2023**. Per tanggal
verifikasi, ini edisi terbaru proyek OWASP API Security; situs resminya hanya memuat edisi 2019 dan
2023. Menurut catatan rilisnya, edisi 2023 terbit *"exactly four years after its first release"*.
Setiap kategori dibahas dalam satu artikel dengan **struktur 23 bagian yang sama**, sehingga kategori
yang satu dapat dibandingkan dengan yang lain secara sistematis: definisi, akar masalah, komponen yang
bertanggung jawab, dampak, tanggung jawab tiap platform, desain HTTP, pencegahan, dan mitigasi.

> **Tujuan pembelajaran:** Setelah mempelajari halaman ini Anda dapat (1) menyebutkan sepuluh kategori
> OWASP API Security Top 10 2023 beserta inti masalahnya, (2) menjelaskan perubahan dari edisi 2019,
> (3) membaca tabel peringkat risiko OWASP beserta keterbatasannya, (4) memetakan setiap kategori ke
> komponen arsitektur API yang bertanggung jawab, dan (5) membedakan pencegahan dari mitigasi.

> **Prasyarat:** Modul [05 · Authentication](../05-authentication/01-identifikasi-autentikasi-dan-sesi.md)
> dan [06 · Authorization](../06-authorization/01-model-otorisasi-rbac-abac.md). Tiga kategori otorisasi
> (API1, API3, API5) jauh lebih mudah dipahami setelah Anda menguasai model otorisasi di modul 06.

> **Batas cakupan:** Seluruh contoh di modul ini bersifat **statis dan konseptual** serta memakai sistem
> fiktif (Perpustakaan Nusantara dan DompetKu). Modul ini tidak menyediakan payload eksploitasi, prosedur
> bypass, teknik mencari kerentanan, maupun panduan pengujian aktif terhadap sistem mana pun. Fokusnya
> adalah memahami mekanisme, merancang dengan aman, mendeteksi secara defensif, dan memitigasi.

## Apa itu OWASP API Security Top 10

OWASP API Security Top 10 adalah daftar risiko keamanan API yang dinilai paling penting oleh tim proyek
OWASP API Security bersama komunitasnya. Sifatnya **meningkatkan kesadaran**: daftar ini membantu tim
mengenali pola kegagalan yang berulang, tetapi **bukan standar verifikasi** dan **bukan daftar periksa
lengkap**. Untuk persyaratan keamanan yang dapat diverifikasi satu per satu, gunakan OWASP Application
Security Verification Standard (ASVS). Edisi 5.0.0 memiliki bab yang relevan langsung, antara lain
V4 API and Web Service, V6 Authentication, V7 Session Management, V8 Authorization, V9 Self-contained
Tokens, V10 OAuth and OIDC, V13 Configuration, dan V16 Security Logging and Error Handling.

Di situs resmi OWASP, setiap kategori disajikan dengan pola yang sama:

| Bagian di situs OWASP | Isi |
|---|---|
| Tabel faktor risiko | *Threat agents/Attack vectors*, *Security Weakness*, *Impacts*, beserta peringkat |
| *Is the API Vulnerable?* | Ciri-ciri API yang terdampak |
| *Example Attack Scenarios* | Skenario ilustratif |
| *How To Prevent* | Rekomendasi pencegahan |
| *References* | Rujukan OWASP dan eksternal (termasuk CWE) |

Artikel di modul ini **tidak menerjemahkan** halaman tersebut. Artikel menuliskan ulang konsepnya dalam
bahasa Indonesia, memperluasnya dengan mekanisme internal, dan menambahkan sudut pandang browser,
Android, serta backend yang tidak dibahas rinci di sumber aslinya. Kutipan langsung dari OWASP ditandai
dengan tanda kutip dan huruf miring.

## Sepuluh kategori edisi 2023

| Kode | Nama | Inti masalah | Artikel |
|---|---|---|---|
| API1:2023 | Broken Object Level Authorization | Server tidak memastikan bahwa pengirim request berhak atas objek yang dirujuk identifier | [Baca](API1-broken-object-level-authorization.md) |
| API2:2023 | Broken Authentication | Mekanisme autentikasi atau validasi token keliru sehingga identitas dapat diambil alih | [Baca](API2-broken-authentication.md) |
| API3:2023 | Broken Object Property Level Authorization | Tidak ada otorisasi per properti: properti sensitif terbaca atau dapat diubah | [Baca](API3-broken-object-property-level-authorization.md) |
| API4:2023 | Unrestricted Resource Consumption | Tidak ada batas pemakaian sumber daya, termasuk layanan pihak ketiga berbayar | [Baca](API4-unrestricted-resource-consumption.md) |
| API5:2023 | Broken Function Level Authorization | Fungsi yang seharusnya terbatas (mis. administratif) dapat dipanggil peran lain | [Baca](API5-broken-function-level-authorization.md) |
| API6:2023 | Unrestricted Access to Sensitive Business Flows | Alur bisnis sensitif dapat dipakai berlebihan, terutama secara otomatis | [Baca](API6-unrestricted-access-to-sensitive-business-flows.md) |
| API7:2023 | Server Side Request Forgery | Server mengambil resource dari URI pemberian client tanpa validasi memadai | [Baca](API7-server-side-request-forgery.md) |
| API8:2023 | Security Misconfiguration | Konfigurasi keliru atau tidak diperkeras di lapisan mana pun dalam stack API | [Baca](API8-security-misconfiguration.md) |
| API9:2023 | Improper Inventory Management | Host, versi, endpoint, dan aliran data API tidak terinventarisasi dan tidak dikelola siklus hidupnya | [Baca](API9-improper-inventory-management.md) |
| API10:2023 | Unsafe Consumption of APIs | Data dan perilaku API pihak ketiga dipercaya tanpa verifikasi | [Baca](API10-unsafe-consumption-of-apis.md) |

Sepuluh kategori ini dapat dikelompokkan menurut tema. Pengelompokan berikut adalah alat bantu belajar
dari situs ini, **bukan** klasifikasi resmi OWASP:

```mermaid
flowchart TB
  subgraph AKSES["Identitas dan kontrol akses"]
    A2["API2 · Broken Authentication"]
    A5["API5 · otorisasi tingkat fungsi"]
    A1["API1 · otorisasi tingkat objek"]
    A3["API3 · otorisasi tingkat properti"]
  end
  subgraph KAPASITAS["Kapasitas dan alur bisnis"]
    A4["API4 · Resource Consumption"]
    A6["API6 · Sensitive Business Flows"]
  end
  subgraph KELUAR["Interaksi keluar dari API"]
    A7["API7 · SSRF"]
    A10["API10 · Unsafe Consumption"]
  end
  subgraph OPERASI["Operasi dan tata kelola"]
    A8["API8 · Misconfiguration"]
    A9["API9 · Inventory Management"]
  end
  A2 --> A5 --> A1 --> A3
```

Panah pada kelompok pertama menggambarkan urutan pemeriksaan pada satu request. Pertama, siapa
pengirimnya (API2). Kedua, apakah ia boleh memanggil fungsi ini (API5). Ketiga, apakah ia boleh
menyentuh objek ini (API1). Keempat, properti mana yang boleh ia baca atau ubah (API3).

## Perubahan dari edisi 2019

| Edisi 2019 | Edisi 2023 | Keterangan |
|---|---|---|
| API1:2019 Broken Object Level Authorization | API1:2023 Broken Object Level Authorization | Tetap |
| API2:2019 Broken User Authentication | API2:2023 Broken Authentication | Nama dipersingkat; cakupan mencakup autentikasi antarlayanan (*microservices*) |
| API3:2019 Excessive Data Exposure | API3:2023 Broken Object Property Level Authorization | **Digabung** dengan Mass Assignment |
| API6:2019 Mass Assignment | (lihat baris di atas) | **Digabung** ke API3:2023 |
| API4:2019 Lack of Resources & Rate Limiting | API4:2023 Unrestricted Resource Consumption | Penekanan bergeser ke konsumsi sumber daya |
| API5:2019 Broken Function Level Authorization | API5:2023 Broken Function Level Authorization | Tetap |
| — | API6:2023 Unrestricted Access to Sensitive Business Flows | **Kategori baru** |
| — | API7:2023 Server Side Request Forgery | Tidak ada di daftar 2019; catatan rilis tidak membahasnya secara khusus |
| API7:2019 Security Misconfiguration | API8:2023 Security Misconfiguration | Nomor bergeser |
| API8:2019 Injection | — | Tidak lagi menjadi kategori tersendiri |
| API9:2019 Improper Assets Management | API9:2023 Improper Inventory Management | Nama berubah |
| API10:2019 Insufficient Logging & Monitoring | — | Tidak lagi menjadi kategori tersendiri |
| — | API10:2023 Unsafe Consumption of APIs | **Kategori baru** |

Catatan rilis 2023 hanya menjelaskan empat perubahan secara eksplisit:

1. Penggabungan Excessive Data Exposure dan Mass Assignment, *"focusing on the common root cause:
   object property level authorization validation failures"*.
2. Pergeseran penekanan API4: *"more emphasis on resource consumption, over focusing on the pace they
   are exhausted"*. Artinya, yang dipersoalkan bukan hanya laju request, tetapi juga total sumber daya
   (termasuk biaya) yang dihabiskan.
3. Kategori baru Unrestricted Access to Sensitive Business Flows.
4. Kategori baru Unsafe Consumption of APIs.

Perubahan lain dalam tabel di atas diperoleh dari **membandingkan kedua daftar**, bukan dari penjelasan
resmi. Karena itu modul ini tidak berspekulasi mengenai alasan Injection dan Insufficient Logging &
Monitoring tidak lagi berdiri sendiri.

> **Penting:** Tidak lagi menjadi kategori tersendiri **tidak** berarti risikonya hilang. Injection tetap
> dibahas di OWASP Top 10 web (dokumen [A03:2021 — Injection](../../owasp-top10/A03-injection.md) di situs
> ini) dan muncul dalam skenario API10:2023, yaitu data dari API pihak ketiga yang diproses tanpa
> validasi. Logging dan monitoring dibahas di bagian 17 setiap artikel modul ini serta di
> [modul 11](../11-logging-monitoring/01-logging-dan-monitoring-api.md). Halaman API6:2023 bahkan masih
> merujuk API10:2019 Insufficient Logging & Monitoring dalam daftar referensinya.

## Bagaimana daftar 2023 disusun

Memahami cara daftar disusun penting agar Anda tidak salah menafsirkan urutannya. Halaman
*Methodology and Data* dan catatan rilis OWASP menyebutkan hal-hal berikut:

- **Metodologinya sama dengan edisi 2019**, ditambah *call for data* publik selama tiga bulan
  (1 September hingga 30 November 2022).
- *Call for data* tersebut tidak menghasilkan data yang cukup. Halaman metodologi menyebutnya *"did not
  result in data that would have enabled a relevant statistical analysis"*, sedangkan catatan rilis
  menulis *"no data was contributed"*.
- Tim mengumpulkan, meninjau, dan mengategorikan **data insiden keamanan API yang tersedia publik**, yaitu
  dari platform *bug bounty* dan laporan publik. Hanya isu yang dilaporkan antara 2019 dan 2022 yang
  dipertimbangkan.
- Daftar akhir disusun dari pengalaman tim, tinjauan spesialis keamanan API, dan masukan komunitas
  terhadap *release candidate*.

Konsekuensinya dinyatakan sendiri oleh OWASP: *"Since this edition is not data-driven, prevalence results
from a consensus among the team members."*

> **Catatan:** Urutan API1 sampai API10 **bukan** peringkat frekuensi hasil statistik. Jangan menarik
> kesimpulan seperti "BOLA pasti kerentanan API yang paling sering terjadi di dunia" hanya dari
> nomornya. Urutan mencerminkan penilaian para ahli. Prioritas di organisasi Anda tetap harus ditentukan
> dari konteks sistem Anda sendiri.

## Cara membaca peringkat risiko

OWASP menyatakan bahwa *"The OWASP Risk Rating Methodology was used to do the risk analysis."* Setiap
kategori dinilai pada empat faktor yang masing-masing diberi nilai 1–3:

| Faktor | Nilai 3 | Nilai 2 | Nilai 1 | Makna |
|---|---|---|---|---|
| Exploitability | Easy | Average | Difficult | Seberapa mudah kelemahan dimanfaatkan |
| Weakness Prevalence | Widespread | Common | Difficult | Seberapa umum kelemahan ini dijumpai |
| Weakness Detectability | Easy | Average | Difficult | Seberapa mudah kelemahan dikenali |
| Technical Impact | Severe | Moderate | Minor | Besarnya dampak teknis bila terjadi |

Dua faktor lain tidak diberi nilai. *Threat Agents* ditulis *"API Specific"* dan *Business Impacts*
ditulis *"Business Specific"*, karena keduanya bergantung pada konteks masing-masing organisasi.

Peringkat setiap kategori edisi 2023 menurut halaman resminya:

| Kategori | Exploitability | Prevalence | Detectability | Technical Impact |
|---|---|---|---|---|
| API1:2023 | Easy | Widespread | Easy | Moderate |
| API2:2023 | Easy | Common | Easy | Severe |
| API3:2023 | Easy | Common | Easy | Moderate |
| API4:2023 | Average | Widespread | Easy | Severe |
| API5:2023 | Easy | Common | Easy | Severe |
| API6:2023 | Easy | Widespread | Average | Moderate |
| API7:2023 | Easy | Common | Easy | Moderate |
| API8:2023 | Easy | Widespread | Easy | Severe |
| API9:2023 | Easy | Widespread | Average | Moderate |
| API10:2023 | Easy | Common | Average | Severe |

OWASP sendiri menyebutkan tiga keterbatasan penilaian ini:

- *"This approach does not take the likelihood of the threat agent into account."*
- *"Nor does it account for any of the various technical details associated with your particular
  application."*
- *"This rating does not take into account the actual impact on your business."*

Cara memakai tabel di atas secara benar:

1. **Sebagai titik awal diskusi**, bukan skor akhir. Technical Impact "Moderate" pada API1 dapat
   menjadi bencana bila objeknya adalah rekam medis atau saldo dompet digital.
2. **Gabungkan dengan threat modeling** sistem Anda sendiri: aset apa yang dilindungi, siapa yang
   berkepentingan, dan jalur masuk mana yang ada.
3. **Baca Detectability dari sisi defensif.** Kelemahan yang mudah dikenali oleh pihak luar seharusnya
   juga mudah ditemukan oleh tim sendiri lewat review desain, review kode, dan pengujian otomatis di
   lingkungan sendiri. Bila tim Anda tidak menemukannya, prosesnya yang perlu diperbaiki.

## Posisi kategori dalam arsitektur API

Setiap kategori paling efektif ditangani di komponen tertentu. Diagram berikut memperlihatkan jalur
request pada sistem fiktif Perpustakaan Nusantara:

```mermaid
flowchart LR
  subgraph CLIENT["Client (tidak tepercaya)"]
    WEB["Web app di browser"]
    AND["Aplikasi Android"]
  end
  GW["API gateway<br/>TLS, validasi token, rate limit"]
  SVC["Layanan API<br/>logika bisnis dan otorisasi"]
  DB[("Basis data")]
  EXT["API pihak ketiga<br/>(Katalog Nasional, SMS)"]
  URL["Resource dari URL<br/>pemberian client"]
  OPS["Platform dan operasi<br/>konfigurasi, inventaris, patch"]
  WEB --> GW
  AND --> GW
  GW --> SVC
  SVC --> DB
  SVC --> EXT
  SVC --> URL
  OPS -.-> GW
  OPS -.-> SVC
```

| Komponen | Kategori paling relevan | Alasan |
|---|---|---|
| API gateway / edge | API2, API4, API8 | Validasi token, pembatasan laju dan ukuran, konfigurasi TLS dan CORS |
| Layanan API (handler dan kebijakan) | API1, API3, API5, API6 | Keputusan otorisasi dan aturan bisnis membutuhkan konteks yang hanya dimiliki layanan |
| Lapisan data | API1, API3 | *Query scoping* per subjek dan pemetaan properti yang boleh dibaca atau diubah |
| Komponen keluar (HTTP client di server) | API7, API10 | Tujuan request keluar dan data yang diterima dari luar |
| Platform dan operasi | API8, API9 | Hardening, patch, inventaris host dan versi, siklus hidup API |
| Client (browser, Android, WebView) | Tidak ada yang dapat diselesaikan di client | Client membantu pengalaman pengguna dan mengurangi beban, tetapi bukan penegak kebijakan |

> **Penting:** Tidak satu pun dari sepuluh kategori dapat diselesaikan hanya di client. Aplikasi Android
> dan web app tetap punya tanggung jawab (dibahas di bagian 12 dan 13 setiap artikel), misalnya tidak
> menyimpan token sembarangan dan menghormati `Retry-After`. Namun keputusan keamanan selalu dibuat di
> server, karena request dapat dikirim tanpa melalui aplikasi resmi.

## Pencegahan dan mitigasi

Setiap artikel memisahkan bagian **Pencegahan** (bagian 18) dan **Mitigasi** (bagian 19). Di modul ini
keduanya dibedakan sebagai berikut:

| | Pencegahan | Mitigasi |
|---|---|---|
| Tujuan | Mencegah kelemahan muncul | Membatasi dampak dan mempercepat deteksi bila kelemahan tetap lolos |
| Waktu | Desain, implementasi, review, pengujian, konfigurasi | Operasi, deteksi, respons insiden, pemulihan |
| Contoh (API1) | Kebijakan otorisasi terpusat dan *query scoping* | Peringatan atas lonjakan penolakan otorisasi, pencabutan token, *row-level security* sebagai lapisan kedua |
| Pertanyaan kunci | "Bagaimana agar ini tidak terjadi?" | "Bila ini terjadi, bagaimana agar kerugiannya kecil dan cepat diketahui?" |

Keduanya diperlukan. Prinsip *defense in depth* berangkat dari asumsi bahwa satu lapisan pencegahan
suatu saat bisa gagal.

## Struktur artikel kategori

Setiap artikel kategori memiliki bagian berikut, dalam urutan yang sama:

1. Definisi
2. Konsep dasar
3. Mengapa risiko tersebut dapat terjadi
4. Akar permasalahan
5. Komponen arsitektur yang bertanggung jawab
6. Analogi sederhana
7. Studi kasus konseptual fiktif
8. Dampak terhadap kerahasiaan data
9. Dampak terhadap integritas data
10. Dampak terhadap ketersediaan layanan
11. Tanggung jawab backend
12. Tanggung jawab frontend
13. Tanggung jawab Android client
14. Desain komunikasi HTTP yang aman
15. Penanganan error yang sesuai
16. Header yang relevan apabila memang berlaku
17. Logging dan monitoring defensif
18. Pencegahan
19. Mitigasi
20. Kesalahan pemahaman yang umum
21. Ringkasan
22. Pertanyaan evaluasi
23. Referensi resmi

Dua prinsip berlaku di semua artikel:

- **Header hanya dibahas bila memang relevan.** Bila suatu kategori tidak punya header yang mencegahnya,
  artikel menyatakannya secara terbuka. Hubungan antara kategori risiko dan header atau status code
  tidak dipaksakan.
- **Status code bukan bukti kerentanan.** Status code hanya ringkasan hasil pemrosesan menurut server.
  Status code saja tidak dapat dipakai untuk menyimpulkan ada atau tidaknya suatu kerentanan. Kesimpulan
  semacam itu membutuhkan pemahaman desain, kode, dan konteks bisnis.

## Kedekatan konsep dengan OWASP Top 10 web dan Mobile Top 10

Situs ini juga memuat dokumen OWASP Top 10 web (edisi 2021) dan OWASP Mobile Top 10 (edisi 2024). Tabel
berikut menunjukkan **kedekatan konsep**, bukan padanan resmi. Ketiga daftar disusun oleh proyek berbeda
dengan cakupan berbeda, sehingga satu kategori jarang identik dengan kategori di daftar lain.

| Kategori API 2023 | Web (dokumen 2021 di situs ini) | Mobile 2024 | Dasar keterkaitan |
|---|---|---|---|
| API1, API3, API5 | [A01:2021 Broken Access Control](../../owasp-top10/A01-broken-access-control.md) | [M03:2024](../../owasp-mobile-top10/M03-insecure-authentication-authorization.md) | Kegagalan kontrol akses di server pada tingkat objek, properti, dan fungsi |
| API2 | [A07:2021 Identification and Authentication Failures](../../owasp-top10/A07-auth-failures.md) | [M01:2024](../../owasp-mobile-top10/M01-improper-credential-usage.md), [M03:2024](../../owasp-mobile-top10/M03-insecure-authentication-authorization.md) | Verifikasi identitas, kredensial, dan token |
| API4, API6 | [A04:2021 Insecure Design](../../owasp-top10/A04-insecure-design.md) | — | Dokumen A04 di situs ini membahas batas konsumsi sumber daya dan logika bisnis sebagai keputusan desain |
| API7 | [A10:2021 Server-Side Request Forgery](../../owasp-top10/A10-ssrf.md) | — | Kelas kerentanan yang sama |
| API8 | [A05:2021 Security Misconfiguration](../../owasp-top10/A05-security-misconfiguration.md) | [M08:2024](../../owasp-mobile-top10/M08-security-misconfiguration.md) | Konfigurasi keliru di lapisan mana pun |
| API9 | [A06:2021 Vulnerable and Outdated Components](../../owasp-top10/A06-vulnerable-components.md) | — | Sama-sama bertumpu pada inventaris dari apa yang berjalan; kedekatan konsep, bukan kesamaan |
| API10 | [A08:2021](../../owasp-top10/A08-integrity-failures.md), [A03:2021](../../owasp-top10/A03-injection.md) | [M04:2024](../../owasp-mobile-top10/M04-insufficient-input-output-validation.md) | Data dari sumber eksternal harus diperlakukan sebagai input tak tepercaya |

Pemetaan lengkap, termasuk catatan perbedaan edisi web 2021 dengan edisi yang lebih baru, ada di
[Peta keterkaitan Web, Android, dan API](../09-web-android-integration/02-peta-keterkaitan-web-android-api.md).

## Urutan belajar yang disarankan

Urutan artikel mengikuti nomor resmi. Bila Anda baru mulai, urutan tematik berikut sering lebih mudah:

1. **API2** (siapa pengirimnya), lalu **API5 → API1 → API3** (apa yang boleh ia lakukan).
2. **API4 → API6** (berapa banyak dan seberapa cepat ia boleh melakukannya).
3. **API8 → API9** (bagaimana sistem dikonfigurasi dan dikelola).
4. **API7 → API10** (bagaimana API berinteraksi dengan pihak luar).

## Poin kunci

> **Poin kunci:**
> - OWASP API Security Top 10 2023 adalah daftar kesadaran risiko, bukan standar verifikasi; untuk
>   persyaratan terukur gunakan ASVS 5.0.0.
> - Edisi 2023 menggabungkan Excessive Data Exposure dan Mass Assignment menjadi API3, menggeser
>   penekanan API4 ke konsumsi sumber daya, dan menambahkan API6 serta API10.
> - Edisi 2023 tidak berbasis data statistik. Prevalensi ditentukan lewat konsensus tim, sehingga urutan
>   bukan peringkat frekuensi.
> - Peringkat risiko OWASP tidak memperhitungkan konteks aplikasi dan dampak bisnis Anda; gunakan sebagai
>   titik awal threat modeling.
> - Semua kategori ditangani di server dan operasi. Client membantu, tetapi tidak menegakkan.

## Pertanyaan evaluasi

1. Sebutkan dua kategori edisi 2019 yang digabung pada edisi 2023 dan akar masalah bersama yang menjadi
   alasan penggabungannya.
2. Mengapa urutan API1 sampai API10 tidak boleh ditafsirkan sebagai peringkat frekuensi kejadian?
3. Technical Impact API1:2023 bernilai "Moderate". Jelaskan mengapa organisasi Anda tetap dapat menilai
   risikonya sebagai sangat tinggi.
4. Untuk setiap komponen berikut, sebutkan satu kategori yang paling relevan beserta alasannya: API
   gateway, lapisan data, HTTP client di server, dan pipeline deployment.
5. Bedakan pencegahan dan mitigasi menggunakan contoh dari kategori API4:2023.
6. Seorang rekan berkata, "Injection sudah tidak ada di daftar 2023, jadi tidak perlu dibahas lagi."
   Bagaimana Anda menanggapinya?

## Referensi

- OWASP API Security Top 10 2023 — daftar kategori: https://api-security.owasp.org/editions/2023/en/0x11-t10
- OWASP API Security Top 10 2023 — Release Notes: https://api-security.owasp.org/editions/2023/en/0x04-release-notes/
- OWASP API Security Top 10 2023 — API Security Risks (metodologi peringkat): https://api-security.owasp.org/editions/2023/en/0x10-api-security-risks/
- OWASP API Security Top 10 2023 — Methodology and Data: https://api-security.owasp.org/editions/2023/en/0xd0-about-data/
- OWASP API Security Top 10 2019 — daftar kategori: https://api-security.owasp.org/editions/2019/en/0x11-t10/
- OWASP Risk Rating Methodology: https://owasp.org/www-community/OWASP_Risk_Rating_Methodology
- OWASP Application Security Verification Standard 5.0.0: https://github.com/OWASP/ASVS/tree/v5.0.0/5.0/en

Terakhir diverifikasi: 2026-12-24.
