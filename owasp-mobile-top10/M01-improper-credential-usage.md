# M01:2024 — Improper Credential Usage

> Pembahasan tuntas gaya Senior Mobile Pentester: root cause teknis,
> pemetaan lokasi/fitur, metodologi pengujian step-by-step (MASTG),
> dan remediasi.
>
> **Catatan kejujuran**: contoh kode & studi kasus di file ini bersifat
> **ilustratif** (nama package/domain fiktif `com.example.app`,
> `api.target.tld`) — dokumen ini murni untuk belajar konsep & teknik,
> bukan laporan temuan nyata.

---

## 0. Ringkasan & Taksonomi

M01 (baru total di edisi 2024, menggantikan "Improper Platform Usage"
2016) adalah kelas **#1** karena data riil menunjukkan ini kesalahan
paling sering & paling fatal ditemukan di app mobile — bukan soal
bagaimana credential disimpan (itu M09), tapi soal **bagaimana
credential itu dibuat, ditempatkan, dan dipakai** sejak awal.

| Sub-kelas | Inti Masalah |
|---|---|
| Hardcoded API key/secret di source/resource | Secret tertanam permanen di binary yang didistribusikan ke semua pengguna |
| Hardcoded credential backend (DB, service account) | Credential infrastruktur bocor lewat app end-user |
| Credential dikirim lewat channel tidak aman | Password/token dikirim di URL (GET query), log, atau Intent yang bisa disadap komponen lain |
| Credential dipakai di luar scope yang dimaksud | Client secret OAuth (untuk confidential client) ditanam di app publik |
| Biometric/keystore digunakan secara salah | Otentikasi biometrik cuma gating UI, tidak benar-benar mengikat ke key kriptografi |

---

## 1. Konsep & Akar Masalah

### Android

Setiap APK yang didistribusikan (Play Store, sideload, maupun internal
track) bisa **didekompilasi siapa saja** dalam hitungan menit (`jadx`,
`apktool`). Developer sering lupa bahwa "client-side" di mobile =
"public" secara default, sama presisnya dengan bundle JavaScript di
web — bedanya di web developer cenderung sudah paham ini, di mobile
banyak yang masih menganggap APK "aman" karena perlu instalasi/akses
device.

Lokasi hardcode paling umum di Android:
- String resource (`res/values/strings.xml`) — dibaca langsung dari
  APK tanpa dekompilasi bytecode sama sekali.
- Konstanta Java/Kotlin (`BuildConfig.API_KEY`, `object Constants`).
- Native library (`.so`) — perlu `strings`/disassembly tapi tetap
  terbaca, developer sering keliru mengira native = aman.
- File config (`assets/config.json`, `.env` yang ikut dibundel ke
  APK).

### iOS

Pola sama (Info.plist, konstanta Swift/Objective-C, file di bundle
`.app`), tapi binary iOS (Mach-O) butuh `class-dump`/`Hopper`/`strings`
untuk ekstraksi — bukan berarti lebih aman, hanya tooling-nya berbeda.
Keychain **sering disalahgunakan** sebagai tempat menaruh "credential
statis" yang sebenarnya seharusnya tidak pernah ada di client sama
sekali (keychain melindungi dari device lain yang mencuri, bukan dari
reverse-engineering app itu sendiri).

### Kesalahan konsep paling mendasar

> **Kalau sebuah rahasia harus ada di device pengguna untuk app bisa
> berjalan, secara arsitektur itu sudah bukan rahasia lagi** — baik
> disimpan di string plaintext, file terenkripsi lokal, Keystore/
> Keychain, atau native code. Satu-satunya yang benar-benar melindungi
> adalah: rahasia itu **tidak pernah dikirim ke device sama sekali**
> (logic yang butuh secret dipindah ke backend/BFF).

---

## 2. Skenario Eksploitasi Nyata & Contoh Kode Rentan

### 2.1 Hardcoded API key di `strings.xml`

```xml
<!-- res/values/strings.xml — VULNERABLE -->
<resources>
    <string name="app_name">MyApp</string>
    <string name="maps_api_key">AIzaSyD-9tSrke72PouQMnMX-a7eZSW0jkFMBWY</string>
    <string name="backend_admin_token">sk_live_51Hc8xKJp9...</string>
</resources>
```

`strings.xml` terbaca **langsung** dari `res/values/strings.xml` hasil
`apktool d app.apk` tanpa dekompilasi bytecode sama sekali — paling
cepat ditemukan dari semua lokasi hardcode.

### 2.2 Hardcoded client secret OAuth (public client yang disalahartikan confidential)

```kotlin
// Constants.kt — VULNERABLE
object ApiConstants {
    const val CLIENT_ID = "mobile-app-prod"
    const val CLIENT_SECRET = "9f3a1c7e2b8d4f6a0e1c5b9d7a3f2e8c" // tidak pernah boleh ada di client
    const val BASE_URL = "https://api.target.tld/v1/"
}
```

Backend yang masih mengecek `client_secret` dari request mobile berarti
memperlakukan app mobile sebagai *confidential client* — padahal
secara definisi OAuth, app yang berjalan di device pengguna **selalu**
public client. Siapapun yang dekompilasi APK mendapat `client_secret`
yang sama untuk semua pengguna.

### 2.3 Credential dikirim lewat Intent yang exported (bocor ke app lain)

```kotlin
// VULNERABLE — password diteruskan via Intent extra ke Activity yang exported
val intent = Intent(this, ProfileActivity::class.java)
intent.putExtra("session_token", sessionToken)
intent.putExtra("user_password", plainPassword) // tidak pernah boleh ada
startActivity(intent)
```

```xml
<!-- AndroidManifest.xml — exported=true tanpa permission custom -->
<activity android:name=".ProfileActivity" android:exported="true" />
```

App lain yang terinstall di device yang sama bisa mengirim Intent
langsung ke `ProfileActivity` dan (kalau activity itu membaca extra
dari Intent masuk tanpa verifikasi sumber) **membaca balik** data yang
sebelumnya ditaruh di extra, atau memicu activity dengan Intent
palsunya sendiri — lihat juga M04 untuk Intent injection lebih dalam.

### 2.4 Biometric authentication yang cuma gating UI (tidak mengikat key kriptografi)

```kotlin
// VULNERABLE — BiometricPrompt cuma dipakai sebagai "gate" boolean,
// hasil sukses/gagal tidak mengikat operasi kriptografi apapun
biometricPrompt.authenticate(promptInfo)
// ... di callback onAuthenticationSucceeded:
override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
    isUnlocked = true // VULNERABLE — cuma flag boolean di memory
    showSensitiveScreen()
}
```

Kalau `isUnlocked` cuma variabel boolean biasa, attacker yang sudah
punya kontrol runtime (Frida hook, root) bisa langsung set
`isUnlocked = true` tanpa pernah lewat sensor biometrik sama sekali —
lihat §3 untuk teknik hook-nya.

---

## 3. Metodologi Pengujian (OWASP MASTG)

Referensi MASTG: **MASTG-TEST-0014** (Testing for Hardcoded Secrets),
**MASTG-TEST-0018** (Testing Biometric Authentication).

### 3.1 Static — ekstraksi string & grep credential (Jadx/APKTool)

```bash
# Dekompilasi APK jadi Java readable
jadx -d output_dir app.apk

# Dekompilasi resource mentah (AndroidManifest, strings.xml asli)
apktool d app.apk -o app_decoded

# Grep pola credential di seluruh hasil dekompilasi
grep -rniE "(api[_-]?key|secret|password|token|AKIA[0-9A-Z]{16}|sk_live_|AIzaSy)" output_dir/ \
  --include="*.java" --include="*.xml"

# Grep spesifik di string resource
cat app_decoded/res/values/strings.xml | grep -iE "key|secret|token|password"
```

### 3.2 Static — cari secret di native library

```bash
# Ekstrak string printable dari .so
strings lib/arm64-v8a/libnative.so | grep -iE "key|secret|token"

# Kalau di-strip, perlu disassembly (Ghidra/IDA) — di luar scope file ini,
# lihat M07 untuk teknik anti-reversing yang menghalangi langkah ini
```

### 3.3 Dynamic — intercept traffic untuk lihat credential yang benar-benar dipakai (Burp Suite)

```bash
# Setup proxy di device/emulator mengarah ke Burp (lihat README.md
# repo untuk setup CA cert & bypass pinning)
# Lalu pakai app secara normal, cek Proxy > HTTP History
# Cari header Authorization, body request login/refresh-token
```

Kalau Burp tidak bisa intercept karena certificate pinning aktif,
lanjut §3.4.

### 3.4 Dynamic — bypass pinning & hook runtime dengan Frida (verifikasi §2.4)

```bash
# Setup frida-server di device/emulator rooted
frida-ps -U | grep com.example.app

# Bypass SSL pinning umum (script publik objection/frida-codeshare)
frida -U -f com.example.app -l ssl-pinning-bypass.js --no-pause

# Hook fungsi callback biometric untuk verifikasi §2.4 (contoh pola generik)
frida -U -f com.example.app -l hook-biometric-callback.js --no-pause
```

```javascript
// hook-biometric-callback.js — contoh pola generik verifikasi M01 §2.4
Java.perform(function () {
    var Activity = Java.use("com.example.app.MainActivity");
    Activity.onAuthenticationSucceeded.implementation = function (result) {
        console.log("[*] onAuthenticationSucceeded dipanggil TANPA sentuh sensor");
        this.onAuthenticationSucceeded(result);
    };
    // Panggil langsung tanpa pernah memicu prompt biometrik:
    // Activity.onAuthenticationSucceeded(null);
});
```

Kalau callback itu bisa dipanggil langsung lewat Frida tanpa pernah
melewati prompt biometrik asli, dan hasilnya langsung membuka data
sensitif — confirmed M01 §2.4 (biometric cuma gating UI, bukan
cryptographic binding).

### 3.5 Dynamic — Objection untuk eksplorasi cepat tanpa script custom

```bash
objection -g com.example.app explore
# Di dalam shell objection:
android keystore list              # cek key tersimpan di Android Keystore
android hooking search classes token   # cari class yang namanya mengandung "token"
memory search "sk_live_" --string      # cari string credential langsung di memory runtime
```

`memory search` sangat efektif menemukan secret yang **sengaja
di-obfuscate di static analysis** (base64/XOR sederhana) tapi tetap
muncul plaintext di memory saat runtime karena pada akhirnya harus
di-decode untuk dipakai.

---

## 4. Mitigasi & Kode Aman

### 4.1 Pindahkan secret ke backend (BFF pattern)

```kotlin
// Patched — app TIDAK menyimpan API key pihak ketiga sama sekali,
// request lewat backend sendiri yang menyimpan secret-nya
suspend fun fetchMapData(query: String): MapResult {
    return apiService.proxyMapsRequest(query) // backend yang pegang Maps API key
}
```

### 4.2 OAuth PKCE untuk public client (tanpa client_secret)

```kotlin
// Patched — Authorization Code + PKCE, tidak ada client_secret di app
val codeVerifier = generateCodeVerifier() // random, disimpan di memory saja
val codeChallenge = sha256Base64Url(codeVerifier)
val authUrl = "https://auth.target.tld/authorize" +
    "?client_id=$CLIENT_ID&response_type=code" +
    "&code_challenge=$codeChallenge&code_challenge_method=S256" +
    "&redirect_uri=$REDIRECT_URI"
```

### 4.3 Biometric yang benar-benar mengikat ke key kriptografi

```kotlin
// Patched — BiometricPrompt dengan CryptoObject, hasil sukses TERIKAT
// pada operasi dekripsi key yang disimpan di Android Keystore (butuh
// setUserAuthenticationRequired(true) saat generate key)
val cipher = Cipher.getInstance("AES/GCM/NoPadding")
cipher.init(Cipher.DECRYPT_MODE, secretKey, GCMParameterSpec(128, iv))
val cryptoObject = BiometricPrompt.CryptoObject(cipher)

biometricPrompt.authenticate(promptInfo, cryptoObject)
// onAuthenticationSucceeded hanya dipanggil JIKA cipher berhasil dieksekusi
// via sensor asli — tidak bisa dipalsukan cuma dengan hook boolean flag,
// karena key-nya sendiri terkunci di hardware-backed Keystore
```

### 4.4 Checklist remediasi

| Lapisan | Mitigasi |
|---|---|
| Arsitektur | Secret infrastruktur/backend TIDAK PERNAH ditempatkan di client; gunakan BFF/proxy untuk API key pihak ketiga |
| OAuth | Public client (semua app mobile) pakai Authorization Code + PKCE, tidak pernah `client_secret` statis |
| Biometric | Selalu ikat ke `CryptoObject`/Keystore hardware-backed, jangan jadikan boolean flag gating semata |
| IPC | Komponen (`Activity`/`Service`/`Receiver`) yang membawa data sensitif di Intent tidak `exported` kecuali memang perlu, dan divalidasi sumbernya (lihat M04) |
| Build pipeline | Secret scanning (`gitleaks`/`trufflehog`) sebelum build release, audit `strings.xml`/`BuildConfig` sebelum rilis |

---

## Referensi

| Sumber | Fungsi |
|---|---|
| MASTG-TEST-0014, MASTG-TEST-0018 | Test case resmi acuan §3 |
| [M09-insecure-data-storage.md](M09-insecure-data-storage.md) | Lanjutan — bagaimana credential **disimpan** setelah didapat, beda root cause dengan M01 |
| [M05-insecure-communication.md](M05-insecure-communication.md) | Bypass pinning (§3.3-3.4) dibahas lebih dalam di sana |
