---
description: "API9:2023 — Improper Inventory Management: inventaris host, lingkungan, versi, endpoint, dan aliran data API; titik buta dokumentasi dan aliran data menurut OWASP; siklus hidup versi dengan header Deprecation dan Sunset serta 410 Gone; aplikasi Android versi lama; studi kasus fiktif Perpustakaan Nusantara; logging, pencegahan, dan mitigasi."
related:
  - owasp-top10/A06-vulnerable-components.md
  - http-reference/status-codes/410-gone.md
  - api-security/02-api-architecture/01-rest-dan-restful.md
---

# API9:2023 — Improper Inventory Management

Anda tidak dapat melindungi sesuatu yang tidak Anda ketahui keberadaannya. API modern tumbuh dengan cepat:
versi baru dirilis, host uji coba dibuat untuk *pilot*, integrasi pihak ketiga ditambahkan, dan aplikasi
Android versi lama tetap dipakai pengguna selama bertahun-tahun. Tanpa inventaris yang akurat, versi lama
yang belum ditambal dan host *beta* yang terlupakan menjadi pintu yang tidak dijaga. OWASP menulis bahwa
penyerang *"usually get unauthorized access through old API versions or endpoints left running
unpatched"*.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menyebutkan dimensi inventaris
> API yang perlu dicatat, (2) menjelaskan titik buta dokumentasi dan titik buta aliran data menurut
> OWASP, (3) merancang siklus hidup versi API beserta komunikasinya melalui HTTP, (4) menangani aplikasi
> Android versi lama yang masih memanggil API lama, serta (5) menyusun pemantauan inventaris yang
> berkelanjutan.

> **Prasyarat:** [REST dan RESTful](../02-api-architecture/01-rest-dan-restful.md) (bagian versi dan
> penghentian API), [Monolith, microservices, dan jenis API](../02-api-architecture/04-monolith-microservices-dan-jenis-api.md),
> dan [API8:2023 — Security Misconfiguration](API8-security-misconfiguration.md).

> **Batas cakupan:** Penemuan aset yang dibahas di sini dilakukan **di lingkungan milik sendiri** melalui
> sumber internal, seperti catatan DNS, akun cloud, dan log gateway. Artikel ini tidak membahas cara
> menemukan host atau endpoint milik pihak lain.

## 1. Definisi

> **Definisi:** Improper Inventory Management adalah kondisi ketika organisasi tidak memiliki gambaran
> yang akurat dan mutakhir tentang API yang dijalankannya. Gambaran itu mencakup host, lingkungan, versi,
> endpoint, pemilik, dan aliran data ke pihak ketiga. Akibatnya, API usang, tidak terdokumentasi, atau
> tidak dikelola tetap berjalan dan dapat diakses dengan perlindungan yang lebih lemah.

| Faktor | Nilai |
|---|---|
| Exploitability | Easy |
| Weakness Prevalence | Widespread |
| Weakness Detectability | Average |
| Technical Impact | Moderate |
| Business Impact | Business Specific |

Menurut OWASP, *"Outdated documentation makes it more difficult to find and/or fix vulnerabilities"*,
dan dampaknya dapat berupa akses ke data sensitif *"or even take over the server"*. CWE yang dirujuk:
**CWE-1059** (Incomplete Documentation).

## 2. Konsep dasar

### Dua titik buta menurut OWASP

**Titik buta dokumentasi.** API memiliki titik buta dokumentasi bila:

- Tujuan sebuah host API tidak jelas, dan tidak ada jawaban atas pertanyaan: di lingkungan apa API ini
  berjalan (produksi, staging, uji, pengembangan)? Siapa yang seharusnya punya akses jaringan (publik,
  internal, mitra)? Versi API mana yang berjalan?
- Dokumentasi tidak ada, atau tidak diperbarui.
- Tidak ada rencana penghentian (*retirement plan*) untuk setiap versi API.
- Inventaris host tidak ada atau usang.

**Titik buta aliran data.** API memiliki titik buta aliran data bila ada aliran data sensitif ke pihak
ketiga dan:

- Tidak ada justifikasi bisnis atau persetujuan atas aliran tersebut.
- Tidak ada inventaris atau visibilitas atas aliran tersebut.
- Tidak ada visibilitas mendalam tentang jenis data sensitif yang dibagikan.

### Dimensi inventaris

| Dimensi | Pertanyaan yang harus terjawab |
|---|---|
| Host | Nama host apa saja yang menyajikan API? |
| Lingkungan | Produksi, staging, uji, atau pengembangan? |
| Akses jaringan | Publik, internal, atau khusus mitra? |
| Versi | Versi apa saja yang berjalan di setiap host? |
| Endpoint | Operasi apa saja yang tersedia, termasuk yang tidak terdokumentasi? |
| Pemilik | Tim mana yang bertanggung jawab? |
| Konsumen | Aplikasi, versi aplikasi, dan mitra mana yang memakainya? |
| Data | Jenis data apa yang diproses, dan apakah data produksi dipakai di luar produksi? |
| Integrasi | Layanan pihak ketiga mana yang menerima data, dan atas dasar apa? |
| Status siklus hidup | Desain, *beta*, GA, *deprecated*, *sunset*, atau sudah dihentikan? |

### Siklus hidup versi API

```mermaid
stateDiagram-v2
  [*] --> Desain
  Desain --> Beta: rilis terbatas
  Beta --> GA: stabil
  GA --> Deprecated: versi baru tersedia
  Deprecated --> Sunset: tanggal penghentian diumumkan
  Sunset --> Dihentikan: lalu lintas sudah berpindah
  Dihentikan --> [*]
  note right of Deprecated
    Header Deprecation (RFC 9745)
    + tautan dokumentasi migrasi
  end note
  note right of Sunset
    Header Sunset (RFC 8594)
  end note
  note right of Dihentikan
    410 Gone + panduan migrasi
  end note
```

## 3. Mengapa risiko tersebut dapat terjadi

1. **Sifat API yang menyebar dan saling terhubung.** OWASP membuka bagian ini dengan *"The sprawled and
   connected nature of APIs and modern applications brings new challenges."*
2. **Microservices.** Setiap tim dapat membuat layanan dan host baru tanpa melalui satu pintu pencatatan.
3. **Aplikasi mobile versi lama.** Pengguna tidak selalu memperbarui aplikasi, sehingga versi API lama
   tetap dibutuhkan lebih lama dari rencana.
4. **Host sementara yang menjadi permanen.** Host *pilot*, *beta*, atau demo dibuat dengan cepat lalu
   terlupakan.
5. **Dokumentasi ditulis manual** sehingga cepat tertinggal dari kode.
6. **Integrasi pihak ketiga bertambah** tanpa catatan tentang data apa yang dibagikan dan mengapa.

## 4. Akar permasalahan

Akar masalahnya adalah **tidak adanya satu sumber kebenaran (*single source of truth*)** tentang API yang
berjalan, ditambah tidak adanya pemilik dan rencana siklus hidup untuk setiap versi.

| Gejala | Akar masalah | Perbaikan struktural |
|---|---|---|
| Host *beta* masih aktif bertahun-tahun | Tidak ada pemilik dan tanggal kedaluwarsa | Setiap host wajib punya pemilik dan status siklus hidup |
| Perbaikan keamanan hanya ada di versi baru | Tidak ada analisis risiko untuk versi lama | Analisis risiko setiap kali versi baru membawa perbaikan keamanan |
| Dokumentasi tidak sesuai kode | Dokumentasi manual | Dokumentasi dibangkitkan dari kode atau spesifikasi di CI |
| Data dikirim ke mitra tanpa catatan | Tidak ada registri aliran data | Registri aliran data dengan justifikasi dan persetujuan |

## 5. Komponen arsitektur yang bertanggung jawab

| Komponen | Tanggung jawab |
|---|---|
| Katalog API dan API gateway | Daftar API, versi, dan konsumen; titik pemantauan lalu lintas |
| Repositori spesifikasi (OpenAPI) | Kontrak setiap versi; dokumentasi dibangkitkan di CI/CD. Versi terbaru OpenAPI Specification per verifikasi adalah 3.2.1 (10 September 2026) |
| Inventaris DNS dan cloud | Sumber untuk mendeteksi host yang tidak tercatat |
| Pipeline CI/CD | Mewajibkan pemilik, status, dan spesifikasi sebelum host baru dirilis |
| Registri aliran data | Mencatat data apa yang dikirim ke pihak mana, atas dasar apa, dan disetujui siapa |
| Tim aplikasi mobile | Kebijakan versi minimum aplikasi dan mekanisme pembaruan |

## 6. Analogi sederhana

> **Analogi:** Sebuah gedung perkantoran tumbuh selama bertahun-tahun: sayap baru dibangun, ruang lama
> direnovasi, dan pintu darurat sementara dibuat saat pembangunan. Satpam menjaga pintu yang tercantum di
> denah resmi. Namun pintu sementara di sayap lama tidak pernah dicatat di denah. Pintu itu tetap
> terbuka, tidak berkamera, dan kuncinya model lama. Pencuri tidak perlu membobol pintu utama yang
> dijaga ketat; cukup menemukan pintu yang tidak ada di denah.

## 7. Studi kasus konseptual fiktif

**Konteks.** Setelah pergantian tim, Perpustakaan Nusantara menjalankan proyek inventaris API. Tim
mengumpulkan data dari catatan DNS, akun cloud, konfigurasi gateway, dan log akses milik sendiri. Hasilnya
sebagai berikut:

| Host | Lingkungan | Versi | Pemilik | Akses | Data | Temuan | Keputusan |
|---|---|---|---|---|---|---|---|
| `api.perpustakaan.example` | Produksi | v2 (GA), v1 (lama) | Tim Platform | Publik | Produksi | v1 belum memiliki pembatasan percobaan pada reset kata sandi, yang ditambahkan di v2 | Tambalkan pembatasan ke v1; umumkan penghentian v1 |
| `beta-api.perpustakaan.example` | *Pilot* tahun lalu | v2-beta | Tidak jelas | Publik | **Salinan data produksi** | Tidak terdokumentasi, belum ditambal | Dimatikan; data salinan dihapus |
| `staging-api.perpustakaan.example` | Staging | v3-dev | Tim Backend | Publik | Sintetis | Dapat diakses dari internet | Dibatasi ke akses berbasis identitas |
| `admin.perpustakaan.example` | Produksi | v2 | Tim Layanan Staf | Akses berbasis identitas | Produksi | Sesuai | Tetap |

Temuan pada host *beta* mirip skenario pertama OWASP: host *beta* yang tidak memiliki pembatasan laju
yang sama dengan produksi pada alur reset kata sandi.

**Titik buta aliran data.** Inventaris juga menemukan bahwa integrasi dengan aplikasi pihak ketiga
"Rekomendasi Baca" menerima **riwayat pinjaman lengkap** anggota yang menautkan akunnya. Tidak ada catatan
justifikasi bisnis tentang mengapa riwayat lengkap diperlukan. Tim memutuskan untuk hanya mengirim
kategori bacaan agregat, dengan persetujuan eksplisit anggota yang dapat dicabut. Skenario kedua OWASP
untuk kategori ini juga tentang aliran data ke pihak ketiga, yaitu persetujuan aplikasi pihak ketiga yang
membuka data teman pengguna.

**Aplikasi Android versi lama.** Log gateway menunjukkan 8% lalu lintas v1 berasal dari aplikasi Android
versi 3.x. Rencana penghentian v1 disusun:

| Tanggal | Langkah |
|---|---|
| 1 Desember 2026 | v1 ditandai *deprecated* lewat header `Deprecation`; tautan panduan migrasi |
| Januari 2027 | Aplikasi versi 3.x menampilkan ajakan pembaruan (*flexible update*) |
| April 2027 | Endpoint konfigurasi aplikasi menaikkan versi minimum; aplikasi di bawahnya meminta pembaruan segera (*immediate update*) |
| 1 Juli 2027 | v1 dihentikan; request dijawab `410 Gone` dengan panduan migrasi |

## 8. Dampak terhadap kerahasiaan data

- Versi lama dan host yang terlupakan sering memiliki kontrol yang lebih lemah, sehingga membuka data
  yang di versi baru sudah dilindungi.
- Lingkungan non-produksi yang memakai **data produksi** menjadi jalan pintas menuju data asli.
- Aliran data ke pihak ketiga tanpa justifikasi dapat membocorkan data dalam skala besar, walaupun tidak
  ada kerentanan teknis di API Anda sendiri.

## 9. Dampak terhadap integritas data

Host atau versi lama yang terhubung ke basis data yang sama dengan produksi memungkinkan perubahan data
melalui jalur dengan validasi lebih lemah. Server yang belum ditambal dapat diambil alih, lalu dipakai
untuk mengubah data.

## 10. Dampak terhadap ketersediaan layanan

Ada dua sisi yang harus diseimbangkan:

- Host yang belum ditambal dapat dipakai untuk mengganggu layanan.
- Menghentikan versi lama **tanpa rencana** juga merusak ketersediaan bagi pengguna sah, karena aplikasi
  versi lama tiba-tiba tidak berfungsi. Karena itu penghentian versi memerlukan komunikasi, masa
  transisi, dan pemantauan lalu lintas.

## 11. Tanggung jawab backend

- **Inventaris semua host API** dan dokumentasikan aspek pentingnya: lingkungan, siapa yang seharusnya
  punya akses jaringan, dan versi API.
- **Inventaris layanan yang terintegrasi** beserta perannya, data yang dipertukarkan, dan tingkat
  sensitivitasnya.
- **Dokumentasikan semua aspek API**: autentikasi, error, redirect, pembatasan laju, kebijakan CORS, dan
  endpoint beserta parameter, request, dan response-nya.
- **Bangkitkan dokumentasi otomatis** dengan standar terbuka (OpenAPI) dan masukkan pembuatannya ke
  pipeline CI/CD.
- **Jangan memakai data produksi** di lingkungan non-produksi. Bila terpaksa, lindungi lingkungan itu
  setara produksi.
- **Analisis risiko untuk versi lama** setiap kali versi baru membawa perbaikan keamanan: dapatkah
  perbaikannya di-*backport*, atau versi lama harus segera dihentikan?
- **Terapkan kontrol keamanan yang sama** untuk semua versi yang masih didukung.

## 12. Tanggung jawab frontend

- Aplikasi web selalu memakai versi API terbaru dan menghapus pemanggilan endpoint *deprecated* sesuai
  jadwal.
- Konfigurasi build produksi tidak memuat host staging atau *beta*.
- Pantau header `Deprecation` dan `Sunset` di lingkungan uji. Munculnya header ini berarti ada pekerjaan
  migrasi yang harus dijadwalkan.

## 13. Tanggung jawab Android client

- **Siapkan mekanisme pembaruan sejak awal.** Fitur In-app updates di Google Play, menurut dokumentasinya,
  adalah *"a Google Play Core libraries feature that prompts active users to update your app"*. Fitur ini
  menyediakan dua alur, yaitu *flexible updates* dan *immediate updates*.
- **Endpoint konfigurasi aplikasi.** Misalnya `GET /v2/app-config` mengembalikan versi minimum yang
  didukung, sehingga server dapat meminta pembaruan sebelum versi API lama dihentikan.
- **Identifikasi versi aplikasi** di `User-Agent`, misalnya `PerpustakaanNusantara/3.8.2 (Android 14)`.
  Dengan begitu lalu lintas per versi dapat dipantau untuk perencanaan, bukan untuk keputusan keamanan.
- **Inventaris host di aplikasi.** Daftar host yang dipanggil aplikasi dikelola per *build variant*. Build
  rilis tidak memuat host staging.
- Jangan memakai `426 Upgrade Required` untuk memaksa pembaruan aplikasi. Kode itu bermakna peningkatan
  **protokol**, bukan versi aplikasi.

## 14. Desain komunikasi HTTP yang aman

| Tahap | Desain HTTP |
|---|---|
| *Deprecated* | Header `Deprecation` (RFC 9745) dan `Link` dengan `rel="deprecation"` ke dokumentasi |
| Tanggal penghentian diumumkan | Header `Sunset` (RFC 8594), opsional `Link` dengan `rel="sunset"` ke kebijakan penghentian |
| Dihentikan | `410 Gone` + problem details berisi panduan migrasi |

Beberapa aturan penting dari RFC:

- Nilai `Deprecation` adalah tanggal Structured Field, misalnya `@1688169599`. Tanggalnya *"may be in the
  future"*, artinya resource **akan** menjadi *deprecated* pada tanggal itu.
- *"The act of deprecation does not change any behavior of the resource."* Header ini hanya informasi.
- Nilai `Sunset` adalah HTTP-date.
- *"The timestamp given in the Sunset HTTP header field MUST NOT be earlier than the one given in the
  Deprecation header field."*

Contoh statis response v1 selama masa transisi. Tanggal *deprecated*-nya 1 Desember 2026 00:00 UTC
(`@1796083200`):

```http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-store
Deprecation: @1796083200
Sunset: Thu, 01 Jul 2027 00:00:00 GMT
Link: <https://developer.perpustakaan.example/migrasi-v2>; rel="deprecation"; type="text/html"

{"id": "L-2041", "status": "dipinjam"}
```

Contoh statis setelah v1 dihentikan:

```http
HTTP/1.1 410 Gone
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/versi-api-dihentikan", "title": "Versi API telah dihentikan", "status": 410, "detail": "API v1 dihentikan sejak 1 Juli 2027. Gunakan v2.", "migrationGuide": "https://developer.perpustakaan.example/migrasi-v2"}
```

## 15. Penanganan error yang sesuai

- Gunakan `410 Gone` untuk versi yang sengaja dihentikan, sehingga client dan tim dukungan dapat
  membedakannya dari salah ketik URL (`404`).
- Sertakan panduan migrasi yang dapat ditindaklanjuti.
- **Jangan membocorkan detail lingkungan** dalam error, seperti nama host basis data staging, nama
  kluster, atau versi komponen.
- Pastikan host non-produksi juga memakai format error yang aman. Error rinci di staging yang dapat
  diakses publik sama berbahayanya dengan di produksi.

> **Penting:** Status code saja tidak dapat dipakai untuk menyimpulkan masalah inventaris. Respons `404`
> untuk `/v1/...` di satu host tidak membuktikan v1 sudah dihentikan di semua host, karena host lain
> mungkin masih menjalankannya. Respons `200` dari host *beta* juga tidak memberi tahu apakah host itu
> tercatat di inventaris. Masalah inventaris hanya dapat dinilai dengan membandingkan apa yang berjalan
> dengan apa yang tercatat.

## 16. Header yang relevan apabila memang berlaku

Kategori ini memiliki header yang relevan secara langsung, karena siklus hidup API perlu dikomunikasikan
kepada client:

| Header | Spesifikasi | Fungsi |
|---|---|---|
| `Deprecation` | RFC 9745 (Standards Track, Maret 2025) | Menandai resource sudah atau akan *deprecated* |
| `Sunset` | RFC 8594 (Informational, Mei 2019) | Memberi tahu kapan resource diperkirakan tidak lagi tersedia |
| `Link` (`rel="deprecation"`, `rel="sunset"`) | Relasi tautan dari RFC 9745 dan RFC 8594 | Menunjuk dokumentasi migrasi dan kebijakan penghentian |

Header ini **mengomunikasikan** siklus hidup, tetapi tidak melindungi apa pun. Versi lama tetap harus
dilindungi setara versi baru selama masih berjalan. Lihat juga [410 Gone](../../http-reference/status-codes/410-gone.md).

## 17. Logging dan monitoring defensif

- **Lalu lintas per host, versi, dan versi aplikasi.** Dasar perencanaan penghentian dan deteksi
  pemakaian yang tidak wajar.
- **Peringatan lalu lintas ke host yang tidak tercatat.** Bandingkan host yang menerima lalu lintas
  dengan inventaris secara berkala.
- **Peringatan menjelang *sunset*.** Bila lalu lintas versi lama masih tinggi menjelang tanggal
  penghentian, komunikasi kepada pengguna perlu ditingkatkan.
- **Perubahan registri aliran data.** Setiap integrasi baru yang menerima data sensitif memicu
  peninjauan.

Contoh ringkasan metrik statis yang dipakai dalam rapat mingguan:

| Versi API | Persentase lalu lintas | Konsumen utama | Status |
|---|---|---|---|
| v2 | 91,6% | Android 4.x–5.x, web app | GA |
| v1 | 8,0% | Android 3.x | *Deprecated*, *sunset* 1 Juli 2027 |
| Host tidak tercatat | 0,4% | Belum diketahui | **Diselidiki** |

## 18. Pencegahan

Rekomendasi OWASP untuk API9:2023, ditulis ulang:

1. **Inventaris semua host API** dan dokumentasikan aspek pentingnya, dengan fokus pada lingkungan,
   siapa yang seharusnya punya akses jaringan, dan versi API.
2. **Inventaris layanan terintegrasi** dan dokumentasikan perannya, data yang dipertukarkan, serta
   sensitivitasnya.
3. **Dokumentasikan semua aspek API**: autentikasi, error, redirect, pembatasan laju, kebijakan CORS,
   endpoint, parameter, request, dan response.
4. **Bangkitkan dokumentasi otomatis** dengan standar terbuka dan masukkan ke pipeline CI/CD.
5. **Sediakan dokumentasi API hanya bagi pihak yang berwenang** memakai API tersebut.
6. **Gunakan perlindungan eksternal**, seperti solusi keamanan khusus API, untuk **semua** versi API
   yang terekspos, bukan hanya versi produksi terbaru.
7. **Hindari memakai data produksi** di deployment API non-produksi.
8. **Lakukan analisis risiko** ketika versi baru membawa perbaikan keamanan, untuk menentukan tindakan
   terhadap versi lama.

## 19. Mitigasi

- **Penemuan aset berkala di lingkungan sendiri**: bandingkan DNS, akun cloud, dan gateway dengan
  inventaris.
- **Perlindungan setara untuk versi lama** selama masa transisi, misalnya pembatasan laju yang sama di
  gateway.
- **Rencana penghentian yang terkomunikasikan**, dengan header, email kepada mitra, dan ajakan pembaruan
  aplikasi.
- **Kedaluwarsa otomatis untuk host sementara**: host *pilot* dibuat dengan tanggal kedaluwarsa dan
  dimatikan bila tidak diperpanjang.
- **Peninjauan berkala registri aliran data** bersama pemilik data dan fungsi pelindungan data.

## 20. Kesalahan pemahaman yang umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Versi lama aman karena tidak dipromosikan." | Versi lama tetap dapat dijangkau dan sering memiliki kontrol yang lebih lemah. |
| "Dokumentasi sudah sama dengan inventaris." | Dokumentasi hanya mencatat yang diketahui; inventaris harus dibandingkan dengan yang benar-benar berjalan. |
| "Staging tidak perlu dilindungi." | Staging yang dapat diakses publik, apalagi dengan data produksi, adalah jalan masuk. |
| "Menghapus versi dari dokumentasi berarti versi itu berhenti." | Versi tetap berjalan sampai benar-benar dimatikan dan dipastikan tidak ada lalu lintas. |
| "Header `Deprecation` melindungi versi lama." | Header hanya informasi. Perlindungan tetap harus setara. |
| "Aliran data ke mitra bukan urusan keamanan API." | OWASP memasukkan titik buta aliran data ke kategori ini. |

## 21. Ringkasan

Improper Inventory Management terjadi ketika organisasi tidak mengetahui secara akurat API apa yang
berjalan, di mana, dalam versi apa, dimiliki siapa, dan data apa yang mengalir ke pihak ketiga. Akar
masalahnya adalah ketiadaan satu sumber kebenaran dan rencana siklus hidup. Penyelesaiannya adalah
inventaris yang dibangkitkan otomatis dan dibandingkan dengan kenyataan, siklus hidup versi yang
dikomunikasikan lewat `Deprecation`, `Sunset`, dan `410 Gone`, serta registri aliran data dengan
justifikasi dan persetujuan.

> **Poin kunci:**
> - Inventaris mencakup host, lingkungan, akses jaringan, versi, endpoint, pemilik, konsumen, data, dan
>   integrasi.
> - Dua titik buta menurut OWASP: dokumentasi dan aliran data ke pihak ketiga.
> - Setiap versi membutuhkan rencana penghentian; komunikasikan dengan `Deprecation`, `Sunset`, `Link`,
>   lalu `410 Gone`.
> - Aplikasi Android versi lama membutuhkan mekanisme pembaruan dan versi minimum yang dikendalikan
>   server.
> - Jangan memakai data produksi di non-produksi; lindungi semua versi yang masih berjalan secara setara.

## 22. Pertanyaan evaluasi

1. Sebutkan pertanyaan yang harus terjawab untuk setiap host API menurut OWASP.
2. Jelaskan titik buta aliran data dengan contoh integrasi "Rekomendasi Baca" pada studi kasus.
3. Susun rencana penghentian v1 untuk DompetKu, lengkap dengan header HTTP dan langkah untuk aplikasi
   Android.
4. Mengapa nilai `Sunset` tidak boleh lebih awal dari nilai `Deprecation`?
5. Mengapa memakai `426 Upgrade Required` untuk memaksa pembaruan aplikasi merupakan pilihan yang keliru?
6. Bagaimana Anda mendeteksi host API yang tidak tercatat di inventaris, dengan hanya memakai sumber data
   milik sendiri?

## 23. Referensi resmi

- OWASP API Security Top 10 2023 — API9:2023 Improper Inventory Management: https://api-security.owasp.org/editions/2023/en/0xa9-improper-inventory-management/
- CWE-1059: Incomplete Documentation: https://cwe.mitre.org/data/definitions/1059.html
- RFC 9745 — The Deprecation HTTP Response Header Field: https://www.rfc-editor.org/rfc/rfc9745.html
- RFC 8594 — The Sunset HTTP Header Field: https://www.rfc-editor.org/rfc/rfc8594.html
- RFC 8288 — Web Linking: https://www.rfc-editor.org/rfc/rfc8288.html
- RFC 9110 §15.5.11 — 410 Gone: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.11
- OpenAPI Specification v3.2.1: https://spec.openapis.org/oas/v3.2.1.html
- Android Developers — In-app updates: https://developer.android.com/guide/playcore/in-app-updates

Terakhir diverifikasi: 2026-12-24.
