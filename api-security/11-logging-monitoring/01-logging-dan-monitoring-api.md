---
description: "Logging dan monitoring API secara defensif: event yang wajib dicatat menurut OWASP Logging Cheat Sheet, atribut when-where-who-what, data yang dikecualikan dari log, kosakata event OWASP Logging Vocabulary, korelasi request dengan correlation ID dan W3C Trace Context, logging di Android dan web, perlindungan log, sinyal monitoring untuk tiap kategori OWASP API Top 10, alert yang dapat ditindaklanjuti, serta studi kasus penelusuran insiden fiktif."
related:
  - owasp-top10/A09-logging-monitoring.md
  - api-security/10-error-handling/01-desain-penanganan-error-api.md
---

# Logging dan Monitoring API

Kontrol keamanan yang baik pun suatu saat dapat gagal atau diuji orang lain. Tanpa catatan yang tepat,
tim tidak tahu apa yang terjadi, kapan, dan terhadap data siapa. Tanpa **alert**, catatan itu baru
dibaca setelah kerugian terjadi. OWASP Top 10:2025 mengubah nama kategori A09 menjadi *Security Logging
and Alerting Failures*, karena *"without alerting it is very difficult to respond quickly and
effectively during a security incident."*

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) membedakan log, metrik, trace,
> dan alert, (2) menentukan event API yang wajib dicatat beserta atributnya, (3) menyebutkan data yang
> tidak boleh masuk log, (4) memakai kosakata event yang konsisten, (5) mengorelasikan request antarlayanan
> dengan correlation ID dan W3C Trace Context, serta (6) merancang sinyal monitoring dan alert yang
> defensif untuk setiap kategori OWASP API Security Top 10.

> **Prasyarat:** [Desain penanganan error API](../10-error-handling/01-desain-penanganan-error-api.md)
> dan [Indeks OWASP API Security Top 10](../07-owasp-api-security/INDEX.md).

> **Batas cakupan:** Artikel ini membahas logging dan monitoring untuk **sistem milik sendiri**. Ambang
> batas dalam contoh adalah angka fiktif untuk ilustrasi, bukan rekomendasi baku.

## Fundamental: empat alat yang berbeda

| Alat | Isi | Pertanyaan yang dijawab | Contoh |
|---|---|---|---|
| Log | Catatan peristiwa satu per satu | Apa yang terjadi pada request ini? | `authz_fail` untuk M-77 pada L-2042 |
| Metrik | Angka agregat dari waktu ke waktu | Seberapa sering, seberapa lambat? | Jumlah `5xx` per menit |
| Trace | Jejak satu request melintasi beberapa layanan | Di layanan mana waktu atau error terjadi? | Gateway → layanan pinjaman → basis data |
| Alert | Sinyal yang memanggil manusia untuk bertindak | Apa yang harus ditangani sekarang? | Lonjakan `authz_fail` dari satu subjek |

**Log audit** adalah jenis log khusus yang menjawab "siapa melakukan apa terhadap data apa", misalnya
pustakawan P-12 mengubah denda F-3307. Log audit perlu perlindungan lebih ketat karena dipakai sebagai
bukti.

> **Analogi:** Perpustakaan memiliki buku tamu (log), papan statistik pengunjung harian (metrik),
> catatan perjalanan sebuah buku dari rak ke meja pinjam (trace), dan alarm pintu (alert). Buku tamu
> tanpa alarm hanya berguna untuk mengetahui apa yang sudah terjadi. Alarm tanpa buku tamu membuat
> petugas tahu ada masalah, tetapi tidak tahu harus memeriksa apa.

## Apa yang dicatat

OWASP Logging Cheat Sheet memberi daftar event yang sebaiknya **selalu** dicatat bila memungkinkan.
Tabel berikut menerjemahkannya ke konteks API:

| Event menurut OWASP | Contoh di API | Kategori terkait |
|---|---|---|
| *Input validation failures* | Body ditolak karena melanggar skema | [API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md), [API10](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md) |
| *Output validation failures* | Response gagal validasi skema sebelum dikirim | [API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md) |
| *Authentication successes and failures* | Login berhasil atau gagal; token ditolak | [API2](../07-owasp-api-security/API2-broken-authentication.md) |
| *Authorization (access control) failures* | Anggota meminta pinjaman milik orang lain | [API1](../07-owasp-api-security/API1-broken-object-level-authorization.md), [API5](../07-owasp-api-security/API5-broken-function-level-authorization.md) |
| *Session management failures* | Token yang sudah dicabut dipakai lagi | [API2](../07-owasp-api-security/API2-broken-authentication.md) |
| *Application errors and system events* | Error tak terduga, masalah koneksi ke dependensi | [Error handling](../10-error-handling/01-desain-penanganan-error-api.md) |
| *Start-ups and shut-downs* | Layanan dimulai ulang; logging dimatikan | [API8](../07-owasp-api-security/API8-security-misconfiguration.md) |
| *Use of higher-risk functionality* | Aksi admin, ekspor data, unggah berkas, rotasi kunci | [API5](../07-owasp-api-security/API5-broken-function-level-authorization.md), [API4](../07-owasp-api-security/API4-unrestricted-resource-consumption.md) |
| *Legal and other opt-ins* | Persetujuan syarat layanan atau izin aplikasi | Privasi |
| *Suspicious business logic activities* | Langkah alur dilompati; batas aksi dicoba dilampaui | [API6](../07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md) |

Di bawah *higher-risk functionality*, cheat sheet juga menyebut *"Network connections and associated
failures such as backend TLS failures (including certificate validation failures)"*. Kegagalan TLS ke
layanan hulu adalah sinyal penting untuk
[API10](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md).

Cheat sheet juga menyarankan untuk mempertimbangkan event opsional: *"Sequencing failure"*, *"Excessive
use"*, *"Data changes"*, *"Fraud and other criminal activities"*, *"Suspicious, unacceptable, or
unexpected behavior"*, *"Modifications to configuration"*, dan *"Application code file and/or memory
changes"*.

### Atribut setiap event

Menurut cheat sheet, *"The application logs must record "when, where, who and what" for each event."*

| Kelompok | Atribut | Contoh di API Perpustakaan Nusantara |
|---|---|---|
| *When* | Waktu dalam format internasional; ID interaksi | `2026-12-24T09:15:02.418Z`; correlation ID `7f3c2a` |
| *Where* | Identitas aplikasi dan versinya; lokasi kode | `perpustakaan.loan-service` versi `2.3.0`; template rute |
| *Who* | Identitas pengguna bila diketahui; alamat sumber | Subjek `M-77`; alamat IP client |
| *What* | Jenis event, tingkat keparahan, deskripsi | `authz_fail`, `CRITICAL`, "akses pinjaman tanpa hak" |

## Apa yang tidak boleh dicatat

Cheat sheet menyebut data yang *"should usually not be recorded directly in the logs, but instead should
be removed, masked, sanitized, hashed, or encrypted"*. Contohnya dalam konteks API:

| Data menurut OWASP | Bentuknya di API |
|---|---|
| *Session identification values* | Cookie sesi; ganti dengan nilai hash bila perlu melacak sesi |
| *Access tokens* | Header `Authorization`, refresh token, token di body |
| *Authentication passwords* | Field kata sandi dan kode OTP di body login |
| *URL userinfo and sensitive query parameter values* | Parameter query seperti `token=` atau `email=` |
| *Sensitive personal data* | Nomor identitas, data kesehatan, alamat |
| *Database connection strings*, *Encryption keys* | Konfigurasi yang ikut tercetak saat error |
| *Bank account or payment card holder data* | Nomor rekening dan kartu di DompetKu |
| *Information a user has opted out of collection* | Data yang persetujuannya ditarik |

Teknik yang membantu:

- **Daftar putih field log.** Tentukan field yang **boleh** dicatat, bukan field yang harus disembunyikan.
- **Template rute.** Catat `/v1/loans/{loanId}` dan ID objek sebagai field terpisah, bukan URL lengkap
  dengan query.
- **Penyamaran di sumber.** Lakukan *masking* di pustaka logging, bukan di sistem penampung log.
- **Pseudonim.** Gunakan ID internal seperti `M-77`, bukan nama atau email.

## Kosakata event yang konsisten

OWASP Logging Vocabulary Cheat Sheet mengusulkan format dan nama event standar agar log dari banyak
layanan dapat dianalisis bersama. Field formatnya meliputi `datetime`, `appid`, `event`, `level`,
`description`, `useragent`, `source_ip`, `host_ip`, `hostname`, `protocol`, `port`, `request_uri`,
`request_method`, `region`, dan `geo`. Tingkat yang dipakai adalah `INFO`, `WARN`, dan `CRITICAL`.
Logging Cheat Sheet juga mencontohkan skala keparahan lain, misalnya `{fatal, error, warning, info,
debug, trace}`. Event operasional khusus seperti `unhandled_exception` di artikel error handling memakai
`ERROR` dari skala tersebut. Apa pun skalanya, dokumentasikan dan pakai secara konsisten.

| Kelompok | Contoh event dalam kosakata | Relevansi untuk API |
|---|---|---|
| Autentikasi | `authn_login_success`, `authn_login_fail`, `authn_login_fail_max`, `authn_login_lock`, `authn_token_revoked`, `authn_token_reuse` | Penyalahgunaan kredensial dan token ([API2](../07-owasp-api-security/API2-broken-authentication.md)) |
| Otorisasi | `authz_fail`, `authz_change`, `authz_admin` | Akses objek dan fungsi ([API1](../07-owasp-api-security/API1-broken-object-level-authorization.md), [API5](../07-owasp-api-security/API5-broken-function-level-authorization.md)) |
| Batas | `excess_rate_limit_exceeded`, `excess_sessions_exceeded` | Konsumsi sumber daya ([API4](../07-owasp-api-security/API4-unrestricted-resource-consumption.md)) |
| Input | `input_validation_fail`, `input_validation_discrete_fail` | Skema dan properti ([API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md)) |
| Unggahan | `upload_complete`, `upload_stored`, `upload_validation`, `upload_delete` | Berkas dari pengguna |
| Urutan | `sequence_fail` | Alur bisnis ([API6](../07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md)) |
| Data sensitif | `sensitive_create`, `sensitive_read`, `sensitive_update`, `sensitive_delete` | Log audit |
| Sesi | `session_created`, `session_renewed`, `session_expired`, `session_logout`, `session_use_after_expire` | Siklus sesi |
| Sistem | `sys_startup`, `sys_shutdown`, `sys_crash`, `sys_monitor_disabled`, `sys_monitor_enabled` | Konfigurasi dan ketersediaan ([API8](../07-owasp-api-security/API8-security-misconfiguration.md)) |
| Pengguna dan hak | `user_created`, `user_deleted`, `privilege_permissions_changed` | Administrasi akun |

Contoh statis event `authz_fail` dengan format tersebut:

```json
{
  "datetime": "2026-12-24T09:15:02.418Z",
  "appid": "perpustakaan.loan-service",
  "event": "authz_fail:M-77,loan",
  "level": "CRITICAL",
  "description": "Anggota M-77 meminta pinjaman L-2042 tanpa hak akses",
  "source_ip": "192.0.2.10",
  "request_uri": "/v1/loans/{loanId}",
  "request_method": "GET",
  "correlationId": "7f3c2a"
}
```

Beberapa artikel di jalur ini memakai event **khusus aplikasi** dengan gaya penamaan yang sama, misalnya
`outbound_request_blocked` di [API7](../07-owasp-api-security/API7-server-side-request-forgery.md) dan
`unhandled_exception` di [Desain penanganan error](../10-error-handling/01-desain-penanganan-error-api.md).
Event seperti ini **bukan** bagian kosakata OWASP. Dokumentasikan event khusus di satu katalog agar
semua tim memakai nama yang sama.

## Korelasi request lintas layanan

Satu request ke API biasanya melewati beberapa layanan. Tanpa pengenal bersama, log dari setiap layanan
tidak dapat dihubungkan.

### Correlation ID

Gateway membuat **correlation ID** untuk setiap request, meneruskannya ke semua layanan, dan
mencantumkannya di setiap catatan log. ID yang sama dikirim ke client di field `instance` problem
details ([RFC 9457](../04-http-response/03-standard-error-response-rfc-9457.md)), sehingga laporan
pengguna dapat ditelusuri tanpa meminta mereka mengirim data pribadi.

### W3C Trace Context

W3C Trace Context (W3C Recommendation, 23 November 2021) menstandarkan dua header untuk *distributed
tracing*: `traceparent` dan `tracestate`. Menurut spesifikasinya, *"traceparent describes the position of
the incoming request in its trace graph in a portable, fixed-length format."* Formatnya terdiri atas
versi, trace ID, parent ID, dan *trace flags*:

```http
traceparent: 00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01
```

```mermaid
sequenceDiagram
  autonumber
  participant C as Client (M-77)
  participant G as API gateway
  participant L as Layanan pinjaman
  participant P as Layanan kebijakan
  C->>G: POST /v1/loans/L-2041/renewals
  G->>G: Buat correlationId 7f3c2a dan trace baru
  G->>L: Teruskan dengan traceparent
  L->>P: Periksa izin dengan traceparent turunan
  P-->>L: Diizinkan (log: correlationId 7f3c2a)
  L-->>G: 201 (log: correlationId 7f3c2a)
  G-->>C: 201 Created
```

Pertimbangan desain:

- **Batas kepercayaan.** Header `traceparent` dari internet adalah input yang tidak tepercaya.
  Pertimbangkan untuk memulai trace baru di gateway publik.
- **Tanpa data sensitif.** Jangan menaruh data pribadi atau rahasia di `tracestate` maupun ID korelasi.
- **ID yang tidak bermakna.** ID korelasi acak tidak membocorkan jumlah request atau urutan pengguna.

## Logging di client: Android dan web

Log client berguna untuk *debugging*, tetapi tidak dapat diandalkan sebagai log keamanan karena berada
di perangkat pengguna.

| Client | Risiko | Praktik yang dianjurkan |
|---|---|---|
| Android | Token dan data pribadi di `logcat` atau laporan *crash* | Panduan Android: *"Don't log sensitive data. Only log compile-time constants whenever possible."* dan *"Ensure all logging to `logcat` is sanitized in non-debug versions of your application."* |
| Web | Token di *console* browser atau layanan pelaporan error | Jangan mencatat header, token, atau isi formulir; laporan error hanya berisi ID korelasi |
| Keduanya | SDK analitik mengirim data lebih dari yang dibutuhkan | Tinjau data yang dikirim SDK ([M06](../../owasp-mobile-top10/M06-inadequate-privacy-controls.md)) |

Log keamanan yang dapat dipercaya selalu dibuat di **server**, karena client dapat dimodifikasi
([Cross-Platform Security Concepts](../09-web-android-integration/01-cross-platform-security-concepts.md)).

## Melindungi log

Log berisi informasi berharga, sehingga log sendiri perlu dilindungi. Cheat sheet menyatakan bahwa *"logs
may be a target of attacks"* dan bahwa mekanisme serta data log harus dilindungi dari penyalahgunaan,
termasuk perubahan dan penghapusan tanpa izin.

| Aspek | Ancaman | Kontrol |
|---|---|---|
| Integritas | Catatan diubah atau dihapus untuk menutupi jejak | *"Build in tamper detection so you know if a record has been modified or deleted"*; penyimpanan *append-only*; admin aplikasi tidak dapat menghapus log |
| Kerahasiaan | Log berisi data pribadi dibaca pihak yang tidak berhak | Akses log berbasis peran; data sensitif dikecualikan sejak awal |
| Ketersediaan | Log membanjir hingga penyimpanan penuh | Batasi pencatatan event berulang; alert kapasitas |
| *Log injection* | Data tidak tepercaya dimasukkan ke pesan log dan memalsukan baris log | Log terstruktur (JSON) dengan *encoding* yang benar; jangan menyambung string mentah dari input ke pesan log |
| Waktu | Jam yang tidak sinkron mengacaukan urutan kejadian | Sinkronisasi waktu; format waktu internasional (UTC) |
| Retensi | Log disimpan terlalu lama atau terlalu singkat | Kebijakan retensi dan pemusnahan sesuai aturan yang berlaku |

## Monitoring dan alert yang defensif

Cheat sheet meminta tim untuk *"Enable alerting and signal the responsible teams about more serious events
immediately"*. Tabel berikut memetakan sinyal ke kategori OWASP API Security Top 10. **Ambang yang
tercantum adalah contoh fiktif.** Ambang sebenarnya ditentukan dari pola normal sistem Anda.

| Sinyal | Contoh ambang (fiktif) | Kemungkinan arti | Tindakan awal |
|---|---|---|---|
| `authz_fail` dari satu subjek pada banyak ID objek berbeda | 20 dalam 5 menit | Percobaan akses objek orang lain ([API1](../07-owasp-api-security/API1-broken-object-level-authorization.md)) atau *bug* client | Telusuri dengan correlation ID; periksa versi aplikasi |
| `authn_login_fail` dari banyak akun lewat sumber yang sama | 100 dalam 10 menit | *Credential stuffing* ([API2](../07-owasp-api-security/API2-broken-authentication.md)) | Perketat batas; minta faktor tambahan |
| `input_validation_fail` untuk properti yang tidak boleh ditulis | Setiap kemunculan pada properti `role` | Percobaan *mass assignment* ([API3](../07-owasp-api-security/API3-broken-object-property-level-authorization.md)) | Tinjau subjek dan versi client |
| `excess_rate_limit_exceeded` | Lonjakan dibanding pola normal | Konsumsi berlebihan ([API4](../07-owasp-api-security/API4-unrestricted-resource-consumption.md)) | Periksa sumber; sesuaikan batas |
| `authz_fail` pada rute admin oleh akun non-admin | Setiap kemunculan | Percobaan fungsi terlarang ([API5](../07-owasp-api-security/API5-broken-function-level-authorization.md)) | Alert tim keamanan |
| `sequence_fail` atau pola transaksi tidak wajar | Pembelian slot dalam jumlah besar oleh satu akun | Otomasi alur bisnis ([API6](../07-owasp-api-security/API6-unrestricted-access-to-sensitive-business-flows.md)) | Libatkan tim bisnis |
| `outbound_request_blocked` (event khusus) | Setiap kemunculan | URL tujuan ditolak allow-list ([API7](../07-owasp-api-security/API7-server-side-request-forgery.md)) | Tinjau fitur dan pengguna terkait |
| `sys_monitor_disabled` | Setiap kemunculan | Monitoring dimatikan ([API8](../07-owasp-api-security/API8-security-misconfiguration.md)) | Alert prioritas tertinggi |
| Request ke versi API yang dijadwalkan berhenti | Pemakaian tidak menurun menjelang *sunset* | Client lama belum bermigrasi ([API9](../07-owasp-api-security/API9-improper-inventory-management.md)) | Hubungi pemilik client |
| `input_validation_fail` pada data dari mitra; kegagalan TLS ke hulu | Lonjakan dibanding pola normal | Perubahan atau masalah di sisi mitra ([API10](../07-owasp-api-security/API10-unsafe-consumption-of-apis.md)) | Hubungi mitra; aktifkan *circuit breaker* |
| Lonjakan `5xx` | Persentase error di atas pola normal | Error tak terduga atau dependensi gagal | Ikuti runbook insiden |

> **Penting:** Sinyal monitoring adalah **indikasi**, bukan bukti. Lonjakan `404` atau `403` dapat
> disebabkan *bug* client, migrasi versi, atau perilaku pengguna yang wajar. Status code saja tidak
> dapat dipakai untuk menyimpulkan ada serangan atau kerentanan. Setiap alert perlu ditelusuri dengan
> konteks dari log.

Tingkat `level` menggambarkan keparahan **satu event**. Prioritas **alert** ditentukan organisasi
berdasarkan dampaknya. Event yang tingkatnya sedang, seperti dimatikannya monitoring, dapat tetap menjadi
alert prioritas tinggi karena menghilangkan kemampuan deteksi.

Ciri alert yang baik:

- **Dapat ditindaklanjuti.** Setiap alert memiliki pemilik dan runbook.
- **Jumlahnya terkendali.** Terlalu banyak alert membuat tim mengabaikan semuanya.
- **Berjenjang.** `CRITICAL` memanggil orang segera; `WARN` masuk ke antrean tinjauan.
- **Diuji.** Pastikan alert benar-benar berbunyi, misalnya dengan event uji di lingkungan sendiri.

## Studi kasus konseptual: menelusuri alert fiktif

**Konteks.** Pada suatu pagi, sistem monitoring Perpustakaan Nusantara mengirim alert: 48 event
`authz_fail` dari subjek M-77 dalam lima menit, semuanya pada rute `GET /v1/loans/{loanId}`.

| Waktu (UTC) | Langkah | Temuan |
|---|---|---|
| 09:20 | Alert diterima tim keamanan | Satu subjek, satu rute, banyak ID pinjaman berbeda |
| 09:24 | Telusuri log berdasarkan correlation ID | Semua request berasal dari aplikasi Android versi 3.4.0 |
| 09:31 | Bandingkan ID yang diminta dengan riwayat M-77 | Semua ID adalah pinjaman lama M-77 yang sudah dipindahkan ke arsip |
| 09:40 | Periksa catatan rilis | Versi 3.4.0 memuat cache riwayat lama setelah migrasi arsip |
| 10:05 | Kesimpulan | *Bug* client, bukan percobaan akses data orang lain; tiket perbaikan dibuat |

Seandainya ID yang diminta adalah pinjaman milik banyak anggota lain dan berurutan, kesimpulannya akan
berbeda, dan prosedur insiden dijalankan.

**Pelajaran.**

- Log yang baik membuat tim dapat **membedakan** *bug* dari penyalahgunaan dalam hitungan menit.
- Kontrol otorisasi bekerja dengan benar: semua request ditolak dengan `404` yang seragam, dan
  penolakan itu tercatat.
- Alert tidak langsung dianggap serangan. Status code saja tidak cukup untuk menyimpulkan apa pun.

## Pencegahan dan mitigasi

| Pencegahan | Mitigasi |
|---|---|
| Katalog event dan kosakata yang disepakati semua tim | Alert dengan pemilik dan runbook |
| Daftar putih field log; data sensitif tidak pernah dicatat | Penelusuran cepat dengan correlation ID dan trace |
| Log terstruktur untuk mencegah *log injection* | Penyimpanan *append-only* dan deteksi perubahan |
| Event keamanan dicatat di server, bukan di client | Retensi yang cukup untuk investigasi |
| Logging dan alert diuji di lingkungan sendiri | Event `sys_monitor_disabled` diperlakukan sebagai insiden |

## Pertimbangan keamanan

- **Log adalah data sensitif.** Lindungi akses, integritas, dan retensinya.
- **Mencatat lebih banyak tidak selalu lebih baik.** Data yang tidak perlu menambah risiko privasi dan
  biaya.
- **Alert adalah bagian dari kontrol.** Kegagalan yang tidak memicu alert sering baru diketahui setelah
  kerugian terjadi.
- **Konteks sebelum kesimpulan.** Sinyal harus ditelusuri sebelum diperlakukan sebagai serangan.

## Kesalahan pemahaman umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Catat seluruh request dan response agar lengkap." | Request dan response memuat token dan data pribadi; catat field yang perlu saja. |
| "Log di aplikasi Android cukup untuk audit." | Log client dapat diubah atau dihapus; log keamanan dibuat di server. |
| "Banyak `403` berarti sedang diserang." | Bisa jadi *bug* client atau migrasi; telusuri dengan konteks. |
| "Logging sudah ada, berarti A09 aman." | Tanpa alert dan respons, log hanya catatan sejarah. |
| "Correlation ID boleh berisi email agar mudah dicari." | ID korelasi dikirim ke client dan tersebar di banyak sistem; gunakan nilai acak. |
| "Kosakata OWASP mencakup semua event." | Event khusus aplikasi tetap dibutuhkan, tetapi harus didokumentasikan di katalog. |

## Poin kunci

> **Poin kunci:**
> - Log, metrik, trace, dan alert menjawab pertanyaan yang berbeda; keamanan membutuhkan keempatnya.
> - Catat event menurut OWASP Logging Cheat Sheet dengan atribut *when*, *where*, *who*, dan *what*.
> - Jangan pernah mencatat token, kata sandi, ID sesi mentah, atau data pribadi yang tidak perlu.
> - Gunakan kosakata event yang konsisten; dokumentasikan event khusus aplikasi.
> - Hubungkan request antarlayanan dengan correlation ID dan W3C Trace Context.
> - Alert harus dapat ditindaklanjuti; sinyal adalah indikasi, bukan bukti.

## Pertanyaan evaluasi

1. Jelaskan perbedaan log, metrik, trace, dan alert dengan contoh dari Perpustakaan Nusantara.
2. Sebutkan lima field yang tidak boleh muncul di log endpoint login, dan cara mencatat event login
   tanpa field tersebut.
3. Mengapa template rute lebih aman dicatat daripada URL lengkap?
4. Rancang tiga alert untuk fitur transfer DompetKu, lengkap dengan event, pemilik, dan tindakan awal.
5. Mengapa header `traceparent` dari internet sebaiknya diperlakukan sebagai input tidak tepercaya?
6. Pada studi kasus, bukti apa yang membuat tim menyimpulkan *bug* client? Bukti apa yang akan mengubah
   kesimpulan itu?
7. Mengapa event `sys_monitor_disabled` layak mendapat prioritas tertinggi?

## Referensi

- OWASP Logging Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- OWASP Logging Vocabulary Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html
- OWASP Top 10:2025 — A09 Security Logging and Alerting Failures: https://top10.owasp.org/2025/A09_2025-Security_Logging_and_Alerting_Failures/
- W3C Trace Context (W3C Recommendation, 23 November 2021): https://www.w3.org/TR/trace-context/
- RFC 9457 — Problem Details for HTTP APIs: https://www.rfc-editor.org/rfc/rfc9457.html
- Android Developers — Log info disclosure: https://developer.android.com/privacy-and-security/risks/log-info-disclosure
- OWASP API Security Top 10 2023: https://api-security.owasp.org/editions/2023/en/0x11-t10

Terakhir diverifikasi: 2026-12-24.
