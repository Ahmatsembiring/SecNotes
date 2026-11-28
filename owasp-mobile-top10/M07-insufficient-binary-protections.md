# M07:2024 — Insufficient Binary Protections

> Kelas baru total di edisi 2024 — tidak ada representasi eksplisit
> di Mobile Top 10 2016. Fokus ke **resiliency**: seberapa sulit binary
> app (APK/IPA) di-reverse-engineer, dimodifikasi (tamper), dan
> dijalankan di environment yang dikuasai attacker (root/jailbreak,
> Frida, emulator).

---

## 0. Ringkasan & Taksonomi

| Sub-kelas | Inti Masalah |
|---|---|
| Tidak ada obfuscation kode | Nama class/method/variable asli tetap ada di binary rilis, mempermudah reverse-engineering |
| Tidak ada deteksi root/jailbreak | App berjalan normal di device yang sudah di-root/jailbreak tanpa mitigasi tambahan |
| Tidak ada deteksi runtime instrumentation (Frida/Xposed) | App tidak mendeteksi proses hooking yang aktif, memudahkan bypass semua kontrol lain (M01, M03, M05) |
| Tidak ada tamper/integrity check | App tidak verifikasi signature/checksum dirinya sendiri saat runtime, mudah dimodifikasi & didistribusikan ulang (repackaging) |
| Debuggable flag aktif di build rilis | `android:debuggable="true"` di manifest produksi mempermudah attach debugger langsung |

---

## 1. Konsep & Akar Masalah

### Kenapa "binary protection" bukan solusi mutlak, tapi tetap wajib

Prinsip keamanan klasik: **tidak ada proteksi client-side yang
benar-benar tidak bisa dibypass** di device yang attacker kuasai
secara fisik/root penuh — ini sejalan dengan prinsip M03 (satu-satunya
tempat sah untuk authz adalah server). Tapi itu **tidak berarti
binary protection tidak berguna**: tujuannya adalah **menaikkan biaya
& waktu** yang dibutuhkan attacker, cukup untuk membuat sebagian besar
attacker oportunis menyerah, dan memperlambat attacker serius sehingga
ada waktu untuk deteksi & respons di sisi lain (server-side monitoring,
device attestation).

### Hubungan M07 dengan kelas lain (ini "meta-layer")

M07 secara unik **melindungi efektivitas kelas lain**: pinning
TLS (M05) percuma kalau Frida bisa hook fungsi pengecekannya tanpa
terdeteksi; credential tersembunyi (M01) percuma kalau app bisa
didekompilasi tanpa obfuscation sama sekali. M07 adalah lapisan
"membuat eksploitasi kelas lain lebih sulit", bukan kelas yang berdiri
independen.

### Android — root detection & attestation

Platform Android modern menyediakan **Play Integrity API**
(pengganti SafetyNet) yang memberi attestation dari Google tentang
integritas device & app ke server — ini jauh lebih kuat dari
deteksi root manual di client (yang selalu bisa di-bypass dengan
Magisk Hide/Zygisk, module penyembunyi root).

### iOS — jailbreak detection

Teknik serupa (cek `Cydia.app`, cek kemampuan menulis ke `/private`,
cek dynamic library yang di-inject) — sama rentannya di-bypass kalau
hanya diimplementasikan sendiri tanpa lapisan tambahan (DeviceCheck/
App Attest dari Apple).

---

## 2. Skenario Eksploitasi Nyata & Contoh Kode/Konfigurasi Rentan

### 2.1 Debuggable flag aktif di build rilis

```xml
<!-- AndroidManifest.xml — VULNERABLE, ikut ke APK produksi karena
     build.gradle tidak membedakan debug vs release dengan benar -->
<application android:debuggable="true" ...>
```

```bash
# Dengan debuggable=true, siapapun bisa attach JDWP debugger
# langsung ke proses app tanpa root sama sekali:
adb shell am start -D -n com.example.app/.MainActivity
jdb -attach localhost:8700
```

### 2.2 Tidak ada obfuscation — nama class/method asli terlihat jelas

```bash
# Dekompilasi APK tanpa obfuscation (ProGuard/R8 tidak aktif)
jadx -d output_dir app.apk
cat output_dir/sources/com/example/app/payment/PaymentProcessor.java
# Nama class, method, bahkan nama variabel lokal ASLI semua terbaca —
# logic bisnis (termasuk validasi harga, diskon, fraud check) terbuka penuh
```

```groovy
// build.gradle — VULNERABLE, minifyEnabled false di release
buildTypes {
    release {
        minifyEnabled false  // harus true, plus shrinkResources + ProGuard rules
        proguardFiles getDefaultProguardFile('proguard-android-optimize.txt')
    }
}
```

### 2.3 Tidak ada deteksi root — logic sensitif tetap jalan penuh di device rooted

```kotlin
// VULNERABLE — tidak ada pengecekan root sama sekali sebelum
// menjalankan fitur finansial sensitif (mis. transfer, pembayaran)
fun processPayment(amount: Double) {
    apiService.submitPayment(amount) // berjalan normal walau device rooted
}
```

Di device rooted, attacker bisa memodifikasi memory runtime
(Frida/Xposed module) untuk mengubah `amount` **setelah** validasi UI
tapi **sebelum** request benar-benar dikirim — kalau server tidak
re-validasi (lihat M03 §4.1), ini jadi eksploitasi harga/jumlah
transaksi penuh.

### 2.4 Tidak ada integrity check — app mudah di-repackage & didistribusikan ulang

```kotlin
// VULNERABLE — tidak ada verifikasi signature diri sendiri saat runtime
override fun onCreate() {
    super.onCreate()
    // Tidak ada pengecekan apapun terhadap signing certificate app
}
```

Attacker bisa dekompilasi APK, modifikasi logic (misal hapus validasi
lisensi/ads, atau sisipkan malware), lalu **re-sign dengan key sendiri**
dan distribusikan ulang (sideload/app store pihak ketiga) sebagai
"versi modifikasi" dari app asli — tanpa integrity check, app tidak
pernah tahu dirinya sudah dimodifikasi.

---

## 3. Metodologi Pengujian (OWASP MASTG)

Referensi MASTG: **MASTG-TEST-0049 s.d. 0056** (Resiliency Against
Reverse Engineering: Debugging, Root Detection, Anti-Tampering,
Obfuscation).

### 3.1 Static — cek flag debuggable & minify di manifest/build

```bash
apktool d app.apk -o app_decoded
grep "android:debuggable" app_decoded/AndroidManifest.xml
# Kalau "true" ikut APK yang didistribusikan publik → confirmed M07 §2.1
```

### 3.2 Static — nilai tingkat obfuscation hasil dekompilasi

```bash
jadx -d output_dir app.apk
# Cek apakah nama class/method masih bermakna (com.example.app.payment.PaymentProcessor)
# atau sudah diacak (a.a.a.b / com.example.app.a.a) — yang kedua indikasi ProGuard/R8 aktif
find output_dir/sources -name "*.java" | xargs grep -l "class" | head -20
```

### 3.3 Dynamic — cek root detection dengan device/emulator rooted

```bash
# Jalankan app di emulator rooted (lihat README.md untuk setup)
# Perhatikan apakah app menolak berjalan/menampilkan warning,
# atau berjalan normal tanpa indikasi apapun

# Verifikasi status root emulator terlebih dahulu
adb shell su -c "id"  # harus return uid=0(root) kalau rooting berhasil
```

### 3.4 Dynamic — bypass root detection dengan Frida (verifikasi kekuatan deteksi)

```javascript
// hook-root-detection-bypass.js — hook fungsi umum yang dipakai cek root
Java.perform(function () {
    var RootUtils = Java.use("com.example.app.security.RootDetection"); // nama class contoh
    RootUtils.isDeviceRooted.implementation = function () {
        console.log("[*] isDeviceRooted() dipanggil, hasil asli: " + this.isDeviceRooted());
        return false; // paksa selalu "tidak rooted"
    };
});
```

```bash
frida -U -f com.example.app -l hook-root-detection-bypass.js --no-pause
# Kalau app tetap berjalan normal + fitur sensitif (M02 §2.3) tetap bisa
# dipakai setelah hook ini → deteksi root TERBUKTI bisa dibypass semudah ini
```

### 3.5 Dynamic — Objection untuk eksplorasi anti-Frida cepat

```bash
objection -g com.example.app explore
android root disable   # coba disable deteksi root built-in objection
android sslpinning disable
```

Kalau Objection sendiri bisa attach **tanpa app crash/menolak** sejak
awal, itu indikasi tidak ada deteksi runtime instrumentation (Frida
detection) sama sekali.

---

## 4. Mitigasi & Kode Aman

### 4.1 Build config terpisah tegas debug vs release

```groovy
// Patched
buildTypes {
    debug {
        debuggable true
    }
    release {
        debuggable false
        minifyEnabled true
        shrinkResources true
        proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
    }
}
```

### 4.2 Multi-layer root/tamper detection + server-side attestation (bukan cuma client check)

```kotlin
// Patched — kombinasi deteksi client (lapisan pertama, mudah di-bypass
// tapi menyaring attacker oportunis) + Play Integrity API (lapisan kedua,
// attestation dari Google yang jauh lebih sulit dipalsukan)
fun checkDeviceIntegrity() {
    val clientSideSuspicious = RootDetection.multipleChecks() // beberapa teknik sekaligus, bukan satu check tunggal

    integrityManager.requestIntegrityToken(
        IntegrityTokenRequest.builder()
            .setNonce(generateServerNonce())
            .build()
    ).addOnSuccessListener { response ->
        // Token dikirim ke BACKEND untuk diverifikasi ke Google —
        // keputusan akhir "boleh lanjut transaksi atau tidak" di server,
        // bukan di client (selaras prinsip M03 §4.1)
        apiService.verifyIntegrityToken(response.token())
    }
}
```

### 4.3 Checklist remediasi

| Lapisan | Mitigasi |
|---|---|
| Build | `debuggable=false` + `minifyEnabled=true`/ProGuard-R8 untuk SEMUA build yang didistribusikan |
| Obfuscation | Nama class/method/variable diacak di release; pertimbangkan tambahan string encryption untuk logic sangat sensitif |
| Root/jailbreak | Multiple detection techniques (bukan satu check tunggal yang mudah di-patch), kombinasikan dengan Play Integrity API (Android) / DeviceCheck/App Attest (iOS) |
| Anti-tamper | Verifikasi signing certificate diri sendiri saat runtime, tolak jalan kalau signature tidak cocok dengan yang resmi |
| Keputusan akhir | Lapisan proteksi client HANYA pelengkap — keputusan "boleh transaksi/tidak" untuk aksi sensitif tetap divalidasi ulang di server berdasarkan sinyal integrity token, bukan trust penuh ke hasil check client |

---

## Referensi

| Sumber | Fungsi |
|---|---|
| MASTG-TEST-0049 s.d. 0056 | Test case resmi acuan §3 |
| [M05-insecure-communication.md](M05-insecure-communication.md) | Pinning yang perlu dipasangkan dengan deteksi di sini |
| [M03-insecure-authentication-authorization.md](M03-insecure-authentication-authorization.md) | Prinsip "keputusan akhir selalu di server" yang berlaku sama |
