# M05:2024 — Insecure Communication

> Analog ke bagian transport dari A02 Cryptographic Failures di web,
> dengan tambahan mekanisme khas mobile: **certificate/public-key
> pinning** — dan konsekuensinya, teknik bypass yang sangat umum
> dipakai pentester (dan attacker) via Frida/Objection.

---

## 0. Ringkasan & Taksonomi

| Sub-kelas | Inti Masalah |
|---|---|
| Transport tidak terenkripsi / downgrade ke HTTP | Traffic sensitif berjalan plaintext, atau bisa didowngrade dari HTTPS |
| TLS validation yang dilemahkan developer | `TrustManager`/`HostnameVerifier` custom yang menerima semua certificate |
| Tidak ada certificate/public-key pinning | MITM dengan CA rogue (termasuk CA yang diinstal user sendiri di device) bisa membaca semua traffic |
| Pinning yang lemah/mudah di-bypass | Pinning diimplementasikan tapi tidak dipasangkan dengan root/jailbreak detection, Frida detection |
| Data sensitif di channel non-TLS lain | Traffic antar-komponen lokal (WebSocket lokal, Bluetooth, NFC) tanpa enkripsi |

---

## 1. Konsep & Akar Masalah

### Mengapa pinning dibutuhkan khusus di mobile (beda dari browser biasa)

Di browser desktop, pengguna **mempercayai** trust store OS/browser,
dan pengguna awam tidak pernah menginstal CA baru. Tapi di konteks
pentest mobile **dan** di konteks malware/MITM dunia nyata, device
pengguna seringkali **sengaja** diarahkan menginstal CA rogue (lewat
profil konfigurasi, phishing "instal sertifikat keamanan", atau
corporate MDM yang disusupi). Tanpa pinning, app yang hanya
mengandalkan validasi TLS standar (trust OS trust-store) **otomatis
bisa di-MITM** begitu CA rogue terpasang — baik oleh pentester
legitimate, maupun attacker.

**Certificate pinning** mengatasi ini dengan membuat app menolak
koneksi TLS walau sertifikat **valid secara chain-of-trust**, kecuali
public key/certificate itu cocok dengan yang di-hardcode di app.

### Kenapa pinning saja tidak cukup

Pinning yang diimplementasikan di **application layer** (Java/Kotlin
code, bukan di level native/hardware) bisa **selalu** di-bypass di
device yang attacker kontrol penuh (root/jailbreak), karena attacker
bisa hook fungsi yang melakukan pengecekan pinning itu sendiri dan
memaksa hasilnya selalu "valid" — lihat §3 untuk teknik hook-nya. Ini
sebabnya pinning idealnya **dipasangkan** dengan deteksi root/
tampering (M07), bukan diandalkan sendirian sebagai satu-satunya garis
pertahanan.

---

## 2. Skenario Eksploitasi Nyata & Contoh Kode Rentan

### 2.1 TrustManager custom yang menerima semua certificate

```java
// VULNERABLE — TrustManager ini menerima SEMUA certificate tanpa validasi
TrustManager[] trustAllCerts = new TrustManager[]{
    new X509TrustManager() {
        public void checkClientTrusted(X509Certificate[] chain, String authType) {}
        public void checkServerTrusted(X509Certificate[] chain, String authType) {} // kosong = selalu lolos
        public X509Certificate[] getAcceptedIssuers() { return new X509Certificate[]{}; }
    }
};
SSLContext sc = SSLContext.getInstance("TLS");
sc.init(null, trustAllCerts, new java.security.SecureRandom());
HttpsURLConnection.setDefaultSSLSocketFactory(sc.getSocketFactory());
```

Pola ini sangat sering muncul karena developer menambahkannya
**sementara untuk debugging** (supaya Burp bisa intercept saat
development) lalu **lupa dihapus** sebelum rilis produksi.

### 2.2 HostnameVerifier yang selalu return true

```java
// VULNERABLE
HttpsURLConnection.setDefaultHostnameVerifier((hostname, session) -> true);
```

Bahkan kalau `TrustManager` valid, `HostnameVerifier` yang selalu
`true` berarti certificate valid untuk domain **apapun** diterima
untuk koneksi ke domain manapun — MITM tinggal pakai certificate valid
untuk domain lain saja (misal certificate Let's Encrypt gratis untuk
domain attacker sendiri).

### 2.3 Network Security Config yang mengizinkan clear-text traffic

```xml
<!-- res/xml/network_security_config.xml — VULNERABLE -->
<network-security-config>
    <base-config cleartextTrafficPermitted="true">
        <trust-anchors>
            <certificates src="system" />
            <certificates src="user" /> <!-- VULNERABLE — percaya CA yang diinstal user -->
        </trust-anchors>
    </base-config>
</network-security-config>
```

```xml
<!-- AndroidManifest.xml -->
<application android:networkSecurityConfig="@xml/network_security_config.xml" ...>
```

`<certificates src="user" />` berarti app **secara eksplisit**
mempercayai CA yang diinstal manual oleh pengguna (termasuk CA Burp
Suite) — ini sering ditambahkan developer untuk kemudahan testing
internal, tapi tetap ikut ke build produksi.

### 2.4 Pinning yang ada tapi mudah dilihat & di-bypass (static pinning di kode)

```kotlin
// Pinning diimplementasikan, TAPI tanpa pendamping root/tamper detection
val certificatePinner = CertificatePinner.Builder()
    .add("api.target.tld", "sha256/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=")
    .build()
val client = OkHttpClient.Builder()
    .certificatePinner(certificatePinner)
    .build()
```

Secara kode ini **benar**, tapi tanpa deteksi Frida/root (M07),
attacker tinggal hook fungsi `CertificatePinner.check()` itu sendiri
dan paksa selalu lolos — lihat §3.3.

---

## 3. Metodologi Pengujian (OWASP MASTG)

Referensi MASTG: **MASTG-TEST-0019 s.d. 0021** (Testing Network
Communication, TLS Settings, Endpoint Identity Verification),
**MASTG-TEST-0022** (Testing Custom Certificate Stores and
Certificate Pinning).

### 3.1 Static — cek Network Security Config & manifest

```bash
apktool d app.apk -o app_decoded
cat app_decoded/res/xml/network_security_config.xml 2>/dev/null
grep -i "networkSecurityConfig\|usesCleartextTraffic" app_decoded/AndroidManifest.xml
```

### 3.2 Static — cari pola TrustManager/HostnameVerifier custom berbahaya

```bash
jadx -d output_dir app.apk
grep -rli "checkServerTrusted\|X509TrustManager\|HostnameVerifier" output_dir/
# Baca manual implementasinya — apakah body method benar-benar kosong (VULNERABLE)
```

### 3.3 Dynamic — setup proxy Burp & coba intercept (deteksi awal ada/tidaknya pinning)

```bash
# Lihat README.md repo ini untuk setup lengkap CA cert di device/emulator
# Kalau traffic MUNCUL di Burp tanpa error TLS sama sekali → kemungkinan
# besar tidak ada pinning (atau Network Security Config percaya CA user)
```

### 3.4 Dynamic — bypass pinning dengan Frida (kalau §3.3 gagal karena pinning aktif)

```bash
frida -U -f com.example.app -l ssl-pinning-bypass-universal.js --no-pause
```

```javascript
// Contoh pola hook OkHttp CertificatePinner (universal bypass, generik)
Java.perform(function () {
    var CertificatePinner = Java.use('okhttp3.CertificatePinner');
    CertificatePinner.check.overload('java.lang.String', 'java.util.List')
        .implementation = function (hostname, certs) {
            console.log('[*] Pinning check dilewati untuk host: ' + hostname);
            return; // tidak throw exception → dianggap selalu valid
        };
});
```

```bash
# Alternatif cepat tanpa script custom — Objection sudah punya built-in bypass
objection -g com.example.app explore
android sslpinning disable
```

### 3.5 Dynamic — verifikasi dampak nyata setelah bypass berhasil

Setelah pinning berhasil dilewati, pastikan traffic **benar-benar
terbaca** di Burp Proxy History — cari credential/token/PII di body
request yang sebelumnya tidak terlihat (lihat M01 §3.3 untuk langkah
lanjutan mencari credential di traffic yang sudah terbuka ini).

---

## 4. Mitigasi & Kode Aman

### 4.1 Hapus TrustManager/HostnameVerifier custom yang melemahkan validasi

```java
// Patched — gunakan default SSLContext/HttpsURLConnection bawaan platform,
// jangan override TrustManager/HostnameVerifier sama sekali di produksi
// (kalau butuh custom CA internal yang legitimate, gunakan Network Security
// Config dengan trust-anchors spesifik, bukan trust-all)
```

### 4.2 Network Security Config yang ketat (tanpa trust ke CA user)

```xml
<!-- Patched -->
<network-security-config>
    <base-config cleartextTrafficPermitted="false">
        <trust-anchors>
            <certificates src="system" /> <!-- HANYA CA sistem, bukan CA user -->
        </trust-anchors>
    </base-config>
    <domain-config>
        <domain includeSubdomains="true">api.target.tld</domain>
        <pin-set expiration="2027-01-01">
            <pin digest="SHA-256">AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=</pin>
            <pin digest="SHA-256">BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB=</pin> <!-- backup pin untuk rotasi -->
        </pin-set>
    </domain-config>
</network-security-config>
```

### 4.3 Pinning dipasangkan dengan deteksi tamper/root (defense in depth)

```kotlin
// Patched — cek indikasi root/Frida/debugger SEBELUM melanjutkan network call,
// bukan mengandalkan pinning sendirian (lihat M07 untuk detail teknik deteksi)
if (SecurityChecks.isRootedOrTampered(context)) {
    showSecurityWarningAndExit()
    return
}
proceedWithApiCall()
```

### 4.4 Checklist remediasi

| Lapisan | Mitigasi |
|---|---|
| Transport | `cleartextTrafficPermitted="false"` di seluruh domain, tidak ada exception kecuali benar-benar perlu |
| TLS validation | Jangan override `TrustManager`/`HostnameVerifier` di build produksi; pisahkan build config debug vs release secara ketat |
| Pinning | Pin ke public key (SHA-256 SPKI), sertakan backup pin untuk rotasi certificate, pakai Network Security Config (deklaratif, lebih sulit salah implementasi dibanding kode manual) |
| Defense in depth | Pasangkan pinning dengan deteksi root/tamper/Frida (M07) — pinning saja tidak cukup di device yang attacker kuasai penuh |
| Trust anchor | Jangan trust CA yang diinstal user (`src="user"`) di build produksi |

---

## Referensi

| Sumber | Fungsi |
|---|---|
| MASTG-TEST-0019 s.d. 0022 | Test case resmi acuan §3 |
| [M07-insufficient-binary-protections.md](M07-insufficient-binary-protections.md) | Deteksi root/Frida sebagai pendamping pinning |
| [M01-improper-credential-usage.md](M01-improper-credential-usage.md) | Traffic yang terbuka setelah bypass pinning sering mengungkap credential hardcoded |
| README.md repo ini | Setup lengkap Burp CA certificate & bypass pinning tooling |
