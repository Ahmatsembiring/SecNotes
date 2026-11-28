# Catatan Belajar — OWASP Mobile Top 10 (2024), per Kelas, 1 File per Kelas

> Indeks pembahasan tuntas tiap kelas OWASP Mobile Top 10 edisi 2024.
> Setiap file berisi: konsep & akar masalah pada platform Android/iOS,
> skenario eksploitasi nyata + contoh kode/konfigurasi rentan
> (`AndroidManifest.xml`, local storage, implementasi API), metodologi
> pengujian teknis mengacu OWASP MASTG (Jadx, Frida, Objection, Burp
> Suite), serta mitigasi + contoh kode perbaikan.

| # | Kelas OWASP Mobile Top 10 (2024) | File | Status |
|---|---|---|---|
| M01 | Improper Credential Usage | [M01-improper-credential-usage.md](M01-improper-credential-usage.md) | ✅ Tuntas |
| M02 | Inadequate Supply Chain Security | [M02-inadequate-supply-chain-security.md](M02-inadequate-supply-chain-security.md) | ✅ Tuntas |
| M03 | Insecure Authentication/Authorization | [M03-insecure-authentication-authorization.md](M03-insecure-authentication-authorization.md) | ✅ Tuntas |
| M04 | Insufficient Input/Output Validation | [M04-insufficient-input-output-validation.md](M04-insufficient-input-output-validation.md) | ✅ Tuntas |
| M05 | Insecure Communication | [M05-insecure-communication.md](M05-insecure-communication.md) | ✅ Tuntas |
| M06 | Inadequate Privacy Controls | [M06-inadequate-privacy-controls.md](M06-inadequate-privacy-controls.md) | ✅ Tuntas |
| M07 | Insufficient Binary Protections | [M07-insufficient-binary-protections.md](M07-insufficient-binary-protections.md) | ✅ Tuntas |
| M08 | Security Misconfiguration | [M08-security-misconfiguration.md](M08-security-misconfiguration.md) | ✅ Tuntas |
| M09 | Insecure Data Storage | [M09-insecure-data-storage.md](M09-insecure-data-storage.md) | ✅ Tuntas |
| M10 | Insufficient Cryptography | [M10-insufficient-cryptography.md](M10-insufficient-cryptography.md) | ✅ Tuntas |

## Apa yang berubah dari Mobile Top 10 2016 ke 2024

Edisi 2024 adalah revisi besar pertama sejak 2016 — beberapa kelas lama
dipecah/digabung ulang berdasarkan data riil dari **ribuan pentest app
mobile** (bukan survei opini seperti edisi 2016):

- **M01 (2016: Improper Platform Usage)** → diganti total jadi
  **Improper Credential Usage** (2024) — fokus baru ke hardcoded
  secret & penyalahgunaan credential, karena ini ternyata yang paling
  sering & paling berdampak di lapangan.
- **M02 (2016: Insecure Data Storage, dulu #2)** → turun jadi **M09**
  di 2024 (tetap penting, tapi frekuensinya relatif menurun dibanding
  kelas lain berkat adopsi keystore/keychain yang makin umum).
- **Baru total**: **M02 Inadequate Supply Chain Security** (SDK pihak
  ketiga, library rentan, proses build/signing) dan **M07 Insufficient
  Binary Protections** (anti-tampering, anti-reversing, obfuscation) —
  dua kelas yang dulu tidak ada representasi eksplisit di 2016.
- **M04 Insufficient Input/Output Validation** sekarang eksplisit
  mencakup **Deep Link injection** dan **IPC injection**
  (Intent/ContentProvider/BroadcastReceiver) sebagai sub-kelas utama,
  bukan cuma disinggung sepintas.
- **M06 Inadequate Privacy Controls** sekarang kelas tersendiri
  (dulu campur ke M02), didorong regulasi (GDPR/CCPA/App Store privacy
  label) dan isu nyata over-collection data SDK iklan/analytics.

## Cara memakai dokumentasi ini

1. Baca [README.md](../README.md) dulu untuk setup environment
   (ADB, emulator/device rooted, Jadx, APKTool, Frida, Objection, Burp
   Suite + CA certificate) — semua perintah di file M0X mengasumsikan
   tool-tool itu sudah terpasang dan berjalan.
2. Tiap file M0X berstruktur sama: **0. Ringkasan & Taksonomi → 1.
   Konsep & Akar Masalah (Android/iOS) → 2. Skenario Eksploitasi +
   Kode Rentan → 3. Metodologi Pengujian (MASTG) → 4. Mitigasi & Kode
   Aman**.
3. Nomor **MASTG-TEST-xxxx** yang dikutip di tiap file mengacu ke
   [OWASP Mobile Application Security Testing Guide](https://mas.owasp.org/MASTG/)
   — gunakan sebagai referensi test-case resmi, bukan sekadar nomor
   dekoratif.

## Urutan pembahasan

Mengikuti urutan resmi M01→M10 OWASP Mobile Top 10 2024.
