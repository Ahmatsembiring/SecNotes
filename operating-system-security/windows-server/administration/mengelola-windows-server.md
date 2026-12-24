---
description: "Edisi, role, alat, dan tugas rutin administrator."
moduleId: M23
---

# Mengelola Windows Server

Windows Server memakai kernel yang sama dengan Windows klien, tetapi disetel untuk layanan dan memiliki role seperti Active Directory. Versi yang didukung saat ini mencakup **Windows Server 2025** dan **2022**. Untuk laboratorium, Microsoft menyediakan evaluasi 180 hari.

| Pilihan instalasi | Ciri |
|---|---|
| **Server Core** | Tanpa desktop; lebih sedikit komponen, pembaruan, dan permukaan serangan. Dianjurkan |
| **Desktop Experience** | Antarmuka grafis penuh |

## Role dan feature

**Role** adalah fungsi utama server (DNS, IIS). **Feature** adalah kemampuan pendukung (.NET, Failover Clustering).

```powershell
Get-WindowsFeature | Where-Object InstallState -eq Installed | Select-Object Name, DisplayName
Install-WindowsFeature -Name Web-Server -IncludeManagementTools -WhatIf
```

| Role | Fungsi | Perhatian keamanan |
|---|---|---|
| AD DS | Identitas domain | Server paling sensitif; jangan gabungkan role lain |
| DNS Server | Resolusi nama | Batasi zone transfer dan *dynamic update* yang aman |
| DHCP Server | Membagi alamat | Harus diotorisasi di AD; waspadai DHCP tak resmi |
| Web Server (IIS) | Situs dan aplikasi | Satu *application pool* dan identitas per situs |
| File Server | Folder bersama SMB | SMB1 mati; permission NTFS |
| Remote Desktop Services | Desktop dan aplikasi jarak jauh | Jangan buka 3389 ke internet; gunakan RD Gateway/VPN + MFA |

## Alat pengelolaan

| Alat | Cocok untuk |
|---|---|
| Server Manager | Beberapa server secara grafis |
| Windows Admin Center | Pengelolaan lewat browser, termasuk Server Core |
| RSAT | Konsol AD, DNS, DHCP dari komputer admin |
| PowerShell | Tugas berulang dan tercatat |

Kelola dari komputer admin khusus, bukan dengan login desktop ke setiap server.

## IIS dibanding NGINX

| IIS | NGINX |
|---|---|
| Site + binding | `server` + `listen`/`server_name` |
| Application pool (`w3wp.exe`) | Proses aplikasi terpisah |
| `web.config` | `nginx.conf` |
| `C:\inetpub\logs\LogFiles` (UTC) | `/var/log/nginx` (waktu lokal) |

Situs mengembalikan 503 di IIS paling sering berarti **application pool berhenti**: periksa `Get-WebAppPoolState` dan event *WAS* di log System.

## Pembaruan

Pembaruan keamanan bulanan bersifat kumulatif dan terbit pada Selasa kedua. Pola umum: uji → kelompok kecil → produksi, dengan WSUS, Azure Update Manager, atau alat lain. WSUS sudah berstatus *deprecated* (tetap didukung, tanpa fitur baru).

## Pemantauan

Performance Monitor untuk *counter*, Event Forwarding untuk mengumpulkan log, `Test-NetConnection HOST -Port N` untuk memeriksa layanan.

## Backup dan pemulihan

Windows Server Backup (`wbadmin`) atau produk pihak ketiga. Untuk domain controller diperlukan backup **System State**, dan urutan pemulihan domain harus didokumentasikan serta diuji. Terapkan aturan 3-2-1 dari [Linux Storage and Filesystem Management](../../linux/storage/INDEX.md); prinsipnya tidak bergantung pada sistem operasi.

## Referensi

- [Windows Server documentation](https://learn.microsoft.com/en-us/windows-server/)
- [Windows Server release information](https://learn.microsoft.com/en-us/windows-server/get-started/windows-server-release-info)
- [Features removed or no longer developed](https://learn.microsoft.com/en-us/windows-server/get-started/removed-deprecated-features-windows-server)
