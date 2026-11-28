# M02:2024 — Inadequate Supply Chain Security

> Kelas baru total di edisi 2024 — tidak ada representasi eksplisit
> di Mobile Top 10 2016. Lahir dari observasi bahwa sebagian besar
> kode yang berjalan di app modern **bukan ditulis oleh tim app itu
> sendiri**, melainkan SDK pihak ketiga (analytics, ads, crash
> reporting, payment) dan dependency open-source.

---

## 0. Ringkasan & Taksonomi

| Sub-kelas | Inti Masalah |
|---|---|
| SDK pihak ketiga dengan izin/akses berlebihan | SDK analytics/ads minta permission jauh di luar kebutuhannya, atau mengirim data ke server pihak ketiga tanpa sepengetahuan user |
| Dependency dengan vulnerability dikenal (CVE) | Library versi lama di `build.gradle`/`Podfile` membawa kerentanan yang sudah publik |
| Proses build/signing tidak aman | Signing key disimpan tidak aman, CI/CD pipeline yang bisa disusupi, build server yang reachable publik |
| Backend/API SDK pihak ketiga yang insecure | SDK terlihat aman di app, tapi backend-nya (yang dikontrol vendor SDK) punya celah yang berdampak ke semua app yang memakainya |
| Komponen native pihak ketiga tanpa verifikasi integritas | Library native (`.so`/`.framework`) dari vendor yang diambil tanpa checksum verification |

---

## 1. Konsep & Akar Masalah

### Android

Rata-rata app Android modern memuat **puluhan SDK pihak ketiga**:
Firebase, Facebook SDK, berbagai ad network, crash reporting
(Crashlytics/Sentry), payment gateway. Tiap SDK itu:
1. Punya akses ke **permission yang sama** dengan app utama (SDK
   tidak sandboxed terpisah dari app host di Android/iOS — ini beda
   fundamental dengan ekstensi browser di web yang punya permission
   model sendiri).
2. Bisa membawa **dependency transitif** yang app developer bahkan
   tidak tahu ada (SDK A bergantung ke library B versi lama yang
   punya CVE, developer app cuma lihat "SDK A" di `build.gradle`).
3. Server SDK pihak ketiga (endpoint analytics/ads) adalah **bagian
   dari attack surface app**, meski app developer tidak mengontrolnya
   sama sekali.

### iOS

Pola sama lewat CocoaPods/Swift Package Manager/manual `.framework`
embed. Isu tambahan: **Private API usage** oleh SDK pihak ketiga bisa
menyebabkan App Store rejection, dan beberapa SDK melakukan
**fingerprinting device** yang melanggar App Tracking Transparency
kalau tidak diimplementasi dengan consent yang benar (lihat M06).

### Kenapa ini beda dari "pakai library rentan" di web (A06 OWASP Web)

Supply chain mobile punya lapisan ekstra yang tidak ada analognya
persis di web: **proses build & signing**. APK/IPA yang didistribusikan
ke Play Store/App Store ditandatangani sekali dan dipercaya selamanya
oleh OS — kalau *signing key* bocor atau *build pipeline* disusupi,
attacker bisa mendistribusikan update "resmi" berisi malware ke semua
pengguna existing tanpa user curiga sama sekali (karena signature-nya
valid, hanya bukan dari developer yang sebenarnya).

---

## 2. Skenario Eksploitasi Nyata & Contoh Kode/Konfigurasi Rentan

### 2.1 Dependency versi lama dengan CVE dikenal

```groovy
// app/build.gradle — VULNERABLE
dependencies {
    implementation 'com.squareup.okhttp3:okhttp:3.12.0' // CVE-2021-0341 dan beberapa CVE lain
    implementation 'com.fasterxml.jackson.core:jackson-databind:2.9.8' // deserialization RCE dikenal
}
```

### 2.2 Signing key disimpan tidak aman

```groovy
// app/build.gradle — VULNERABLE, signing config plaintext di repo
android {
    signingConfigs {
        release {
            storeFile file("release-key.jks")
            storePassword "MyCompany2024!"   // hardcoded, ikut di-commit ke git
            keyAlias "release"
            keyPassword "MyCompany2024!"
        }
    }
}
```

Kalau file ini (atau `release-key.jks` itu sendiri) ikut masuk ke
repository git — termasuk history lama yang "sudah dihapus" tapi masih
ada di commit sebelumnya — siapapun yang punya akses repo (atau repo
publik yang leaked) bisa menandatangani APK palsu yang dianggap
"update resmi" oleh device pengguna existing (asal berhasil
didistribusikan, misal lewat sideload/app store pihak ketiga, atau
update mekanisme in-app yang tidak verifikasi sumber).

### 2.3 SDK analytics yang mengirim PII tanpa sepengetahuan developer

```kotlin
// Integrasi SDK pihak ketiga — terlihat wajar di level app
ThirdPartyAnalytics.init(this, "sdk-key-xxxx")
ThirdPartyAnalytics.trackEvent("login_success", mapOf(
    "user_email" to user.email,     // developer tidak sadar SDK broadcast
    "device_id" to deviceId          // ini keluar ke server vendor pihak ketiga
))
```

Developer app sering tidak membaca dokumentasi SDK secara detail
sampai level "data apa saja yang otomatis dikirim di background" (SDK
ads/analytics terkenal mengumpulkan data device fingerprint tambahan
di luar yang di-track eksplisit lewat `trackEvent`).

### 2.4 CI/CD pipeline yang reachable & tidak terisolasi

```yaml
# .github/workflows/release.yml — VULNERABLE, secret signing di env var
# yang bisa dibaca step manapun termasuk step yang install dependency
# pihak ketiga tanpa pinning versi (rawan dependency confusion/typosquatting)
jobs:
  build:
    steps:
      - run: npm install   # tanpa lockfile terverifikasi, versi "latest" bisa berubah
      - run: echo "$SIGNING_KEY_BASE64" | base64 -d > release-key.jks
      - run: ./gradlew assembleRelease
```

---

## 3. Metodologi Pengujian (OWASP MASTG)

Referensi MASTG: **MASTG-TEST-0206** (Testing Third-Party Libraries &
SDKs), bagian **Resiliency Against Reverse Engineering** untuk
verifikasi signing.

### 3.1 Inventarisasi SDK & dependency (static)

```bash
# Dekompilasi lalu cari signature SDK pihak ketiga yang dikenal
jadx -d output_dir app.apk
grep -rli "com/google/firebase\|com/facebook\|com/appsflyer\|com/adjust" output_dir/ | sort -u

# Kalau ada akses ke source project (whitebox/grey-box test)
cat app/build.gradle | grep implementation
./gradlew app:dependencies > dependency-tree.txt
```

### 3.2 Cek CVE untuk setiap versi dependency yang ditemukan

```bash
# OWASP Dependency-Check (kalau tersedia di environment)
dependency-check --project "app" --scan build.gradle --format HTML

# Atau cross-check manual versi yang ditemukan terhadap NVD/Snyk DB
```

### 3.3 Analisis traffic SDK — data apa yang benar-benar dikirim (dynamic, Burp)

```bash
# Setup proxy ke Burp (lihat README.md untuk CA cert setup),
# gunakan app, filter domain di Proxy History berdasarkan endpoint
# SDK yang dikenal (contoh pola, bukan domain nyata):
# *.analytics-vendor.com, *.ads-network.com, *.crashreporting.io
```

Bandingkan data yang benar-benar dikirim ke tiap endpoint SDK dengan
apa yang didokumentasikan/diizinkan oleh privacy policy app — field
PII yang muncul di request body SDK tapi tidak disebut di privacy
policy adalah temuan langsung relevan ke M02 + M06.

### 3.4 Verifikasi integritas signing APK (static)

```bash
# Cek sertifikat signing APK
apksigner verify --print-certs app.apk

# Bandingkan fingerprint certificate dengan yang dideklarasikan resmi
# oleh developer (kalau tersedia, misal di halaman Play Store/dokumentasi)
keytool -printcert -jarfile app.apk
```

### 3.5 Dynamic — Objection untuk list library native yang di-load runtime

```bash
objection -g com.example.app explore
android hooking list classes | grep -iE "facebook|adjust|appsflyer|branch" | sort -u
```

---

## 4. Mitigasi & Kode Aman

### 4.1 Pin versi dependency & scan rutin

```groovy
// Patched — versi dipin eksplisit, bukan range terbuka
dependencies {
    implementation("com.squareup.okhttp3:okhttp:4.12.0") // versi terbaru stabil, bukan 3.x lama
}
```

```yaml
# Tambahkan step scanning di CI
- name: Dependency Check
  run: ./gradlew dependencyCheckAnalyze
```

### 4.2 Signing key di secret manager, bukan repo

```yaml
# Patched — secret diambil dari secret store CI (GitHub Actions Secrets/
# Vault), tidak pernah ada di file yang ikut ter-commit
- run: echo "${{ secrets.SIGNING_KEY_BASE64 }}" | base64 -d > release-key.jks
  env:
    SIGNING_KEY_PASSWORD: ${{ secrets.SIGNING_KEY_PASSWORD }}
```

### 4.3 Audit & minimalisasi SDK yang digunakan

```kotlin
// Patched — review dokumentasi data-collection SDK sebelum integrasi,
// disable fitur collection yang tidak dibutuhkan secara eksplisit
ThirdPartyAnalytics.init(this, "sdk-key-xxxx").apply {
    setCollectDeviceId(false)       // disable kalau tidak esensial
    setAllowAdvertisingTracking(false) // sejalan dengan consent user (M06)
}
```

### 4.4 Checklist remediasi

| Lapisan | Mitigasi |
|---|---|
| Dependency | Scan CVE rutin (`dependency-check`, Snyk, GitHub Dependabot), lockfile terverifikasi checksum (`gradle.lockfile`/`Podfile.lock`) |
| Signing | Key di secret manager/HSM, bukan file plaintext di repo; aktifkan Play App Signing (Google mengelola key produksi) |
| CI/CD | Isolasi runner build, least-privilege untuk service account CI, audit log semua akses ke pipeline rilis |
| SDK vendor | Audit data-collection tiap SDK sebelum integrasi, minimalkan permission yang diberikan, review update SDK sebelum auto-update ke versi baru |
| Verifikasi | Checksum/signature verification untuk semua binary native pihak ketiga sebelum embed ke build |

---

## Referensi

| Sumber | Fungsi |
|---|---|
| MASTG-TEST-0206 | Test case resmi acuan §3 |
| [M09-insecure-data-storage.md](M09-insecure-data-storage.md) | Data yang dikumpulkan SDK pihak ketiga sering berujung disimpan tidak aman juga |
| [M06-inadequate-privacy-controls.md](M06-inadequate-privacy-controls.md) | Lanjutan — dampak privacy dari data yang dikirim SDK (§2.3-3.3) |
| [M07-insufficient-binary-protections.md](M07-insufficient-binary-protections.md) | Verifikasi integritas binary native pihak ketiga terkait §4.3 |
