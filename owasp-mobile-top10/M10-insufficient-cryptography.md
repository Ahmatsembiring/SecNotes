# M10:2024 — Insufficient Cryptography

> Penutup Mobile Top 10 2024 — fokus ke **kesalahan implementasi
> kriptografi itu sendiri**: algoritma lemah/deprecated, mode operasi
> yang tidak aman, key derivation yang buruk, dan random number
> generator yang predictable. Beda dengan M09 (di mana data disimpan)
> dan M01 (apakah secret seharusnya ada di client sama sekali) — M10
> soal **kalau kriptografi memang dipakai, apakah implementasinya
> benar secara matematis/kriptografis**.

---

## 0. Ringkasan & Taksonomi

| Sub-kelas | Inti Masalah |
|---|---|
| Algoritma kriptografi deprecated/lemah | DES, MD5, SHA-1 (untuk password hashing), RC4 masih dipakai |
| Mode operasi tidak aman | AES/ECB (pola berulang terlihat di ciphertext), tidak ada autentikasi (non-AEAD) |
| Key derivation lemah | Password langsung dipakai sebagai key tanpa KDF (PBKDF2/Argon2/scrypt), atau iterasi KDF terlalu rendah |
| Random number generator predictable | `java.util.Random`/`rand()` dipakai untuk kebutuhan kriptografis (token, nonce, IV) |
| Implementasi custom kriptografi ("roll your own crypto") | Algoritma buatan sendiri yang belum pernah diaudit, hampir selalu punya kelemahan tersembunyi |

---

## 1. Konsep & Akar Masalah

### Prinsip dasar: jangan pernah membuat algoritma kriptografi sendiri

Kriptografi yang aman membutuhkan **puluhan tahun riset akademik &
cryptanalysis** untuk divalidasi. Algoritma "buatan sendiri" (XOR
sederhana, substitution cipher custom, "obfuscation" yang disebut
developer sebagai "enkripsi") **hampir selalu** bisa dipecahkan dengan
analisis frekuensi atau known-plaintext attack sederhana — ini
bukan soal implementasi yang kurang hati-hati, tapi soal matematika
yang memang tidak dirancang untuk menahan cryptanalysis serius.

### Mode operasi — ECB adalah jebakan paling umum

```
Mode ECB (Electronic Codebook): setiap blok plaintext dienkripsi
independen dengan key yang sama → blok plaintext identik menghasilkan
blok ciphertext identik → pola data (misal area warna solid di gambar,
atau field berulang di data terstruktur) TETAP TERLIHAT di ciphertext.
```

Ini bukan teori — contoh klasik "ECB penguin" (gambar penguin yang
dienkripsi AES/ECB tetap terlihat siluetnya di ciphertext) adalah
demonstrasi visual yang sangat dikenal di dunia kriptografi.

### Key derivation — kenapa password tidak boleh langsung jadi key

Password yang dipilih manusia punya **entropy rendah** (dibandingkan
key kriptografi acak 256-bit). Memakai password langsung sebagai AES
key (misal `password.toByteArray()` dipotong/di-pad jadi 16/32 byte)
membuat seluruh keamanan enkripsi **sebanding dengan kekuatan
password** — attacker bisa brute-force password jauh lebih cepat
daripada brute-force key AES murni. **Key Derivation Function**
(PBKDF2, Argon2, scrypt) dirancang khusus untuk membuat proses
derivasi ini **lambat secara sengaja** (banyak iterasi) agar
brute-force jadi tidak praktis.

---

## 2. Skenario Eksploitasi Nyata & Contoh Kode Rentan

### 2.1 AES dengan mode ECB (pola data terlihat di ciphertext)

```kotlin
// VULNERABLE — mode ECB, tidak ada IV, pola blok berulang terlihat
val cipher = Cipher.getInstance("AES/ECB/PKCS5Padding")
cipher.init(Cipher.ENCRYPT_MODE, secretKey)
val encrypted = cipher.doFinal(plainData)
```

Kalau `plainData` berisi struktur berulang (misal JSON dengan field
`"status":"active"` yang sering muncul sama di banyak record), blok
ciphertext untuk field itu akan **identik** setiap kali — attacker
bisa menyimpulkan pola data tanpa pernah mendekripsi apapun, dan dalam
kasus tertentu (known-plaintext) bisa merekonstruksi data lain.

### 2.2 Password langsung jadi key tanpa KDF

```kotlin
// VULNERABLE — password user langsung dipotong/padding jadi AES key
fun deriveKey(password: String): SecretKeySpec {
    val keyBytes = password.padEnd(16, '0').toByteArray().copyOf(16) // VULNERABLE
    return SecretKeySpec(keyBytes, "AES")
}
```

### 2.3 Random number generator yang predictable untuk token/OTP

```kotlin
// VULNERABLE — java.util.Random bersifat deterministic (Linear Congruential
// Generator), BUKAN cryptographically secure
fun generateResetToken(): String {
    val random = java.util.Random(System.currentTimeMillis()) // seed dari timestamp = predictable
    return (1..100000).random().toString().padStart(6, '0')
}
```

Kalau attacker tahu (atau bisa menebak dalam rentang kecil) timestamp
saat token dibuat — dari header response `Date`, atau dari waktu
request dikirim — seed `java.util.Random` bisa direkonstruksi, dan
seluruh urutan angka yang dihasilkan generator itu jadi bisa ditebak.

### 2.4 "Enkripsi" custom buatan sendiri (XOR sederhana)

```kotlin
// VULNERABLE — ini BUKAN enkripsi yang aman, cuma obfuscation trivial
fun customEncrypt(data: ByteArray, key: Byte): ByteArray {
    return data.map { (it.toInt() xor key.toInt()).toByte() }.toByteArray()
}
```

XOR dengan key satu byte (atau bahkan key pendek berulang) bisa
dipecahkan dengan analisis frekuensi sederhana dalam hitungan detik —
ini pola yang sayangnya masih ditemukan di app nyata, biasanya untuk
"menyembunyikan" string/konfigurasi dari static analysis dasar, tapi
sama sekali tidak menahan analisis yang sedikit lebih serius.

### 2.5 Hash password dengan algoritma cepat tanpa salt (MD5/SHA-1)

```kotlin
// VULNERABLE — MD5 cepat dihitung (jutaan hash/detik di GPU modern),
// rentan rainbow table kalau tanpa salt, dan sudah punya collision dikenal
fun hashPassword(password: String): String {
    val md = MessageDigest.getInstance("MD5")
    return md.digest(password.toByteArray()).joinToString("") { "%02x".format(it) }
}
```

---

## 3. Metodologi Pengujian (OWASP MASTG)

Referensi MASTG: **MASTG-TEST-0012, 0013** (Testing Cryptographic
Key Management & Testing Random Number Generation), **MASTG-TEST-0011**
(Testing Custom Implementations of Cryptography).

### 3.1 Static — cari algoritma/mode kriptografi yang dipakai

```bash
jadx -d output_dir app.apk
grep -rniE "Cipher\.getInstance\(\"(DES|RC4|AES/ECB|AES/CBC/NoPadding)" output_dir/sources/
grep -rniE "MessageDigest\.getInstance\(\"(MD5|SHA-1)\"\)" output_dir/sources/
grep -rn "java.util.Random\|Math.random()" output_dir/sources/
```

### 3.2 Static — cari pola key derivation lemah

```bash
grep -rn "SecretKeySpec(" output_dir/sources/ -A2 -B5
# Baca manual — apakah byte key berasal dari KDF (PBKDF2/Argon2) atau
# langsung dari string password/konstanta
```

### 3.3 Dynamic — kirim data terstruktur berulang, bandingkan pola ciphertext (verifikasi ECB)

```bash
# Kalau punya akses ke endpoint/fungsi enkripsi (whitebox/instrumented test):
# enkripsi dua blok data identik, cek apakah output ciphertext-nya identik
objection -g com.example.app explore
android hooking watch class_method "javax.crypto.Cipher.doFinal" --dump-args --dump-return
```

```javascript
// hook-cipher-mode.js — log mode cipher yang benar-benar dipakai saat runtime
Java.perform(function () {
    var Cipher = Java.use("javax.crypto.Cipher");
    Cipher.getInstance.overload('java.lang.String').implementation = function (transformation) {
        console.log("[*] Cipher.getInstance dipanggil dengan: " + transformation);
        return this.getInstance(transformation);
    };
});
```

### 3.4 Dynamic — uji predictability token/OTP (ambil banyak sampel, analisis pola)

```bash
# Minta reset token/OTP berkali-kali berturutan (kalau RoE mengizinkan),
# catat seluruh nilai, analisis apakah ada pola sequential/timestamp-based
for i in $(seq 1 20); do
  curl -s -X POST https://api.target.tld/forgot-password -d "email=test@test.com" | tee -a tokens.log
  sleep 1
done
```

### 3.5 Static — bandingkan algoritma yang ditemukan terhadap daftar deprecated

| Algoritma/Mode | Status |
|---|---|
| DES, 3DES, RC4, RC2 | Deprecated — jangan dipakai sama sekali |
| MD5, SHA-1 (untuk hashing password) | Deprecated untuk password; MD5/SHA-1 masih OK untuk checksum non-security |
| AES/ECB | Tidak aman untuk data terstruktur — selalu gunakan GCM/CBC+HMAC |
| AES/GCM, ChaCha20-Poly1305 | Direkomendasikan (AEAD — autentikasi + enkripsi sekaligus) |
| PBKDF2 (≥310.000 iterasi), Argon2id, scrypt | Direkomendasikan untuk key derivation dari password |

---

## 4. Mitigasi & Kode Aman

### 4.1 AES/GCM (AEAD — autentikasi + enkripsi dalam satu mode)

```kotlin
// Patched — GCM memberi autentikasi (deteksi tamper) SEKALIGUS enkripsi,
// IV/nonce selalu random unik per operasi (TIDAK PERNAH reuse)
val iv = ByteArray(12).also { SecureRandom().nextBytes(it) }
val cipher = Cipher.getInstance("AES/GCM/NoPadding")
cipher.init(Cipher.ENCRYPT_MODE, secretKey, GCMParameterSpec(128, iv))
val encrypted = cipher.doFinal(plainData)
// Simpan iv bersama ciphertext (iv tidak perlu rahasia, tapi WAJIB unik)
```

### 4.2 Key derivation dengan PBKDF2/Argon2

```kotlin
// Patched — password melalui KDF dengan salt unik & iterasi tinggi
fun deriveKey(password: CharArray, salt: ByteArray): SecretKey {
    val spec = PBEKeySpec(password, salt, 310_000, 256) // 310k iterasi (rekomendasi OWASP 2024)
    val factory = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256")
    return SecretKeySpec(factory.generateSecret(spec).encoded, "AES")
}
```

### 4.3 SecureRandom untuk semua kebutuhan kriptografis

```kotlin
// Patched — SecureRandom memakai CSPRNG platform, bukan algoritma deterministic
fun generateResetToken(): String {
    val bytes = ByteArray(32)
    SecureRandom().nextBytes(bytes)
    return Base64.encodeToString(bytes, Base64.URL_SAFE or Base64.NO_WRAP)
}
```

### 4.4 Hash password dengan algoritma khusus password (bukan hash umum)

```kotlin
// Patched — bcrypt/Argon2 dirancang khusus untuk password, built-in salt
// dan cost factor yang bisa disesuaikan (disarankan dilakukan di SERVER,
// bukan di client — tapi prinsip algoritma tetap sama kalau ada hashing lokal)
val hashed = BCrypt.withDefaults().hashToString(12, password.toCharArray())
```

### 4.5 Checklist remediasi

| Lapisan | Mitigasi |
|---|---|
| Algoritma | Hanya pakai algoritma standar teruji (AES-256, ChaCha20, SHA-256/SHA-3), tidak pernah custom |
| Mode operasi | AEAD (GCM/ChaCha20-Poly1305), tidak pernah ECB, IV/nonce selalu unik per operasi |
| Key derivation | PBKDF2 (≥310k iterasi)/Argon2id/scrypt untuk derivasi dari password, tidak pernah password langsung jadi key |
| Random | `SecureRandom`/`CryptoKit` (CSPRNG), tidak pernah `java.util.Random`/`rand()` untuk kebutuhan kriptografis |
| Key storage | Key akhir disimpan di Android Keystore/iOS Keychain hardware-backed (lihat M09 §4.1-4.2), tidak pernah hardcoded |

---

## Referensi

| Sumber | Fungsi |
|---|---|
| MASTG-TEST-0011, 0012, 0013 | Test case resmi acuan §3 |
| [M09-insecure-data-storage.md](M09-insecure-data-storage.md) | Tempat key kriptografi yang benar seharusnya disimpan |
| [M01-improper-credential-usage.md](M01-improper-credential-usage.md) | Prinsip "kalau key harus ada di device, key itu bukan rahasia" yang sama berlaku di sini |
