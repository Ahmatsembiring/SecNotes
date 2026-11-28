# Catatan Belajar: Celah Kritis & Sinyal Arsitektur

> Dokumen pembelajaran pribadi — bukan playbook eksekusi, bukan bagian dari
> workflow wajib `AGENTS.md`. Tujuannya: bangun pemahaman konsep secara
> mendalam sebelum turun ke testing. Dikompilasi & diperluas dari sesi
> diskusi 2026-11-27. Semua tabel di bawah murni referensi belajar — tidak
> ada eksekusi/testing yang dilakukan dari dokumen ini.

---

## 1. Ranking Bahaya Kelas Kerentanan

Prinsip dasar: "bahaya" bukan cuma soal CVSS score di atas kertas, tapi
**seberapa langsung** dampaknya ke kontrol sistem/data, dan **seberapa
luas** blast radius-nya (satu akun vs seluruh tenant vs seluruh server).

| Tingkat | Nama Kelas | CWE Terkait | Blast Radius Tipikal | Kenapa Masuk Tingkat Ini |
|---|---|---|---|---|
| **1 — Game Over** | SSTI (Server-Side Template Injection) | CWE-1336 | 1 server → bisa pivot | Input user dirender langsung oleh template engine (Jinja2, Freemarker, Twig) → attacker bisa panggil fungsi native bahasa pemrograman di balik template → eksekusi kode. |
| **1 — Game Over** | Deserialization (Java/PHP/.NET) | CWE-502 | 1 server → bisa pivot | Aplikasi deserialize objek dari data attacker (`ObjectInputStream`, `unserialize()`, `BinaryFormatter`). Kalau ada library vulnerable di classpath/dependency (commons-collections, dll), gadget chain siap pakai → RCE tanpa perlu nulis exploit dari nol. |
| **1 — Game Over** | RCE via File Processing | CWE-94 | 1 server → bisa pivot | Convert dokumen/resize gambar/generate PDF yang panggil library vulnerable (ImageMagick, ffmpeg, Ghostscript) atau shell command di baliknya, dieksploitasi lewat file yang sengaja di-craft. |
| **1 — Game Over** | Command Injection | CWE-78 | 1 server → bisa pivot | Input user masuk ke shell command tanpa sanitasi (`os.system()`, `exec()`, backtick shell di PHP). |
| **2 — Pintu Masuk Besar** | SSRF | CWE-918 | Internal network + cloud account | Server dipaksa request ke tempat yang seharusnya tidak bisa diakses dari luar — lihat §4 untuk detail varian. |
| **2 — Pintu Masuk Besar** | SQL Injection | CWE-89 | Seluruh database | Dump seluruh tabel (semua user, semua password hash), kadang eskalasi ke RCE lewat fitur DBMS (`xp_cmdshell`, `INTO OUTFILE`). |
| **2 — Pintu Masuk Besar** | Auth-bypass → hidden/legacy endpoint SQLi | CWE-287 + CWE-89 | Seluruh database | Bypass middleware auth (manipulasi path/header) untuk sampai ke endpoint lama yang vulnerable dan lolos dari hardening ulang. |
| **3 — Volume Tinggi (BAC)** | BOLA/IDOR | CWE-639 | 1 user lain per request | Ganti ID di request → akses data/resource user lain. |
| **3 — Volume Tinggi (BAC)** | Vertical Privilege Escalation | CWE-269 | 1 akun → jadi admin | User biasa dapat kapabilitas admin (ubah klaim role di token, atau panggil fungsi admin yang authz-nya bolong). |
| **3 — Volume Tinggi (BAC)** | Multitenant Isolation Failure | CWE-284 | **Seluruh tenant/pelanggan platform** | Lihat §2 — kelas BAC dengan blast radius terbesar. |
| **3 — Volume Tinggi (BAC)** | Workflow Authz Bypass | CWE-840 | Transaksi bisnis spesifik | Skip step approval/disbursement → dampak finansial langsung. |
| **4 — Diremehkan tapi Fatal** | JWT Key Confusion / Signature Bypass | CWE-347 | Seluruh sistem auth | Lihat §3 — forge identitas siapa saja termasuk admin. |
| **4 — Diremehkan tapi Fatal** | Race Condition / TOCTOU | CWE-362 | Transaksi finansial spesifik | Kirim request paralel pada window waktu validasi-vs-eksekusi → bypass limit kuota/saldo. |
| **4 — Diremehkan tapi Fatal** | Mass Assignment → Auth | CWE-915 | 1 akun → jadi admin/tenant lain | Field `role`/`isAdmin`/`tenantId` diselipkan di body request yang tidak ada di form resmi tapi tetap diproses server. |

### Pola yang membuat sesuatu "berbahaya" secara nyata

| Faktor | Pertanyaan Kunci | Konsekuensi kalau "Ya" |
|---|---|---|
| **Dampak pihak ketiga** | Apakah korbannya user/tenant lain, atau cuma akun saya sendiri? | Self-only → bukan temuan valid untuk dilaporkan (lihat AGENTS.md §4.6 poin 4). |
| **Chainability** | Bisa dirantai dengan temuan lain jadi dampak lebih besar? | Satu bug informational + satu bug authz lemah = full account takeover. Contoh ekstrem: writeup CRTA (SSRF kecil → DCSync → domain admin). |
| **Scope/blast radius** | Satu eksploitasi berdampak ke berapa korban sekaligus? | SSRF-ke-metadata atau BAC-multitenant = ribuan korban dari 1 bug; BOLA individual = 1 korban per request. |

---

## 2. BAC-Multitenant-Isolation — Pendalaman

### Perbandingan dengan BOLA biasa

| Aspek | BOLA/IDOR biasa | BAC-Multitenant-Isolation |
|---|---|---|
| Level kegagalan | Object (1 resource spesifik) | Organisasi/tenant (semua resource milik tenant itu) |
| Butuh akun apa untuk bukti | 2 user, boleh 1 tenant sama | **2 tenant independen** (bukan cuma 2 user) |
| Blast radius | 1 korban per ID yang diganti | Seluruh data satu perusahaan/pelanggan |
| Severity tipikal program bounty | Medium-High | **High-Critical** (karena data breach skala tenant) |

### Mekanisme Tenant Isolation & Cara Masing-Masing Bobol

| # | Mekanisme | Root Cause Kegagalan | Contoh Konkret | Red Flag yang Dicari |
|---|---|---|---|---|
| 1 | **Tenant ID eksplisit di request** (body/query/header) | Server percaya tenant ID dari client tanpa re-validasi terhadap session | `GET /api/invoices?tenantId=100` (akun A) diganti jadi `tenantId=101` tapi pakai session A | Tenant ID tersimpan di `localStorage`/JS state front-end, bukan di-derive server-side dari token |
| 2 | **Tenant tersirat dari subdomain** | Backend pusat resolve tenant dari `Host` header request, bukan dari identity di token | Token dari `acme.target.com` dipakai ke `globex.target.com` (ganti Host header) | Arsitektur "satu backend API, banyak subdomain tenant" |
| 3a | **JWT claim tenant tidak di-re-verify** | Klaim `tenantId` di token dipercaya penuh tanpa query ulang ke DB | Forge token (lihat §3) dengan klaim `tenantId` diubah | JWT custom/self-signed, atau RS256+JWKS publik |
| 3b | **Endpoint "switch organization" tanpa validasi membership** | Server issue token baru berdasarkan `orgId` di body tanpa cek user benar anggota org itu | `POST /api/switch-organization {"orgId": "<tenant korban>"}` → token baru valid untuk tenant korban | Fitur multi-workspace/multi-org di satu akun |
| 4 | **Resource ID global tanpa scope tenant** | Server cek ownership individual (`userId`) tapi tidak pernah cek tenant dari object = tenant dari session | ID numerik sequential, enumerasi lintas tenant | ID predictable + tidak ada ownership check sama sekali (bukan cuma lemah, tapi benar-benar absen) |

### Entry Point "Fitur Sekunder" yang Sering Terlewat

| Fitur | Kelas BAC | Kenapa Authz-nya Sering Lebih Lemah |
|---|---|---|
| Feature flag / entitlement API (`/api/features?orgId=X`) | BFLA (flag leak) | Dianggap tim dev "bukan security-sensitive", cuma buat gating UI |
| WebSocket channel subscription (Pusher/Ably/Socket.io) | Multitenant-isolation (ongoing leak) | Server validasi JWT saat **connect**, tapi tidak validasi channel spesifik yang di-subscribe — bisa jadi **live data stream** tenant lain, bukan snapshot sekali |
| SCIM / directory-sync (enterprise SSO provisioning) | Multitenant-isolation | Jarang dites researcher lain karena butuh akun enterprise tier |
| Export/report job async (`/exports/{jobId}/download`) | IDOR lintas tenant | Authz dicek benar saat *create* job, tapi endpoint *download* lupa re-cek tenant; job ID sering predictable |

### Teknik Pembuktian (Diferensial, Wajib 2 Tenant)

| Langkah | Tindakan | Kriteria Naik Status |
|---|---|---|
| 1 | Siapkan akun A (Tenant 1) + akun B (Tenant 2), independen sejak awal | — |
| 2 | Ambil 1 resource ID valid milik Tenant 1 | — |
| 3 | Dari sesi akun B, replay ke semua jalur tenant identifier (header, body, query, subdomain, path) | — |
| 4 | Bandingkan response **byte-per-byte**, bukan cuma status code | 403/404 konsisten = aman; 200 data penuh = `confirmed`; 200 sebagian field redacted = `suspicious` |
| 5 | Verifikasi identitas eksplisit — panggil `/me` dengan token B dulu | Baru klaim "ini benar akun/tenant B" setelah bukti identitas ini ada |

---

## 3. JWT Key Confusion — Teknik Eksploitasi

### Konsep Dasar

Server membaca field `alg` dari **header token itu sendiri** untuk
menentukan algoritma verifikasi. Kalau implementasi tidak memaksa
algoritma yang boleh dipakai (whitelist ketat), attacker yang forge
token sendiri bisa ikut menentukan algoritma apa yang dipakai server
untuk memverifikasi tokennya.

### Tabel Varian Serangan

| Varian | Prasyarat | Mekanisme | Command `jwt_tool` | Indikator Vulnerable |
|---|---|---|---|---|
| **`alg: none`** | Library server tidak reject `alg=none` | Header diubah ke `none`/`None`/`NONE`, signature dikosongkan | `jwt_tool.py <token> -X a` | Token tanpa signature valid diterima (200, bukan 401) |
| **RS256 → HS256 key confusion** | Server pakai RS256 **dan** mendukung HS256; public key RS256 exposed (`jwks.json`, cert TLS, bundle app) | Sign token baru dengan `alg: HS256`, pakai **public key RS256** sebagai HMAC secret | `jwt_tool.py <token> -X k -pk public_key.pem` | Token forged diterima walau secret-nya "cuma" public key yang memang publik |
| **`jwk` header injection** | Server membaca public key dari header `jwk` token itu sendiri | Attacker generate keypair sendiri, taruh public key-nya di header `jwk`, sign dengan private key miliknya | manual / `jwt_tool.py -X i` | Server tidak reject custom `jwk` di header, langsung pakai untuk verify |
| **`jku` header injection** | Server fetch JWKS dari URL yang ditulis di header `jku` tanpa whitelist domain | Attacker host `jwks.json` sendiri, arahkan `jku` ke situ | `jwt_tool.py <token> -X i -ju https://attacker.com/jwks.json` | Server melakukan outbound fetch ke domain attacker (bisa dikonfirmasi via OOB/interactsh) |
| **`x5u` header injection** | Sama seperti `jku`, tapi lewat X.509 cert chain URL | Sama seperti `jku`, bedanya format cert | manual | Sama seperti `jku` |
| **`kid` path traversal** | Server pakai nilai `kid` sebagai path file key di filesystem | `kid` diisi `../../../../dev/null` atau file lain yang isinya predictable (jadi HMAC secret) | manual | Server menerima token dengan `kid` tidak standar tanpa validasi path |

### Checklist Deteksi Sebelum Eksploitasi

| Langkah | Tujuan | Tool |
|---|---|---|
| Decode header+payload token | Lihat `alg`, `kid`, klaim apa saja yang ada | `jwt_tool.py <token> -d`, jwt.io |
| Cek `/.well-known/jwks.json` publik | Prasyarat untuk varian RS256→HS256 | `curl`/browser |
| Baca bundle JS/mobile app (§4.1.3 AGENTS.md) | Cari logic validasi JWT, endpoint debug/test auth | grep pola `jwt`, `verify`, `alg` di bundle |
| Scan otomatis cepat (bukan bukti final) | Screening semua varian sekaligus | `jwt_tool.py <token> -M at` |
| Replikasi manual lewat request real | Pembuktian sesuai AGENTS.md §4.6.1 poin 5 — jangan percaya verdict tool mentah | curl/Burp Repeater |

### Kaitan ke Kelas BAC

| JWT Claim yang Diforge | Kelas BAC yang Jadi Mungkin |
|---|---|
| `role: admin` / `isAdmin: true` | BAC-vertical-privesc |
| `tenantId: <tenant korban>` | BAC-multitenant-isolation (persis skenario "switch-organization" di §2) |
| `sub: <user id korban>` | BAC-horizontal-privesc / full account takeover |

**Kombinasi target paling bernilai**: auth JWT + `jwks.json` publik +
aplikasi multi-tenant/multi-role — satu kerentanan JWT key confusion
bisa chain ke dua kelas BAC sekaligus.

---

## 4. SSRF — Pendalaman Varian & Teknik Bypass

(Materi tambahan, melengkapi ringkasan di §1 — relevan karena SSRF adalah
pola yang paling sering jadi "jembatan" ke kelas lain.)

| Varian Target SSRF | Payload Contoh | Dampak | Catatan |
|---|---|---|---|
| Internal network scan | `url=http://10.0.0.1:8080/` | Discovery service internal non-exposed | Bisa dipakai buat port-scan internal lewat response time/status code |
| Cloud metadata (AWS) | `url=http://169.254.169.254/latest/meta-data/iam/security-credentials/` | Curi temporary IAM credential | IMDSv1 rawan; IMDSv2 butuh token PUT dulu (mitigasi) |
| Cloud metadata (GCP) | `url=http://169.254.169.254/computeMetadata/v1/` + header `Metadata-Flavor: Google` | Curi service account token | Header wajib ini kadang jadi filter bypass test tersendiri |
| File lokal via container escape | `url=file:///hostfs/etc/passwd` | Baca file host dari dalam container | Prefix `/hostfs/` spesifik kalau container mount filesystem host (lihat writeup CRTA) |
| Bypass filter blacklist IP | `http://0177.0.0.1/`, `http://2130706433/` (decimal), `http://[::ffff:127.0.0.1]/` | Lolos filter string `127.0.0.1`/`localhost` | Berbagai representasi alternatif alamat IP |
| Bypass via DNS rebinding / open redirect di domain sendiri | `url=https://trusted-domain.com/redirect?to=http://169.254.169.254/` | Lolos filter whitelist domain | Kalau target punya open-redirect di domain yang di-whitelist filter SSRF |

---

## 5. Peta Teknologi/Arsitektur → Kelas Kerentanan

Tujuan tabel di bawah: begitu ketemu sinyal teknologi tertentu saat
recon/triase target, langsung tahu kelas mana yang worth digali, plus
cara cepat konfirmasi sinyalnya.

### 5.1 Container / Cloud-Native

| Sinyal | Kelas | Kenapa | Cara Cepat Konfirmasi Sinyal |
|---|---|---|---|
| Fitur fetch URL (webhook, image-from-url, link-preview, PDF-from-URL) | SSRF | Container sering mount `/hostfs` atau akses cloud metadata — 1 SSRF bisa escalate jadi curi credential cloud | Coba `url=http://169.254.169.254/` dulu, baru `file://` |
| App di cloud (AWS/GCP/Azure) + ada SSRF | SSRF → cloud metadata → credential theft | IMDSv1 (tanpa token wajib) masih banyak dipakai | Header response (`Server`, cert) sering bocorkan provider cloud |
| Reverse proxy (nginx/Traefik/Envoy) + app beda parsing HTTP | Request smuggling | Lapisan proxy↔app beda interpretasi `Content-Length`/`Transfer-Encoding` | `smuggler.py` (tool lokal kita) untuk screening awal |

### 5.2 Aplikasi Legacy / Self-Hosted

| Sinyal | Kelas | Kenapa | Cara Cepat Konfirmasi Sinyal |
|---|---|---|---|
| Versi lama di footer/header/error page | RCE via known CVE / deserialization | Cocokkan ke database CVE sebelum deep-dive | Grep versi exact di NVD/exploit-db |
| Endpoint legacy (`.asmx`, `.ashx`, `.svc`, SOAP) hidup di samping API modern | Auth-bypass → hidden endpoint SQLi | Endpoint lama ketinggalan dihardening, dianggap "sudah mati" | `ffuf`/`gobuster` dengan wordlist legacy-extension |
| Arsitektur plugin dipercaya penuh oleh host app (Jira/Confluence add-on) | RCE / privesc lewat app context | Plugin API sering dapat akses penuh tanpa sandbox, kompetisi peneliti rendah | Decompile plugin (jadx/apktool setara untuk JAR), cek permission scope di manifest |
| Fitur deserialize object (`ObjectInputStream`, `unserialize()`, `BinaryFormatter`) | Deserialization RCE | Gadget chain siap pakai (`ysoserial`/`phpggc`) kalau library vulnerable ada di classpath | Cek dependency version vs gadget chain yang didukung tool |

### 5.3 Fitur File Processing

| Sinyal | Kelas | Kenapa | Cara Cepat Konfirmasi Sinyal |
|---|---|---|---|
| Convert dokumen/generate PDF/resize gambar | RCE | ImageMagick ("ImageTragick"), ffmpeg, LibreOffice/unoconv, Ghostscript — semua pernah CVE RCE lewat file crafted | Lihat library terekspos di error message/metadata hasil file |
| Archive extraction (zip/tar) tanpa validasi path | Path traversal → RCE/overwrite ("Zip Slip") | Nama file di archive bisa `../../etc/cron.d/x` | Upload zip dengan entry nama path traversal, lihat efek |
| PDF/report generation pakai template engine | SSTI → RCE | Data user masuk template sebelum render (wkhtmltopdf, Puppeteer-based) | Masukkan payload template (`{{7*7}}`) di field yang nanti masuk PDF |

### 5.4 API Gateway / Auth Layer

| Sinyal | Kelas | Kenapa | Cara Cepat Konfirmasi Sinyal |
|---|---|---|---|
| JWT dipakai | JWT key confusion / weak-secret | Lihat §3 untuk detail lengkap | Decode `alg` di header token |
| Gateway & backend proses path berbeda | Auth-bypass (path/header) → hidden endpoint | Gateway normalize path, app di belakang re-parse beda → bypass middleware | Coba variasi path (`//admin`, `/admin/.`, `/admin%2f..`) |
| Custom header dipercaya untuk authz (`X-Forwarded-*`, `X-User-Role`) | Auth-bypass via header spoofing | Kalau ada jalur skip gateway (direct-to-origin), header bisa disuntik langsung | Cek apakah origin server punya IP/port terbuka langsung |
| Cache layer (Varnish/CDN) di depan | Cache poisoning / cache deception | Response personalized ke-cache dengan key salah → serve data user A ke user B | `wcvs` (tool lokal) untuk screening awal |

### 5.5 Multi-Tenant SaaS

| Sinyal | Kelas | Kenapa | Cara Cepat Konfirmasi Sinyal |
|---|---|---|---|
| Tenant ID dikirim di request (bukan derive dari session) | BAC-multitenant-isolation | Lihat §2 detail lengkap | Cek apakah tenant ID ada di localStorage/body/query |
| Fitur real-time (WebSocket/Pusher/Ably) | Multitenant-isolation via channel subscription | Channel predictable + validasi cuma saat connect | Coba subscribe channel dengan ID tenant lain |
| Feature flag/entitlement API | BFLA via flag leak | Fitur "kecil" authz-nya sering lebih lemah dari resource utama | Ganti `orgId` di endpoint flag, bandingkan response |

### 5.6 GraphQL

| Sinyal | Kelas | Kenapa | Cara Cepat Konfirmasi Sinyal |
|---|---|---|---|
| Introspection aktif | Information disclosure → map attack surface | Expose semua type/mutation/field termasuk admin-only | Query `__schema`, atau `graphql-cop`/`clairvoyance` kalau introspection dimatikan |
| Resolver nested generic (`node(id: base64)`) | BAC-BOLA | Generic resolver sering bypass type-specific authz check | Decode base64 ID, coba ganti ke ID tipe lain |
| Batching/aliasing diperbolehkan | Rate-limit bypass / parameter pollution | Satu HTTP request bawa ratusan query → bypass rate limiting per-request | Kirim query dengan banyak alias dalam 1 request |

### 5.7 Komponen Legacy/Third-Party Ter-fingerprint

| Sinyal | Kelas | Kenapa | Cara Cepat Konfirmasi Sinyal |
|---|---|---|---|
| Versi exact di `X-Powered-By`/Swagger dependency | RCE via known CVE | Cocokkan langsung ke NVD/exploit-db | Grep versi dari header/response terhadap daftar CVE |
| Plugin WordPress pihak ketiga | SQLi/RCE/auth-bypass dari plugin | WordPress core biasanya hardened, plugin kualitas bervariasi | `wpscan` untuk enumerasi plugin+versi |

### Pola Pikir untuk Triase Target (Bukan Testing)

| Sinyal yang Ditemukan di Recon Pasif | Prioritas yang Dinaikkan |
|---|---|
| "Powered by Apigee" di header | Cek apakah JWT policy mereka pakai sample/tutorial config predictable |
| Produk SaaS B2B dengan fitur "switch workspace" | BAC-multitenant-isolation jadi sub-kategori pertama digali |
| Produk self-hosted/on-prem (bukan pure SaaS) | Pertimbangkan trigger playbook RCE lebih awal — yield historically lebih tinggi |
| Endpoint `.asmx`/SOAP masih hidup | Kandidat trigger playbook auth-bypass (`_playbooks/auth-bypass.md`, §12) |

---

## 6. Studi Kasus dari Target Internal (Sinyal JWT, per 2026-11-27)

| Target | Algoritma | Klaim Sensitif di Token | Status Pengujian | Catatan Pembelajaran |
|---|---|---|---|---|
| `klikindomaret` | RS256, token di `localStorage.USER_TOKEN` | `isEmployee`, `customerId`, `isDraft` | **Belum diuji** key confusion | Kandidat paling layak digali — kombinasi RS256 + flag privilege di klaim adalah pola buku teks untuk key-confusion → vertical-privesc. Belum ada entri JWT-key-confusion di matrix target ini. |
| `infiniteathlete-ai` | RS256, JWKS `kid=k0` | — | `tested-clean` | Contoh implementasi defensif yang benar: sudah dicoba HS256 dengan public key (4 format: PEM/DER/modulus raw/base64url) → semua 401; `jku`/`x5u`/`kid`=URL via interactsh → tidak ada callback OOB (server tidak fetch dari header attacker). |
| `vox-reports` (VOX Cinemas) | HS256 (Apigee sample policy) | `user_id` | Finding ditulis | Bukan key-confusion RS256→HS256, tapi varian **weak/leaked-secret HS256** — secret dari dokumentasi tutorial publik, `user_id` dipercaya dari payload tanpa validasi kuat terhadap identity chain. |
| `excentia` | HS256 (Atlassian Connect) | — | `tested-clean` | `alg:none` → 400 (ditolak); payload diubah dengan signature asli → 401. Kontrol signature+alg+`qsh` berjalan dengan benar. |
| `magicestimations` | Atlassian Connect JWT | — | `tested-clean` | Alg whitelist + signature ditegakkan konsisten di semua endpoint yang diuji — tidak bisa forge. |

---

## Referensi Internal

| Sumber | Fungsi |
|---|---|
| `AGENTS.md` | Metodologi eksekusi lengkap (workflow BAC wajib, §0-§8) |
| `_playbooks/sso-saml-jwt.md` (§19) | Playbook JWT key confusion + SSO-SAML |
| `_playbooks/ssrf-csrf-xss-cors.md` (§11) | Playbook SSRF/CSRF/XSS/CORS |
| `_playbooks/rce.md` (§9) | Playbook RCE/SQLi/deserialization/SSTI |
| `_playbooks/auth-bypass.md` (§12) | Playbook auth-bypass path/header → hidden endpoint SQLi |
| `~/tools/jwt_tool/jwt_tool.py` | Tool eksploitasi JWT (semua varian §3) |
| `~/tools/phpggc/phpggc`, `~/tools/ysoserial.jar` | Gadget chain deserialization (§1, §5.2) |
| `~/tools/SSTImap/` | Deteksi & eksploitasi SSTI (§1, §5.3) |
