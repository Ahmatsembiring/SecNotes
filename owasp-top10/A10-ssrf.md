# A10:2021 — Server-Side Request Forgery (SSRF)

> Pembahasan tuntas dari dasar sampai teknik red team tingkat lanjut:
> definisi, root cause arsitektur, taksonomi lengkap, semua teknik bypass
> filter, eksploitasi cloud metadata per provider, protocol smuggling ke
> RCE, deteksi blind SSRF, dan studi kasus nyata dari target internal
> kita. Murni belajar — eksekusi tetap ikut `AGENTS.md` §11
> (`_playbooks/ssrf-csrf-xss-cors.md`).

---

## 1. Definisi Dasar

**SSRF terjadi ketika sebuah aplikasi bisa "dipaksa" mengirim HTTP (atau
protokol lain) request ke tujuan yang dipilih attacker, bukan hanya ke
tujuan yang dimaksudkan aplikasi itu sendiri.**

Kuncinya: **server** yang membuat request, bukan browser attacker. Ini
yang membuat SSRF berbeda total dari serangan client-side seperti XSS —
request yang dikirim datang dari **posisi network server** (biasanya di
dalam data center/VPC/cloud provider), bukan dari IP attacker. Itu
sebabnya SSRF bisa menjangkau:

- Jaringan internal yang **tidak pernah bisa diakses attacker secara
  langsung dari internet** (firewall/VPC memblokir akses dari luar, tapi
  server di dalamnya bebas saling akses).
- Layanan metadata cloud provider yang **cuma bisa diakses dari dalam
  instance itu sendiri** (`169.254.169.254` hanya reachable dari VM yang
  bersangkutan, bukan dari internet).

### Kenapa OWASP kasih SSRF kategori sendiri (A10:2021)

Beda dengan kelas lain di Top 10 yang biasanya gabungan beberapa root
cause (misal "Injection" gabungkan SQLi, command injection, dll), SSRF
dapat slot sendiri karena:
1. **Prevalensinya naik tajam** seiring adopsi cloud & microservice —
   makin banyak aplikasi yang "perlu" fetch URL eksternal (webhook,
   image processing, link preview, integrasi third-party).
2. **Dampaknya unik** — satu-satunya kelas yang secara rutin membuka
   jalan ke **pencurian credential cloud provider** (lihat §5), sesuatu
   yang hampir tidak ada presedennya di kelas kerentanan web klasik.
3. Survei komunitas keamanan OWASP menilai dampak tinggi + kontrol
   deteksi/pencegahan masih rendah di kebanyakan aplikasi.

---

## 2. Root Cause Arsitektur

| Pertanyaan Desain yang Gagal Dijawab | Konsekuensi |
|---|---|
| Apakah ada fitur yang menerima **URL/host/alamat sebagai input** dan server yang mengaksesnya (bukan browser user)? | Ini prasyarat mutlak SSRF — tanpa fitur ini, SSRF tidak relevan |
| Apakah validasi tujuan dilakukan terhadap **string URL mentah**, atau terhadap **IP hasil resolusi DNS yang sesungguhnya**? | Validasi string (blocklist `127.0.0.1`, `localhost`) selalu bisa dibypass — lihat §4. Validasi yang benar harus resolve DNS dulu baru cek IP hasilnya, DAN re-cek IP itu lagi tepat sebelum connect (karena DNS bisa berubah antara waktu cek dan waktu connect — lihat §4.6 DNS rebinding) |
| Apakah server mengizinkan **redirect** (3xx) diikuti otomatis oleh HTTP client library-nya? | Kalau ya, validasi awal di URL pertama tidak berarti apa-apa — server bisa diarahkan ke URL kedua yang tidak pernah divalidasi (lihat §4.5) |
| Apakah ada **isolasi network** antara server yang membuat request ini dan jaringan internal/metadata service? | Kalau tidak ada (server punya akses network penuh ke VPC/metadata), SSRF otomatis jadi kritis begitu port manapun yang bisa dijangkau terbuka |

---

## 3. Taksonomi SSRF

| Dimensi | Varian | Penjelasan |
|---|---|---|
| **Visibilitas respons** | **Non-blind (full) SSRF** | Response dari request internal **dikembalikan ke attacker** (ditampilkan di halaman, error message, atau field lain). Attacker bisa baca isi service internal langsung. |
| | **Blind SSRF** | Server membuat request tapi **tidak ada bagian response yang dikembalikan** ke attacker. Pembuktian harus lewat side-channel: OOB callback (interactsh/Collaborator), timing, atau status code/error message yang berbeda tipis. |
| **Target tujuan** | **Internal SSRF** | Target di jaringan internal yang sama (`10.x`, `192.168.x`, `localhost`) — recon service internal, port scanning. |
| | **Cloud metadata SSRF** | Target endpoint metadata cloud provider (`169.254.169.254` dll) — curi credential IAM. |
| | **External SSRF (lewat server korban)** | Target di internet publik, tapi request datang "atas nama" server korban — dipakai untuk bypass rate-limit/IP-ban, atau untuk DDoS pihak ketiga (biasanya di luar scope bug bounty — hati-hati RoE). |
| **Protokol yang disalahgunakan** | `http(s)://` | Paling umum — request HTTP biasa ke tujuan arbitrary |
| | `file://` | Baca file lokal server (bukan HTTP request, tapi filesystem read lewat URL scheme) |
| | `gopher://`, `dict://` | Protocol smuggling — construct raw bytes TCP payload, bisa dipakai menyerang service non-HTTP seperti Redis, Memcached, SMTP (lihat §6) |
| | `ftp://`, `ldap://` | Jarang tapi tetap exploitable di beberapa HTTP client library yang mendukungnya secara default (contoh: `curl` mendukung puluhan scheme) |

---

## 4. Teknik Bypass Filter (Inti Teknik Red Team)

Mayoritas aplikasi yang "sadar" soal SSRF memasang filter — tapi hampir
semua filter naif bisa dibypass karena mereka mencocokkan **string**,
bukan **hasil resolusi IP yang sesungguhnya**. Berikut katalog lengkap
teknik bypass, diurutkan dari paling sering berhasil ke paling niche.

### 4.1 Representasi Alternatif Alamat IP

| Teknik | Contoh Payload (target `127.0.0.1`) | Kenapa Lolos Filter |
|---|---|---|
| Desimal murni (dotless) | `http://2130706433/` | Filter cek string `127.0.0.1`, tidak expect format integer murni (hasil `127*256^3 + 0*256^2 + 0*256 + 1`) |
| Hexadesimal | `http://0x7f000001/` | Browser/HTTP client tetap parse hex jadi IP valid, filter string tidak kenali pola ini |
| Octal | `http://0177.0.0.1/` | Leading zero diinterpretasi sebagai octal oleh sebagian parser |
| Mixed-format per-octet | `http://127.0.0.01/`, `http://0x7f.0.0.1/` | Kombinasi desimal/hex/octal per oktet — makin banyak variasi makin besar kemungkinan satu format lolos |
| IPv6 loopback | `http://[::1]/` | Filter yang cuma cek pola IPv4 string sama sekali tidak menyentuh representasi IPv6 |
| IPv4-mapped IPv6 | `http://[::ffff:127.0.0.1]/` | Bentuk IPv6 yang di-resolve jadi IPv4 — filter IPv4-string tidak mendeteksi, sebagian stack network tetap connect ke `127.0.0.1` |
| Shorthand IP (dihapus oktet nol) | `http://127.1/` (= `127.0.0.1`) | Beberapa resolver menerima bentuk pendek ini |

### 4.2 DNS Wildcard Domain Tricks

| Teknik | Contoh | Kenapa Berguna |
|---|---|---|
| `nip.io` / `sslip.io` | `http://127.0.0.1.nip.io/` | Domain publik ini **secara otomatis resolve ke IP yang tertulis di subdomain-nya** — jadi secara string tidak ada `127.0.0.1` literal yang match blocklist, tapi hasil DNS-nya tetap `127.0.0.1` |
| Domain attacker-controlled custom | `http://internal.attacker.com/` (A record → `10.0.0.5`) | Attacker host DNS record sendiri yang resolve ke IP internal target — sepenuhnya bypass blocklist string apapun karena hostname-nya terlihat "normal" |

### 4.3 URL Parser Confusion

| Teknik | Contoh | Kenapa Berguna |
|---|---|---|
| `@` userinfo trick | `http://trusted.com@127.0.0.1/` | Beberapa parser (atau regex validasi yang naif) baca `trusted.com` sebagai host, tapi HTTP client sesungguhnya connect ke bagian setelah `@` — host asli adalah `127.0.0.1` |
| Backslash alih-alih slash | `http://trusted.com\@127.0.0.1/` | Variasi parser browser vs server yang beda interpretasi `\` vs `/` |
| Double-encoding path/host | `http://127%2e0%2e0%2e1/` | Validasi dilakukan sebelum decode, request sesungguhnya dikirim setelah decode |
| Unicode/overlong UTF-8 encoding | varian encoding karakter `.`/digit yang tidak standar | Parser permisif menerima bentuk non-standar yang tetap valid di resolver DNS/IP |

### 4.4 Validasi yang Bolong secara Logika (bukan encoding)

| Teknik | Contoh | Kenapa Berguna |
|---|---|---|
| Blocklist tidak lengkap | Filter cek `10.`, `192.168.`, `127.` tapi lupa `172.16.0.0/12` (rentang private class B kedua) | Private IP range ada 3: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` — filter yang hanya cover 2 dari 3 masih bobol |
| Filter hanya cek host, lupa port | `http://169.254.169.254:80/` diblok, tapi akses ke port lain tetap jalan | Kalau layanan sensitif bisa diakses lewat port non-default |
| Filter hanya diterapkan di 1 parameter | Aplikasi punya 2 field yang keduanya trigger server-side fetch (misal `url` dan `callback_url`), filter cuma dipasang di salah satu | Selalu cek SEMUA parameter yang berpotensi trigger fetch, bukan cuma yang "terlihat jelas" |

### 4.5 Bypass via Redirect (Open Redirect → SSRF)

```
Request awal (lolos validasi, URL "aman"):
url=https://httpbin.org/redirect-to?url=http://127.0.0.1/

Server:
1. Validasi URL pertama (https://httpbin.org/...) → lolos, domain publik tepercaya
2. HTTP client library mengikuti redirect 3xx secara otomatis
3. Request sesungguhnya mendarat di http://127.0.0.1/ — TIDAK PERNAH divalidasi
```

Ini salah satu teknik paling *powerful* karena validasi awal yang "benar
secara teknis" (cek domain pertama) jadi tidak relevan — mitigasi yang
benar harus **menolak redirect** atau **re-validasi URL tujuan setiap
kali ada redirect** (bukan cuma URL pertama).

### 4.6 DNS Rebinding (TOCTOU — Time-of-Check to Time-of-Use)

```
1. Attacker host domain dengan TTL DNS sangat singkat (1 detik)
2. Saat aplikasi melakukan VALIDASI (resolve domain → cek IP publik, lolos)
   domain tersebut masih resolve ke IP publik yang aman
3. DNS record domain itu DIGANTI oleh attacker tepat setelah validasi lolos
4. Saat aplikasi benar-benar melakukan CONNECT (beberapa milidetik kemudian),
   resolusi DNS dilakukan ULANG oleh HTTP client library — kali ini dapat
   IP internal/private yang baru di-set attacker
```

Ini mengeksploitasi **jarak waktu** antara proses validasi dan proses
koneksi sungguhan — pertahanan yang benar harus resolve-sekali-pakai
(resolve IP, validasi IP itu, lalu **connect langsung ke IP tersebut**,
bukan ke hostname lagi).

---

## 5. Eksploitasi Cloud Metadata — Panduan per Provider

Ini bagian paling bernilai untuk red team — satu SSRF yang berhasil
mencapai endpoint metadata bisa langsung berubah jadi **pencurian
credential IAM cloud provider**, severity-nya otomatis critical.

### 5.1 AWS (Amazon Web Services)

| Versi | Endpoint | Header Wajib | Catatan |
|---|---|---|---|
| **IMDSv1** (lama, masih banyak dipakai) | `http://169.254.169.254/latest/meta-data/iam/security-credentials/` lalu `.../<role-name>` untuk ambil credential | Tidak ada — ini akar masalahnya | SSRF biasa (GET request sederhana) langsung cukup untuk curi `AccessKeyId`, `SecretAccessKey`, `Token` |
| **IMDSv2** (mitigasi AWS, enforced di sebagian instance) | Sama, tapi butuh token dulu: `PUT /latest/api/token` dengan header `X-aws-ec2-metadata-token-ttl-seconds: 21600`, lalu pakai token itu di header `X-aws-ec2-metadata-token` pada request GET berikutnya | Butuh **PUT request** untuk dapat token — SSRF yang hanya bisa GET (banyak implementasi SSRF di aplikasi web memang hanya expose GET) **tidak cukup** untuk bypass IMDSv2 | Ini kenapa IMDSv2 jadi mitigasi efektif — cek dulu apakah fitur SSRF yang ditemukan bisa kontrol method request, bukan cuma URL |

### 5.2 GCP (Google Cloud Platform)

| Endpoint | Header Wajib | Catatan |
|---|---|---|
| `http://169.254.169.254/computeMetadata/v1/instance/service-accounts/default/token` | **`Metadata-Flavor: Google`** (wajib, tanpa ini request ditolak 403) | Return OAuth access token service account instance — langsung bisa dipakai ke GCP API |
| `http://metadata.google.internal/computeMetadata/v1/project/project-id` | Sama | Alternatif hostname (lebih sering difilter domain-nya ketimbang IP-nya — worth dicoba kalau `169.254.169.254` diblok) |

**Poin kritis**: kalau SSRF yang ditemukan mengizinkan attacker **kontrol
header request** (bukan cuma URL), endpoint metadata GCP langsung
exploitable penuh — ini persis skenario target `it-fivetran.com` kita
(lihat §8.1).

### 5.3 Azure

| Endpoint | Header Wajib | Catatan |
|---|---|---|
| `http://169.254.169.254/metadata/identity/oauth2/token?api-version=2018-02-01&resource=https://management.azure.com/` | **`Metadata: true`** | Return token untuk Managed Identity VM tersebut |

### 5.4 Alibaba Cloud

| Endpoint | Header Wajib | Catatan |
|---|---|---|
| `http://100.100.100.200/latest/meta-data/Ram/security-credentials/<role-name>` | Tidak ada | Mirip pola IMDSv1 AWS, IP metadata beda |

### 5.5 DigitalOcean / Oracle Cloud

| Provider | Endpoint |
|---|---|
| DigitalOcean | `http://169.254.169.254/metadata/v1/` |
| Oracle Cloud | `http://169.254.169.254/opc/v2/instance/` (header `Authorization: Bearer Oracle` wajib) |

### 5.6 Setelah Dapat Credential — Apa yang Dilakukan (Teori, Bukan Eksekusi Nyata)

Credential IAM yang dicuri (AWS access key, GCP OAuth token, dst) bisa
dipakai lewat CLI resmi provider (`aws configure` + `aws sts
get-caller-identity` untuk cek identitas & privilege, `gcloud auth
activate-service-account` dst) untuk enumerasi resource yang bisa
diakses (S3 bucket, Firestore, Compute Engine, dst). **Langkah ini
HARUS berhenti di tahap pembuktian "credential valid terbaca", tidak
boleh dieksekusi lebih jauh tanpa otorisasi eksplisit dari program** —
ini persis kenapa target `it-fivetran.com` kita secara sengaja **tidak**
menjalankan langkah pencurian token walau secara teknis terbukti bisa
(lihat §8.1, "Escalation NOT performed").

---

## 6. Protocol Smuggling — Dari SSRF HTTP ke RCE via Service Internal

Teknik lanjutan: kalau HTTP client library di server mendukung scheme
selain `http(s)://` (banyak yang mendukung karena pakai library umum
seperti `curl`), attacker bisa construct **raw TCP payload** lewat
`gopher://` untuk "berbicara" dengan protokol non-HTTP di internal
network.

| Service Internal | Skema Serangan | Dampak |
|---|---|---|
| **Redis** (tanpa password, port 6379) | `gopher://` payload berisi command Redis mentah (`SET`, `CONFIG SET dir`, `CONFIG SET dbfilename`, `SAVE`) | Tulis file ke disk server (misal webshell PHP kalau ada web server di direktori yang writable), atau load module malicious → RCE |
| **Memcached** | `gopher://` payload command Memcached | Baca/tulis cache — bisa dipakai untuk cache poisoning atau baca data sensitif yang di-cache |
| **SMTP internal** | `gopher://` payload command SMTP mentah (`MAIL FROM`, `RCPT TO`, `DATA`) | Kirim email internal/spoofing dari server, kadang dipakai untuk phishing internal atau bypass validasi email |
| **Internal HTTP API tanpa auth** | `http://` biasa ke endpoint API internal (admin panel, service-to-service API yang "dipercaya karena internal") | Akses penuh ke API yang didesain dengan asumsi "cuma dipanggil dari dalam network" — sering tidak punya authz sama sekali |

**Catatan praktis**: protocol smuggling via `gopher://` butuh encoding
payload byte-per-byte (CRLF-separated command) — ini teknik niche yang
baru worth dicoba kalau sudah confirmed SSRF bisa reach port TCP
arbitrary (dibuktikan dulu lewat behavioral oracle seperti di §7), dan
target service (Redis/Memcached) kedapatan listening tanpa auth di
internal network dari resep awal.

---

## 7. Deteksi & Pembuktian — Termasuk Blind SSRF

### 7.1 Teknik Diferensial (Non-Blind — Paling Kuat)

Prinsip inti: kirim beberapa variasi target yang **seharusnya** memberi
hasil berbeda secara network-level, lalu buktikan responsnya memang
beda secara konsisten dengan penjelasan itu — bukan kebetulan.

| # | Target Uji | Tujuan Pembuktian | Response yang Diharapkan kalau SSRF Nyata |
|---|---|---|---|
| A | Endpoint internal valid + header yang dibutuhkan (misal metadata + `Metadata-Flavor`) | Buktikan server reach tujuan & proses body-nya | Response/error spesifik yang menunjukkan body internal terbaca & diparsing |
| B | Sama tapi **tanpa** header wajib | Buktikan attacker **kontrol header**, bukan cuma URL | Error berbeda (misal `403 Forbidden` karena header hilang) — kontras dengan A membuktikan header memang dikirim sesuai kontrol attacker |
| C | Port yang pasti tertutup di internal (`:9999`) | Buktikan ini request TCP sungguhan, bukan simulasi/cache | `Connection refused` — error level TCP, mustahil muncul kalau server tidak benar-benar mencoba connect |
| D | Hostname yang **tidak ada sama sekali** | Buktikan server benar-benar melakukan resolusi DNS sendiri | `Name resolution failed`/`DNS error` — beda dari error "connection refused", membuktikan tahap sebelum TCP (DNS) juga sungguhan terjadi di server |

Pola A-B-C-D ini (dipakai di studi kasus `it-fivetran.com`, §8.1) adalah
cara paling meyakinkan untuk membuktikan SSRF ke auditor/triager karena
setiap baris punya penjelasan teknis yang berbeda dan tidak bisa
dipalsukan tanpa server benar-benar membuat request itu.

### 7.2 Blind SSRF — Out-of-Band (OOB) Detection

Kalau response tidak dikembalikan ke attacker sama sekali:

1. Siapkan listener OOB — `interactsh-client` (tool lokal kita) atau
   Burp Collaborator.
2. Masukkan URL unik (subdomain acak) sebagai target SSRF.
3. Tunggu callback DNS dan/atau HTTP ke listener.
4. **Callback masuk** → server benar-benar membuat request keluar,
   `confirmed` untuk minimal "SSRF ke internet publik".
5. **Tidak ada callback** → BUKAN otomatis berarti aman (lihat
   peringatan di bawah).

> ⚠️ **Jebakan penting (AGENTS.md §4.6.1 poin 4)**: tidak ada callback
> OOB bisa berarti dua hal — (a) memang tidak vulnerable, ATAU (b)
> egress network server diblokir firewall ke internet publik (tapi
> tetap bisa reach **internal** network, yang justru itu yang paling
> berbahaya!). Selalu cross-check dengan target **internal** yang bisa
> dibuktikan lewat behavioral oracle (§7.1 teknik C/D di atas) sebelum
> menyimpulkan "tested-clean" dari absennya callback OOB saja.

### 7.3 Timing-Based Blind Detection

Kalau tidak ada behavioral oracle maupun OOB yang feasible: ukur waktu
respons. Request ke host yang benar-benar tidak ada (timeout DNS/TCP,
biasanya beberapa detik) akan konsisten lebih lama dari request ke host
yang sengaja diblokir firewall (biasanya langsung reject, cepat). Butuh
**≥2 replikasi independen** (AGENTS.md §4.6.1 poin 3) karena noise
jaringan bisa menipu satu kali pengukuran.

---

## 8. Studi Kasus Nyata dari Target Internal

### 8.1 `it-fivetran.com` — Unauthenticated SSRF ke GCP Metadata (CONFIRMED, P1/P2)

| Aspek | Detail |
|---|---|
| **Fitur** | `POST /api/chat` di `alie-dataface.it-fivetran.com` — chatbot yang mengubah pesan natural language jadi spesifikasi dashboard "Dataface" dan **mengeksekusinya server-side** |
| **Root cause** | Spesifikasi dashboard mendukung data query `type: http` yang field `url`, `method`, DAN **`headers`**-nya sepenuhnya attacker-controlled lewat prompt natural language. Server benar-benar menjalankan HTTP request sesuai spesifikasi itu, parse response body, lalu render balik ke user. |
| **Kenapa kritis** | Endpoint **tidak butuh autentikasi sama sekali** + attacker bisa kontrol **header**, bukan cuma URL → bisa kirim `Metadata-Flavor: Google` yang wajib untuk endpoint metadata GCP (lihat §5.2) |
| **Teknik pembuktian** | Pola diferensial A-B-C-D (§7.1): (A) metadata + header benar → error parsing JSON (body terbaca, bukan ditolak); (B) metadata tanpa header → `403 Forbidden` (kontras membuktikan kontrol header nyata); (C) port tertutup → `Connection refused` (TCP sungguhan); (D) hostname tidak ada → `DNS resolution failed` (DNS sungguhan) |
| **Batas etis yang dijaga** | Endpoint token service-account (`.../service-accounts/default/token`) **terbukti bisa dipanggil** (sama persis pola request A yang sukses), tapi **sengaja tidak dieksekusi** — dicatat sebagai "Escalation NOT performed" sesuai aturan data-handling program |
| **Pelajaran kunci** | (1) Fitur "AI chatbot yang generate & eksekusi spesifikasi" adalah SSRF entry point tersembunyi yang sangat mudah terlewat di recon biasa — tidak terlihat seperti "fitur fetch URL" klasik. (2) Kontrol atas **header** request (bukan cuma URL) adalah pembeda antara SSRF "biasa" dan SSRF yang bisa langsung curi credential cloud — selalu cek sejauh mana attacker bisa kontrol request, bukan cuma destination-nya. |

### 8.2 `excentia` (SonarQube Connector for Jira) — SSRF Filter Bypass ke Localhost (CONFIRMED)

| Aspek | Detail |
|---|---|
| **Fitur** | Admin config global URL SonarQube (`PUT /sonarqube/sonarqube-connector-global-config`) — backend Java (`okhttp/4.9.3`) melakukan request ke URL yang disimpan admin untuk sinkronisasi data SonarQube |
| **Root cause** | Filter blocklist naif — mencocokkan **string literal** (`127.0.0.1`, `localhost`, `10.`, `192.168.`, `169.254.`) alih-alih resolve hostname dulu baru cek IP hasilnya |
| **Teknik bypass yang terbukti berhasil** | Hex (`0x7f000001`), desimal dotless (`2130706433`), octal (`0177.0.0.1`), IPv6 loopback (`[::1]`), IPv4-mapped IPv6 (`[::ffff:127.0.0.1]`), DNS wildcard (`127.0.0.1.nip.io`, `127.0.0.1.sslip.io`) — **semua** varian di §4.1 dan §4.2 berhasil lolos filter yang sama |
| **Pembuktian non-blind** | Response error dari panel **me-reflect body internal** — beda port memberi error berbeda yang konsisten dengan status listener sesungguhnya: port 80 → Apache 404 page; port 443 → `400 Bad Request ... speaking plain HTTP to SSL-enabled server`; port 1 (tertutup) → error distinct "Fail to request url" |
| **Bukti outbound request nyata** | Konfigurasi URL ke `webhook.site` milik sendiri → listener menerima GET request asli dari IP backend aplikasi (`135.125.182.178`, OVH Jerman), User-Agent `okhttp/4.9.3` — membuktikan ini request dari **server app**, bukan browser attacker |
| **Pelajaran kunci** | Filter yang mencoba memblok 5 pola string spesifik (`127.0.0.1`, `localhost`, 3 private range) kalah telak melawan ratusan kemungkinan representasi alternatif IP yang semuanya tetap valid di level network stack — **blocklist string untuk SSRF hampir selalu bisa dibypass**; satu-satunya mitigasi yang benar adalah resolve DNS dulu baru validasi IP hasil resolusi (dan ulangi tepat sebelum connect, lihat §4.6). |

---

## 9. Checklist Recon — Fitur yang Jadi Entry Point SSRF

| Fitur | Kenapa Jadi Kandidat SSRF |
|---|---|
| Webhook configuration (URL callback custom) | Server fetch/POST ke URL yang diisi user — klasik |
| Image/avatar dari URL ("upload via link") | Server download gambar dari URL yang diberikan untuk diproses (resize, dsb) |
| Link preview / unfurling (chat app, markdown editor) | Server fetch metadata (title, og:image) dari URL yang dikirim user |
| PDF/report generation dari HTML/URL | Rendering engine (wkhtmltopdf, Puppeteer) sering fetch resource eksternal yang direferensikan di dalam HTML/CSS |
| Import data dari URL (RSS, CSV remote, API eksternal) | Server fetch konten dari URL yang dikonfigurasi |
| Integrasi third-party yang bisa dikonfigurasi self-hosted URL (SonarQube, Jira, Jenkins, dst — khas Atlassian Marketplace apps) | Admin config URL endpoint custom → server-side request ke situ (lihat §8.2) |
| File upload yang menerima URL eksternal sebagai sumber (bukan upload langsung) | Sama seperti image-from-URL tapi untuk tipe file apapun |
| AI/chatbot yang bisa generate & eksekusi spesifikasi/query (dashboard builder, automation builder) | Entry point SSRF tersembunyi — tidak terlihat seperti fitur "fetch URL" klasik (lihat §8.1) |
| XML parsing (SOAP, SAML, DOCX/XLSX upload) | SSRF lewat XML External Entity (XXE) yang mendefinisikan entity eksternal — varian SSRF yang overlap dengan Injection |
| SSO/OAuth yang fetch `jku`/metadata URL dari token (lihat file JWT key confusion kita) | Server fetch JWKS dari URL yang (kalau tidak di-whitelist) bisa diarahkan attacker |

---

## 10. Tool untuk Red Team (Referensi, Bukan Instruksi Eksekusi)

| Tool | Fungsi |
|---|---|
| `interactsh-client` (lokal: `~/go/bin/`) | OOB callback listener untuk blind SSRF |
| Burp Collaborator | Alternatif OOB kalau pakai Burp |
| `curl` dengan `--resolve` | Simulasi/test manual bagaimana berbagai representasi IP di-resolve |
| Burp Repeater | Replikasi manual teknik diferensial §7.1 — wajib untuk pembuktian final, jangan andalkan scanner otomatis |

---

## Referensi Internal

| Sumber | Fungsi |
|---|---|
| `AGENTS.md` §11 | Trigger playbook SSRF/CSRF/XSS/CORS (`_playbooks/ssrf-csrf-xss-cors.md`) |
| `_catatan-belajar/celah-kritis-dan-sinyal-arsitektur.md` §1, §4 | Ranking bahaya SSRF + sinyal arsitektur container/cloud-native yang mengindikasikan SSRF |
| `it-fivetran/01-ssrf-gcp-metadata/` | Studi kasus §8.1 — laporan lengkap + PoC script |
| `excentia/findings/ssrf-filter-bypass-localhost.md` | Studi kasus §8.2 — laporan lengkap + bukti filter bypass |
