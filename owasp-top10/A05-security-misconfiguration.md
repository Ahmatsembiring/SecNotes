# A05:2021 — Security Misconfiguration

> Pembahasan tuntas gaya Senior Penetration Tester/Bug Bounty Hunter:
> root cause teknis, pemetaan fitur/endpoint, metodologi eksploitasi
> step-by-step + payload/bypass, studi kasus PoC, dan remediasi. Murni
> belajar — eksekusi nyata tetap ikut `AGENTS.md` (info-disclosure/
> transport security punya playbook §10, `_playbooks/info-disclosure-
> transport.md`).
>
> **Catatan kejujuran**: Bagian I dan II memakai **bukti nyata** dari
> target internal kita (MAF Share Rewards — WCF debug stack trace;
> newus.id — S3 bucket publik, otorisasi langsung dari owner). Bagian
> III-V memakai skenario **ilustratif** (`target.tld` fiktif) karena
> belum ada temuan confirmed di target internal untuk sub-kelas itu.

---

## 0. Taksonomi Sub-Kelas A05

A05 naik dari #6 (2017) ke #5 (2021) di OWASP Top 10 — kategori paling
"luas" setelah Injection, karena mencakup **semua kesalahan konfigurasi**
di level aplikasi, framework, server, maupun cloud infrastructure. Beda
dengan A03 (Injection, soal kode yang salah menangani input) atau A01
(soal logika otorisasi yang salah), A05 soal **pengaturan/setelan yang
seharusnya diubah sebelum produksi, tapi dibiarkan default/longgar**.

| Sub-kelas | Inti Masalah |
|---|---|
| **Debug mode / verbose error di produksi** | Informasi internal (stack trace, path, versi, query) bocor lewat pesan error |
| **Cloud storage misconfiguration** | Bucket S3/Blob Storage/GCS dengan permission publik yang tidak disengaja |
| **Unnecessary features enabled** | Endpoint admin/management/debug (Actuator, WSDL/metadata exchange, directory listing) yang seharusnya dimatikan di produksi tetap aktif |
| **Missing security headers / permissive CORS** | Header yang seharusnya membatasi (CSP, HSTS, X-Frame-Options) tidak ada; CORS terlalu longgar |
| **Default credentials / sample configs** | Password default service (database, admin panel) tidak pernah diganti, atau config contoh/tutorial masih dipakai di produksi |

---

# BAGIAN I — Debug Mode & Verbose Error di Produksi

## 1. Mekanisme & Root Cause

Framework/server punya mode "development" yang sengaja menampilkan
detail error selengkap mungkin (stack trace, nama file, baris kode,
query SQL yang gagal) untuk mempermudah developer debug. Masalah
terjadi kalau setting ini **tidak dimatikan saat deploy ke produksi**.

**Kode rentan (ASP.NET WCF — `web.config`):**

```xml
<!-- VULNERABLE — includeExceptionDetailInFaults aktif di produksi -->
<system.serviceModel>
  <behaviors>
    <serviceBehaviors>
      <behavior>
        <serviceDebug includeExceptionDetailInFaults="true" />
        <serviceMetadata httpGetEnabled="true" />
      </behavior>
    </serviceBehaviors>
  </behaviors>
</system.serviceModel>
```

Setting `includeExceptionDetailInFaults="true"` ini **direkomendasikan
Microsoft HANYA untuk environment development** — di produksi ini
mengirim stack trace .NET lengkap ke **siapa pun yang berhasil memicu
exception**, termasuk tanpa autentikasi.

**Kode rentan (Express.js — error handler default):**

```javascript
// VULNERABLE — tidak ada custom error handler, Express default expose stack trace
app.get('/api/data', (req, res) => {
  const result = processData(req.body); // kalau throw, Express kirim stack trace lengkap ke client
  res.json(result);
});
```

**Kode rentan (Django — `DEBUG = True` di produksi):**

```python
# settings.py — VULNERABLE kalau ini kebawa ke produksi
DEBUG = True
```

Django dengan `DEBUG=True` menampilkan halaman error lengkap berisi
**seluruh source code** sekitar baris yang error, environment variable,
dan konfigurasi settings lainnya ke browser siapa saja yang memicu
exception.

## 2. Pemetaan Target

| Fitur/Endpoint | Kenapa Rawan | Cara Memicu |
|---|---|---|
| Endpoint API yang menerima body/parameter kompleks | Kirim body kosong/malformed/null untuk memicu `NullReferenceException`/`undefined is not a function` | `{}`, `null`, field wajib dihilangkan |
| Endpoint SOAP/WCF legacy | Framework .NET Framework WCF historis sering deploy dengan debug setting dari template tutorial | Kirim request dengan parameter null ke operasi SOAP |
| Endpoint yang expose parsing/konversi data (JSON, XML, CSV) | Payload malformed memicu parser exception | JSON tidak valid, XML malformed, encoding aneh |
| Endpoint dengan validasi input lemah | Tipe data tidak sesuai ekspektasi (string di field numerik, array di field object) | Fuzzing tipe parameter |

### Indikator Recon

| Sinyal | Kenapa Jadi Indikator |
|---|---|
| Response 400/500 dengan body **berisi nama kelas/namespace internal** | Tanda detail exception tidak di-sanitize sebelum dikirim ke client |
| Response mengandung path file server (`C:\inetpub\wwwroot\...`, `/var/www/app/...`) | Stack trace penuh biasanya menyertakan path absolut |
| `?wsdl`/`?metadata` endpoint SOAP/WCF accessible publik | `serviceMetadata httpGetEnabled="true"` — bersebelahan dengan risiko `serviceDebug` aktif juga |
| Framework terdeteksi versi lama (`X-Powered-By`, `Server` header) | Versi lama kadang masih pakai konfigurasi template awal yang belum di-hardening |

## 3. Metodologi & Eksploitasi

**Deteksi — kirim payload yang sengaja memicu exception:**

```bash
# Body kosong — null reference klasik
curl -s -X POST https://target.tld/api/endpoint -H "Content-Type: application/json" -d "{}"

# Null eksplisit di field yang dipakai
curl -s -X POST https://target.tld/api/endpoint -d '{"objectField": null}'

# Tipe data salah
curl -s -X POST https://target.tld/api/endpoint -d '{"numberField": "not-a-number"}'

# Untuk WCF/SOAP — cek metadata exchange & WSDL publik
curl -s "https://target.tld/service.svc?wsdl"
curl -s "https://target.tld/service.svc?singleWsdl"
```

**Determinisme (wajib dibuktikan, bukan asumsi sekali tes):**

Kirim 2+ payload berbeda yang seharusnya memicu kondisi error yang sama
— kalau body response **identik** di kedua kasus, itu bukan artefak
sesi/kebetulan, melainkan behavior deterministik yang bisa direplikasi
siapa saja (ini standar pembuktian yang dipakai di studi kasus §4).

## 4. Studi Kasus Nyata — WCF Debug Stack Trace, MAF Share Rewards (CONFIRMED)

| Aspek | Detail |
|---|---|
| **Fitur** | Endpoint WCF `www.vtcprodapi.maf.ae/svc/svcHifi.svc` — operasi `SaveOCRReceipt`, `GetRejectedRecieptList` (scan resi untuk program loyalty) |
| **Root cause** | `serviceDebug includeExceptionDetailInFaults="true"` aktif di produksi — setting yang menurut dokumentasi resmi Microsoft hanya dimaksudkan untuk development |
| **Bukti 1 (stack trace penuh)** | `POST /svc/svcHifi.svc/GetRejectedRecieptList` dengan body `{}` → `400`, body mengandung stack trace .NET lengkap: `at RecieptScanning.svcHifi.GetRejectedRecieptList(...)`, `at System.ServiceModel.Dispatcher.SyncMethodInvoker.Invoke(...)`, dst |
| **Bukti 2 (exception message mentah di JSON)** | `POST /svc/svcHifi.svc/SaveOCRReceipt` dengan body `{}` → `200 OK` (semantik HTTP keliru — error dikembalikan sebagai 200), body: `{"ErrorDesc":"Object reference not set to an instance of an object.", ...}` |
| **Bukti determinisme** | Dua body berbeda (`{}` dan `{"ObjReceipt":null}`) menghasilkan body response **identik** — membuktikan ini bukan kebetulan sesi, tapi behavior yang bisa direproduksi siapa saja |
| **Bukti pendukung** | `GET /svc/svcHifi.svc?wsdl` publik tanpa auth — expose 3 nama operasi, namespace backend (`RecieptScanning`), dan skema field (`AccessToken`, `AppKey`, `TokenID`) yang mempermudah serangan lanjutan |
| **Dampak** | (1) Attacker tahu nama class/method/namespace internal → bisa menyusun serangan lanjutan yang presisi (fuzzing terarah ke parameter `AccessToken`/`WebTokenID` untuk kandidat IDOR/SQLi). (2) `serviceDebug` aktif adalah **indikator postur keamanan buruk** secara umum — ketemu bersamaan dengan `httpHelpPageEnabled` dan `metadataExchange` yang juga terbuka |
| **Severity realistis** | P4 (Low) secara VRT standar, tapi program ini **upgrade ke P3** ($150-200) — menunjukkan information disclosure yang "cuma" bocorkan metadata internal tetap punya nilai nyata kalau mempermudah serangan lanjutan yang presisi |
| **Pelajaran kunci** | Verbose error BUKAN "informational doang" — dampak sesungguhnya adalah **peningkatan permukaan serangan** (attacker tahu persis nama method/parameter untuk fuzzing terarah selanjutnya), bukan cuma "bocor info yang memalukan". Severity realistis-nya tetap rendah tapi non-zero, dan worth dilaporkan kalau program memang qualify kelas ini. |

## 5. Remediasi

```xml
<!-- Patched — matikan debug detail di produksi -->
<system.serviceModel>
  <behaviors>
    <serviceBehaviors>
      <behavior>
        <serviceDebug includeExceptionDetailInFaults="false" />
        <serviceMetadata httpGetEnabled="false" />
      </behavior>
    </serviceBehaviors>
  </behaviors>
</system.serviceModel>
```

```javascript
// Patched — custom error handler, generic message ke client, detail cuma di log server
app.use((err, req, res, next) => {
  logger.error(err.stack); // log lengkap internal, TIDAK dikirim ke client
  res.status(500).json({ error: 'Internal server error' }); // generic ke client
});
```

| Lapisan | Mitigasi |
|---|---|
| Aplikasi | Custom error handler generic untuk semua response ke client; detail lengkap cuma masuk log server internal |
| Deployment/CI-CD | Checklist eksplisit "debug mode OFF" sebagai gate sebelum deploy produksi, idealnya otomatis di pipeline (env-specific config, bukan manual) |
| Monitoring | Alert kalau environment variable/config `DEBUG`/`includeExceptionDetailInFaults` ter-set `true` di environment yang ditag "production" |

---

# BAGIAN II — Cloud Storage Misconfiguration

## 1. Mekanisme & Root Cause

Terjadi ketika bucket storage (AWS S3, Google Cloud Storage, Azure Blob)
diberi permission akses publik (`AllUsers`/`AllAuthenticatedUsers` di
GCP/AWS ACL, atau bucket policy yang terlalu longgar) — baik karena
default yang tidak diubah, kesalahan konfigurasi saat setup, atau
kebiasaan "biar gampang akses dari banyak service" tanpa mikirkan siapa
lagi yang bisa akses.

**Konfigurasi rentan (AWS S3 bucket policy):**

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::company-backups/*"
  }]
}
```

`"Principal": "*"` berarti **siapa pun di internet**, tanpa kredensial
AWS apa pun, bisa `GetObject` — termasuk mendaftar isi bucket kalau ACL
list juga terbuka.

## 2. Pemetaan Target

| Sumber Bucket Name | Cara Menemukan |
|---|---|
| Bundle JS/mobile app yang reference URL S3 langsung | Grep pola `.s3.amazonaws.com`, `.s3-ap-southeast-2.amazonaws.com`, `storage.googleapis.com` di bundle |
| Subdomain/CNAME yang resolve ke storage provider | `dig`/`host` subdomain yang namanya menyiratkan storage (`cdn-`, `assets-`, `backup-`, `static-`) |
| URL file yang dibagikan aplikasi (invoice PDF, avatar, export) | Lihat domain host file itu — kalau langsung ke `*.s3.amazonaws.com` tanpa proxy, cek permission bucket root-nya |
| Dorking/tooling bucket enumeration | `grayhatwarfare.com` (database bucket publik terindeks), `s3scanner`, brute-force nama bucket berdasarkan nama perusahaan/produk |

## 3. Metodologi & Eksploitasi

```bash
# Cek listing bucket publik (kalau ACL list terbuka)
curl -s "https://company-backups.s3.amazonaws.com/" | head -50

# Kalau listing diblok tapi object individual masih bisa diakses langsung (tahu nama file)
curl -s -o backup.sql.gz "https://company-backups.s3.amazonaws.com/backup/db-2026-01-01.sql.gz"

# Tool otomatis untuk enumerasi bucket dari nama perusahaan
python3 s3scanner.py --bucket-file candidate-names.txt
```

**Batas etis (sangat penting)**: begitu terbukti bucket bisa di-list dan
berisi data sensitif (database dump, PII), **berhenti di tahap
pembuktian minimal** — download 1-2 file sample secukupnya untuk
verifikasi isi, jangan download seluruh isi bucket, jangan sebarkan
isinya, dan laporkan segera (ini persis yang dilakukan di studi kasus
§4).

## 4. Studi Kasus Nyata — Public S3 Bucket, newus.id (CONFIRMED CRITICAL)

| Aspek | Detail |
|---|---|
| **Fitur/Arsitektur** | `newus-bucket.s3.ap-southeast-2.amazonaws.com` — storage bersama yang dipakai hampir semua aplikasi di platform Newus (shared boilerplate backend) |
| **Root cause** | Permission bucket diberikan ke grup `AllUsers` — siapa pun di internet, tanpa kredensial, bisa **list** seluruh isi bucket dan **download** apa pun di dalamnya |
| **Skala dampak** | Folder `backup/` berisi **6.300 file dump database MySQL** (`.sql.gz`) dari **31 aplikasi berbeda** yang berjalan di platform ini — termasuk sistem milik instansi pemerintah |
| **Severity** | **Critical** — bukan "satu aplikasi bocor", tapi **satu kesalahan konfigurasi storage = seluruh database produksi dari 31 aplikasi berbeda** ter-expose sekaligus. Ini contoh paling jelas kenapa *shared infrastructure misconfiguration* punya blast radius jauh lebih besar dari bug di satu aplikasi |
| **Konteks arsitektur lain yang justru BAIK** (penting untuk pembelajaran kontras) | Aplikasi inti Newus sendiri ternyata cukup solid: API pakai autentikasi token, validasi input dengan Zod, dan ORM Prisma yang membuat SQL Injection manual tidak berhasil saat diuji. **Satu kesalahan konfigurasi storage ini sendirian mengalahkan semua hardening aplikasi yang sudah benar** |
| **Temuan sekunder di target yang sama** | Pesan error yang membocorkan struktur query internal Prisma (Low), CORS `Access-Control-Allow-Origin: *` digabung `Allow-Credentials: true` (misconfiguration CORS, dibahas di §Bagian IV), endpoint root expose `buildInfo` (git commit/branch) |
| **Pelajaran kunci** | (1) **Hardening di level kode aplikasi tidak menyelamatkan dari kesalahan konfigurasi di level infrastruktur** — keduanya harus benar, salah satu saja tetap jadi celah fatal. (2) **Shared storage/infrastructure** (satu bucket dipakai banyak aplikasi) menggandakan blast radius satu kesalahan konfigurasi — temuan security misconfiguration di komponen shared selalu layak dicek dampaknya ke SEMUA konsumer, bukan cuma aplikasi yang sedang diuji. |

## 5. Remediasi

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Deny",
    "Principal": "*",
    "Action": "s3:*",
    "Resource": "arn:aws:s3:::company-backups/*",
    "Condition": {
      "StringNotEquals": { "aws:PrincipalAccount": "<account-id-internal>" }
    }
  }]
}
```

| Lapisan | Mitigasi |
|---|---|
| Cloud config | **AWS S3 Block Public Access** diaktifkan di level account (bukan cuma per-bucket) sebagai default-deny; bucket yang memang butuh akses publik (CDN asset) dipisah eksplisit dari bucket data sensitif |
| Arsitektur | Backup/dump database **tidak pernah** masuk bucket yang sama dengan asset publik (avatar, file upload user) — pisahkan bucket berdasarkan sensitivitas data, bukan berdasarkan kemudahan setup |
| Audit berkala | Scan permission semua bucket secara rutin (`aws s3api get-bucket-acl`, `aws s3api get-bucket-policy` untuk semua bucket di account) — ini jenis kesalahan yang "sunyi" (tidak muncul di log error apapun) sampai ditemukan orang luar |
| Encryption at rest + least privilege IAM | Bahkan kalau bucket permission benar, backup sensitif tetap dienkripsi, dan akses IAM role dibatasi minimal (bukan semua service account punya akses penuh ke semua bucket) |

---

# BAGIAN III — Unnecessary Features & Endpoints Enabled

## 1. Mekanisme & Root Cause

Framework/platform modern (Spring Boot, Django, Laravel) menyediakan
fitur management/debug yang berguna saat development tapi **berbahaya
kalau ikut ter-deploy ke produksi tanpa dibatasi akses**.

**Contoh konfigurasi rentan (Spring Boot Actuator tanpa pembatasan):**

```yaml
# application.yml — VULNERABLE, semua endpoint actuator terbuka publik
management:
  endpoints:
    web:
      exposure:
        include: "*"   # env, heapdump, beans, mappings — SEMUA accessible tanpa auth
```

`GET /actuator/env` bisa expose environment variable (termasuk secret
database/API key kalau disimpan sebagai env var tanpa masking).
`GET /actuator/heapdump` bisa expose **seluruh memory dump aplikasi**
(termasuk session token, password yang sempat ada di memory).

## 2. Pemetaan Target

| Endpoint/Fitur | Framework/Teknologi | Risiko |
|---|---|---|
| `/actuator/*` (`env`, `heapdump`, `mappings`, `beans`) | Spring Boot | Leak config/secret, memory dump, daftar lengkap endpoint internal |
| `/debug`, `/__debug__`, Django Debug Toolbar | Django | Source code, SQL query yang dijalankan, environment |
| `/.git/`, `/.env`, `/.svn/` accessible | Deployment yang copy folder project langsung ke web root | Source code lengkap, credential di `.env` |
| `/swagger-ui.html`, `/api-docs`, `/graphql` dengan introspection | API modern | Mapping lengkap endpoint/schema internal, kadang endpoint admin ikut terdaftar |
| Directory listing aktif (`Options Indexes` di Apache) | Web server misconfigured | Daftar seluruh file di direktori, termasuk backup/config yang sengaja/tidak sengaja ditaruh di web root |

## 3. Metodologi & Eksploitasi

```bash
# Scan endpoint management/debug umum
for path in actuator/env actuator/heapdump .env .git/config swagger-ui.html api-docs graphql; do
  echo "=== $path ==="
  curl -s -o /dev/null -w "%{http_code}\n" "https://target.tld/$path"
done

# Kalau .git/ accessible — bisa diunduh seluruh history repo
git-dumper https://target.tld/.git/ ./dumped-repo

# GraphQL introspection
curl -s -X POST https://target.tld/graphql -H "Content-Type: application/json" \
  -d '{"query":"{__schema{types{name}}}"}'
```

## 4. Studi Kasus (Ilustratif)

```http
GET /actuator/env HTTP/1.1
Host: target.tld

HTTP/1.1 200 OK
{
  "propertySources": [{
    "name": "applicationConfig",
    "properties": {
      "spring.datasource.password": {"value": "Pr0dDbP@ss2024!"},
      "aws.secret.key": {"value": "wJalrXUtnFEMI/K7MDENG/..."}
    }
  }]
}
```

Credential database produksi dan AWS secret key bocor lewat endpoint
management yang "cuma buat monitoring" — chaining langsung ke akses
database penuh atau AWS API penuh.

## 5. Remediasi

```yaml
# Patched — restrict actuator ke internal network + endpoint minimal
management:
  endpoints:
    web:
      exposure:
        include: "health,info"   # BUKAN "*"
  endpoint:
    health:
      show-details: never
server:
  address: 127.0.0.1   # actuator cuma bind ke localhost, diakses lewat internal proxy/VPN
```

| Lapisan | Mitigasi |
|---|---|
| Aplikasi | Expose endpoint management seminimal mungkin (`health`, `info` saja), tidak pernah `"*"` di produksi |
| Network | Endpoint management/debug hanya bind ke interface internal atau dibatasi IP allowlist (VPN/bastion), tidak pernah exposed langsung ke internet publik |
| Deployment | `.git/`, `.env` tidak pernah ikut masuk ke web root — pisahkan folder deployment dari folder source control |

---

# BAGIAN IV — Missing Security Headers & Permissive CORS

## 1. Mekanisme & Root Cause

**Konfigurasi rentan (Express.js — CORS wildcard + credentials):**

```javascript
// VULNERABLE — kombinasi paling berbahaya: wildcard origin + credentials true
app.use(cors({
  origin: '*',
  credentials: true  // browser modern sebenarnya MENOLAK kombinasi ini,
                      // tapi beberapa implementasi custom tetap meloloskan via reflect origin
}));

// Varian yang benar-benar exploitable — reflect origin apapun
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin); // VULNERABLE — reflect origin apa saja
  res.header('Access-Control-Allow-Credentials', 'true');
  next();
});
```

Varian kedua ini **benar-benar exploitable** — server membaca header
`Origin` dari request dan me-reflect-nya balik apa adanya ke
`Access-Control-Allow-Origin`, dikombinasikan dengan
`Allow-Credentials: true`. Browser korban yang sudah login (punya
cookie session valid) bisa dipaksa situs attacker melakukan request
cross-origin **dengan cookie korban ikut terkirim**, dan attacker bisa
baca response-nya.

## 2. Pemetaan Target

| Header yang Hilang/Salah | Dampak |
|---|---|
| `Access-Control-Allow-Origin` reflect semua origin + `Allow-Credentials: true` | Cross-origin data theft dengan session korban |
| `X-Frame-Options` / CSP `frame-ancestors` tidak ada | Clickjacking |
| `Strict-Transport-Security` (HSTS) tidak ada | Downgrade ke HTTP, MITM lebih mudah |
| `Content-Security-Policy` tidak ada | XSS yang berhasil dieksekusi tidak punya lapisan pertahanan tambahan |
| `X-Content-Type-Options: nosniff` tidak ada | Browser bisa MIME-sniff response jadi tipe berbeda dari yang di-set server, kadang dieksploitasi untuk XSS |

## 3. Metodologi

```bash
# Cek header security yang ada
curl -sI https://target.tld/ | grep -iE "x-frame|content-security|strict-transport|x-content-type"

# Uji CORS reflect-origin
curl -s -H "Origin: https://evil-attacker.com" -I https://target.tld/api/profile | grep -i "access-control"
```

## 4. Studi Kasus (Berdasar sinyal nyata — newus.id, temuan sekunder)

Dari target newus.id (§Bagian II), ditemukan juga header
`Access-Control-Allow-Origin: *` digabung `Access-Control-Allow-
Credentials: true` di API backend — kombinasi yang secara spesifikasi
browser modern **seharusnya ditolak** (browser akan menolak mengirim
credentials ke wildcard origin), tapi tetap dicatat sebagai saran
hardening karena kombinasi ini menandakan kesalahan konfigurasi yang
**bisa jadi full exploitable** kalau implementasinya ternyata
me-reflect origin secara dinamis alih-alih literal `*` (perlu verifikasi
lanjut variant mana yang sesungguhnya terjadi).

## 5. Remediasi

```javascript
// Patched — whitelist origin eksplisit, tidak reflect sembarang origin
const ALLOWED_ORIGINS = ['https://app.target.tld', 'https://admin.target.tld'];
app.use(cors({
  origin: (origin, callback) => {
    if (ALLOWED_ORIGINS.includes(origin)) callback(null, true);
    else callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
```

```
# Security headers minimal yang wajib ada
Content-Security-Policy: default-src 'self'
X-Frame-Options: DENY
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
```

---

# BAGIAN V — Default Credentials & Sample Config di Produksi

## 1. Mekanisme & Root Cause

Service (database, message queue, admin panel framework) dengan
password default bawaan vendor yang tidak pernah diganti, atau config
contoh dari dokumentasi/tutorial yang tertinggal di produksi.

```
Redis tanpa password (default: tanpa auth sama sekali)
MongoDB default bind 0.0.0.0 tanpa auth (versi lama)
Admin panel framework dengan kredensial default (admin/admin, admin/password)
Config "sample"/"tutorial" dari dokumentasi vendor yang dipakai langsung di produksi
  (lihat juga kasus Apigee HS256 sample secret di dokumen JWT kita)
```

## 2-5. Ringkas

| Bagian | Isi Ringkas |
|---|---|
| Pemetaan target | Service management port yang exposed (Redis `6379`, MongoDB `27017`, Elasticsearch `9200`) tanpa auth; admin panel CMS/framework dengan URL path default (`/admin`, `/wp-admin`) |
| Metodologi | `nmap` untuk enumerasi port terbuka + cek auth; coba kredensial default umum sesuai vendor (jangan brute-force masif tanpa otorisasi — cek RoE) |
| Studi kasus terkait (lihat dokumen lain) | Apigee `VerifyJWT` policy pakai HS256 secret dari sample dokumentasi tutorial publik — dibahas detail di `A07-auth-failures.md` §Bagian IV (konsep root cause-nya sama: config contoh yang tidak pernah diganti sebelum produksi) |
| Remediasi | Ganti SEMUA password default saat setup pertama (wajibkan di installer/onboarding, jangan opsional); service management port tidak exposed ke internet publik, hanya internal network |

---

## Referensi Internal

| Sumber | Fungsi |
|---|---|
| `AGENTS.md` §10 (`_playbooks/info-disclosure-transport.md`) | Playbook LFI/backup-config-exposure/transport security — eksekusi nyata |
| `reports/vtcprodapi.maf.ae-01-wcf-debug-stacktrace-exposure.md` | Studi kasus §Bagian I — bukti lengkap |
| `reports/newus.id/LAPORAN-FINAL-newus.id.md`, `newus-id/TRACKING-MATRIX.md` | Studi kasus §Bagian II — bukti lengkap S3 public bucket |
| `_catatan-belajar/owasp-top10/A07-auth-failures.md` §Bagian IV | Kasus terkait — Apigee sample HS256 secret (root cause sama: config contoh di produksi) |
