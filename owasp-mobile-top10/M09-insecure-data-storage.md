# M09:2024 — Insecure Data Storage

> Dulu #2 di Mobile Top 10 2016, turun ke M09 di edisi 2024 (tetap
> krusial, tapi frekuensinya relatif menurun berkat adopsi Keystore/
> Keychain yang makin umum). Beda root cause dengan M01: M01 soal
> credential yang **seharusnya tidak pernah ada** di client; M09 soal
> data yang **sah** disimpan lokal tapi disimpan **tidak aman**.

---

## 0. Ringkasan & Taksonomi

| Sub-kelas | Inti Masalah |
|---|---|
| Data sensitif di SharedPreferences/UserDefaults plaintext | Token, PII, atau cache data sensitif tersimpan tanpa enkripsi |
| Database SQLite lokal tidak terenkripsi | Data app di `/data/data/<package>/databases/` bisa dibaca langsung di device rooted |
| File cache/temp yang tidak dibersihkan | File sensitif (hasil download, screenshot, export) tertinggal di cache tanpa secure-delete |
| Clipboard menyimpan data sensitif terlalu lama | Copy-paste password/OTP tetap ada di clipboard sistem, bisa dibaca app lain |
| Key management yang salah (hardcoded encryption key) | Data "dienkripsi" tapi key-nya sendiri hardcoded di kode — enkripsi jadi theater, bukan proteksi nyata |

---

## 1. Konsep & Akar Masalah

### Android — lokasi penyimpanan & siapa yang bisa mengaksesnya

| Lokasi | Default Access | Risiko |
|---|---|---|
| `SharedPreferences` (`/data/data/<pkg>/shared_prefs/`) | Private ke app sendiri (sandboxed) | Aman dari app lain **tanpa root**, tapi plaintext & mudah dibaca kalau device rooted/backup diizinkan (M08 §2.1) |
| SQLite database (`/data/data/<pkg>/databases/`) | Sama seperti di atas | Sama — sandboxed tapi plaintext secara default |
| External storage (`/sdcard/`) | Bisa diakses app lain dengan permission storage | Jangan taruh data sensitif di sini sama sekali |
| Android Keystore | Hardware-backed (di device yang mendukung), key tidak bisa diekstrak bahkan dengan root penuh | Tempat paling aman untuk key kriptografi |

**Poin penting**: sandbox app Android (setiap app punya UID Linux
sendiri) memang mencegah app lain membaca data app lain **tanpa
root**. Tapi ini bukan alasan untuk menyimpan data sensitif
plaintext — device yang rooted, backup yang diizinkan (M08), atau
app yang punya bug IPC lain (M04) semua bisa membuka data itu.

### iOS — Keychain vs file sandbox

Keychain iOS dirancang khusus untuk credential/token sensitif dengan
enkripsi hardware-backed (Secure Enclave di device modern). Masalah
umum: developer menyimpan data sensitif di `NSUserDefaults`/file
biasa (analog `SharedPreferences`) padahal seharusnya di Keychain,
atau menyimpan di Keychain dengan `kSecAttrAccessible` yang terlalu
longgar (`kSecAttrAccessibleAlways` — bisa diakses bahkan sebelum
device di-unlock pertama kali setelah restart).

---

## 2. Skenario Eksploitasi Nyata & Contoh Kode Rentan

### 2.1 Token/PII plaintext di SharedPreferences

```kotlin
// VULNERABLE
sharedPrefs.edit()
    .putString("access_token", accessToken)
    .putString("refresh_token", refreshToken)
    .putString("user_nik", userNik) // data PII sangat sensitif, plaintext
    .apply()
```

```bash
# Di device rooted, tinggal cat file-nya langsung
adb shell su -c "cat /data/data/com.example.app/shared_prefs/auth_prefs.xml"
```

### 2.2 Database SQLite lokal tanpa enkripsi (SQLCipher tidak dipakai)

```kotlin
// VULNERABLE — SQLiteOpenHelper standar, data tersimpan plaintext di .db file
class AppDatabase(context: Context) : SQLiteOpenHelper(context, "app.db", null, 1) {
    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("CREATE TABLE cards (card_number TEXT, cvv TEXT, expiry TEXT)")
    }
}
```

```bash
adb shell su -c "sqlite3 /data/data/com.example.app/databases/app.db 'SELECT * FROM cards;'"
# Kalau card_number/cvv keluar plaintext → confirmed
```

### 2.3 Hardcoded encryption key — enkripsi theater

```kotlin
// VULNERABLE — "dienkripsi" tapi key-nya statis & ada di kode yang sama
// (percis masalah M01, tapi dampaknya spesifik ke data storage di sini)
val key = "MyStaticKey12345".toByteArray() // 16 byte, hardcoded
val cipher = Cipher.getInstance("AES/ECB/PKCS5Padding") // ECB juga lemah, lihat M10
cipher.init(Cipher.ENCRYPT_MODE, SecretKeySpec(key, "AES"))
val encrypted = cipher.doFinal(sensitiveData.toByteArray())
sharedPrefs.edit().putString("data", Base64.encodeToString(encrypted, Base64.DEFAULT)).apply()
```

Siapapun yang dekompilasi APK mendapat key yang sama persis, sehingga
"enkripsi" ini tidak memberi proteksi nyata — persis prinsip M01: kalau
key harus ada di device untuk app bisa dekripsi sendiri, key itu bukan
rahasia.

### 2.4 Clipboard menyimpan OTP/password terlalu lama

```kotlin
// VULNERABLE — tombol "copy OTP" tanpa auto-clear clipboard
fun copyOtpToClipboard(otp: String) {
    val clipboard = getSystemService(ClipboardManager::class.java)
    clipboard.setPrimaryClip(ClipData.newPlainText("OTP", otp))
    // Tidak ada mekanisme clear clipboard setelah beberapa detik/setelah dipakai
}
```

App lain dengan akses clipboard (sebelum Android 10 ini relatif mudah,
setelah Android 10+ dibatasi tapi masih ada vektor via accessibility
service berbahaya) bisa membaca OTP yang baru di-copy.

---

## 3. Metodologi Pengujian (OWASP MASTG)

Referensi MASTG: **MASTG-TEST-0001 s.d. 0009** (Testing Local Storage
for Sensitive Data).

### 3.1 Static — cari pola penyimpanan sensitif di kode

```bash
jadx -d output_dir app.apk
grep -rn "SharedPreferences\|getSharedPreferences" output_dir/sources/ | grep -iv "test"
grep -rn "SQLiteOpenHelper\|execSQL" output_dir/sources/
```

### 3.2 Dynamic — baca langsung file data app di device rooted

```bash
adb shell su -c "find /data/data/com.example.app -type f \( -name '*.xml' -o -name '*.db' \)"
adb shell su -c "cat /data/data/com.example.app/shared_prefs/*.xml"
adb shell su -c "sqlite3 /data/data/com.example.app/databases/app.db '.dump'"
```

### 3.3 Dynamic — Objection untuk eksplorasi cepat tanpa root manual

```bash
objection -g com.example.app explore
# Di shell objection:
env                                  # lihat path data directory app
file download /data/data/com.example.app/shared_prefs/auth_prefs.xml ./auth_prefs.xml
sqlite connect /data/data/com.example.app/databases/app.db
```

### 3.4 Dynamic — cek isi clipboard setelah aksi "copy" di app

```bash
adb shell su -c "service call clipboard 1" # method bervariasi per versi Android,
# alternatif paling reliable: ambil screenshot setelah paste ke app lain,
# atau pakai Frida hook ke ClipboardManager.setPrimaryClip untuk log isinya
```

```javascript
// hook-clipboard.js
Java.perform(function () {
    var ClipboardManager = Java.use("android.content.ClipboardManager");
    ClipboardManager.setPrimaryClip.implementation = function (clip) {
        console.log("[*] Clipboard diisi: " + clip.getItemAt(0).getText());
        return this.setPrimaryClip(clip);
    };
});
```

### 3.5 Dynamic — verifikasi kekuatan "enkripsi" dengan cari key di memory/binary

```bash
# Static — cari key hardcoded (lihat juga M01 §3.1 teknik grep yang sama)
grep -rniE "SecretKeySpec|getInstance\(\"AES" output_dir/sources/

# Dynamic — Objection memory search untuk key yang muncul plaintext saat runtime
objection -g com.example.app explore
memory search "MyStaticKey" --string
```

---

## 4. Mitigasi & Kode Aman

### 4.1 EncryptedSharedPreferences (Android Jetpack Security)

```kotlin
// Patched — key dikelola otomatis oleh Android Keystore, bukan hardcoded
val masterKey = MasterKey.Builder(context)
    .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
    .build()

val encryptedPrefs = EncryptedSharedPreferences.create(
    context, "auth_prefs", masterKey,
    EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
    EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
)
encryptedPrefs.edit().putString("access_token", accessToken).apply()
```

### 4.2 Database terenkripsi dengan SQLCipher + key dari Keystore

```kotlin
// Patched — key SQLCipher dibangkitkan & disimpan di Android Keystore,
// tidak pernah hardcoded di kode
val keyGenerator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
keyGenerator.init(KeyGenParameterSpec.Builder("db_key",
    KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
    .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
    .build())
val secretKey = keyGenerator.generateKey()

// Database dibuka dengan passphrase yang didekripsi dari Keystore, bukan string statis
val db = SQLiteDatabase.openOrCreateDatabase(dbFile, derivedPassphrase, null)
```

### 4.3 Clipboard dengan auto-clear & flag sensitif

```kotlin
// Patched — Android 13+ punya API native untuk clipboard sensitif,
// plus auto-clear manual untuk kompatibilitas versi lama
val clip = ClipData.newPlainText("OTP", otp)
clip.description.extras = PersistableBundle().apply {
    putBoolean("android.content.extra.IS_SENSITIVE", true) // Android 13+
}
clipboard.setPrimaryClip(clip)

Handler(Looper.getMainLooper()).postDelayed({
    clipboard.setPrimaryClip(ClipData.newPlainText("", "")) // clear setelah beberapa detik
}, 30_000)
```

### 4.4 Checklist remediasi

| Lapisan | Mitigasi |
|---|---|
| Preferences | `EncryptedSharedPreferences` (Android) / Keychain dengan `kSecAttrAccessibleWhenUnlockedThisDeviceOnly` (iOS) |
| Database | SQLCipher dengan key dari Keystore/Secure Enclave, bukan passphrase hardcoded |
| Key management | Key kriptografi SELALU dari Keystore/Keychain hardware-backed, tidak pernah hardcoded di kode (lihat M10) |
| Clipboard | Tandai data sensitif, auto-clear setelah window waktu singkat |
| Cache/temp file | Secure-delete setelah dipakai, jangan taruh data sensitif di external storage sama sekali |

---

## Referensi

| Sumber | Fungsi |
|---|---|
| MASTG-TEST-0001 s.d. 0009 | Test case resmi acuan §3 |
| [M01-improper-credential-usage.md](M01-improper-credential-usage.md) | Beda root cause — M01 soal credential yang seharusnya tidak ada sama sekali di client |
| [M10-insufficient-cryptography.md](M10-insufficient-cryptography.md) | Kelemahan algoritma/mode enkripsi (ECB, key derivation lemah) yang disinggung di §2.3 |
| [M08-security-misconfiguration.md](M08-security-misconfiguration.md) | Backup yang diizinkan (`allowBackup`) memperbesar dampak data yang disimpan tidak aman |
