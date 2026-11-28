# A06:2021 — Vulnerable and Outdated Components

> Pembahasan tuntas gaya Senior Penetration Tester/Bug Bounty Hunter:
> root cause teknis, pemetaan fitur/endpoint, metodologi eksploitasi
> step-by-step + payload/bypass, studi kasus PoC, dan remediasi. Murni
> belajar — eksekusi nyata tetap ikut `AGENTS.md` §9
> (`_playbooks/rce.md`) kalau komponen rentan mengarah ke RCE.
>
> **Catatan kejujuran**: Bagian I memakai **bukti nyata CONFIRMED** dari
> target internal kita (`itera-labif.site` — CodeIgniter 3 EOL +
> exposure `composer.lock`). Bagian lain memakai skenario **ilustratif**
> (`target.tld` fiktif) karena belum ada temuan RCE-via-CVE-komponen
> confirmed di target internal kita per hari ini.

---

## 0. Taksonomi Sub-Kelas A06

A06 soal **supply chain** aplikasi — bukan kode yang ditulis sendiri,
tapi semua framework, library, plugin, dan komponen pihak ketiga yang
dipakai. Satu CVE di satu dependency bisa berdampak ke **semua**
aplikasi yang memakainya, tanpa perlu attacker menulis exploit baru dari
nol — exploit untuk CVE publik biasanya sudah tersedia di exploit-db
atau GitHub.

| Sub-kelas | Inti Masalah |
|---|---|
| **Framework/CMS End-of-Life (EOL)** | Versi yang sudah tidak menerima security patch sama sekali dari upstream |
| **Dependency version exposure** | File manifest (`composer.lock`, `package-lock.json`, `requirements.txt`) yang accessible publik, mempermudah attacker memetakan versi exact |
| **Known CVE exploitation (RCE/auth-bypass langsung)** | Komponen dengan CVE publik yang punya exploit siap pakai, belum dipatch |
| **Unmaintained/abandoned third-party plugin** | Plugin WordPress/Jira/Confluence yang sudah lama tidak di-update developernya, tapi masih terpasang aktif |
| **Supply chain compromise (dependency confusion/typosquatting)** | Dependency yang disusupi di level registry (npm/PyPI) — di luar scope bug bounty biasa, tapi penting dipahami |

---

# BAGIAN I — Framework/CMS End-of-Life & Dependency Version Exposure (Studi Kasus Nyata)

## 1. Mekanisme & Root Cause

Framework/CMS punya siklus hidup — setelah versi tertentu dinyatakan
**End-of-Life (EOL)**, tim pengembang berhenti total merilis security
patch untuk versi itu, bahkan untuk CVE kritis yang baru ditemukan
setelah tanggal EOL. Aplikasi yang masih berjalan di versi EOL otomatis
**makin rentan seiring waktu** — bukan karena ada yang berubah di
aplikasinya, tapi karena dunia luar (peneliti, attacker) terus
menemukan CVE baru yang tidak akan pernah dipatch untuk versi itu.

**Masalah ganda yang sering muncul bersamaan**: file manifest dependency
(`composer.json`, `composer.lock`, `package-lock.json`) yang **tidak
sengaja ikut ter-deploy ke web root** dan accessible publik — ini
mengubah proses attacker dari "harus menebak versi lewat fingerprinting"
jadi "tinggal baca file, dapat versi EXACT setiap library sekaligus".

## 2. Pemetaan Target

| Fitur/Lokasi | Kenapa Rawan | Cara Konfirmasi |
|---|---|---|
| Halaman error 404/500 dengan styling framework default | Framework versi tertentu punya "signature" visual/struktur HTML error page yang khas | Bandingkan dengan dokumentasi/screenshot versi resmi |
| `/composer.json`, `/composer.lock` (PHP) | Deployment yang copy seluruh folder project (termasuk file development) langsung ke web root tanpa exclude | `curl https://target.tld/composer.lock` |
| `/package.json`, `/package-lock.json`, `/yarn.lock` (Node.js) | Sama seperti di atas untuk ekosistem Node | `curl https://target.tld/package-lock.json` |
| `/vendor/composer/installed.json` | Detail metadata per-package (source repo, versi, autoload path) | `curl https://target.tld/vendor/composer/installed.json` |
| Header response (`X-Powered-By`, `Server`) | Expose versi langsung di header — makin jarang ditemukan di aplikasi modern yang sudah hardening, tapi masih umum di aplikasi legacy | `curl -sI https://target.tld/` |
| Changelog/README yang accessible publik di web root | Kadang menyebutkan versi rilis aplikasi secara eksplisit | Cek path umum `/CHANGELOG.md`, `/README.md` |

## 3. Metodologi & Eksploitasi

**Langkah fingerprinting framework (tanpa file manifest):**

```bash
# Cek signature halaman error default
curl -s https://target.tld/path-yang-pasti-tidak-ada | grep -o "background-color: #E13300"
# Pola warna/style tertentu = signature CodeIgniter 3 default error page

# Cek file-file khas tiap framework
curl -sI https://target.tld/composer.json
curl -sI https://target.tld/vendor/autoload.php
```

**Langkah pemetaan versi exact (kalau manifest exposed):**

```bash
curl -s https://target.tld/composer.json | jq '.name, .require'
curl -s https://target.tld/composer.lock | jq '.packages[] | "\(.name) \(.version)"'
```

**Mencocokkan versi ke database CVE:**

```bash
# Setiap package:version dari composer.lock dicek manual/otomatis ke:
# - nvd.nist.gov (National Vulnerability Database)
# - github.com/advisories
# - packagist.org/packages/<nama> (riwayat CVE per versi untuk ekosistem PHP)

# Otomasi (kalau punya akses ke dependency file lokal/hasil download):
composer audit   # built-in Composer, cek semua dependency terhadap advisory database
npm audit        # ekosistem Node.js
pip-audit        # ekosistem Python
```

**Setelah ketemu CVE yang match** — cari exploit publik (exploit-db,
GitHub Security Advisories, Metasploit module) dan **verifikasi dulu**
apakah kondisi eksploitasi (versi exact, konfigurasi, prasyarat lain)
benar-benar cocok sebelum mencoba — banyak CVE yang exploit publiknya
butuh kondisi spesifik yang mungkin tidak terpenuhi di target.

## 4. Studi Kasus Nyata — `itera-labif.site` (CONFIRMED HIGH + MEDIUM)

| Aspek | Detail |
|---|---|
| **Target** | Sistem Praktikum/Aplikasi Penilaian Praktikum, Laboratorium Informatika ITERA |
| **Finding F-02 [HIGH] — Framework EOL** | Aplikasi berjalan di atas **CodeIgniter 3**, yang **resmi masuk fase EOL/security-only sejak Oktober 2022** dan sepenuhnya berhenti menerima update setelahnya — tidak ada tim security aktif yang mem-patch CVE baru untuk versi ini |
| **Bukti identifikasi versi** | `curl https://itera-labif.site/composer.json` → `"name": "codeigniter/framework"`, `"require": {"php": ">=5.3.7"}` (signature CI3); halaman `/auth/nonexistent` → 404 dengan styling default CI3 (`background-color: #E13300`) — dua sumber independen saling mengkonfirmasi |
| **Finding F-03 [MEDIUM] — Sensitive File Exposure di Webroot** | `/composer.json`, `/composer.lock` (78 KB), `/vendor/composer/installed.json` (83 KB), `/.gitignore` — **semua HTTP 200**, accessible publik tanpa autentikasi apa pun |
| **Dampak gabungan kedua finding** | `composer.lock` mengekspos versi **exact** setiap library (Dompdf 3.1.4, phpunit 9.6.30, `sebastian/*`, dst) — attacker bisa memetakan **seluruh supply chain aplikasi ke database CVE secara offline**, tanpa request tambahan yang bisa memicu WAF/deteksi. Kalau satu library ternyata rentan, attacker **langsung tahu versi exact** untuk exploit yang presisi |
| **Verifikasi CVE spesifik yang dicek (hasil negatif, tapi worth didokumentasikan sebagai metodologi)** | PHPUnit **CVE-2017-9841** (`eval-stdin.php` RCE) — historically banyak memakan korban aplikasi Laravel/Symfony/CodeIgniter dengan pola deployment serupa (dev-dependency ikut ter-deploy ke produksi). Dicek eksplisit: file `eval-stdin.php` **tidak ditemukan** di path standar pada instalasi PHPUnit 9.6.30 ini (sudah dihapus di versi itu) — **tested-clean** untuk CVE spesifik ini, tapi root cause yang sama (dev-dependency ikut deploy produksi) tetap jadi finding F-05 terpisah |
| **Finding terkait F-05 — Dev-dependency ikut deploy produksi** | Kehadiran `phpunit`, `sebastian/*`, `phar-io/*`, `nikic/php-parser` di `vendor/` produksi — paket-paket ini **seharusnya hanya untuk development/testing**, tidak pernah dibutuhkan di runtime produksi. Kehadirannya memperluas attack surface (kode yang tidak seharusnya reachable aplikasi produksi tapi tetap ada di filesystem) |
| **Catatan kejujuran metodologi (penting dipelajari)** | Laporan secara eksplisit mencatat checklist "yang sudah AMAN" selain yang vulnerable — `/.env`, `/.git/HEAD` → 404 (tidak bocor); PHPUnit `eval-stdin.php` → tidak ada; server tidak leak `X-Powered-By`/versi PHP. Ini mencontohkan **pelaporan yang jujur dan proporsional** — tidak semua yang dicek dan ternyata aman perlu disembunyikan, justru memberi gambaran postur keamanan yang lebih lengkap ke pemilik sistem |
| **Pelajaran kunci** | (1) **EOL framework sendirian** sudah cukup jadi finding HIGH secara manajerial — bukan karena ada exploit yang langsung jalan HARI INI, tapi karena **tidak ada lagi yang akan mem-patch** CVE baru yang pasti akan ditemukan ke depannya; ini risiko yang membesar seiring waktu, bukan risiko statis. (2) **Exposure file manifest dependency** mengubah effort attacker dari "harus fingerprint satu-satu" jadi "baca satu file, dapat semua versi sekaligus" — severity realistisnya Medium (bukan Critical) karena *dia sendiri* bukan exploit, tapi dia **mempercepat** proses attacker menuju CVE yang sesungguhnya exploitable. (3) Mengecek CVE spesifik yang relevan historically (PHPUnit `eval-stdin.php`) dan melaporkan **hasil negatif** dengan jujur adalah bagian dari metodologi yang baik — bukan cuma melaporkan yang vulnerable. |

## 5. Remediasi

| Finding | Mitigasi |
|---|---|
| Framework EOL | Migrasi ke versi aktif (CodeIgniter 3 → CodeIgniter 4, atau framework lain yang masih di-maintain) — ini **jangka menengah** (2-4 minggu), bukan patch sekali klik; sementara itu, minimalkan attack surface pendukung (file exposure, dev-dependency) supaya risiko EOL tidak diperparah oleh kelemahan lain |
| File manifest exposed | `.htaccess`/nginx rule untuk blok akses publik ke `composer.json`, `composer.lock`, `package-lock.json`, direktori `/vendor/`, `/.git/` — file-file ini seharusnya tidak pernah bisa diakses lewat HTTP sama sekali |
| Dev-dependency di produksi | `composer install --no-dev --optimize-autoloader --classmap-authoritative` saat build produksi; CI/CD pipeline eksplisit memisahkan build development dari build yang di-deploy |

```bash
# .htaccess (Apache) — blok akses file sensitif
<FilesMatch "^(composer\.(json|lock)|package(-lock)?\.json|yarn\.lock|\.env)$">
  Require all denied
</FilesMatch>

# nginx
location ~* /(composer\.(json|lock)|package(-lock)?\.json|\.git) {
  deny all;
  return 404;
}
```

---

# BAGIAN II — Known CVE Exploitation Langsung (RCE/Auth-Bypass)

## 1. Mekanisme & Root Cause

Komponen pihak ketiga (CMS, plugin, library server-side) punya CVE
publik dengan exploit yang sudah tersedia dan terdokumentasi lengkap —
attacker tidak perlu menemukan bug baru, cukup **mencocokkan versi**
target dengan CVE yang sudah ada exploit publiknya.

## 2. Pemetaan Target

| Sinyal | Kenapa Jadi Kandidat |
|---|---|
| CMS populer (WordPress, Drupal, Joomla) dengan versi lama | Database CVE untuk CMS populer sangat lengkap dan terus di-update, termasuk untuk plugin pihak ketiga |
| Plugin/add-on marketplace (Atlassian, WordPress) dengan versi lama terlihat di descriptor | Plugin pihak ketiga kualitas bervariasi, sering tidak dapat perhatian security sebesar core platform (lihat juga `_catatan-belajar/celah-kritis-dan-sinyal-arsitektur.md` §4 soal arsitektur plugin dipercaya penuh) |
| Server/middleware versi lama (Apache Struts, Jenkins, GitLab self-hosted) | Historically banyak CVE RCE kritis (Apache Struts CVE-2017-5638 misalnya, dipakai dalam breach Equifax) |
| Library JavaScript client-side dengan versi lama di bundle | Sebagian berdampak XSS/prototype-pollution kalau versi punya CVE known (jQuery lama, Lodash lama) |

## 3. Metodologi & Eksploitasi

```bash
# WPScan — enumerasi WordPress + plugin + versi, cocokkan ke CVE database built-in
wpscan --url https://target.tld --enumerate vp,vt --api-token <token>

# Nuclei dengan template CVE spesifik
nuclei -u https://target.tld -t cves/ -severity critical,high

# Manual — cocokkan versi exact ke exploit-db
searchsploit "<nama komponen> <versi>"
```

## 4. Studi Kasus (Ilustratif)

```bash
$ wpscan --url https://target.tld --enumerate vp
[+] contact-form-plugin
 | Version: 4.2.1 (detected from readme.txt)
 | [!] Title: Contact Form Plugin < 4.2.3 - Unauthenticated SQL Injection
 |     Reference: CVE-2024-XXXXX
 |     Reference: https://exploit-db.com/exploits/XXXXX
```

Exploit publik untuk CVE itu dicoba (sesuai RoE), berhasil dump
database lewat SQLi unauthenticated — root cause-nya bukan kode yang
ditulis sendiri oleh tim target, tapi plugin pihak ketiga versi lama
yang tidak pernah di-update.

## 5. Remediasi

| Lapisan | Mitigasi |
|---|---|
| Operasional | Patch management rutin — subscribe ke security advisory komponen yang dipakai, update dalam window waktu yang jelas (SLA patch critical CVE ≤ 48 jam) |
| Automasi | Dependency scanning otomatis di CI/CD (`dependabot`, `renovate`, `snyk`) yang alert begitu CVE baru terpublikasi untuk dependency yang dipakai |
| Defense-in-depth | WAF sebagai mitigasi sementara (bukan solusi permanen) untuk CVE yang sudah diketahui tapi belum sempat dipatch |

---

## Referensi Internal

| Sumber | Fungsi |
|---|---|
| `AGENTS.md` §0 (triase target) | Sinyal "versi komponen terlihat lama" sebagai indikator RCE lebih mungkin ada |
| `_catatan-belajar/celah-kritis-dan-sinyal-arsitektur.md` §4 | Peta teknologi/arsitektur → kelas kerentanan, termasuk "komponen legacy ter-fingerprint" |
| `reports/itera-labif-2026-09-29.md` | Studi kasus §Bagian I — laporan lengkap, termasuk checklist hal yang sudah aman |
| `wpscan`, `nuclei`, `searchsploit` | Tool lokal (lihat AGENTS.md §8) |
