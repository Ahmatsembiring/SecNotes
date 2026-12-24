---
description: "Kontrol bawaan, cara memeriksa keadaannya, dan apa yang tidak dilindunginya."
moduleId: M21
---

# UAC, Defender, Firewall, BitLocker, dan auditing

## UAC dan integrity level

Administrator yang login menerima **dua token**: tersaring (Medium) dan penuh (High). Program berjalan dengan token tersaring sampai Anda menyetujui permintaan UAC.

| Integrity level | Contoh |
|---|---|
| Low | Proses browser dalam sandbox |
| Medium | Program biasa |
| High | Program *Run as administrator* |
| System | Layanan |

Proses tidak dapat menulis ke objek dengan tingkat lebih tinggi, walaupun DACL mengizinkan. Microsoft tidak menggolongkan UAC sebagai batas keamanan penuh, jadi pemisahan akun harian dan akun administrator tetap diperlukan.

## Memeriksa keadaan perlindungan

Semua command berikut hanya membaca; sebagian memerlukan terminal elevated.

| Kontrol | Pemeriksaan | Yang diharapkan |
|---|---|---|
| Defender Antivirus | `Get-MpComputerStatus \| Select-Object RealTimeProtectionEnabled, AntivirusSignatureLastUpdated, IsTamperProtected` | Aktif, tanda tangan baru |
| Firewall | `Get-NetFirewallProfile \| Select-Object Name, Enabled, DefaultInboundAction` | Ketiga profil aktif |
| BitLocker | `Get-BitLockerVolume \| Select-Object MountPoint, ProtectionStatus` | `On` |
| Secure Boot | `Confirm-SecureBootUEFI` | `True` |
| Pembaruan | `Get-HotFix \| Sort-Object InstalledOn -Descending \| Select-Object -First 3` | Bulan berjalan |
| SMB1 | `Get-SmbServerConfiguration \| Select-Object EnableSMB1Protocol` | `False` |

## Windows Defender Firewall

Profil **Domain**, **Private**, dan **Public** dipilih menurut jaringan. Bawaannya: masuk ditolak kecuali ada aturan, keluar diizinkan. Aturan *block* mengalahkan *allow*.

```powershell
New-NetFirewallRule -DisplayName 'Latihan HTTP 8080' -Direction Inbound -Protocol TCP -LocalPort 8080 -RemoteAddress LocalSubnet -Action Allow
Get-NetFirewallRule -DisplayName 'Latihan HTTP 8080' | Get-NetFirewallAddressFilter
Remove-NetFirewallRule -DisplayName 'Latihan HTTP 8080'
```

## BitLocker

Mengenkripsi volume dan menyimpan kunci di TPM. Melindungi dari pencurian perangkat atau disk, **bukan** dari malware saat Windows sudah berjalan. Simpan kunci pemulihan di tempat terpisah sebelum mengaktifkan; tanpanya data hilang selamanya.

## Audit policy

Windows tidak mencatat semuanya secara bawaan. Periksa dan aktifkan yang diperlukan (elevated):

```powershell
auditpol /get /category:*
auditpol /set /subcategory:"Logon" /success:enable /failure:enable
```

Agar akses ke sebuah folder tercatat, dibutuhkan **dua** hal: subkategori *File System* aktif **dan** SACL pada folder itu. Audit terlalu luas menenggelamkan kejadian penting. Mulai dari rekomendasi baseline Microsoft.

## Referensi

- [How UAC works](https://learn.microsoft.com/en-us/windows/security/application-security/application-control/user-account-control/how-it-works)
- [Mandatory Integrity Control](https://learn.microsoft.com/en-us/windows/win32/secauthz/mandatory-integrity-control)
- [BitLocker overview](https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/)
- [Audit policy recommendations](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/audit-policy-recommendations)
