---
description: "API6:2023 — Unrestricted Access to Sensitive Business Flows: mengidentifikasi alur bisnis yang merugikan bila dipakai berlebihan atau diotomatisasi, taksonomi OWASP Automated Threats, mitigasi dua lapis (bisnis dan rekayasa), studi kasus fiktif Perpustakaan Nusantara dan DompetKu, desain HTTP, sinyal anti-otomasi, logging, pencegahan, dan mitigasi."
related:
  - owasp-top10/A04-insecure-design.md
  - http-reference/status-codes/429-too-many-requests.md
  - http-reference/status-codes/409-conflict.md
---

# API6:2023 — Unrestricted Access to Sensitive Business Flows

Setiap endpoint dapat berfungsi dengan benar, terautentikasi, terotorisasi, dan dibatasi ukurannya, tetapi
sistem tetap dirugikan. Bayangkan satu akun memesan seluruh ruang diskusi perpustakaan selama seminggu
lalu membatalkannya di menit terakhir. Atau sebuah skrip mendaftarkan ratusan akun palsu untuk mengklaim
bonus referral. Tidak ada "bug" dalam arti teknis. Yang terjadi adalah **alur bisnis yang sah dipakai
secara berlebihan**. Kategori ini baru pada edisi 2023.

> **Tujuan pembelajaran:** Setelah mempelajari artikel ini Anda dapat (1) menjelaskan apa yang membuat
> suatu alur bisnis "sensitif", (2) memetakan alur bisnis ke ancaman dalam taksonomi OWASP Automated
> Threats, (3) merancang mitigasi dua lapis (bisnis dan rekayasa) sesuai rekomendasi OWASP,
> (4) memahami kekuatan dan keterbatasan sinyal anti-otomasi, serta (5) menyusun pemantauan alur bisnis
> yang defensif.

> **Prasyarat:** [API4:2023 — Unrestricted Resource Consumption](API4-unrestricted-resource-consumption.md),
> [Siklus token, MFA, dan identitas perangkat](../05-authentication/05-siklus-token-mfa-dan-identitas-perangkat.md),
> dan dokumen [A04:2021 — Insecure Design](../../owasp-top10/A04-insecure-design.md).

> **Batas cakupan:** Contoh dalam artikel ini statis dan memakai sistem fiktif. Artikel ini tidak memuat
> cara membuat bot, cara melewati CAPTCHA atau deteksi otomasi, maupun cara menyalahgunakan alur bisnis
> pada sistem nyata.

## 1. Definisi

OWASP merumuskan kriteria kerentanannya sebagai berikut: *"An API Endpoint is vulnerable if it exposes a
sensitive business flow, without appropriately restricting the access to it."*

> **Definisi:** Unrestricted Access to Sensitive Business Flows adalah kondisi ketika API mengekspos alur
> bisnis, yaitu rangkaian operasi untuk mencapai hasil bisnis seperti membeli, memesan, mendaftar, atau
> mengklaim promo, **tanpa membatasi pemakaiannya**. Akibatnya, pemakaian berlebihan, terutama yang
> diotomatisasi, dapat merugikan bisnis atau pengguna lain.

| Faktor | Nilai |
|---|---|
| Exploitability | Easy |
| Weakness Prevalence | Widespread |
| Weakness Detectability | Average |
| Technical Impact | Moderate |
| Business Impact | Business Specific |

Hal yang khas dari kategori ini: OWASP menulis *"In general technical impact is not expected."* Kerugian
utamanya bersifat bisnis, misalnya pengguna sah tidak dapat membeli produk atau ekonomi internal sebuah
gim menjadi tidak seimbang. Tidak ada CWE yang dirujuk pada halaman kategori ini.

## 2. Konsep dasar

### Kapan sebuah alur menjadi "sensitif"?

Sebuah alur bersifat sensitif bila **pemakaian berlebihan atau otomatis atasnya merugikan bisnis atau
pengguna lain**, walaupun setiap request-nya sah. OWASP memberi tiga contoh:

| Alur | Kerugian bila tidak dibatasi |
|---|---|
| Membeli produk | Seluruh stok barang yang diminati diborong lalu dijual kembali dengan harga lebih tinggi |
| Membuat komentar atau posting | Sistem dibanjiri spam |
| Membuat reservasi | Seluruh slot waktu dipesan sehingga pengguna lain tidak kebagian |

### Taksonomi OWASP Automated Threats

Proyek OWASP Automated Threats to Web Applications menamai pola penyalahgunaan otomatis dengan kode OAT.
Beberapa yang paling dekat dengan alur bisnis API:

| Kode | Nama | Contoh pada sistem fiktif |
|---|---|---|
| OAT-005 | Scalping | Memborong kuota kelas gratis untuk "dijual" kembali |
| OAT-013 | Sniping | Mengambil slot tepat saat dibuka, mendahului manusia |
| OAT-021 | Denial of Inventory | Menahan reservasi ruang tanpa niat memakai |
| OAT-019 | Account Creation | Membuat banyak akun untuk mengklaim bonus pendaftaran |
| OAT-017 | Spamming | Membanjiri ulasan buku |
| OAT-011 | Scraping | Mengumpulkan seluruh katalog atau harga secara massal |
| OAT-016 | Skewing | Memanipulasi metrik, misalnya jumlah suka atau peringkat |

Nama dan kode di atas mengikuti daftar resmi proyek tersebut. Taksonomi ini berguna sebagai **bahasa
bersama** antara tim bisnis dan tim teknis saat mengidentifikasi alur yang perlu dilindungi.

```mermaid
flowchart LR
  A["Daftar semua alur bisnis<br/>yang diekspos API"] --> B{"Merugikan bila dipakai<br/>berlebihan atau otomatis?"}
  B -- "tidak" --> N["Kontrol umum<br/>(API4, autentikasi)"]
  B -- "ya" --> C["Tetapkan aturan bisnis<br/>(batas, jeda, kebijakan pembatalan)"]
  C --> D["Tetapkan kontrol rekayasa<br/>(sinyal perangkat, deteksi pola)"]
  D --> E["Pantau metrik alur<br/>dan sesuaikan"]
  E --> B
```

## 3. Mengapa risiko tersebut dapat terjadi

1. **API dirancang per endpoint, bukan per alur.** Setiap endpoint diuji sendiri-sendiri, sedangkan
   penyalahgunaan terlihat pada tingkat alur: urutan, kecepatan, dan jumlah.
2. **Setiap request sah.** Tidak ada input aneh atau akses tanpa izin, sehingga kontrol keamanan
   tradisional tidak menolak apa pun.
3. **Tidak ada pandangan menyeluruh.** OWASP menyebut *"Lack of a holistic view of the API in order to
   fully support business requirements"* sebagai penyebab utama.
4. **Tim bisnis tidak dilibatkan.** Aturan seperti "maksimal dua reservasi aktif" adalah keputusan bisnis.
   Tanpa keterlibatan mereka, aturan itu tidak pernah ditulis.
5. **API mobile dan web dianggap privat.** Padahal endpoint yang dipanggil aplikasi resmi dapat dipanggil
   langsung oleh skrip.

## 4. Akar permasalahan

Akar masalahnya adalah **tidak adanya *abuse case* dalam desain**. Tim menulis *use case*: "anggota memesan
ruang", tetapi tidak pernah menulis *abuse case*: "satu pihak memesan semua ruang". Akibatnya, tidak ada
aturan batas tingkat alur, dan tidak ada pemilik yang bertanggung jawab memantaunya.

| Gejala | Akar masalah | Perbaikan struktural |
|---|---|---|
| Satu akun memonopoli slot | Tidak ada batas per akun atau per periode | Aturan bisnis: batas reservasi aktif, kebijakan pembatalan |
| Banyak akun baru klaim bonus | Bonus diberikan saat pendaftaran, sebelum ada nilai nyata | Bonus diberikan setelah aktivitas sah terverifikasi |
| Pendaftaran kelas habis dalam hitungan detik | Siapa cepat dia dapat | Undian atau antrean adil |
| Spam ulasan | Tidak ada batas dan reputasi | Batas per akun, syarat riwayat pinjam, moderasi |

## 5. Komponen arsitektur yang bertanggung jawab

| Komponen | Tanggung jawab |
|---|---|
| Pemilik produk dan bisnis | Mengidentifikasi alur sensitif dan menetapkan aturannya |
| Logika bisnis di backend | Menegakkan batas per akun, per perangkat, dan per instrumen pembayaran; mesin status alur |
| Lapisan anti-otomasi | Sinyal perangkat, deteksi pola non-manusia, tantangan verifikasi |
| Mesin risiko | Menggabungkan sinyal menjadi keputusan: lanjut, minta verifikasi, atau tunda |
| Atestasi client | Misalnya Play Integrity API sebagai **salah satu** sinyal |
| Gateway API B2B dan developer | Autentikasi, kuota, dan pemantauan khusus untuk API yang dipakai mesin |
| Analitik dan monitoring | Metrik alur untuk tim bisnis dan keamanan |

## 6. Analogi sederhana

> **Analogi:** Sebuah toko kue membuat promo "beli satu gratis satu, hari ini saja". Kasir melayani
> setiap pembeli dengan benar dan tidak ada transaksi yang curang. Namun satu orang datang dengan lima
> puluh kantong belanja, memborong semua kue, lalu menjualnya kembali di depan toko. Pembeli lain pulang
> dengan tangan kosong. Kasir tidak melakukan kesalahan teknis; yang hilang adalah **aturan bisnis**
> seperti "maksimal dua kotak per orang". Toko yang lebih cerdas mungkin juga membagikan nomor antrean
> secara acak, sehingga datang paling cepat tidak lagi menjadi keunggulan.

## 7. Studi kasus konseptual fiktif

**Konteks.** Perpustakaan Nusantara akan meluncurkan dua fitur, dan DompetKu akan meluncurkan program
referral. Ketiganya ditinjau dalam satu lokakarya *abuse case* yang melibatkan tim produk, backend,
mobile, dan keamanan.

| Alur | *Abuse case* | Kontrol bisnis | Kontrol rekayasa |
|---|---|---|---|
| Reservasi ruang diskusi (Perpustakaan) | Satu akun menahan banyak slot lalu membatalkan menjelang waktunya (OAT-021) | Maksimal 2 reservasi aktif per anggota; pembatalan kurang dari 2 jam dihitung sebagai "tidak hadir"; 3 kali tidak hadir → jeda 30 hari | Penegakan di server berdasarkan akun; pemantauan rasio pembatalan |
| Pendaftaran kelas menulis gratis 30 kursi (Perpustakaan) | Kursi habis dalam detik pertama oleh pendaftaran otomatis (OAT-013) | **Undian**: pendaftaran dibuka 3 hari, pemenang diundi | Satu pendaftaran per anggota terverifikasi; deteksi akun baru massal |
| Bonus referral (DompetKu) | Banyak akun palsu dibuat untuk mengklaim bonus (OAT-019) | Bonus cair setelah akun baru menyelesaikan verifikasi identitas dan transaksi pertama; batas referral per bulan | Batas akun per perangkat (kunci di Keystore), sinyal Play Integrity, deteksi pola pendaftaran |

Keputusan undian pada baris kedua patut diperhatikan. Undian **menghilangkan keuntungan kecepatan**,
yang menjadi keunggulan utama otomasi. Ini contoh mitigasi lapisan bisnis yang tidak membutuhkan
teknologi deteksi apa pun.

Penilaian risiko untuk alur referral DompetKu dirancang bertingkat:

```mermaid
flowchart TD
  R["Klaim bonus referral"] --> S["Kumpulkan sinyal:<br/>umur akun, perangkat, pola waktu,<br/>atestasi aplikasi, riwayat transaksi"]
  S --> K{"Skor risiko"}
  K -- "rendah" --> OK["Proses klaim"]
  K -- "sedang" --> V["Minta verifikasi tambahan"]
  K -- "tinggi" --> H["Tahan klaim untuk ditinjau,<br/>pesan generik ke pengguna"]
```

## 8. Dampak terhadap kerahasiaan data

Dampak langsung terhadap kerahasiaan biasanya kecil. Pengecualiannya adalah alur yang memungkinkan
**pengumpulan data massal** (OAT-011 Scraping). Data yang publik bila dilihat satu per satu, seperti
katalog, harga, atau profil publik, dapat menimbulkan kerugian bila dikumpulkan seluruhnya, baik untuk
persaingan bisnis maupun privasi.

## 9. Dampak terhadap integritas data

- Akun palsu, ulasan palsu, dan spam merusak **kualitas data**: rating tidak lagi mencerminkan pendapat
  pengguna nyata (OAT-016 Skewing, OAT-017 Spamming).
- Metrik bisnis yang terdistorsi menghasilkan keputusan bisnis yang keliru.
- Bonus atau promo yang diklaim tidak sah mengubah catatan keuangan.

## 10. Dampak terhadap ketersediaan layanan

Dalam kategori ini, "ketersediaan" lebih sering berarti **ketersediaan barang atau layanan bagi pengguna
sah**, bukan ketersediaan server. Slot reservasi, kursi kelas, atau stok barang habis oleh pihak yang
tidak berniat memakainya (OAT-021 Denial of Inventory). Lalu lintas otomasi dalam jumlah besar juga dapat
membebani sistem, sehingga kategori ini beririsan dengan API4.

## 11. Tanggung jawab backend

- Tegakkan **aturan bisnis di server**: batas per akun, per perangkat, dan per instrumen pembayaran;
  jeda antaraksi; kebijakan pembatalan.
- Modelkan alur sebagai **mesin status** sehingga langkah tidak dapat dilompati atau diulang
  sembarangan.
- Gabungkan sinyal dalam **mesin risiko** dan terapkan gesekan bertingkat (*friction*), bukan keputusan
  biner.
- Amankan dan batasi **API yang dipakai langsung oleh mesin**. OWASP: *"Secure and limit access to APIs
  that are consumed directly by machines (such as developer and B2B APIs)."*
- Pertimbangkan *idempotency key* untuk operasi seperti pembayaran agar percobaan ulang tidak menggandakan
  transaksi. Catatan: *idempotency key* mencegah duplikasi, **bukan** penyalahgunaan.

## 12. Tanggung jawab frontend

- Integrasikan tantangan verifikasi manusia, seperti CAPTCHA atau alternatifnya, **hanya** pada titik
  yang ditentukan mesin risiko. Perhatikan aksesibilitasnya: tantangan visual dapat menghalangi pengguna
  dengan disabilitas.
- Jelaskan aturan secara terbuka ("maksimal 2 reservasi aktif"), sehingga pengguna sah memahami batasnya.
- Sinyal yang dikumpulkan di browser hanyalah sinyal. Credential Stuffing Prevention Cheat Sheet memuat
  bagian *Require JavaScript and Block Headless Browsers*, tetapi pemeriksaan di client tetap dapat
  dimanipulasi dan tidak boleh menjadi satu-satunya kontrol.

## 13. Tanggung jawab Android client

- Gunakan Play Integrity API sebagai salah satu sinyal untuk alur sensitif, dengan verifikasi hasilnya di
  server. Dokumentasi Android sendiri menempatkannya sebagai sinyal yang dipakai bersama sinyal lain,
  bukan satu-satunya mekanisme anti-penyalahgunaan.
- Ikat akun ke kunci perangkat di Android Keystore bila model bisnisnya membatasi akun per perangkat.
- Jangan menegakkan aturan bisnis hanya di aplikasi, misalnya "tombol pesan dinonaktifkan setelah dua
  reservasi". Request dapat dikirim tanpa aplikasi.
- Tampilkan hasil keputusan server, seperti verifikasi tambahan atau penahanan klaim, dengan pesan yang
  jelas dan jalur bantuan bagi pengguna sah.

## 14. Desain komunikasi HTTP yang aman

| Kebutuhan | Desain |
|---|---|
| Hasil yang diputuskan nanti (undian) | `202 Accepted`: pendaftaran diterima, hasil diumumkan kemudian |
| Batas bisnis tercapai | Problem details dengan `type` khusus, misalnya `batas-reservasi-aktif` |
| Slot sudah diambil orang lain | `409 Conflict`: request bertentangan dengan keadaan resource saat ini |
| Jeda wajib antaraksi | `429 Too Many Requests` + `Retry-After` |
| Verifikasi tambahan diperlukan | Problem details yang mengarahkan ke alur verifikasi, tanpa menjelaskan sinyal yang memicunya |

Contoh statis pendaftaran kelas dengan undian:

```http
POST /v1/events/EV-12/registrations HTTP/1.1
Host: api.perpustakaan.example
Authorization: Bearer <token-akses-M-77>
Content-Type: application/json

{"motivation": "Ingin belajar menulis cerita anak."}
```

```http
HTTP/1.1 202 Accepted
Content-Type: application/json
Cache-Control: no-store

{"registrationId": "RG-9031", "status": "menunggu-undian", "drawDate": "2027-01-10"}
```

Contoh statis batas reservasi aktif tercapai:

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json
Cache-Control: no-store

{"type": "https://perpustakaan.example/problems/batas-reservasi-aktif", "title": "Batas reservasi aktif tercapai", "status": 409, "detail": "Anda sudah memiliki 2 reservasi aktif. Selesaikan atau batalkan salah satunya terlebih dahulu."}
```

Tidak ada satu status code yang "benar" untuk pelanggaran aturan bisnis. Sebagian tim memilih `409`,
sebagian `422` atau `403`. Yang penting adalah **konsistensi** dan `type` problem details yang jelas.

## 15. Penanganan error yang sesuai

- **Jangan menjelaskan logika deteksi.** Pesan seperti "Anda terdeteksi sebagai bot karena jeda
  antarlangkah terlalu cepat" justru mengajari cara menghindarinya. Gunakan pesan generik dan sediakan
  jalur verifikasi atau bantuan.
- **Bedakan pesan untuk pengguna sah.** Batas bisnis yang transparan, seperti "maksimal 2 reservasi
  aktif", boleh dijelaskan. Sinyal risiko tidak.
- **Konsisten.** Klaim yang ditahan untuk ditinjau sebaiknya mendapat respons yang sama, apa pun sinyal
  pemicunya.

> **Penting:** Status code tidak dapat membedakan manusia dari otomasi, dan status code saja juga tidak
> dapat dipakai untuk menyimpulkan bahwa suatu alur bisnis rentan. Respons `200` untuk setiap reservasi
> adalah perilaku normal. Kerentanannya terletak pada **tidak adanya aturan tingkat alur**, yang hanya
> dapat dinilai dengan memahami model bisnisnya.

## 16. Header yang relevan apabila memang berlaku

Kategori ini **hampir tidak memiliki header yang relevan secara langsung**:

| Header | Relevansi | Catatan |
|---|---|---|
| `Retry-After` | Mengomunikasikan jeda wajib | Hanya mengomunikasikan; penegakan di server |
| `User-Agent` | Sinyal yang sangat lemah | Nilainya sepenuhnya dikendalikan client dan tidak boleh dipercaya untuk membedakan manusia dari otomasi |

Tidak ada header standar yang membuktikan bahwa request berasal dari manusia. Token atestasi, seperti
hasil Play Integrity, dikirim melalui field yang dirancang aplikasi sendiri dan diverifikasi oleh server.
Itu keputusan desain aplikasi, bukan mekanisme standar HTTP.

## 17. Logging dan monitoring defensif

Logging Cheat Sheet menyebut *suspicious business logic activities* sebagai hal yang perlu dicatat, dan
memasukkan *Excessive use* serta *Sequencing failure* dalam daftar event opsional. Untuk alur bisnis,
yang dipantau adalah **metrik alur**, bukan hanya event individual:

| Metrik | Pola yang patut diperhatikan |
|---|---|
| Konsentrasi | Satu akun, perangkat, atau instrumen pembayaran mendominasi suatu alur |
| Waktu antarlangkah | Jeda antarlangkah terlalu seragam atau terlalu cepat untuk interaksi manusia |
| Rasio pembatalan | Reservasi yang hampir selalu dibatalkan menjelang waktunya |
| Akun baru | Lonjakan pendaftaran yang segera diikuti klaim promo |
| Waktu pembukaan | Seluruh kuota habis jauh lebih cepat dari kebiasaan |

Contoh catatan statis untuk batas alur yang tercapai, memakai event dari Logging Vocabulary:

```json
{
  "datetime": "2026-12-24T15:12:09+07:00",
  "appid": "perpustakaan.api.reservasi",
  "event": "excess_rate_limit_exceeded:M-77,2",
  "level": "WARN",
  "description": "Batas 2 reservasi ruang aktif tercapai",
  "source_ip": "192.0.2.10",
  "request_uri": "/v1/rooms/RD-3/reservations",
  "request_method": "POST"
}
```

Sajikan metrik ini di **dasbor yang dibaca tim bisnis**. Merekalah yang paling cepat mengenali bahwa
sesuatu tidak wajar, misalnya "kelas yang biasanya penuh dalam tiga hari kali ini penuh dalam tiga
detik".

## 18. Pencegahan

OWASP menyarankan perencanaan mitigasi dalam **dua lapis**:

**Lapis bisnis:** identifikasi alur bisnis yang dapat merugikan bila dipakai berlebihan, lalu tetapkan
aturannya.

**Lapis rekayasa:** pilih mekanisme perlindungan yang sesuai dengan risiko. OWASP menyebutkan:

1. **Device fingerprinting**: menolak layanan bagi perangkat client yang tidak diharapkan, seperti
   *headless browser*. Tujuannya membuat penyalahguna terpaksa memakai solusi yang lebih mahal.
2. **Human detection**: CAPTCHA atau solusi biometrik yang lebih maju, seperti pola mengetik.
3. **Pola non-manusia**: analisis alur pengguna untuk mendeteksi pola yang tidak wajar bagi manusia.
4. **Pertimbangkan memblokir alamat IP** *Tor exit node* dan proxy yang dikenal. Gunakan dengan hati-hati,
   karena dapat berdampak pada pengguna sah yang menjaga privasinya. Credential Stuffing Prevention Cheat
   Sheet mengingatkan bahwa pemblokiran IP sebaiknya bersifat sementara dan tidak menjadi pertahanan
   utama.
5. **Amankan dan batasi API yang dipakai mesin**, seperti API developer dan B2B.

## 19. Mitigasi

- **Gesekan dinamis**: verifikasi tambahan hanya ketika risiko tinggi, agar pengguna biasa tidak
  terganggu.
- **Desain yang menghilangkan keuntungan otomasi**: undian, antrean adil, atau pembukaan kuota bertahap.
- **Penundaan imbalan**: bonus dan cashback cair setelah aktivitas sah terverifikasi.
- **Kebijakan pembatalan dan sanksi** yang membuat penahanan slot tidak menguntungkan.
- **Pembatalan hasil penyalahgunaan**: kemampuan membatalkan reservasi atau klaim yang terbukti tidak
  sah, dengan jejak audit.
- **Peninjauan berkala aturan**, karena pola penyalahgunaan berubah mengikuti kontrol yang diterapkan.

## 20. Kesalahan pemahaman yang umum

| Pemahaman keliru | Penjelasan yang benar |
|---|---|
| "Rate limit per endpoint sudah cukup." | Penyalahgunaan terlihat pada tingkat alur dan dapat tersebar ke banyak akun. |
| "CAPTCHA menyelesaikan masalah." | CAPTCHA hanya satu sinyal, dapat mengganggu aksesibilitas, dan tidak menangani akun sah yang menyalahgunakan aturan. |
| "Ini masalah bisnis, bukan keamanan." | Kerugiannya nyata dan pencegahannya membutuhkan kerja sama bisnis dan teknis. |
| "API aplikasi mobile tidak dipanggil skrip." | Endpoint yang dipanggil aplikasi dapat dipanggil langsung oleh siapa pun. |
| "Lolos Play Integrity berarti pasti manusia." | Atestasi menilai integritas aplikasi dan perangkat, bukan niat penggunanya. |
| "Semua respons 200, jadi tidak ada masalah." | Setiap request sah. Masalahnya ada pada pola dan jumlah, bukan status code. |

## 21. Ringkasan

Unrestricted Access to Sensitive Business Flows adalah penyalahgunaan alur bisnis yang sah melalui
pemakaian berlebihan atau otomatis. Akar masalahnya adalah desain yang tidak memuat *abuse case* dan
aturan tingkat alur. Pencegahannya dilakukan dalam dua lapis: aturan bisnis yang menghilangkan
keuntungan penyalahgunaan, dan kontrol rekayasa yang menggabungkan banyak sinyal secara bertingkat.

> **Poin kunci:**
> - Setiap request dapat sah sementara alurnya disalahgunakan. Lindungi alur, bukan hanya endpoint.
> - Tulis *abuse case* bersama tim bisnis; gunakan taksonomi OWASP Automated Threats sebagai bahasa
>   bersama.
> - Mitigasi dua lapis: bisnis (batas, undian, penundaan imbalan) dan rekayasa (sinyal perangkat, pola
>   non-manusia, atestasi).
> - Tidak ada header atau status code yang membedakan manusia dari otomasi.
> - Jangan menjelaskan logika deteksi dalam pesan error; pantau metrik alur bersama tim bisnis.

## 22. Pertanyaan evaluasi

1. Mengapa OWASP menyatakan bahwa dampak teknis umumnya tidak diharapkan pada kategori ini? Dampak
   seperti apa yang justru diharapkan?
2. Identifikasi tiga alur bisnis sensitif pada DompetKu dan petakan masing-masing ke kode OAT yang
   sesuai.
3. Jelaskan mengapa undian merupakan mitigasi yang efektif untuk pendaftaran kelas, dan kapan undian
   tidak cocok dipakai.
4. Rancang penilaian risiko bertingkat untuk alur "klaim cashback" dengan minimal empat sinyal.
5. Mengapa pesan error tidak boleh menjelaskan alasan deteksi otomasi? Bagaimana pengguna sah yang
   salah terdeteksi tetap dapat dilayani?
6. Bagaimana kategori ini berbeda dari API4:2023, dan di mana keduanya beririsan?

## 23. Referensi resmi

- OWASP API Security Top 10 2023 — API6:2023 Unrestricted Access to Sensitive Business Flows: https://api-security.owasp.org/editions/2023/en/0xa6-unrestricted-access-to-sensitive-business-flows/
- OWASP Automated Threats to Web Applications: https://owasp.org/www-project-automated-threats-to-web-applications/
- OWASP API Security Top 10 2019 — API10:2019 Insufficient Logging & Monitoring: https://owasp.org/API-Security/editions/2019/en/0xaa-insufficient-logging-monitoring/
- OWASP Credential Stuffing Prevention Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html
- OWASP Logging Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- OWASP Logging Vocabulary Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html
- Android Developers — Play Integrity API: https://developer.android.com/google/play/integrity
- RFC 9110 §15.5.10 — 409 Conflict: https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.10

Terakhir diverifikasi: 2026-12-24.
