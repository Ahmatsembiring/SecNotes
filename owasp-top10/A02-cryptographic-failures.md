# A02:2021 — Cryptographic Failures

> Pembahasan tuntas gaya Senior Penetration Tester/Bug Bounty Hunter:
> root cause teknis, pemetaan fitur/endpoint, metodologi eksploitasi
> step-by-step + payload/bypass, studi kasus PoC, dan remediasi. Murni
> belajar — eksekusi nyata tetap ikut `AGENTS.md` §10
> (`_playbooks/info-disclosure-transport.md`, mencakup transport
> security/TLS).
>
> **Catatan kejujuran**: Bagian V (insecure session/token storage)
> memakai **bukti nyata** dari target internal kita (`hr.prosus.com`).
> Bagian lain memakai skenario **ilustratif** (`target.tld` fiktif)
> karena belum ada temuan confirmed weak-hashing/TLS-misconfig/
> hardcoded-key di target internal kita per hari ini.

---

## 0. Taksonomi Sub-Kelas A02

A02 (dulu "Sensitive Data Exposure" di edisi 2017, diubah namanya jadi
"Cryptographic Failures" di 2021 untuk menekankan **root cause**-nya:
bukan "datanya bocor" sebagai gejala, tapi "kriptografinya salah/tidak
ada" sebagai sebab). Kategori ini soal **bagaimana data sensitif
dilindungi** — algoritma, kunci, dan protokol yang dipakai (atau tidak
dipakai) untuk itu.

| Sub-kelas | Inti Masalah |
|---|---|
| **Algoritma hashing/enkripsi lemah/usang** | MD5/SHA1 untuk password, DES/ECB mode untuk enkripsi data |
| **Hardcoded/predictable encryption key** | Kunci enkripsi tertanam di kode/config yang accessible, atau bisa ditebak |
| **Missing/weak TLS (transport encryption)** | HTTP tanpa HTTPS, cipher suite lemah, sertifikat invalid yang diabaikan |
| **Missing encryption at rest** | Data sensitif (PII, dokumen) disimpan di database/storage tanpa enkripsi sama sekali |
| **Insecure session/token storage & transmission** | Token sesi disimpan di tempat yang mudah dicuri, atau dikirim lewat kanal yang tidak terjamin aman |
| **Insufficient randomness** | Token/ID yang seharusnya unpredictable ternyata predictable karena sumber randomness lemah |

---

# BAGIAN I — Algoritma Hashing Lemah/Usang

## 1. Mekanisme & Root Cause

**Kode rentan (PHP — MD5 tanpa salt):**

```php
<?php
// VULNERABLE — MD5 cepat dihitung (dirancang untuk checksum, bukan password hashing)
// dan tanpa salt = rainbow table attack langsung berhasil
$hashedPassword = md5($password);
$stmt = $conn->prepare("INSERT INTO users (username, password) VALUES (?, ?)");
$stmt->execute([$username, $hashedPassword]);
```

**Kode rentan (Java — SHA-1 single-round):**

```java
// VULNERABLE — SHA-1 juga didesain untuk kecepatan (checksum/integrity), bukan password hashing
MessageDigest md = MessageDigest.getInstance("SHA-1");
byte[] hash = md.digest(password.getBytes());
```

### Kenapa ini fatal

| Masalah | Penjelasan |
|---|---|
| **Kecepatan hitung** | MD5/SHA1/SHA256 polos didesain untuk **cepat** dihitung (tujuan aslinya checksum integritas file, bukan password hashing) — GPU modern bisa hitung miliaran hash MD5 per detik, bikin brute-force offline jadi trivial |
| **Tanpa salt** | Hash yang sama untuk password yang sama di semua user — begitu satu password umum (`123456`, `password123`) berhasil di-crack sekali, semua user lain yang pakai password sama otomatis ter-crack juga (lihat rainbow table) |
| **Rainbow table** | Database hash pre-computed untuk miliaran kombinasi password umum — lookup MD5/SHA1 tanpa salt tinggal cari di tabel, hasil instan tanpa brute-force sama sekali |

## 2. Pemetaan Target

| Fitur | Kenapa Rawan | Cara Konfirmasi |
|---|---|---|
| Fitur registrasi/ganti password | Algoritma hashing dipakai di sini — titik paling kritis | Analisis panjang hash di database (kalau bisa lihat lewat SQLi/akses DB lain) — MD5=32 hex char, SHA1=40 hex char, bcrypt selalu diawali `$2a$`/`$2b$`/`$2y$` |
| API yang expose hash lewat endpoint lain (bug lain seperti SQLi/IDOR) | Chaining — begitu hash bocor lewat bug kelas lain, kekuatan algoritma hashing menentukan apakah hash itu "aman tetap" atau "langsung bisa di-crack" | Lihat panjang/format string hash yang bocor |
| Checksum/integrity check yang dipakai untuk keamanan (bukan cuma deteksi corrupt) | MD5/SHA1 untuk **integrity check keamanan** (bukan password) masih rentan **collision attack** — attacker bisa bikin 2 file berbeda dengan hash sama | File upload verification, firmware signature |
| Fitur "remember me"/API key yang di-generate dari hash data yang predictable | Kalau API key = `md5(user_id + timestamp)`, predictable sepenuhnya (lihat juga Bagian VI) | Analisis pola API key yang di-generate berurutan |

## 3. Metodologi & Eksploitasi

**Identifikasi algoritma dari format hash (kalau sudah bocor lewat bug lain):**

```bash
# hashid — identifikasi kemungkinan algoritma dari format string
hashid '5f4dcc3b5aa765d61d8327deb882cf99'
# Output: MD5 (32 hex char)

# hash-identifier (alternatif)
hash-identifier
```

**Crack hash yang sudah didapat (otorisasi: hanya untuk memverifikasi kelemahan, sesuai RoE):**

```bash
# John the Ripper — wordlist attack
john --wordlist=/usr/share/wordlists/rockyou.txt hashes.txt

# Hashcat — jauh lebih cepat pakai GPU, mode 0 = MD5
hashcat -m 0 -a 0 hashes.txt rockyou.txt

# Cek rainbow table online (untuk hash tanpa salt, verifikasi cepat)
# contoh: md5("password") selalu = 5f4dcc3b5aa765d61d8327deb882cf99 di database publik manapun
```

**Deteksi collision attack feasibility (MD5/SHA1 untuk integrity):**

Kalau fitur verifikasi integritas (misal upload firmware/dokumen
ter-signature) memakai MD5/SHA1 untuk membuktikan file tidak diubah,
gunakan tool collision generator (`hashclash` untuk MD5) untuk membuat
2 file berbeda konten tapi hash identik — buktikan verifikasi integritas
bisa dilewati dengan file yang sudah dimodifikasi.

## 4. Studi Kasus (Ilustratif)

```
Database leak (via bug SQLi terpisah — chaining):
username: admin
password_hash: 5f4dcc3b5aa765d61d8327deb882cf99

Lookup di rainbow table publik:
5f4dcc3b5aa765d61d8327deb882cf99 → "password"

Login:
POST /login
{"username": "admin", "password": "password"}
→ 200 OK, login berhasil sebagai admin
```

Dari hash bocor ke password plaintext hanya butuh lookup tabel yang
sudah ada di internet, **tanpa komputasi apapun** — ini kenapa pilihan
algoritma hashing menentukan apakah satu temuan SQLi "cuma" bocorkan
hash (severity medium) atau langsung jadi full account takeover
(severity critical), tergantung algoritma yang dipakai di balik hash
itu.

**Chaining**: SQLi/IDOR yang bocorkan hash password (severity medium
sendirian) + algoritma hashing lemah (MD5/SHA1 tanpa salt) = **full
credential compromise** semua user dalam database, severity gabungan
jadi critical.

## 5. Remediasi

```php
<?php
// Patched — bcrypt (built-in cost factor, otomatis salted)
$hashedPassword = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
// Verifikasi:
if (password_verify($inputPassword, $hashedPassword)) { /* login sukses */ }
```

```java
// Patched — Argon2 (pemenang Password Hashing Competition, direkomendasikan OWASP)
Argon2 argon2 = Argon2Factory.create();
String hash = argon2.hash(10, 65536, 1, password.toCharArray());
```

| Algoritma | Rekomendasi |
|---|---|
| **Argon2id** | Direkomendasikan OWASP sebagai pilihan utama — resisten GPU/ASIC cracking |
| **bcrypt** | Alternatif solid, sudah battle-tested lama, cost factor adjustable |
| **scrypt**, **PBKDF2** | Alternatif lain yang masih diterima, PBKDF2 kalau harus FIPS-compliant |
| MD5, SHA1, SHA256 polos | **JANGAN PERNAH** untuk password — ini fungsi hash umum, bukan password hashing function |

| Lapisan | Mitigasi |
|---|---|
| Aplikasi | Pakai password hashing function khusus (bukan general-purpose hash), cost factor di-set sesuai kemampuan hardware server (makin tinggi makin lambat di-brute-force, tapi juga makin berat server) |
| Migrasi legacy | Kalau sistem lama masih pakai MD5/SHA1, migrasi bertahap: saat user login, re-hash password dengan algoritma baru dan simpan ulang (transparent migration) |

---

# BAGIAN II — Hardcoded/Predictable Encryption Key

## 1. Mekanisme & Root Cause

**Kode rentan (Node.js — key AES hardcoded):**

```javascript
// VULNERABLE — encryption key statis di source code
const crypto = require('crypto');
const ENCRYPTION_KEY = 'ThisIsA32ByteLongSecretKeyForAES'; // tertanam literal
const iv = Buffer.alloc(16, 0); // VULNERABLE — IV statis/nol, bukan random tiap enkripsi

function encrypt(text) {
  const cipher = crypto.createCipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
  return cipher.update(text, 'utf8', 'hex') + cipher.final('hex');
}
```

Dua masalah sekaligus: (1) key tertanam di kode yang bisa dibaca kalau
source bocor/di-reverse-engineer, (2) **IV (Initialization Vector)
statis** — untuk mode CBC, IV yang sama + key yang sama + plaintext
yang sama akan **selalu** menghasilkan ciphertext yang sama, membuka
analisis pola (attacker bisa tahu dua data terenkripsi itu sama tanpa
perlu decrypt).

## 2. Pemetaan Target

| Lokasi | Cara Menemukan |
|---|---|
| Source code/bundle JS yang expose logic enkripsi client-side | Grep pola `createCipher`, `AES.encrypt`, `CryptoJS` di bundle |
| Mobile app (APK/IPA decompiled) | Key enkripsi sering tertanam di resource/kode native untuk "proteksi" data lokal |
| Config file/environment variable yang ter-commit ke repo publik | `git log` cari history yang pernah commit `.env`/config dengan key |
| URL/parameter yang mengandung data terenkripsi dengan pola berulang | Ciphertext identik untuk input yang kelihatannya sama = indikasi IV statis |

## 3. Metodologi

1. Kumpulkan beberapa ciphertext dari aplikasi untuk plaintext yang
   diketahui/diduga sama (misal ID user yang sama dienkripsi di dua
   request berbeda).
2. Bandingkan — kalau ciphertext **identik** untuk plaintext yang sama,
   confirmed IV statis/ECB mode (indikasi kelemahan desain enkripsi).
3. Kalau key ditemukan di source/bundle, coba decrypt data yang
   ter-capture untuk verifikasi key itu benar dipakai di produksi (bukan
   cuma key testing yang sudah tidak dipakai).

## 4. Remediasi

```javascript
// Patched — IV random per-enkripsi, key dari secret management (bukan hardcoded)
const crypto = require('crypto');
const ENCRYPTION_KEY = Buffer.from(process.env.ENCRYPTION_KEY, 'hex'); // dari secret manager, bukan kode

function encrypt(text) {
  const iv = crypto.randomBytes(16); // random setiap kali
  const cipher = crypto.createCipheriv('aes-256-gcm', ENCRYPTION_KEY, iv); // GCM: authenticated encryption
  const encrypted = cipher.update(text, 'utf8', 'hex') + cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  return { iv: iv.toString('hex'), encrypted, authTag }; // IV & authTag disimpan bersama ciphertext
}
```

| Lapisan | Mitigasi |
|---|---|
| Key management | Key enkripsi disimpan di secret manager (AWS KMS, HashiCorp Vault, GCP KMS) — tidak pernah di source code/config biasa |
| Algoritma | Pakai mode **authenticated encryption** (AES-GCM) bukan CBC polos — sekaligus menjamin integritas, tidak cuma kerahasiaan |
| IV/Nonce | Selalu random per operasi enkripsi, tidak pernah statis/reused |

---

# BAGIAN III — Missing/Weak TLS (Transport Encryption)

## 1. Mekanisme & Root Cause

Data sensitif (credential, token, PII) dikirim lewat HTTP polos (bukan
HTTPS), atau HTTPS yang dipakai mendukung cipher suite/protokol versi
lama yang sudah dipecahkan (SSLv3, TLS 1.0, cipher RC4/DES).

## 2. Pemetaan Target

| Sinyal | Kenapa Rawan |
|---|---|
| Form login/sensitive data di halaman HTTP (bukan HTTPS) | Credential terkirim plaintext di network, bisa disadap siapa saja di jalur yang sama (WiFi publik, ISP, dll) |
| Mixed content (halaman HTTPS tapi load resource via HTTP) | Resource HTTP bisa di-MITM untuk inject script berbahaya ke halaman HTTPS |
| Redirect HTTP→HTTPS tidak ada/HSTS tidak di-set | Request pertama user (sebelum redirect) tetap rawan sekali, dan tanpa HSTS, downgrade attack tetap mungkin di request berikutnya |
| API/mobile app yang tidak pin certificate | MITM dengan sertifikat self-signed/rogue CA yang di-trust bisa menyadap traffic mobile app |
| Subdomain/endpoint legacy yang masih support TLS 1.0/1.1 atau cipher lemah | Endpoint lama yang ketinggalan upgrade konfigurasi TLS saat endpoint utama sudah di-hardening |

## 3. Metodologi

```bash
# testssl.sh — audit lengkap konfigurasi TLS
testssl.sh https://target.tld

# Cek cipher suite & protokol yang didukung manual
nmap --script ssl-enum-ciphers -p 443 target.tld

# Cek apakah HSTS ada
curl -sI https://target.tld | grep -i strict-transport-security

# Cek redirect HTTP ke HTTPS
curl -sI http://target.tld | grep -i location
```

**Downgrade attack test (kalau HSTS tidak ada/tidak comprehensive):**

Posisikan diri sebagai MITM (lab testing, bukan jaringan publik tanpa
izin) — intercept request pertama ke `http://target.tld`, jangan
teruskan redirect ke HTTPS, lihat apakah browser korban tetap kirim
data sensitif lewat koneksi HTTP yang sudah di-downgrade.

## 4. Remediasi

```nginx
# Patched — nginx config, HTTPS-only + HSTS + cipher modern
server {
  listen 80;
  return 301 https://$host$request_uri; # redirect paksa semua HTTP ke HTTPS
}
server {
  listen 443 ssl;
  ssl_protocols TLSv1.2 TLSv1.3; # tidak ada SSLv3/TLS 1.0/1.1
  ssl_ciphers 'ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256';
  add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
}
```

| Lapisan | Mitigasi |
|---|---|
| Server | TLS 1.2 minimum (idealnya 1.3), cipher suite modern (AEAD: GCM/ChaCha20-Poly1305), nonaktifkan protokol & cipher lama |
| HSTS | Diaktifkan dengan `includeSubDomains` dan `preload` — browser menolak downgrade ke HTTP sejak kunjungan pertama kalau sudah di preload list |
| Mobile app | Certificate pinning untuk mencegah MITM meski attacker punya rogue CA yang di-trust device |

---

# BAGIAN IV — Missing Encryption at Rest

## 1. Mekanisme & Root Cause

Data sensitif (PII, dokumen, nomor kartu, dokumen identitas) disimpan
di database/storage dalam bentuk **plaintext**, tanpa enkripsi apapun
di level storage.

## 2. Pemetaan Target

| Fitur | Kenapa Rawan |
|---|---|
| Database yang simpan PII langsung (KTP, nomor kartu, data kesehatan) | Kalau database bocor (lewat SQLi, backup bocor seperti studi kasus A05, atau akses fisik), semua data langsung terbaca tanpa decrypt apapun |
| File upload dokumen sensitif (scan KTP, kontrak) disimpan di storage tanpa enkripsi | Sama seperti database — bocor storage = bocor dokumen asli langsung |
| Backup database yang disimpan tanpa enkripsi (lihat juga studi kasus newus.id di A05) | Backup sering "dilupakan" dari kebijakan enkripsi yang diterapkan ke database live |

## 3. Metodologi

Deteksi encryption-at-rest biasanya **tidak bisa diverifikasi langsung
dari sisi eksternal** (black-box) — ini kenapa kelas ini sering baru
ketahuan **setelah** bug lain (SQLi, backup bucket exposure) berhasil
bocorkan data, dan datanya terbukti terbaca plaintext tanpa proses
decrypt apapun. Pembuktian: kalau data yang bocor lewat bug lain bisa
langsung dibaca manusia (nomor kartu, nama, alamat dalam format jelas)
tanpa proses dekripsi tambahan, itu konfirmasi tidak ada
encryption-at-rest.

## 4. Remediasi

| Lapisan | Mitigasi |
|---|---|
| Database | Transparent Data Encryption (TDE) di level database engine, atau enkripsi kolom spesifik untuk data paling sensitif (field-level encryption) |
| Storage/backup | Semua backup terenkripsi dengan key yang dikelola terpisah dari lokasi backup itu sendiri (jangan simpan key di bucket yang sama) |
| Key management | Key enkripsi-at-rest dikelola lewat KMS, rotasi key berkala |

---

# BAGIAN V — Insecure Session/Token Storage & Transmission (Studi Kasus Nyata)

## 1. Mekanisme & Root Cause

Token sesi (JWT, session ID) disimpan/dikirim lewat mekanisme yang tidak
memberi proteksi memadai — baik soal **di mana** token disimpan di sisi
client, maupun **atribut keamanan** yang melindunginya.

## 2. Pemetaan Target

| Sinyal | Risiko |
|---|---|
| Token disimpan via `localStorage`/cookie yang di-set lewat JavaScript (bukan `Set-Cookie` dari server dengan `HttpOnly`) | Otomatis bisa dibaca `document.cookie`/`localStorage` — satu XSS = token langsung curi |
| Cookie sesi tanpa atribut `Secure` | Berisiko terkirim lewat kanal non-TLS pada skenario downgrade/misroute |
| Cookie sesi tanpa `SameSite` eksplisit | Bergantung ke default browser, kurang predictable sebagai pertahanan CSRF |
| Data otorisasi (`role`, `permission`) disimpan di cookie/localStorage sisi-klien | Client-controlled — tidak boleh jadi dasar keputusan otorisasi server (lihat juga A01 BAC-vertical-privesc) |

## 3. Metodologi

```bash
# Cek atribut cookie dari response Set-Cookie
curl -sI https://target.tld/login | grep -i set-cookie

# Cek apakah token di-set via JavaScript (baca source/bundle, bukan dari Set-Cookie header)
grep -n "cookies.set\|document.cookie" bundle.js
```

## 4. Studi Kasus Nyata — `hr.prosus.com` Insecure Session Cookie (CONFIRMED, P4/Low)

| Aspek | Detail |
|---|---|
| **Fitur** | Modul `Auth.login()` — set cookie sesi setelah login berhasil |
| **Root cause** | Token JWT (plus `jwtId`, `role`, `email`, `name`) disimpan lewat **library `js-cookie` dari sisi JavaScript**, bukan `Set-Cookie` dari server. Cookie di-set hanya dengan atribut `path` dan `expires` — **tanpa `Secure`, tanpa `SameSite`**, dan karena di-set via JS **mustahil ber-`HttpOnly`** (otomatis terbaca `document.cookie`) |
| **Bukti** | Ditemukan dari **source map publik** (`main.00abe867.js.map`) yang sourcesContent-nya mengekspos kode asli modul `Auth.login()` — teknik recon murni dari artefak build yang tidak sengaja ter-deploy ke publik |
| **Temuan pendukung** | Response halaman **tidak menyertakan Content-Security-Policy**, sementara header lain (`X-Frame-Options`, HSTS, `X-Content-Type-Options`, `Referrer-Policy`) sudah ada — ketiadaan CSP memperlemah mitigasi kalau suatu saat ada XSS |
| **Dampak & kejujuran severity** | Tanpa `HttpOnly` berarti satu XSS di origin ini langsung = pencurian token sesi penuh (account takeover). **TAPI** peneliti secara jujur mencatat: **tidak ditemukan XSS** di permukaan unauth yang diuji — jadi rantai eksploitasi penuh **belum terbukti**, severity realistis tetap **Low/Informational** (hardening session management), bukan diklaim sebagai ATO yang sudah terjadi |
| **Pelajaran kunci** | (1) **Source map yang ter-deploy ke publik** adalah sumber recon bernilai tinggi untuk menemukan detail implementasi internal (lihat juga target `twilio-1console` di memory kita yang punya pola serupa). (2) Temuan "missing security attribute" yang **belum punya exploit chain lengkap** (di sini: belum ada XSS yang terbukti) tetap valid dilaporkan sebagai **hardening defense-in-depth**, tapi severity-nya harus dilaporkan jujur sebagai potensi/kondisional — bukan dibesar-besarkan jadi klaim ATO yang belum terbukti nyata (selaras AGENTS.md §4.6 poin 4, gate dampak). |

## 5. Remediasi

```javascript
// Patched — cookie di-set dari SERVER (Set-Cookie header), bukan JavaScript client-side
// Express.js:
res.cookie('jwtToken', token, {
  httpOnly: true,   // tidak terbaca document.cookie sama sekali
  secure: true,     // hanya terkirim lewat HTTPS
  sameSite: 'strict', // atau 'lax' kalau butuh cross-site navigation tertentu
  path: '/',
});
```

| Lapisan | Mitigasi |
|---|---|
| Aplikasi | Token sesi di-set via `Set-Cookie` dari server (bukan JS client-side) dengan `HttpOnly` + `Secure` + `SameSite` eksplisit |
| Otorisasi | `role`/`permission` TIDAK PERNAH jadi sumber kebenaran dari client — server selalu re-validasi dari database tiap request (lihat A01 §3.5) |
| Defense-in-depth | CSP diterapkan untuk membatasi dampak kalau suatu saat ada XSS — mengurangi severity "potential" dari kelemahan `HttpOnly` sekalipun |
| Build pipeline | Source map **tidak boleh** ikut terdeploy ke environment produksi publik — pisahkan build artifact untuk debugging internal dari yang di-serve ke browser pengguna |

---

# BAGIAN VI — Insufficient Randomness (Predictable Token/ID)

## 1. Mekanisme & Root Cause

**Kode rentan (token dari sumber predictable):**

```javascript
// VULNERABLE — Math.random() BUKAN cryptographically secure
function generateResetToken() {
  return Math.random().toString(36).substring(2); // predictable, bisa direplikasi
}

// VULNERABLE — token dari hash data yang attacker juga bisa tahu
function generateApiKey(userId) {
  return md5(`${userId}-${Date.now()}`); // timestamp bisa ditebak dalam rentang detik
}
```

`Math.random()` di JavaScript (dan API setara di bahasa lain seperti
`rand()` di PHP versi lama) adalah **pseudo-random generator biasa**,
didesain untuk kecepatan/simulasi, bukan untuk keamanan — seed dan
algoritmanya bisa direkonstruksi/ditebak dalam beberapa kasus.

## 2. Pemetaan Target

| Fitur | Kenapa Rawan |
|---|---|
| Token reset password (lihat juga A07 §Bagian II) | Kalau predictable, auth bypass tanpa akses email korban |
| Session ID | Predictable session ID = session hijacking tanpa butuh curi cookie sama sekali |
| API key yang di-generate otomatis | Predictable = attacker bisa generate API key valid milik user lain |
| Nomor invoice/order/referral code yang "terlihat random" tapi sebenarnya sequential/predictable | Kombinasi dengan BAC-IDOR (lihat A01) — ID resource predictable |

## 3. Metodologi

1. Request generate token/ID berulang kali dalam waktu singkat.
2. Analisis pola — apakah ada komponen timestamp yang bisa direkonstruksi?
3. Kalau berbasis `Math.random()`/PRNG lemah, kumpulkan cukup banyak
   sampel output untuk mencoba merekonstruksi state generator (teknik
   lanjutan, tools seperti `z3`-based PRNG predictor untuk kasus
   tertentu).

## 4. Remediasi

```javascript
// Patched — cryptographically secure random
const crypto = require('crypto');
function generateResetToken() {
  return crypto.randomBytes(32).toString('hex'); // CSPRNG, tidak predictable
}
```

| Lapisan | Mitigasi |
|---|---|
| Aplikasi | Selalu pakai CSPRNG (`crypto.randomBytes`, `secrets.token_urlsafe` di Python, `random_bytes()` di PHP) untuk apapun yang berfungsi sebagai token keamanan |
| Desain | Token sensitif tidak pernah diturunkan dari data yang attacker juga bisa tahu (user ID, timestamp, email) — harus independen & random murni |

---

## Referensi Internal

| Sumber | Fungsi |
|---|---|
| `AGENTS.md` §10 (`_playbooks/info-disclosure-transport.md`) | Playbook transport security (TLS) — eksekusi nyata |
| `_catatan-belajar/celah-kritis-dan-sinyal-arsitektur.md` §3 | JWT key confusion — weak-secret HS256 (kasus VOX Cinemas), root cause terkait langsung ke A02 (pilihan algoritma kriptografi) |
| `reports/hr.prosus.com-02-insecure-session-cookie.md` | Studi kasus §Bagian V — bukti lengkap |
| `_catatan-belajar/owasp-top10/A07-auth-failures.md` §Bagian II | Password reset token predictability — overlap dengan §Bagian VI dokumen ini |
