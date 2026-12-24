---
description: "Cmdlet harian PowerShell dalam satu halaman."
---

# Cheat Sheet PowerShell

Ringkasan untuk mengingat, bukan pengganti dokumentasi. Klik nama command untuk parameter, risiko, dan contoh.

## Menemukan cara

| Command | Kegunaan |
|---|---|
| [`Get-Command -Verb Get -Noun Net*`](../command-reference/powershell/get-command.md) | Cari cmdlet |
| [`Get-Help Get-Process -Examples`](../command-reference/powershell/get-help.md) | Contoh pemakaian |
| [`Get-Process \| Get-Member`](../command-reference/powershell/get-process.md) | Property dan method |

## File dan data

| Command | Kegunaan |
|---|---|
| [`Get-ChildItem -Recurse -File \| Sort-Object Length -Descending \| Select-Object -First 10`](../command-reference/powershell/get-childitem.md) | Sepuluh file terbesar |
| [`Get-Content app.log -Wait -Tail 20`](../command-reference/powershell/get-content.md) | Ikuti log |
| [`Get-FileHash file`](../command-reference/powershell/get-filehash.md) | Hash SHA-256 |
| `Import-Csv a.csv \| Where-Object { [int]$_.gaji -gt 8000000 }` | Saring CSV secara numerik |
| [`Get-Service \| Export-Csv layanan.csv -NoTypeInformation`](../command-reference/powershell/get-service.md) | Simpan sebagai CSV |
| [`Get-Service \| Select-Object Name, Status \| ConvertTo-Json`](../command-reference/powershell/get-service.md) | Ubah menjadi JSON |

## Pipeline

| Command | Kegunaan |
|---|---|
| [`Where-Object Status -eq Running`](../command-reference/powershell/where-object.md) | Saring menurut property |
| [`Group-Object Status`](../command-reference/powershell/group-object.md) | Kelompokkan dan hitung |
| [`Measure-Object Length -Sum`](../command-reference/powershell/measure-object.md) | Jumlahkan |
| `Remove-Item *.tmp -WhatIf` | Lihat akibat tanpa menjalankan |

## Sistem

| Command | Kegunaan |
|---|---|
| [`Get-ComputerInfo OsName, OsVersion`](../command-reference/powershell/get-computerinfo.md) | Versi Windows |
| [`Get-Process \| Sort-Object WorkingSet -Descending \| Select-Object -First 5`](../command-reference/powershell/get-process.md) | Pemakai memori terbesar |
| [`Get-WinEvent -FilterHashtable @{LogName='System'; Level=2} -MaxEvents 10`](../command-reference/powershell/get-winevent.md) | Sepuluh error terakhir |
| [`Get-Acl folder \| Format-List`](../command-reference/powershell/get-acl.md) | ACL lengkap |

## Jaringan

| Command | Kegunaan |
|---|---|
| [`Get-NetIPConfiguration`](../command-reference/powershell/get-netipconfiguration.md) | Konfigurasi IP |
| [`Get-NetTCPConnection -State Listen`](../command-reference/powershell/get-nettcpconnection.md) | Port yang mendengarkan |
| `Test-NetConnection host -Port 443` | Uji port TCP |
