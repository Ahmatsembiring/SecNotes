---
description: "Mengidentifikasi versi Windows dengan tepat"
labId: LAB-18
moduleRef: M18
labOs: "PowerShell (Windows)"
labLevel: beginner
minutes: 25
verified: tested
---

# LAB-18 — Orientasi Windows: versi, registry, dan filesystem

**Diuji** pada 2026-12-24 di Windows 11. Output di bawah adalah rekaman; nama komputer dan akun disamarkan.

## Informasi lab

| | |
|---|---|
| ID | LAB-18 |
| Sistem operasi | PowerShell (Windows) |
| Tingkat | beginner |
| Perkiraan waktu | 25 menit |
| Alat | Windows PowerShell 5.1 |
| Dataset | `C:\LatihanOS` |
| Prasyarat | Dataset Windows: `powershell -ExecutionPolicy Bypass -File operating-system-security\laboratories\dataset\siapkan-latihan.ps1` |

## Tujuan

- Mengidentifikasi versi Windows dengan tepat.
- Membuat dan menghapus nilai registry milik sendiri.
- Mengenali stream penanda asal internet.

## Langkah

### 1. Kenali versi

```powershell
PS C:\LatihanOS> Get-CimInstance Win32_OperatingSystem | Format-List Caption, Version, BuildNumber, OSArchitecture
Caption        : Microsoft Windows 11 Pro
Version        : 10.0.26300
BuildNumber    : 26300
OSArchitecture : 64-bit
```

Nomor build lebih dapat dipercaya daripada nama produk di registry.

```powershell
PS C:\LatihanOS> $PSVersionTable.PSVersion.ToString(); $PSVersionTable.PSEdition
5.1.26100.10248
Desktop
```

`Desktop` berarti Windows PowerShell, `Core` berarti PowerShell 7.

### 2. Registry milik sendiri

```powershell
PS C:\LatihanOS> New-Item HKCU:\Software\LatihanOS -Force | Out-Null; Set-ItemProperty HKCU:\Software\LatihanOS -Name Tema -Value gelap; (Get-ItemProperty HKCU:\Software\LatihanOS).Tema
gelap
```

`HKCU` hanya memengaruhi akun Anda dan tidak membutuhkan Administrator.

```powershell
PS C:\LatihanOS> reg export HKCU\Software\LatihanOS cadangan.reg /y | Out-Null; Get-Content cadangan.reg
Windows Registry Editor Version 5.00

[HKEY_CURRENT_USER\Software\LatihanOS]
"Tema"="gelap"
```

Hasil ekspor adalah teks yang dapat dibaca dan dibandingkan.

### 3. Hapus kunci latihan

```powershell
PS C:\LatihanOS> Remove-Item HKCU:\Software\LatihanOS; Test-Path HKCU:\Software\LatihanOS
False
```

Pastikan path tepat sebelum menghapus.

### 4. Alternate data stream

```powershell
PS C:\LatihanOS> Set-Content unduhan.txt 'isi biasa'; Set-Content unduhan.txt -Stream Zone.Identifier -Value "[ZoneTransfer]`r`nZoneId=3"; Get-Item unduhan.txt -Stream * | Select-Object Stream, Length
Stream          Length
------          ------
:$DATA              11
Zone.Identifier     26
```

Stream kedua tidak terlihat di `dir`, dan inilah cara Windows mengingat bahwa file berasal dari internet.

```powershell
PS C:\LatihanOS> Unblock-File unduhan.txt; (Get-Item unduhan.txt -Stream *).Stream
:$DATA
```

Hanya hilangkan penanda pada file yang sudah Anda periksa.

## Interpretasi

Windows menyimpan konfigurasi di registry dan metadata tambahan di stream NTFS. Keduanya tidak terlihat oleh orang yang terbiasa dengan file teks di `/etc`.

## Troubleshooting

| Gejala | Langkah |
|---|---|
| `Requested registry access is not allowed` | Anda menulis ke `HKLM`; lab ini hanya memakai `HKCU`. |
| Parameter `-Stream` gagal | Drive bukan NTFS. |

## Pembersihan

`Remove-Item cadangan.reg, unduhan.txt`

## Pertanyaan evaluasi

1. Mengapa nama produk di registry dapat keliru pada Windows 11?
2. Apa padanan `HKCU` di Linux?

<details><summary>Pembahasan</summary>

1. Nilai `ProductName` masih berisi "Windows 10" demi kompatibilitas. Gunakan nomor build: 22000 ke atas adalah Windows 11.
2. File konfigurasi di home, misalnya `~/.config`.

</details>

## Rubrik penilaian

| Kriteria | Bukti | Poin |
|---|---|---|
| Versi | Build dan edisi PowerShell disebut | 3 |
| Registry | Dibuat, diekspor, dan dihapus | 4 |
| Stream | Fungsi `Zone.Identifier` dijelaskan | 3 |

Lulus bila memperoleh minimal 70% poin dan semua langkah pembersihan selesai.
