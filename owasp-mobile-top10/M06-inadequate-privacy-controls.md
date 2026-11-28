# M06:2024 — Inadequate Privacy Controls

> Kelas tersendiri sejak 2024 (dulu campur ke M02 "Insecure Data
> Storage" edisi 2016) — didorong oleh regulasi (GDPR, CCPA, App
> Store Privacy Labels, Google Play Data Safety) dan temuan nyata
> bahwa banyak app **mengumpulkan data jauh lebih banyak** dari yang
> dideklarasikan ke pengguna/regulator.

---

## 0. Ringkasan & Taksonomi

| Sub-kelas | Inti Masalah |
|---|---|
| Over-collection data tanpa consent jelas | Data dikumpulkan "karena SDK default-nya begitu", bukan karena kebutuhan fungsional |
| Tracking tanpa consent eksplisit (ATT/consent banner) | Device fingerprinting/advertising ID dikumpulkan sebelum user memberi izin, atau meski user menolak |
| Privacy label/manifest tidak sesuai perilaku aktual | App Store Privacy Label (iOS) / Data Safety Section (Google Play) tidak mencerminkan data yang benar-benar dikirim |
| Data sensitif bocor lewat channel tidak disangka | Screenshot otomatis OS menangkap data sensitif (app switcher), clipboard, notification preview |
| Retention data melebihi kebutuhan | Data pribadi disimpan tanpa batas waktu jelas, tidak ada mekanisme hapus data permanen sesuai permintaan user |

---

## 1. Konsep & Akar Masalah

### Kenapa ini jadi kelas tersendiri

Berbeda dari M09 (Insecure Data Storage — **bagaimana** data disimpan
tidak aman secara teknis), M06 soal **data apa yang seharusnya
dikumpulkan sama sekali**. Sebuah app bisa mengenkripsi semua data
dengan sempurna (lolos M09) tapi tetap melanggar M06 kalau data itu
dikumpulkan tanpa dasar hukum/consent yang jelas, atau tidak sesuai
dengan apa yang dideklarasikan ke pengguna.

### Sumber over-collection paling umum: SDK pihak ketiga (relasi ke M02)

SDK ads/analytics seringkali **by default** mengumpulkan:
- Advertising ID (`GAID` Android / `IDFA` iOS).
- Device fingerprint (model, OS version, screen resolution,
  kombinasi sensor — cukup unik untuk identifikasi individual tanpa
  perlu ID eksplisit).
- Lokasi (bahkan saat app tidak secara eksplisit meminta izin lokasi
  untuk fitur user-facing apapun).

Developer app sering tidak sadar ini terjadi "di belakang layar" SDK
tanpa kode eksplisit yang mereka tulis sendiri — lihat M02 §2.3.

### Platform enforcement: ATT (iOS) & Data Safety (Android)

- **iOS App Tracking Transparency (ATT)**: wajib sejak iOS 14.5,
  app harus minta izin eksplisit (`ATTrackingManager`) sebelum
  mengakses IDFA untuk tracking cross-app. Melewati prompt ini
  (misal akses fingerprint lain sebagai pengganti IDFA setelah user
  menolak) melanggar kebijakan **dan** prinsip M06.
- **Google Play Data Safety Section**: developer wajib deklarasikan
  data apa yang dikumpulkan/dibagikan — ketidaksesuaian antara
  deklarasi dan traffic aktual adalah temuan langsung (§3.3).

---

## 2. Skenario Eksploitasi Nyata & Contoh Kode/Konfigurasi Rentan

### 2.1 Advertising ID diakses sebelum consent/ATT prompt

```swift
// VULNERABLE (iOS) — IDFA diakses sebelum ATTrackingManager.requestTrackingAuthorization
import AdSupport
let idfa = ASIdentifierManager.shared().advertisingIdentifier.uuidString
sendToAnalytics(idfa) // dikirim tanpa pernah menampilkan prompt consent
```

```kotlin
// VULNERABLE (Android) — GAID diakses tanpa cek status consent/opt-out
val adInfo = AdvertisingIdClient.getAdvertisingIdInfo(context)
analytics.track("device_id", adInfo.id) // tidak cek adInfo.isLimitAdTrackingEnabled
```

### 2.2 Device fingerprinting sebagai pengganti ID yang di-reset user

```kotlin
// VULNERABLE — user sudah reset advertising ID untuk privacy, tapi app
// membangun fingerprint alternatif dari kombinasi sensor/device info
// yang secara praktik tetap mengidentifikasi device yang sama
val fingerprint = "${Build.MODEL}-${Build.MANUFACTURER}-${screenDensity}-" +
    "${installedFontsHash}-${sensorListHash}"
analytics.track("stable_device_id", fingerprint) // bypass niat user untuk reset identitas
```

Ini secara teknis bukan "akses IDFA/GAID" (jadi platform check mungkin
lolos), tapi secara **tujuan** melanggar prinsip consent — regulator
privasi (GDPR) & kebijakan app store modern memperlakukan fingerprinting
jenis ini sama seriusnya dengan tracking ID eksplisit.

### 2.3 Screenshot/App Switcher menangkap data sensitif

```kotlin
// VULNERABLE — tidak ada FLAG_SECURE di Activity yang menampilkan data finansial
class AccountBalanceActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_balance)
        // Tidak ada: window.setFlags(WindowManager.LayoutParams.FLAG_SECURE, ...)
    }
}
```

OS Android otomatis mengambil screenshot untuk App Switcher/Recents
setiap kali app dipindah ke background — tanpa `FLAG_SECURE`,
screenshot ini (berisi saldo rekening, nomor kartu, dsb) tersimpan di
cache screenshot sistem yang bisa diakses app lain dengan permission
tertentu, atau terlihat langsung di Recents oleh siapapun yang
memegang device fisik.

### 2.4 Privacy label tidak sesuai perilaku aktual

```
// App Store Privacy Label (deklarasi developer) menyatakan:
"Data Not Collected" — untuk kategori "Location"

// Tapi traffic aktual (ditemukan lewat Burp, lihat §3.3):
POST /api/v2/telemetry HTTP/1.1
{"lat": -6.2088, "lng": 106.8456, "accuracy": 5.2, "timestamp": ...}
```

Ketidaksesuaian ini adalah pelanggaran langsung terhadap kebijakan
App Store **dan** regulasi privasi (data dikumpulkan tanpa dasar
transparansi yang benar kepada pengguna).

---

## 3. Metodologi Pengujian (OWASP MASTG)

Referensi MASTG: bagian **Testing Code Quality and Privacy** (ekstraksi
data runtime), **MASTG-TEST-0010** (Testing for Sensitive Data in
Auto-Generated Screenshots).

### 3.1 Static — cek permission & library tracking di manifest/Info.plist

```bash
apktool d app.apk -o app_decoded
grep -E "ACCESS_FINE_LOCATION|ACCESS_COARSE_LOCATION|READ_CONTACTS|AD_ID" \
  app_decoded/AndroidManifest.xml

# iOS — cek Info.plist untuk usage description yang terkait privacy
grep -A1 "UsageDescription" Info.plist
```

### 3.2 Static — cek apakah `FLAG_SECURE` diterapkan di screen sensitif

```bash
jadx -d output_dir app.apk
grep -rn "FLAG_SECURE" output_dir/sources/ | grep -i "activity"
# Bandingkan dengan daftar Activity yang menampilkan data finansial/sensitif —
# kalau tidak ketemu FLAG_SECURE di Activity itu, lanjut verifikasi §3.4
```

### 3.3 Dynamic — audit traffic lengkap vs privacy label (Burp, metodis)

```bash
# Setup proxy ke Burp (README.md), lalu:
# 1. Buka app tanpa pernah memberi consent/izin apapun
# 2. Catat SEMUA request yang terjadi di 60 detik pertama (sebelum interaksi user)
# 3. Untuk setiap domain tujuan, cek apakah field PII/lokasi/device-fingerprint
#    muncul di body — cross-check dengan privacy label yang dideklarasikan
```

### 3.4 Dynamic — verifikasi App Switcher screenshot capture

```bash
# Buka screen sensitif, lalu pindah ke home (background app)
adb shell input keyevent KEYCODE_HOME

# Cek apakah screenshot tersimpan
adb shell ls -la /data/system_ce/0/snapshots/ 2>/dev/null
# (butuh root untuk akses path ini langsung — alternatif tanpa root:
# cek visual di Recents apps secara manual/screenshot)
```

### 3.5 Dynamic — hook API advertising ID dengan Frida untuk cek timing akses

```javascript
// hook-adid-timing.js — cek apakah GAID diakses SEBELUM consent diberikan
Java.perform(function () {
    var AdvertisingIdClient = Java.use("com.google.android.gms.ads.identifier.AdvertisingIdClient");
    AdvertisingIdClient.getAdvertisingIdInfo.overload('android.content.Context')
        .implementation = function (ctx) {
            console.log("[*] getAdvertisingIdInfo dipanggil — stack trace:");
            console.log(Java.use("android.util.Log").getStackTraceString(
                Java.use("java.lang.Exception").$new()));
            return this.getAdvertisingIdInfo(ctx);
        };
});
```

Jalankan hook ini **sebelum** menyentuh consent dialog apapun di UI —
kalau fungsi ini terpanggil sebelum consent diberikan, confirmed M06
§2.1.

---

## 4. Mitigasi & Kode Aman

### 4.1 Minta consent sebelum akses tracking ID (ATT-compliant)

```swift
// Patched (iOS)
import AppTrackingTransparency

ATTrackingManager.requestTrackingAuthorization { status in
    if status == .authorized {
        let idfa = ASIdentifierManager.shared().advertisingIdentifier.uuidString
        sendToAnalytics(idfa)
    }
    // Kalau ditolak: JANGAN bangun fingerprint alternatif sebagai pengganti
}
```

### 4.2 `FLAG_SECURE` untuk screen sensitif

```kotlin
// Patched
override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    window.setFlags(WindowManager.LayoutParams.FLAG_SECURE,
                     WindowManager.LayoutParams.FLAG_SECURE)
    setContentView(R.layout.activity_balance)
}
```

### 4.3 Audit data-collection sebelum rilis & sinkronkan privacy label

```kotlin
// Patched — toggle collection eksplisit berdasarkan consent state,
// bukan default-on dari SDK
analyticsConfig.apply {
    setLocationCollectionEnabled(userConsent.locationGranted)
    setAdvertisingIdEnabled(userConsent.trackingGranted)
    setDeviceFingerprintEnabled(false) // disable eksplisit kalau tidak esensial
}
```

### 4.4 Checklist remediasi

| Lapisan | Mitigasi |
|---|---|
| Consent | Minta izin eksplisit sebelum akses tracking ID/lokasi/kontak, hormati penolakan (jangan cari jalan alternatif fingerprinting) |
| UI | `FLAG_SECURE` (Android) / disable screenshot di background (iOS, via `UIScreen` blur overlay) untuk screen finansial/sensitif |
| Deklarasi | Privacy label/Data Safety Section disinkronkan dengan traffic aktual, audit rutin tiap rilis |
| SDK | Konfigurasi tiap SDK pihak ketiga eksplisit untuk minimalkan collection sesuai kebutuhan fungsional nyata (lihat M02 §4.3) |
| Retention | Definisikan & implementasikan retention policy jelas, sediakan mekanisme hapus data permanen sesuai permintaan user (GDPR Right to Erasure) |

---

## Referensi

| Sumber | Fungsi |
|---|---|
| MASTG-TEST-0010, bagian Privacy Testing | Test case resmi acuan §3 |
| [M02-inadequate-supply-chain-security.md](M02-inadequate-supply-chain-security.md) | SDK pihak ketiga sebagai sumber utama over-collection |
| [M09-insecure-data-storage.md](M09-insecure-data-storage.md) | Beda root cause — M09 soal keamanan teknis penyimpanan, M06 soal legalitas/consent pengumpulan |
