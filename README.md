# Dokumentasi OWASP Top 10 — Web & Mobile (2025)

Catatan belajar pribadi tentang kelas-kelas kerentanan **OWASP Top 10
(Web, 2021)** dan **OWASP Mobile Top 10 (2024)** — definisi, arsitektur
yang perlu dipetakan, fitur tempat biasanya ditemukan, teknik
deteksi/pembuktian, jebakan umum, dan studi kasus nyata dari
pengalaman pengujian.

> Dokumen murni untuk belajar/referensi pribadi — bukan panduan untuk
> melakukan aktivitas ilegal. Semua studi kasus berasal dari pengujian
> yang dilakukan dengan otorisasi (program bug bounty resmi / scope yang
> diizinkan).

## Struktur

### Web — OWASP Top 10 (2021)

- [`owasp-top10/INDEX.md`](owasp-top10/INDEX.md) — daftar 10 kelas OWASP
  Top 10 2021, link ke tiap pembahasan, dan pemetaan ke taksonomi kelas
  kerentanan yang lebih granular.
- `owasp-top10/A01-broken-access-control.md` — pembahasan tuntas
  Broken Access Control (8 sub-kategori: IDOR, BOLA, BFLA, horizontal
  privesc, vertical privesc, multitenant isolation, mass assignment,
  workflow authz bypass).
- `celah-kritis-dan-sinyal-arsitektur.md` — catatan lintas-kelas: ranking
  bahaya kerentanan secara umum, pendalaman BAC-multitenant-isolation,
  JWT key confusion, SSRF, dan peta sinyal teknologi/arsitektur →
  kelas kerentanan yang kemungkinan menyertainya.
- `peta-fitur-wajib-diuji.md` — peta 18 fitur aplikasi web yang wajib
  diuji, disusun per fitur (bukan per kelas kerentanan): kenapa fitur
  itu secara teknis rawan, kelas kerentanan yang relevan, dan apa yang
  spesifik dicek. Komplemen dari seri `owasp-top10/` — dipakai saat
  menyusuri menu/fitur target baru satu per satu.

### Mobile — OWASP Mobile Top 10 (2024)

- [`owasp-mobile-top10/INDEX.md`](owasp-mobile-top10/INDEX.md) — daftar
  10 kelas OWASP Mobile Top 10 2024 (M01–M10), perubahan dari edisi
  2016, dan cara memakai dokumentasi ini.
- [`ROADMAP-SENIOR-MOBILE-PENTEST.md`](ROADMAP-SENIOR-MOBILE-PENTEST.md) —
  roadmap belajar (dengan diagram alur) untuk jadi **senior mobile
  penetration tester**, fokus konteks wawancara red team **mobile
  banking**: fondasi → static → dynamic → network → reverse
  engineering → domain knowledge banking → skillset senior.
- [`FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md`](FITUR-API-WAJIB-DIUJI-MOBILE-BANKING.md) —
  peta fitur & endpoint API yang wajib dipetakan & diuji saat memegang
  app banking beneran (otentikasi, step-up auth transaksi, transfer/
  pembayaran, manajemen kartu & device, infrastruktur API, SDK pihak
  ketiga, fitur super-app).

## Status Pembahasan

### Web — OWASP Top 10 (2021)

| Kelas | Status |
|---|---|
| A01 — Broken Access Control | ✅ Tuntas |
| A02 — Cryptographic Failures | ✅ Tuntas |
| A03 — Injection | ✅ Tuntas |
| A04 — Insecure Design | ✅ Tuntas |
| A05 — Security Misconfiguration | ✅ Tuntas |
| A06 — Vulnerable and Outdated Components | ✅ Tuntas |
| A07 — Identification and Authentication Failures | ✅ Tuntas |
| A08 — Software and Data Integrity Failures | ✅ Tuntas |
| A09 — Security Logging and Monitoring Failures | ✅ Tuntas |
| A10 — Server-Side Request Forgery (SSRF) | ✅ Tuntas |

Seluruh 10 kelas OWASP Top 10 (2021) sudah dibahas tuntas per
2026-11-28.

### Mobile — OWASP Mobile Top 10 (2024)

| Kelas | Status |
|---|---|
| M01 — Improper Credential Usage | ✅ Tuntas |
| M02 — Inadequate Supply Chain Security | ✅ Tuntas |
| M03 — Insecure Authentication/Authorization | ✅ Tuntas |
| M04 — Insufficient Input/Output Validation | ✅ Tuntas |
| M05 — Insecure Communication | ✅ Tuntas |
| M06 — Inadequate Privacy Controls | ✅ Tuntas |
| M07 — Insufficient Binary Protections | ✅ Tuntas |
| M08 — Security Misconfiguration | ✅ Tuntas |
| M09 — Insecure Data Storage | ✅ Tuntas |
| M10 — Insufficient Cryptography | ✅ Tuntas |

Seluruh 10 kelas OWASP Mobile Top 10 (2024) sudah dibahas tuntas per
2026-11-28.

---

## Setup Environment & Tools — Pengujian Mobile

Panduan instalasi untuk **Windows** dan **Linux** bagi tool yang
dirujuk di dokumentasi `owasp-mobile-top10/M01`–`M10`. Urutan
disarankan: ADB → emulator/device rooted → Burp Suite + CA
certificate → Jadx/APKTool (static) → Frida → Objection (dynamic).

### ADB / Android Platform Tools

```bash
# Linux
sudo apt update && sudo apt install -y android-sdk-platform-tools
adb version
```
Windows: unduh **SDK Platform-Tools** dari
`https://developer.android.com/tools/releases/platform-tools`,
ekstrak ke `C:\platform-tools`, tambahkan ke PATH, verifikasi `adb
version` di PowerShell/CMD baru.

### Emulator / Rooted Device

- **AVD Android Studio** — pilih system image **"Google APIs"**
  (bukan "Google Play") supaya rootable lewat `adb root`.
- **Genymotion** — alternatif, image bawaan umumnya sudah rootable.
- **Device fisik** — unlock bootloader + flash **Magisk**
  (`https://github.com/topjohnwu/Magisk`); gunakan device khusus
  testing, jangan device pribadi.

### Burp Suite & CA Certificate

```bash
# Set proxy di device (emulator biasanya akses host via 10.0.2.2)
adb shell settings put global http_proxy <IP_HOST>:8080

# Install CA cert ke system trust store (wajib untuk Android 7+/API 24+)
openssl x509 -inform DER -in cacert.der -out cacert.pem
HASH=$(openssl x509 -inform PEM -subject_hash_old -in cacert.pem | head -1)
cp cacert.pem $HASH.0
adb root && adb remount
adb push $HASH.0 /system/etc/security/cacerts/
adb shell chmod 644 /system/etc/security/cacerts/$HASH.0 && adb reboot
```

### Jadx & APKTool (Static Analysis)

```bash
# Linux
sudo apt install -y jadx apktool
# Windows: unduh ZIP release dari GitHub masing-masing (skylot/jadx,
# iBotPeaches/Apktool), butuh Java 11+ terinstal, tambahkan ke PATH
```

```bash
jadx -d output_dir app.apk       # dekompilasi Java readable
apktool d app.apk -o app_decoded # resource & AndroidManifest mentah
```

### Frida & Objection (Dynamic Analysis)

```bash
# Host (sama di Linux & Windows)
pip install frida-tools frida objection

# Device rooted — unduh frida-server versi SAMA dengan host dari
# https://github.com/frida/frida/releases, sesuai arsitektur CPU
adb push frida-server /data/local/tmp/frida-server
adb shell "chmod 755 /data/local/tmp/frida-server && su -c /data/local/tmp/frida-server &"
frida-ps -U   # verifikasi dari host

objection -g <package.name> explore   # eksplorasi cepat
```

### Checklist verifikasi environment siap pakai

```bash
adb version && adb shell su -c "id"   # harus uid=0(root)
java -version && jadx --version && apktool --version
frida --version && frida-ps -U && objection version
```
