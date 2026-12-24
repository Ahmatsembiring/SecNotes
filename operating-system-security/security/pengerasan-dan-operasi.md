---
description: "Program kerja berkelanjutan untuk menjaga sistem tetap aman."
moduleId: OS25
---

# Pengerasan, patch, integritas, dan respons insiden

## Baseline

**Security baseline** adalah konfigurasi minimum yang disepakati. Baseline yang berguna memiliki: sumber (CIS, Microsoft, distribusi), cara memeriksa otomatis, dan daftar pengecualian dengan alasan, pemilik, serta tanggal kedaluwarsa.

| Area | Linux | Windows |
|---|---|---|
| Login jarak jauh | `sshd -T` | RDP hanya lewat gateway; NLA |
| Firewall | `nft list ruleset`, `ufw status` | `Get-NetFirewallProfile` |
| Akun istimewa | `getent group sudo wheel` | `Get-LocalGroupMember Administrators` |
| Port terbuka | `ss -tlnp` | `Get-NetTCPConnection -State Listen` |
| Audit | `auditctl -s`, `journalctl --disk-usage` | `auditpol /get /category:*` |
| Pembaruan | `apt list --upgradable` | `Get-HotFix` |

**Security misconfiguration** jarang berupa satu kesalahan besar. Biasanya pengaturan bawaan yang tidak pernah ditinjau, izin sementara yang menjadi permanen, atau layanan uji yang lupa dimatikan.

## Pengelolaan kerentanan dan patch

```mermaid
flowchart LR
  I["Inventaris"] --> S["Pindai"] --> P["Prioritaskan"] --> R["Perbaiki"] --> V["Verifikasi"] --> I
```

Prioritas bukan hanya skor CVSS. Tanyakan: apakah sudah dieksploitasi (katalog CISA KEV)? Apakah terjangkau dari internet? Seberapa penting asetnya? Kerentanan CVSS 7 yang sedang dieksploitasi pada server publik mendahului CVSS 9,8 pada mesin terisolasi.

Bila patch belum tersedia, gunakan mitigasi sementara dan catat tanggal peninjauannya.

## Perlindungan kredensial

- Simpan hash password dengan algoritma lambat (yescrypt, Argon2id), jangan enkripsi.
- Rahasia layanan di file `600` atau secret manager, bukan di kode, command line, atau environment yang tercatat log.
- Windows: Credential Guard dan perlindungan LSA. Linux: `ssh-agent` dan passphrase.
- Rotasi segera bila rahasia pernah masuk Git, walaupun commit-nya dihapus.

## Integritas dan audit

Pemantauan integritas membandingkan hash dengan baseline yang **disimpan di tempat lain**: [`sha256sum`](../command-reference/linux/sha256sum.md), `rpm -Va`, AIDE, atau [`Get-FileHash`](../command-reference/powershell/get-filehash.md). Setiap perubahan harus cocok dengan tiket perubahan. Log audit dikirim keluar host agar tidak dapat dihapus bersama host itu.

## Respons insiden

| Tahap | Tindakan pada host |
|---|---|
| Persiapan | Akses, kontak, alat, log terpusat sudah siap |
| Deteksi dan analisis | Kumpulkan bukti dari yang paling mudah hilang: memori, koneksi, proses, lalu disk |
| Penahanan | Isolasi jaringan. **Jangan langsung dimatikan**, bukti di memori hilang |
| Pemulihan | Bangun ulang dari sumber tepercaya, ganti kredensial |
| Pembelajaran | Perbaiki penyebab dan deteksinya |

Catat setiap tindakan beserta waktunya. Untuk host yang benar-benar disusupi, membangun ulang lebih dapat dipercaya daripada membersihkan.

## Relevansi bagi empat peran

| Konsep | Pentester | Sysadmin | SOC analyst | Security engineer |
|---|---|---|---|---|
| Baseline | Acuan temuan konfigurasi | Pekerjaan rutin | Mengenali penyimpangan | Menyusun dan mengotomatiskan |
| Patch | Bukti risiko nyata | Pelaksanaan | Prioritas deteksi | Program dan metrik |
| Integritas | Menjelaskan dampak | Memasang AIDE | Menilai alarm | Menentukan cakupan |
| Insiden | Pembelajaran skenario | Isolasi dan pemulihan | Triase dan analisis | Perbaikan arsitektur |

## Referensi

- [CIS Benchmarks](https://www.cisecurity.org/cis-benchmarks)
- [CISA Known Exploited Vulnerabilities](https://www.cisa.gov/known-exploited-vulnerabilities-catalog)
- [NIST SP 800-61 Rev. 3: Incident Response](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [NIST SP 800-40 Rev. 4: Patch Management](https://csrc.nist.gov/pubs/sp/800/40/r4/final)
