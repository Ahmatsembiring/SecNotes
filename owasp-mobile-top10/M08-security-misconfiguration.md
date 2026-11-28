# M08:2024 — Security Misconfiguration

> Analog ke A05 Security Misconfiguration di web, tapi dengan
> permukaan konfigurasi khas mobile: `AndroidManifest.xml`,
> `Info.plist`/entitlements, serta konfigurasi backend/cloud yang
> dipakai khusus oleh app mobile (Firebase, push notification
> service, dsb).

---

## 0. Ringkasan & Taksonomi

| Sub-kelas | Inti Masalah |
|---|---|
| Komponen exported tanpa alasan jelas | `Activity`/`Service`/`Provider`/`Receiver` exported secara default/ceroboh (lihat juga M04 untuk eksploitasinya) |
| Backup/clone data diizinkan tanpa enkripsi | `android:allowBackup="true"` membuat data app bisa di-extract via `adb backup` tanpa root |
| Permission berlebihan (over-privileged) | App minta permission yang jauh melebihi kebutuhan fungsional |
| Konfigurasi cloud backend default/terbuka | Firebase Realtime Database/Firestore rules default "allow all", bucket storage publik |
| Logging berlebihan di build produksi | `Log.d`/`print` menampilkan data sensitif ke `logcat`/console yang bisa dibaca app lain dengan permission tertentu |

---

## 1. Konsep & Akar Masalah

### Android — `AndroidManifest.xml` adalah permukaan konfigurasi utama

Manifest mendeklarasikan **semua** permukaan app yang bisa diakses
dari luar: komponen exported (lihat M04), permission yang diminta,
apakah backup diizinkan, apakah app bisa di-debug (M07). Kesalahan
konfigurasi di sini **tidak butuh bug kode sama sekali** — cukup
deklarasi yang ceroboh untuk membuka permukaan serangan besar.

### iOS — `Info.plist` & entitlements

Pola setara: `Info.plist` mendeklarasikan URL scheme, capability
(App Groups, Keychain Sharing), dan usage description. Entitlements
file menentukan akses ke fitur sistem (Associated Domains, Push
Notification). Kesalahan umum: App Group/Keychain Access Group
dibagikan ke app lain yang lebih luas dari yang seharusnya, membuka
akses data antar-app yang tidak diinginkan.

### Konfigurasi cloud backend — perluasan dari dunia mobile-first (BaaS)

Banyak app mobile modern dibangun di atas **Backend-as-a-Service**
(Firebase, AWS Amplify, Supabase) — konfigurasi default platform ini
seringkali **"allow all" untuk kemudahan development**, dan developer
lupa mengganti ke security rules yang ketat sebelum rilis produksi.
Ini salah satu sumber data breach mobile app paling sering terjadi di
dunia nyata karena **tidak butuh reverse-engineering app sama
sekali** — cukup tahu URL/project ID (yang selalu ada di `strings.xml`/
`google-services.json` dalam APK) dan security rules yang longgar
akan langsung membuka akses ke seluruh database.

---

## 2. Skenario Eksploitasi Nyata & Contoh Kode/Konfigurasi Rentan

### 2.1 `allowBackup="true"` membuka ekstraksi data tanpa root

```xml
<!-- AndroidManifest.xml — VULNERABLE -->
<application android:allowBackup="true" ...>
```

```bash
# Tanpa root, siapapun dengan akses fisik/ADB ke device bisa ekstrak
# seluruh data app (SharedPreferences, database SQLite, file internal)
adb backup -f backup.ab com.example.app
# Konversi .ab ke .tar lalu extract (abe.jar atau tool setara)
java -jar abe.jar unpack backup.ab backup.tar
tar -xf backup.tar
# Isi: apps/com.example.app/sp/*.xml (SharedPreferences, kadang berisi token/credential)
```

### 2.2 Firebase Realtime Database dengan security rules default (allow all)

```json
// Firebase Realtime Database Rules — VULNERABLE (default/belum dikonfigurasi)
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

```bash
# Project ID & URL Firebase selalu ada di dalam APK (google-services.json)
unzip -p app.apk assets/google-services.json 2>/dev/null || \
  jadx -d output_dir app.apk && grep -r "firebaseio.com" output_dir/resources/

# Dengan rules "allow all", seluruh database bisa dibaca TANPA otentikasi apapun
curl -s "https://example-project.firebaseio.com/.json"
# Kalau return seluruh isi database (user records, dsb) → confirmed critical
```

### 2.3 Over-privileged permission request

```xml
<!-- AndroidManifest.xml — VULNERABLE, app foto-editing minta akses jauh
     di luar kebutuhan fungsionalnya -->
<uses-permission android:name="android.permission.READ_SMS" />
<uses-permission android:name="android.permission.READ_CALL_LOG" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
```

Permission berlebihan memperbesar **blast radius** kalau app
kompromis (lewat bug lain atau SDK pihak ketiga nakal — lihat M02) —
makin banyak permission yang diberikan, makin banyak data yang bisa
diambil sekali app itu disusupi.

### 2.4 Logging data sensitif ke `logcat` di build produksi

```kotlin
// VULNERABLE — log ini tetap ada di build release, bisa dibaca
// app lain yang punya permission READ_LOGS (di versi Android lama)
// atau terlihat langsung kalau device terhubung ke komputer (adb logcat)
Log.d("AuthDebug", "Login berhasil, token: $accessToken, password hash: $passwordHash")
```

```bash
# Verifikasi langsung — pasang device/emulator, pakai app, baca logcat
adb logcat | grep -i "AuthDebug"
```

---

## 3. Metodologi Pengujian (OWASP MASTG)

Referensi MASTG: **MASTG-TEST-0001 s.d. 0005** (App Permissions,
Backup, Configuration Review).

### 3.1 Static — review lengkap `AndroidManifest.xml`

```bash
apktool d app.apk -o app_decoded
cat app_decoded/AndroidManifest.xml | grep -E "allowBackup|debuggable|exported|uses-permission"
```

### 3.2 Static — cari konfigurasi cloud backend (Firebase/AWS) dari resource APK

```bash
jadx -d output_dir app.apk
grep -r "firebaseio.com\|firebasestorage.googleapis.com\|amazonaws.com" output_dir/resources/ output_dir/sources/ 2>/dev/null
find output_dir -iname "google-services.json" -exec cat {} \;
```

### 3.3 Dynamic — verifikasi Firebase rules secara langsung (unauth, read-only check)

```bash
# Hanya verifikasi — JANGAN tulis/ubah data (sesuai scope/RoE kalau ada program)
curl -s "https://<project-id>.firebaseio.com/.json?print=pretty"
curl -s "https://firestore.googleapis.com/v1/projects/<project-id>/databases/(default)/documents"
```

### 3.4 Dynamic — ekstrak backup app via ADB (verifikasi §2.1)

```bash
adb backup -f backup.ab com.example.app
java -jar abe.jar unpack backup.ab backup.tar
tar -xf backup.tar && find . -iname "*.xml" -o -iname "*.db" | xargs grep -l "token\|password" 2>/dev/null
```

### 3.5 Dynamic — audit logcat selama flow penuh app (login, transaksi, dsb)

```bash
adb logcat -c   # clear dulu
# Jalankan app, lakukan login + aksi sensitif
adb logcat | grep -iE "token|password|secret|auth" | tee logcat-audit.txt
```

### 3.6 Static — audit permission vs fungsionalitas aktual

Bandingkan daftar `<uses-permission>` di manifest terhadap fitur yang
benar-benar ada di UI app — permission tanpa fitur pendamping yang
jelas (misal `READ_SMS` di app yang tidak ada fitur baca OTP otomatis)
adalah temuan langsung.

---

## 4. Mitigasi & Kode Aman

### 4.1 Disable backup untuk app dengan data sensitif

```xml
<!-- Patched -->
<application android:allowBackup="false" ...>
<!-- Atau kalau butuh backup tapi selektif: -->
<application android:allowBackup="true"
              android:fullBackupContent="@xml/backup_rules">
```

```xml
<!-- res/xml/backup_rules.xml — exclude data sensitif dari backup -->
<full-backup-content>
    <exclude domain="sharedpref" path="auth_prefs.xml" />
    <exclude domain="database" path="secure.db" />
</full-backup-content>
```

### 4.2 Firebase security rules berbasis autentikasi & ownership

```json
// Patched — hanya user terautentikasi yang bisa baca/tulis data miliknya sendiri
{
  "rules": {
    "users": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid"
      }
    }
  }
}
```

### 4.3 Minimal permission (principle of least privilege)

```xml
<!-- Patched — hanya permission yang benar-benar dipakai fitur app -->
<uses-permission android:name="android.permission.CAMERA" />
<!-- Hapus semua permission yang tidak punya fitur pendamping jelas -->
```

### 4.4 Logging aman — strip di build produksi

```kotlin
// Patched — wrapper logging yang otomatis no-op di build release
object SafeLog {
    fun d(tag: String, message: String) {
        if (BuildConfig.DEBUG) Log.d(tag, message) // hanya aktif di debug build
    }
}
// Dan JANGAN PERNAH log credential/token sama sekali, bahkan di debug build
```

### 4.5 Checklist remediasi

| Lapisan | Mitigasi |
|---|---|
| Manifest | `allowBackup="false"` (atau rules selektif), `debuggable="false"`, exported minimal (lihat M04) |
| Cloud backend | Security rules berbasis auth & ownership, bukan default allow-all; audit rutin sebelum rilis |
| Permission | Minta hanya yang benar-benar dipakai, gunakan runtime permission request dengan justifikasi jelas ke user |
| Logging | Strip semua log sensitif di build release, audit `logcat` sebagai bagian QA rutin sebelum rilis |

---

## Referensi

| Sumber | Fungsi |
|---|---|
| MASTG-TEST-0001 s.d. 0005 | Test case resmi acuan §3 |
| [M04-insufficient-input-output-validation.md](M04-insufficient-input-output-validation.md) | Eksploitasi komponen exported (bagian dari misconfiguration ini juga) |
| [M09-insecure-data-storage.md](M09-insecure-data-storage.md) | Data yang terekspos lewat backup (§2.1) juga relevan ke kelas penyimpanan data |
