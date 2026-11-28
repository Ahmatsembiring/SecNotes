# Peta Fitur & API Wajib Diuji — Mobile Banking

> Pelengkap [`ROADMAP-SENIOR-MOBILE-PENTEST.md`](ROADMAP-SENIOR-MOBILE-PENTEST.md)
> dan [`owasp-mobile-top10/`](owasp-mobile-top10/INDEX.md): roadmap
> menjawab "skill apa yang harus dikuasai", file ini menjawab "begitu
> pegang app banking beneran, **fitur & endpoint API mana** yang
> wajib dipetakan & diuji dulu, dan apa spesifik yang dicek di
> masing-masing" — supaya pengujian sistematis (bangun inventory dulu,
> baru tembak), bukan ad hoc klik-klik tanpa checklist.
>
> Prinsip inventarisasi di file ini mengikuti pola yang sama dengan
> `AGENTS.md` §4.1.1 (bangun peta object/fitur dulu sebelum eksekusi)
> di repo pentest-lab utama — hanya diterjemahkan ke konteks fitur
> khas aplikasi mobile banking.

---

## 0. Cara Memakai File Ini

1. Untuk setiap app banking yang diuji, **salin tabel di tiap bagian**
   ke tracking sheet sendiri, tandai fitur yang **ada** vs **N/A** di
   app tersebut (jangan asumsikan semua app punya semua fitur).
2. Kolom "Apa yang Wajib Dicek" bukan daftar lengkap — itu titik
   masuk minimum. Begitu nemu sinyal mencurigakan, dalami lewat
   metodologi di file M0X yang direferensikan.
3. Semua endpoint di bawah **ilustratif** (pola nama umum, bukan
   endpoint nyata target tertentu) — dipakai untuk membantu
   **mengenali pola** saat mapping traffic Burp sungguhan.
4. Urutan prioritas default kalau waktu pengujian terbatas:
   **Otentikasi & Onboarding → Otentikasi Transaksi → Transfer/
   Pembayaran → Manajemen Kartu & Device → sisanya.**

---

## 1. Otentikasi & Onboarding

| Fitur | Pola Endpoint Umum | Apa yang Wajib Dicek | Kelas Terkait |
|---|---|---|---|
| Registrasi akun baru / e-KYC | `POST /api/v1/register`, `POST /api/v1/kyc/upload-document` | Validasi liveness detection tidak bisa dibypass pakai foto statis/video replay; file KTP/selfie disimpan terenkripsi, bukan di storage publik; rate-limit percobaan registrasi dengan NIK/nomor HP yang sama | [M01](owasp-mobile-top10/M01-improper-credential-usage.md), [M06](owasp-mobile-top10/M06-inadequate-privacy-controls.md) |
| Login (password) | `POST /api/v1/auth/login` | Rate-limit & lockout, response time/pesan tidak membocorkan "akun ada/tidak" (user enumeration), tidak ada bypass lewat endpoint API versi lama | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |
| Login biometrik | `POST /api/v1/auth/biometric-login` | Biometric **harus** terikat `CryptoObject`/Keystore (lihat M01 §4.3) — bukan sekadar flag boolean lokal yang bisa di-hook Frida | [M01](owasp-mobile-top10/M01-improper-credential-usage.md) §2.4 |
| Aktivasi device baru / device binding | `POST /api/v1/device/activate` | Device ID baru benar-benar diikat ke akun (device lama otomatis di-revoke atau butuh konfirmasi), aktivasi tidak bisa diulang tanpa OTP valid | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |
| Lupa password / reset PIN | `POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-pin` | Token reset random cryptographic (bukan predictable), single-use, expire pendek; verifikasi identitas tambahan sebelum reset PIN transaksi (bukan cuma OTP SMS yang rawan SIM swap) | [M10](owasp-mobile-top10/M10-insufficient-cryptography.md) |
| Refresh token / perpanjangan sesi | `POST /api/v1/auth/refresh` | Refresh token di-revoke saat logout/device di-unregister; refresh token lama tidak bisa dipakai setelah rotasi (refresh token rotation) | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) §2.3 |
| Logout | `POST /api/v1/auth/logout` | Invalidate session **server-side**, bukan cuma hapus token di local storage | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) §2.3 |

---

## 2. Otentikasi Transaksi (Step-Up Auth)

> Lapisan paling kritis di app banking — kegagalan di sini langsung
> berarti dana bisa berpindah tanpa otorisasi sah.

| Fitur | Pola Endpoint Umum | Apa yang Wajib Dicek | Kelas Terkait |
|---|---|---|---|
| PIN transaksi | `POST /api/v1/transaction/verify-pin` | PIN tidak dikirim/dibandingkan di client, rate-limit percobaan salah PIN terpisah dari rate-limit login, lockout tidak bisa direset dengan restart app | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |
| OTP SMS/email untuk transaksi | `POST /api/v1/otp/generate`, `POST /api/v1/otp/verify` | OTP random (bukan predictable, lihat [M10](owasp-mobile-top10/M10-insufficient-cryptography.md) §2.3), expire pendek, **OTP tidak bisa dipakai ulang untuk transaksi lain** (harus diikat ke detail transaksi spesifik — nominal & penerima — bukan generic code) | [M10](owasp-mobile-top10/M10-insufficient-cryptography.md) |
| Push notification approval | `POST /api/v1/transaction/approve-push` | Approval diikat ke `transactionId` + hash detail transaksi (nominal, penerima) — bukan tombol "Ya/Tidak" generik yang bisa direplay ke transaksi lain; notifikasi hanya terkirim ke device yang terdaftar resmi | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md), [M04](owasp-mobile-top10/M04-insufficient-input-output-validation.md) |
| Biometric transaction signing | `POST /api/v1/transaction/sign-biometric` | Signature kriptografi benar-benar dihasilkan dari private key yang terkunci Keystore/Secure Enclave, bukan server menerima "biometric_verified: true" polos dari client yang bisa dipalsukan | [M01](owasp-mobile-top10/M01-improper-credential-usage.md) §4.3 |
| Konfirmasi detail transaksi sebelum submit | `GET /api/v1/transaction/preview/{id}` | Nominal/rekening tujuan yang ditampilkan di preview **konsisten** dengan yang benar-benar dieksekusi di endpoint submit — cek tidak ada window untuk tamper antara preview dan commit | [M04](owasp-mobile-top10/M04-insufficient-input-output-validation.md) |

---

## 3. Transfer & Pembayaran

| Fitur | Pola Endpoint Umum | Apa yang Wajib Dicek | Kelas Terkait |
|---|---|---|---|
| Transfer intrabank/interbank | `POST /api/v2/mobile/transfer` | **BOLA/IDOR**: `accountId`/`sourceAccount` tidak bisa diganti ke rekening milik user lain (uji dengan 2 akun, lihat `AGENTS.md` §4.3 di repo pentest-lab); nominal & limit harian divalidasi ulang server | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |
| Daftar penerima favorit | `POST /api/v1/beneficiary/add`, `GET /api/v1/beneficiary/list` | Endpoint list tidak bisa diakses dengan ID user lain; tambah penerima baru tetap butuh step-up auth (bukan cuma password biasa) — titik umum yang sering lupa divalidasi ketat | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |
| Transfer terjadwal/berulang (recurring) | `POST /api/v1/scheduled-transfer/create` | Pembatalan/edit schedule tidak bisa dilakukan user lain lewat `scheduleId` yang predictable; eksekusi job terjadwal tetap re-validasi saldo & limit saat waktunya tiba | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |
| QRIS — scan & bayar | `POST /api/v1/qris/parse`, `POST /api/v1/qris/pay` | Payload QR (merchant ID, nominal) divalidasi server, tidak dipercaya mentah dari parsing client; cek skenario QR tampering (nominal di-manipulasi sebelum payload dikirim ke endpoint pay) | [M04](owasp-mobile-top10/M04-insufficient-input-output-validation.md) |
| Virtual Account / biller payment | `POST /api/v1/va/inquiry`, `POST /api/v1/va/pay` | Inquiry (cek nominal tagihan) & pay harus konsisten — cek apakah nominal dari response inquiry bisa diubah client sebelum submit ke endpoint pay | [M04](owasp-mobile-top10/M04-insufficient-input-output-validation.md) |
| Top-up e-wallet / dompet digital | `POST /api/v1/ewallet/topup` | Rate-limit, validasi limit harian konsisten dengan kebijakan anti-fraud (tidak bisa di-split jadi banyak transaksi kecil untuk hindari deteksi tanpa triggering review) | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |
| NFC tap-to-pay | N/A (protokol native EMV contactless, bukan REST biasa) | Cek apakah ada window replay pada token pembayaran NFC, verifikasi binding token ke transaksi tunggal (single-use) | [M05](owasp-mobile-top10/M05-insecure-communication.md) |
| Riwayat transaksi / mutasi & export | `GET /api/v2/mobile/transactions?userId=...`, `GET /api/v1/statement/export` | **BOLA klasik** — ganti `userId`/`accountId` ke milik user lain; export PDF/CSV e-statement tidak bisa diambil dengan `exportId` milik user lain (lihat pola `AGENTS.md` §4.1.2 Kelompok 1 — fitur export sering lupa re-cek ownership di endpoint download) | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |

---

## 4. Manajemen Kartu

| Fitur | Pola Endpoint Umum | Apa yang Wajib Dicek | Kelas Terkait |
|---|---|---|---|
| Lihat data kartu | `GET /api/v1/card/{cardId}` | Nomor kartu **wajib** masked di response (misal `4532********1234`) — cek tidak ada endpoint/parameter alternatif yang balikin nomor penuh | [M06](owasp-mobile-top10/M06-inadequate-privacy-controls.md), [M09](owasp-mobile-top10/M09-insecure-data-storage.md) |
| Blokir/aktifkan kembali kartu | `POST /api/v1/card/{cardId}/block`, `/unblock` | `cardId` tidak bisa dimanipulasi untuk blokir kartu user lain (BOLA — bisa jadi vektor DoS terarah ke korban tertentu) | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |
| Atur limit transaksi kartu | `POST /api/v1/card/{cardId}/limit` | Limit baru divalidasi terhadap kebijakan maksimum bank, tidak bisa diset ke nilai arbitrer besar lewat manipulasi request | [M04](owasp-mobile-top10/M04-insufficient-input-output-validation.md) |
| Ubah PIN kartu | `POST /api/v1/card/{cardId}/change-pin` | Butuh re-auth (bukan cuma session token biasa), PIN lama diverifikasi server sebelum PIN baru diterima | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |
| Ajukan kartu baru / ganti kartu | `POST /api/v1/card/request-replacement` | Alamat pengiriman kartu baru tidak bisa diubah tanpa verifikasi tambahan (vektor fraud klasik: ubah alamat lalu minta kartu pengganti) | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |

---

## 5. Manajemen Device & Keamanan Akun

| Fitur | Pola Endpoint Umum | Apa yang Wajib Dicek | Kelas Terkait |
|---|---|---|---|
| Daftar device terdaftar | `GET /api/v1/device/list` | User hanya bisa lihat device miliknya sendiri, informasi device tidak bocor identifier yang terlalu detail ke pihak lain | [M06](owasp-mobile-top10/M06-inadequate-privacy-controls.md) |
| Cabut akses device (revoke) | `POST /api/v1/device/{deviceId}/revoke` | `deviceId` tidak bisa dipakai untuk revoke device milik user lain; revoke benar-benar invalidate token device itu secara real-time (bukan nunggu expire natural) | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |
| Ubah password akun | `POST /api/v1/account/change-password` | Semua sesi/device lain otomatis ter-invalidate setelah ganti password; butuh konfirmasi password lama | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |
| Enable/disable biometric | `POST /api/v1/security/biometric-toggle` | Toggle ini sendiri butuh re-auth, tidak bisa diaktifkan diam-diam oleh proses lain di background | [M01](owasp-mobile-top10/M01-improper-credential-usage.md) |
| Registrasi push notification token (FCM/APNs) | `POST /api/v1/device/register-push-token` | Token lama di-invalidate saat device di-revoke/logout, tidak ada cara mendaftarkan token device attacker ke akun korban tanpa otorisasi | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |

---

## 6. Layanan Pelanggan & Dukungan

| Fitur | Pola Endpoint Umum | Apa yang Wajib Dicek | Kelas Terkait |
|---|---|---|---|
| Live chat / chatbot customer service | `POST /api/v1/chat/send`, WebSocket `/ws/chat` | `senderId`/`conversationId` tidak bisa dipalsukan untuk kirim pesan atas nama user lain, atau membaca histori chat user lain (lihat studi kasus serupa di repo pentest-lab — forgery `senderId` pada fitur chat) | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md), [M04](owasp-mobile-top10/M04-insufficient-input-output-validation.md) |
| Pengajuan komplain/dispute transaksi | `POST /api/v1/complaint/create`, `GET /api/v1/complaint/{id}` | User tidak bisa lihat/ubah status komplain milik user lain lewat `complaintId` yang predictable | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |
| Upload dokumen pendukung (bukti transfer, dsb) | `POST /api/v1/complaint/{id}/attachment` | Validasi tipe file & ukuran, file tidak bisa diakses publik tanpa otorisasi lewat URL yang predictable | [M04](owasp-mobile-top10/M04-insufficient-input-output-validation.md), [M09](owasp-mobile-top10/M09-insecure-data-storage.md) |

---

## 7. Infrastruktur API & Komponen Internal

> Bagian ini sering diabaikan pentester yang cuma fokus ke "fitur
> yang terlihat di UI" — tapi justru di sinilah celah paling sering
> ditemukan karena jarang diuji orang lain.

| Komponen | Apa yang Wajib Dicek | Kelas Terkait |
|---|---|---|
| API Gateway / BFF (Backend-for-Frontend) | Bandingkan hardening endpoint versi mobile vs versi web untuk resource yang sama — authz sering diterapkan tidak konsisten antar channel | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) §2.2 |
| GraphQL endpoint (kalau dipakai) | Introspection aktif/tidak, cek mutation admin yang tidak dipakai UI publik tapi tetap ada di schema, batching/aliasing untuk bypass rate-limit | [M04](owasp-mobile-top10/M04-insufficient-input-output-validation.md) |
| WebSocket (notifikasi real-time saldo/transaksi) | Autentikasi per-koneksi & per-channel (bukan cuma saat connect awal), channel name tidak predictable/enumerable antar user | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |
| Deep link handler (`myapp://...`) | Semua parameter divalidasi ketat, aksi sensitif (transfer, ubah data) tidak langsung eksekusi dari deep link tanpa konfirmasi/re-auth | [M04](owasp-mobile-top10/M04-insufficient-input-output-validation.md) |
| ContentProvider/BroadcastReceiver exported | Enumerasi komponen exported di manifest, fuzz lewat ADB untuk cari local SQLi/injection (lihat metodologi lengkap M04 §3) | [M04](owasp-mobile-top10/M04-insufficient-input-output-validation.md) |
| API versi lama/legacy yang masih aktif | Cari endpoint `/v1/` yang masih hidup berdampingan dengan `/v2/` — hardening sering hanya diterapkan ke versi terbaru | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md), [M08](owasp-mobile-top10/M08-security-misconfiguration.md) |
| Konfigurasi cloud backend (Firebase/BaaS) | Security rules tidak default "allow all", project ID yang bocor dari APK tidak langsung membuka akses database (lihat M08 §2.2) | [M08](owasp-mobile-top10/M08-security-misconfiguration.md) |
| Push notification payload | Data sensitif (saldo, nominal transaksi) tidak ikut di payload notifikasi yang bisa terbaca di lockscreen/notification tray tanpa unlock | [M06](owasp-mobile-top10/M06-inadequate-privacy-controls.md) |

---

## 8. SDK & Integrasi Pihak Ketiga

| Komponen | Apa yang Wajib Dicek | Kelas Terkait |
|---|---|---|
| SDK payment gateway/aggregator | Credential/API key SDK tidak hardcoded di client (lihat M01), traffic SDK diaudit terpisah dari traffic utama app | [M01](owasp-mobile-top10/M01-improper-credential-usage.md), [M02](owasp-mobile-top10/M02-inadequate-supply-chain-security.md) |
| SDK analytics/crash reporting | Data PII/finansial tidak ikut terkirim ke endpoint SDK pihak ketiga tanpa consent (lihat M06 §2.3-3.3) | [M06](owasp-mobile-top10/M06-inadequate-privacy-controls.md) |
| SDK fraud detection/device risk scoring | Pastikan hasil scoring benar-benar dipakai server untuk keputusan (bukan cuma dikirim tapi diabaikan di backend) | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |
| SDK maps/lokasi (untuk cari ATM/cabang) | Permission lokasi tidak diminta lebih luas dari kebutuhan fitur, data lokasi tidak dikirim terus-menerus di background tanpa keperluan | [M06](owasp-mobile-top10/M06-inadequate-privacy-controls.md) |

---

## 9. Fitur Lifestyle/Super-App (Kalau Ada)

> Banyak app banking modern berkembang jadi super-app (reksadana,
> investasi, asuransi, pinjaman) — tiap modul tambahan ini **menambah
> attack surface baru** yang sering lebih lemah hardeningnya karena
> dianggap "fitur sekunder" dibanding core banking.

| Fitur | Apa yang Wajib Dicek | Kelas Terkait |
|---|---|---|
| Investasi (reksadana/saham) | Order beli/jual divalidasi ulang di server (harga, kuantitas), tidak bisa order atas nama akun investasi user lain | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |
| Pengajuan pinjaman/kredit | Dokumen & data pengajuan tidak bisa diakses/diubah user lain lewat `applicationId` predictable, proses approval tidak bisa di-skip lewat API langsung (lihat workflow-authz-bypass di `AGENTS.md` §2.1) | [M03](owasp-mobile-top10/M03-insecure-authentication-authorization.md) |
| Asuransi (beli polis, klaim) | Dokumen klaim (sering berisi data medis sensitif) diperlakukan sesuai M06, tidak bisa diakses user lain | [M06](owasp-mobile-top10/M06-inadequate-privacy-controls.md) |

---

## 10. Checklist Umum untuk SETIAP Endpoint API (Berlaku Lintas Fitur)

Terlepas dari fitur spesifiknya, jalankan checklist generik ini untuk
**setiap** endpoint yang ditemukan di traffic capture:

- [ ] **BOLA/IDOR**: ganti ID resource ke milik user lain (akun B),
  bandingkan response byte-per-byte (bukan cuma status code) —
  metodologi lengkap di `AGENTS.md` §4.3 repo pentest-lab.
- [ ] **Semua method HTTP**, bukan cuma yang dipakai UI — coba
  `PUT`/`PATCH`/`DELETE` pada endpoint yang di UI cuma kelihatan `GET`.
- [ ] **Versi API alternatif** (`/v1/` vs `/v2/`, mobile vs web) untuk
  resource yang sama — authz sering tidak konsisten.
- [ ] **Mass assignment**: field tambahan (`role`, `isAdmin`,
  `accountId`, `limit`) disisipkan di body, cek apakah diterima server
  walau tidak ada di form UI resmi.
- [ ] **Rate limiting** per endpoint sensitif (OTP, PIN, login) —
  jangan asumsikan rate-limit global cukup.
- [ ] **Validasi response terhadap privacy label/deklarasi** — data
  yang keluar di response sesuai dengan yang sah ditampilkan ke role
  itu (lihat M06).
- [ ] **Konsistensi preview vs commit** untuk aksi finansial apapun —
  nominal/tujuan yang dikonfirmasi user harus sama dengan yang
  dieksekusi final.

---

## Referensi

| Sumber | Fungsi |
|---|---|
| [`owasp-mobile-top10/INDEX.md`](owasp-mobile-top10/INDEX.md) | Pembahasan teknis tuntas tiap kelas kerentanan yang dirujuk di tabel |
| [`ROADMAP-SENIOR-MOBILE-PENTEST.md`](ROADMAP-SENIOR-MOBILE-PENTEST.md) | Urutan skill yang harus dikuasai untuk bisa menjalankan checklist di file ini secara kompeten |
| `AGENTS.md` §4 (repo pentest-lab) | Metodologi diferensial BOLA/IDOR & validasi bukti end-to-end yang prinsipnya sama berlaku di API mobile |
