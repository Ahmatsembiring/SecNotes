---
description: "API8:2023 — Security Misconfiguration: konfigurasi keliru di setiap lapisan stack API (jaringan, TLS, rantai server HTTP, framework, cloud, CORS, header, error), hardening yang berulang dan otomatis, header keamanan sesuai jenis client (browser, Android native, WebView), Network Security Configuration Android, studi kasus fiktif, logging, pencegahan, dan mitigasi."
related:
  - owasp-top10/A05-security-misconfiguration.md
  - owasp-mobile-top10/M08-security-misconfiguration.md
  - owasp-mobile-top10/M05-insecure-communication.md
  - http-reference/security-headers/INDEX.md
  - http-reference/cors-headers/INDEX.md
  - http-reference/caching-headers/cache-control.md
---

# API8:2023 — Security Misconfiguration

Kode yang ditulis dengan sangat hati-hati tetap dapat dijalankan di atas konfigurasi yang keliru: mode
debug yang tertinggal di produksi, CORS yang menerima origin apa pun, *bucket* penyimpanan yang terbuka
untuk publik, atau komunikasi internal tanpa TLS. OWASP mencatat bahwa kesalahan konfigurasi *"can happen
at any level of the API stack, from the network level to the application level"*. Kategori ini menuntut
cara berpikir operasional: konfigurasi adalah kode, dan kode perlu di-review, diuji, dan dipantau.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) memetakan titik konfigurasi di
> setiap lapisan stack API, (2) menjelaskan delapan ciri API yang rentan menurut OWASP, (3) memilih header
> keamanan sesuai jenis client tanpa menganggap semuanya wajib untuk semua API, (4) mengonfigurasi
> komunikasi aman di Android dengan Network Security Configuration, serta (5) merancang proses hardening
> yang berulang, otomatis, dan terpantau.

> **Prasyarat:** [Komponen infrastruktur API](../01-fundamentals/03-komponen-infrastruktur-api.md),
> [Standard error response (RFC 9457)](../04-http-response/03-standard-error-response-rfc-9457.md), dan
> Pusat Referensi HTTP bagian [header keamanan](../../http-reference/security-headers/INDEX.md) serta
> [CORS](../../http-reference/cors-headers/INDEX.md).

> **Batas cakupan:** Contoh dalam artikel ini statis dan memakai sistem fiktif. Artikel ini tidak memuat
> cara memindai atau mencari kesalahan konfigurasi pada sistem milik pihak lain.

## 1. Definisi

> **Definisi:** Security Misconfiguration adalah kondisi ketika komponen dalam stack API, mulai dari
> jaringan, server, kontainer, layanan cloud, framework, hingga konfigurasi aplikasi, tidak diperkeras,
> memakai pengaturan bawaan yang tidak aman, tidak diperbarui, atau dikonfigurasi tidak konsisten.

OWASP menyatakan bahwa API **mungkin rentan** bila:

| No. | Ciri (ditulis ulang dari OWASP) | Contoh |
|---|---|---|
| 1 | Hardening tidak memadai di bagian mana pun dari stack, atau izin layanan cloud dikonfigurasi keliru | *Bucket* ekspor dapat dibaca publik |
| 2 | Patch keamanan terbaru belum dipasang, atau sistem sudah usang | *Reverse proxy* versi lama |
| 3 | Fitur yang tidak perlu aktif, misalnya HTTP verb atau fitur logging | Method `TRACE` aktif, mode debug menyala |
| 4 | Ada perbedaan cara server dalam rantai HTTP memproses request | *Proxy* dan server aplikasi menafsirkan batas request secara berbeda (*desync*) |
| 5 | TLS tidak ada | Komunikasi antarlayanan memakai HTTP biasa |
| 6 | Directive keamanan atau cache tidak dikirim ke client | Response data pribadi tanpa `Cache-Control` |
| 7 | Kebijakan CORS tidak ada atau keliru | Origin apa pun diterima bersama kredensial |
| 8 | Pesan error memuat *stack trace* atau informasi sensitif lain | Nama kelas, potongan query SQL, path berkas |

| Faktor | Nilai |
|---|---|
| Exploitability | Easy |
| Weakness Prevalence | Widespread |
| Weakness Detectability | Easy |
| Technical Impact | Severe |
| Business Impact | Business Specific |

CWE yang dirujuk OWASP: CWE-2 (7PK - Environment), CWE-16 (Configuration), CWE-209 (Generation of Error
Message Containing Sensitive Information), CWE-319 (Cleartext Transmission of Sensitive Information),
CWE-388 (7PK - Errors), CWE-444 (Inconsistent Interpretation of HTTP Requests), dan CWE-942 (Permissive
Cross-domain Policy with Untrusted Domains).

## 2. Konsep dasar

### Lapisan konfigurasi dalam stack API

```mermaid
flowchart TB
  N["Jaringan<br/>firewall, segmentasi, TLS"] --> I["Infrastruktur<br/>OS, kontainer, orkestrator"]
  I --> CL["Layanan cloud<br/>IAM, bucket, basis data terkelola"]
  CL --> H["Rantai server HTTP<br/>CDN, WAF, gateway, reverse proxy"]
  H --> F["Framework dan runtime<br/>mode debug, endpoint bawaan"]
  F --> A["Konfigurasi aplikasi<br/>CORS, header, method, tipe konten, error"]
```

| Lapisan | Contoh konfigurasi yang harus diputuskan |
|---|---|
| Jaringan | Port yang terbuka, segmentasi, TLS untuk lalu lintas internal |
| Infrastruktur | Pengguna non-root di kontainer, patch OS, sumber daya minimum |
| Layanan cloud | Izin *bucket*, peran IAM, akses publik ke basis data |
| Rantai server HTTP | Versi dan konfigurasi *proxy*, normalisasi request, method yang diizinkan |
| Framework | Mode debug, endpoint manajemen bawaan, halaman error bawaan |
| Aplikasi | CORS, header keamanan, *allow-list* tipe konten, skema response dan error |

### *Secure by default* dan *configuration drift*

- **Pengaturan bawaan** sering dioptimalkan untuk kemudahan pengembangan, bukan keamanan. Mode debug
  yang membantu developer menjadi sumber kebocoran di produksi.
- ***Configuration drift*** adalah penyimpangan konfigurasi dari kondisi yang disetujui, akibat
  perubahan manual, *hotfix*, atau perbedaan antarlingkungan. Hardening yang hanya dilakukan sekali akan
  memudar seiring waktu.

## 3. Mengapa risiko tersebut dapat terjadi

1. **Kompleksitas.** Satu request dapat melewati CDN, WAF, gateway, *service mesh*, dan server aplikasi.
   Setiap komponen punya konfigurasinya sendiri.
2. **Banyak pemilik.** Tim platform, tim aplikasi, dan tim keamanan masing-masing mengubah sebagian
   konfigurasi.
3. **Pengaturan bawaan yang longgar** dibiarkan apa adanya.
4. **Perbedaan antarlingkungan.** Staging dibuat longgar "agar mudah diuji", lalu konfigurasinya
   tersalin ke produksi.
5. **Salin-tempel konfigurasi.** Potongan konfigurasi CORS `*` atau "matikan verifikasi sertifikat" dari
   internet masuk ke kode produksi.
6. **Pembaruan tertunda.** Patch komponen dianggap berisiko mengganggu, sehingga terus ditunda.

## 4. Akar permasalahan

Akar masalahnya adalah **tidak adanya proses hardening yang berulang dan terverifikasi otomatis**,
ditambah ketiadaan pemilik yang jelas untuk setiap lapisan konfigurasi.

| Gejala | Akar masalah | Perbaikan struktural |
|---|---|---|
| Mode debug aktif di produksi | Konfigurasi lingkungan tidak dikelola sebagai kode | *Infrastructure as Code* + pemeriksaan kebijakan di CI |
| Konfigurasi berbeda antar-server | Perubahan manual | Deploy yang dapat diulang dan deteksi *drift* |
| CORS terlalu longgar | Tidak ada daftar origin yang disetujui | Allow-list origin yang terdokumentasi dan diuji |
| Komponen usang | Tidak ada inventaris dan proses patch | Inventaris komponen ([API9](API9-improper-inventory-management.md)) dan jalur patch cepat |

## 5. Komponen arsitektur yang bertanggung jawab

| Komponen | Tanggung jawab |
|---|---|
| Tim platform dan *Infrastructure as Code* | Konfigurasi jaringan, kontainer, dan cloud yang ditinjau seperti kode |
| Pipeline CI/CD | Pemeriksaan kebijakan otomatis sebelum deploy |
| CDN, WAF, gateway, *reverse proxy* | TLS, method yang diizinkan, normalisasi request, batas ukuran |
| Framework dan aplikasi | Mode produksi, CORS, header, skema error |
| Manajemen rahasia | Kredensial tidak tersimpan di konfigurasi berkas atau variabel yang tercatat |
| Pemantauan | Deteksi *drift* dan perubahan konfigurasi |

## 6. Analogi sederhana

> **Analogi:** Sebuah rumah baru dibangun dengan dinding kokoh dan pintu baja. Namun gembok garasi masih
> memakai kode bawaan pabrik "0000", jendela belakang dibiarkan terbuka oleh tukang yang lupa menutupnya,
> dan denah rumah lengkap dengan letak brankas tertempel di pintu depan sebagai "petunjuk bagi kurir".
> Konstruksinya tidak salah; **pengaturannya** yang salah. Denah yang tertempel ibarat *stack trace* di
> pesan error, dan kode bawaan ibarat konfigurasi default yang tidak pernah diganti.

## 7. Studi kasus konseptual fiktif

**Konteks.** Menjelang peluncuran layanan baru, Perpustakaan Nusantara melakukan *hardening review* atas
`api.perpustakaan.example`, `files.perpustakaan.example`, dan `staging-api.perpustakaan.example`. Hasilnya
dirangkum per lapisan:

| No. | Lapisan | Temuan | Perbaikan |
|---|---|---|---|
| 1 | Framework | Staging menjalankan mode debug dan dapat diakses dari internet | Mode debug dimatikan; staging hanya dapat diakses lewat akses berbasis identitas |
| 2 | Aplikasi | Error produksi memuat nama kelas dan potongan query | Problem details seragam; skema response error ditegakkan |
| 3 | Aplikasi | CORS memantulkan origin apa pun disertai `Access-Control-Allow-Credentials: true` | Allow-list persis: hanya `https://perpustakaan.example` |
| 4 | Rantai HTTP | Method `TRACE` aktif di *reverse proxy* | Allow-list method per rute; method lain `405` |
| 5 | Aplikasi | Response data anggota tanpa `Cache-Control` | `Cache-Control: no-store` untuk data pribadi |
| 6 | Cloud | *Bucket* berkas ekspor PDF dapat dibaca publik | *Bucket* privat; unduhan melalui URL bertanda tangan berumur pendek |
| 7 | Jaringan | Layanan katalog dan layanan pinjaman berkomunikasi lewat HTTP biasa | TLS untuk semua komunikasi internal |
| 8 | Rantai HTTP | *Proxy* dan server aplikasi berbeda dalam menafsirkan batas request | Konfigurasi diseragamkan; request ambigu ditolak di tepi |
| 9 | Komponen | Pustaka logging dengan fitur *lookup* berisiko aktif secara bawaan | Pustaka diperbarui, fitur berisiko dimatikan, dimasukkan ke inventaris komponen |
| 10 | Android | Build rilis memakai konfigurasi jaringan yang mengizinkan *cleartext* untuk host staging | Konfigurasi rilis tanpa *cleartext*; host staging dihapus dari build rilis |

Temuan 5 dan 9 mirip dua skenario OWASP. Skenario pertama menggambarkan pustaka logging dengan fitur
*lookup* aktif secara bawaan. Skenario kedua menggambarkan pesan pribadi yang tersimpan di cache browser
karena header `Cache-Control` tidak dikirim.

Agar temuan tidak terulang, tim membangun pipeline hardening:

```mermaid
flowchart LR
  C["Konfigurasi sebagai kode<br/>(IaC, berkas gateway, framework)"] --> R["Review pull request"]
  R --> P["Pemeriksaan kebijakan otomatis di CI<br/>(debug mati, TLS, CORS, header)"]
  P --> D["Deploy yang dapat diulang"]
  D --> M["Penilaian berkelanjutan<br/>dan deteksi drift"]
  M -->|"penyimpangan"| C
```

## 8. Dampak terhadap kerahasiaan data

- *Stack trace* dan pesan error rinci mengungkap struktur internal, versi komponen, dan kadang kredensial.
- Response pribadi tanpa directive cache dapat tersimpan dan dibaca pengguna berikutnya di perangkat
  bersama, atau tersaji dari cache perantara.
- CORS yang longgar disertai kredensial memungkinkan situs lain **membaca** data pengguna melalui browser
  korban.
- *Bucket* publik dan komunikasi tanpa TLS membuka data secara langsung.

## 9. Dampak terhadap integritas data

- Komunikasi tanpa TLS dapat diubah di perjalanan.
- Izin cloud yang terlalu luas memungkinkan penulisan atau penghapusan data.
- Perbedaan penafsiran request dalam rantai HTTP dapat membuat request satu pengguna memengaruhi
  pemrosesan request pengguna lain.
- Komponen usang dengan kerentanan yang dikenal dapat berujung pada pengambilalihan server. OWASP
  menyebut kesalahan konfigurasi dapat mengungkap detail sistem yang berujung pada *full server
  compromise*.

## 10. Dampak terhadap ketersediaan layanan

- Endpoint debug dan manajemen yang terbuka dapat dipakai untuk mematikan atau membebani layanan.
- Fitur logging yang terlalu rinci dapat memenuhi disk.
- Kerentanan pada komponen yang belum di-patch dapat dipakai untuk menghentikan layanan.

## 11. Tanggung jawab backend

- Jalankan proses **hardening yang berulang** untuk menghasilkan lingkungan yang terkunci dengan cepat
  dan mudah.
- **Tinjau dan perbarui konfigurasi** di seluruh stack secara berkala, termasuk berkas orkestrasi,
  komponen API, dan layanan cloud.
- Bangun **proses otomatis** untuk terus menilai efektivitas konfigurasi di semua lingkungan.
- Pastikan **seluruh komunikasi**, dari client ke API maupun ke komponen *downstream* dan *upstream*,
  berjalan di atas TLS.
- **Tentukan HTTP verb** yang boleh dipakai setiap API; verb lain dimatikan.
- Untuk API yang diakses dari browser: terapkan **kebijakan CORS yang tepat** dan **header keamanan yang
  relevan**.
- **Batasi tipe konten** yang diterima sesuai kebutuhan bisnis.
- **Seragamkan pemrosesan request** di seluruh server dalam rantai HTTP untuk menghindari *desync*.
- **Tegakkan skema response**, termasuk response error, untuk mencegah *exception trace* terkirim.

## 12. Tanggung jawab frontend

- Daftar origin aplikasi web harus sinkron dengan allow-list CORS di server. Jangan meminta server
  memakai `*` demi kemudahan pengembangan.
- Terapkan Content Security Policy untuk aplikasi web itu sendiri. CSP melindungi halaman, bukan API.
- Jangan menaruh rahasia, seperti kunci layanan atau token admin, di *bundle* JavaScript. Semua yang ada
  di *bundle* dapat dibaca siapa pun.
- Pastikan konfigurasi build produksi tidak memuat URL staging atau penanda debug.

## 13. Tanggung jawab Android client

Network Security Configuration memungkinkan aplikasi menyatakan kebijakan komunikasinya secara
deklaratif. Fakta penting dari dokumentasi Android:

| Aspek | Perilaku |
|---|---|
| *Cleartext* | *"Starting with Android 9 (API level 28), cleartext support is disabled by default."* |
| *Trust anchor* | Aplikasi yang menargetkan Android 6.0 (API 23) ke bawah juga memercayai CA yang ditambahkan pengguna secara bawaan; konfigurasi bawaan untuk target yang lebih baru hanya memercayai CA sistem |
| `<debug-overrides>` | Hanya berlaku bila `android:debuggable` bernilai `true`; *"If android:debuggable is "false", then this section is completely ignored."* |
| *Certificate pinning* | Didukung lewat `<pin-set>`; dokumentasi meminta selalu menyertakan kunci cadangan |

Contoh konfigurasi defensif:

```xml
<!-- res/xml/network_security_config.xml -->
<network-security-config>
    <base-config cleartextTrafficPermitted="false">
        <trust-anchors>
            <certificates src="system" />
        </trust-anchors>
    </base-config>
    <!-- Hanya aktif pada build debug; diabaikan pada build rilis -->
    <debug-overrides>
        <trust-anchors>
            <certificates src="user" />
        </trust-anchors>
    </debug-overrides>
</network-security-config>
```

```xml
<!-- AndroidManifest.xml -->
<application android:networkSecurityConfig="@xml/network_security_config" />
```

Tanggung jawab lainnya:

- Pastikan build rilis tidak *debuggable* dan tidak memuat host staging, endpoint debug, atau rahasia.
- Jangan pernah menonaktifkan verifikasi sertifikat atau hostname di kode, walaupun "hanya sementara".
- Konfigurasi WebView mengikuti prinsip yang sama: matikan kemampuan yang tidak diperlukan (lihat
  [M08:2024](../../owasp-mobile-top10/M08-security-misconfiguration.md)).

## 14. Desain komunikasi HTTP yang aman

| Prinsip | Wujud |
|---|---|
| HTTPS saja | Untuk API, jangan menerima request lewat HTTP biasa. Redirect HTTP ke HTTPS tidak melindungi client non-browser yang sudah terlanjur mengirim token di request pertama |
| Method terbatas | Allow-list method per rute; lainnya `405` + `Allow` |
| Tipe konten terbatas | Tolak tipe yang tidak diharapkan dengan `415` |
| Error seragam | Problem details dengan skema tetap, tanpa detail internal |
| Header sesuai jenis client | Lihat bagian 16 |

Contoh statis response untuk API yang **dipakai aplikasi web di browser** dengan cookie sesi:

```http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-store
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Content-Security-Policy: frame-ancestors 'none'
Access-Control-Allow-Origin: https://perpustakaan.example
Access-Control-Allow-Credentials: true
Vary: Origin
```

Contoh statis response untuk API yang **hanya dipakai aplikasi Android native**:

```http
HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-store
```

Kedua response sama-sama benar untuk konteksnya. Header browser pada contoh pertama tidak memberi
manfaat bagi client native, dan ketiadaannya pada contoh kedua tidak membuat API tersebut rentan.

## 15. Penanganan error yang sesuai

- Gunakan problem details dengan skema yang ditegakkan. REST Security Cheat Sheet meminta *"Respond with
  generic error messages - avoid revealing details of the failure unnecessarily."*
- Simpan detail teknis di log internal dengan **ID korelasi**, lalu kirim ID itu ke client untuk
  keperluan dukungan.
- Pastikan halaman error bawaan framework dan *proxy* juga diganti, bukan hanya error dari kode aplikasi.

```http
HTTP/1.1 500 Internal Server Error
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/kesalahan-server", "title": "Terjadi kesalahan pada server", "status": 500, "instance": "urn:perpustakaan:insiden:7f3c2a"}
```

> **Penting:** Status code saja tidak dapat dipakai untuk menyimpulkan kesalahan konfigurasi. Respons
> `500` dapat muncul pada sistem yang dikonfigurasi dengan benar. Respons `200` dengan body rapi juga
> tidak membuktikan bahwa TLS internal, izin cloud, atau CORS sudah tepat. Konfigurasi dinilai dengan
> meninjau konfigurasinya, bukan dengan menebak dari satu response.

## 16. Header yang relevan apabila memang berlaku

Bagian ini sangat penting untuk kategori API8. **Tidak semua header keamanan wajib untuk semua API dan
semua client.** REST Security Cheat Sheet menyatakan bahwa sebagian header *"are intended to be used with
HTML responses, and as such may provide little or no security benefits on an API that does not return
HTML"*. Cheat sheet itu juga menyatakan bahwa bila API hanya dipakai client non-browser, sebagian besar
header ini *"will have no effect since they are directives for browsers"*.

Header yang disarankan cheat sheet untuk response API yang **mungkin dipakai client browser**:

| Header | Fungsi | Browser | Android native | WebView |
|---|---|---|---|---|
| `Cache-Control: no-store` | Mencegah cache menyimpan response | Berlaku | Berlaku bila cache HTTP aplikasi aktif | Berlaku |
| `Content-Type` | Menyatakan tipe konten yang benar | Berlaku | Berlaku | Berlaku |
| `Strict-Transport-Security` | Memaksa browser memakai HTTPS untuk host itu | Berlaku | Umumnya tidak diproses; HTTPS ditegakkan lewat konfigurasi aplikasi | Berlaku |
| `X-Content-Type-Options: nosniff` | Mencegah browser menebak tipe konten | Berlaku | Tidak relevan | Berlaku |
| `Content-Security-Policy: frame-ancestors 'none'` | Melarang response dimuat dalam *frame* | Berlaku | Tidak relevan | Berlaku |
| `X-Frame-Options: DENY` | Versi lama dari `frame-ancestors` | Berlaku (legacy) | Tidak relevan | Berlaku (legacy) |

Header tambahan yang menurut cheat sheet *"only intended to provide additional security when responses
are rendered as HTML"*, yaitu `Content-Security-Policy: default-src 'none'`, `Permissions-Policy`, dan
`Referrer-Policy: no-referrer`. Bila API tidak pernah mengembalikan HTML, header ini *"may not be
necessary"*.

Header CORS (`Access-Control-Allow-Origin` dan seterusnya) **hanya** relevan bila API memang dipanggil
dari JavaScript di origin lain. CORS tidak melindungi API dari client non-browser.

Dua kesalahan yang harus dihindari:

1. **Menganggap header browser wajib untuk semua API.** API yang hanya dipakai aplikasi native tidak
   menjadi rentan karena tidak mengirim `X-Frame-Options`.
2. **Menganggap keberadaan header membuktikan keamanan.** Daftar header yang lengkap tidak berarti
   otorisasi, TLS internal, atau izin cloud sudah benar.

## 17. Logging dan monitoring defensif

- Catat **perubahan konfigurasi**. Logging Cheat Sheet memasukkan *Modifications to configuration* ke
  daftar event opsional yang layak dicatat.
- Catat **event sistem**. Logging Vocabulary Cheat Sheet mendefinisikan event seperti `sys_startup`,
  `sys_shutdown`, `sys_restart`, `sys_crash`, serta `sys_monitor_disabled` dan `sys_monitor_enabled`.
  Event terakhir menandai agen pemantau keamanan yang dimatikan atau dinyalakan kembali.
- Pantau **deteksi drift**: perbedaan antara konfigurasi berjalan dan konfigurasi yang disetujui.
- Pantau **lonjakan error 5xx** dan munculnya pola pesan error yang tidak sesuai skema.
- Jangan mencatat rahasia konfigurasi, seperti *connection string* atau kunci, ke log.

```json
{
  "datetime": "2026-12-24T16:45:00+07:00",
  "appid": "perpustakaan.platform",
  "event": "sys_monitor_disabled:ops-07,agen-integritas-berkas",
  "level": "WARN",
  "description": "Agen pemantau integritas berkas dimatikan di node api-3",
  "host_ip": "192.0.2.30",
  "hostname": "api-3"
}
```

## 18. Pencegahan

Rekomendasi OWASP untuk API8:2023, ditulis ulang:

**Siklus hidup API harus mencakup:**

1. Proses hardening yang dapat diulang, untuk menghasilkan lingkungan yang terkunci dengan cepat.
2. Peninjauan dan pembaruan konfigurasi di seluruh stack API.
3. Proses otomatis untuk terus menilai efektivitas konfigurasi di semua lingkungan.

**Selain itu:**

4. Pastikan semua komunikasi API, dari client ke server maupun ke komponen *downstream* dan *upstream*,
   berjalan melalui kanal terenkripsi (TLS).
5. Tentukan HTTP verb yang boleh dipakai setiap API; matikan verb lain.
6. Untuk API yang diakses client berbasis browser, terapkan kebijakan CORS yang tepat dan header keamanan
   yang relevan.
7. Batasi tipe konten dan format data yang diterima sesuai kebutuhan bisnis.
8. Pastikan semua server dalam rantai HTTP memproses request secara seragam untuk menghindari *desync*.
9. Bila memungkinkan, definisikan dan tegakkan skema payload response, termasuk response error.

## 19. Mitigasi

- **Penilaian berkelanjutan dan peringatan *drift*** agar penyimpangan cepat diketahui.
- **Jalur patch cepat**, termasuk prosedur darurat untuk kerentanan kritis pada komponen umum.
- **Virtual patching sementara** di WAF atau gateway, sambil menunggu perbaikan permanen. Langkah ini
  bersifat sementara, bukan pengganti patch.
- ***Feature flag*** untuk mematikan fitur bermasalah tanpa deploy ulang.
- **Segmentasi jaringan dan hak minimum**, agar satu kesalahan konfigurasi tidak membuka seluruh sistem.
- **Runbook insiden** untuk kebocoran akibat konfigurasi: rotasi kredensial, penutupan akses publik,
  dan analisis log akses.

## 20. Kesalahan pemahaman yang umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Semua security header wajib di semua API." | Banyak header hanya berlaku di browser atau untuk HTML. Pilih sesuai jenis client. |
| "Daftar header lengkap berarti API aman." | Header hanyalah satu lapisan. Otorisasi, TLS internal, dan izin cloud tetap harus benar. |
| "CORS melindungi API dari akses tidak sah." | CORS hanya mengatur apa yang boleh dibaca JavaScript lintas origin di browser. |
| "*Stack trace* hanya muncul di staging." | Halaman error bawaan framework dan *proxy* sering ikut ke produksi. |
| "Lalu lintas internal tidak perlu TLS." | OWASP meminta TLS untuk komunikasi ke komponen *downstream* dan *upstream* juga. |
| "Hardening cukup dilakukan sekali sebelum rilis." | Konfigurasi menyimpang seiring waktu; penilaian harus berkelanjutan dan otomatis. |

## 21. Ringkasan

Security Misconfiguration dapat terjadi di lapisan mana pun dalam stack API. Akar masalahnya adalah
hardening yang tidak berulang, tidak otomatis, dan tidak punya pemilik yang jelas. Pencegahannya adalah
konfigurasi sebagai kode, pemeriksaan kebijakan di CI, TLS di semua jalur, method dan tipe konten yang
dibatasi, error yang seragam, serta header keamanan yang dipilih sesuai jenis client.

> **Poin kunci:**
> - Kesalahan konfigurasi dapat terjadi dari tingkat jaringan sampai aplikasi; tinjau setiap lapisan.
> - Hardening harus berulang, otomatis, dan dipantau terhadap *drift*.
> - Header keamanan dipilih sesuai jenis client; banyak yang hanya berlaku di browser.
> - TLS untuk semua komunikasi, termasuk internal; di Android, *cleartext* nonaktif secara bawaan sejak
>   API 28.
> - Error tidak boleh membawa *stack trace*; detail teknis disimpan di log dengan ID korelasi.

## 22. Pertanyaan evaluasi

1. Sebutkan delapan ciri API yang rentan menurut OWASP untuk kategori ini, dan berikan satu contoh pada
   DompetKu untuk masing-masing.
2. Sebuah API hanya dipakai aplikasi Android native. Header keamanan mana yang tetap relevan, dan mana
   yang tidak berpengaruh? Jelaskan alasannya.
3. Mengapa redirect HTTP ke HTTPS tidak cukup untuk melindungi token yang dikirim client native?
4. Jelaskan fungsi `<debug-overrides>` dalam Network Security Configuration dan mengapa elemen ini aman
   untuk build rilis.
5. Rancang pemeriksaan kebijakan otomatis di CI untuk tiga temuan dari studi kasus.
6. Mengapa keberadaan daftar header keamanan yang lengkap tidak dapat dijadikan bukti bahwa API aman?

## 23. Referensi resmi

- OWASP API Security Top 10 2023 — API8:2023 Security Misconfiguration: https://api-security.owasp.org/editions/2023/en/0xa8-security-misconfiguration/
- OWASP REST Security Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
- OWASP Secure Headers Project: https://owasp.org/www-project-secure-headers/
- OWASP Logging Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- OWASP Logging Vocabulary Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html
- CWE-209: https://cwe.mitre.org/data/definitions/209.html · CWE-319: https://cwe.mitre.org/data/definitions/319.html · CWE-444: https://cwe.mitre.org/data/definitions/444.html · CWE-942: https://cwe.mitre.org/data/definitions/942.html
- CWE-2: https://cwe.mitre.org/data/definitions/2.html · CWE-16: https://cwe.mitre.org/data/definitions/16.html · CWE-388: https://cwe.mitre.org/data/definitions/388.html
- NIST SP 800-123 — Guide to General Server Security: https://csrc.nist.gov/publications/detail/sp/800-123/final
- Android Developers — Network security configuration: https://developer.android.com/privacy-and-security/security-config
- RFC 9110 §15.5.6 (405) dan §15.5.16 (415): https://www.rfc-editor.org/rfc/rfc9110.html
- RFC 9457 — Problem Details for HTTP APIs: https://www.rfc-editor.org/rfc/rfc9457.html

Terakhir diverifikasi: 2026-12-24.
