---
description: "Gejala umum di Linux dan Windows, lapis yang perlu diperiksa, command pertama, dan materinya."
---

# Pusat Troubleshooting

Mulai dari pesan kesalahan yang Anda lihat. Tabel ini memberi **pemeriksaan pertama**, bukan perbaikan instan. Untuk metodenya lihat [Metode troubleshooting](../linux-server/troubleshooting/metode-troubleshooting.md). Versi yang dapat dicari: [Pusat Troubleshooting interaktif](/operating-system-security/troubleshooting).

## Linux

| Gejala | Lapis | Pemeriksaan pertama | Materi |
|---|---|---|---|
| `command not found` | Shell/PATH | `type nama`, `echo $PATH`, periksa paketnya | [Cara membaca dan menyusun command](../linux/essential-commands/cara-kerja-command.md) |
| `Permission denied` pada file | Permission | `namei -l PATH`, `id`, `getfacl` | [Permission, ACL, dan bit khusus](../linux/permissions/model-permission.md) |
| `No space left on device` | Storage | `df -h`, `df -i`, `lsof +L1` | [Kapasitas disk dan backup](../linux/storage/kapasitas-dan-backup.md) |
| `Address already in use` | Port | `ss -tlnp` | [Troubleshooting koneksi berlapis](../linux/networking/troubleshooting-koneksi.md) |
| Layanan `failed` status 203/EXEC | systemd | `systemd-analyze verify`, `ls -l`, akhir baris | [systemd dan unit file](../linux/service-management/systemd-dan-unit.md) |
| `start-limit-hit` | systemd | `journalctl -u`, perbaiki, `reset-failed` | [systemd dan unit file](../linux/service-management/systemd-dan-unit.md) |
| Skrip berjalan manual tetapi gagal di cron | Penjadwalan | Path lengkap, PATH, izin, log | [Penjadwalan: cron dan systemd timer](../linux/service-management/penjadwalan.md) |
| Load tinggi, CPU rendah | I/O | `vmstat 1`, `iostat -xz`, status `D` | [Membaca CPU, memori, dan disk](../linux/processes/membaca-resource.md) |
| Proses dimatikan tiba-tiba | Memori | `journalctl -k \| grep -i oom` | [Membaca CPU, memori, dan disk](../linux/processes/membaca-resource.md) |
| `Could not get lock` pada apt | Paket | Tunggu proses apt lain; jangan menghapus file kunci | [Dari repository sampai terpasang](../linux/package-management/repository-dan-kepercayaan.md) |
| `NO_PUBKEY` | Paket | Pasang kunci resmi, `signed-by=` | [Dari repository sampai terpasang](../linux/package-management/repository-dan-kepercayaan.md) |
| `bad interpreter: ^M` | Skrip | `sed -i 's/\r$//' skrip.sh` | [Penanganan kesalahan dan skrip yang aman](../linux/bash-scripting/skrip-aman.md) |

## Linux Server

| Gejala | Lapis | Pemeriksaan pertama | Materi |
|---|---|---|---|
| HTTP 502 | Backend | `systemctl status`, `ss -tln`, error log | [Perjalanan sebuah permintaan](../linux-server/web-server/perjalanan-permintaan.md) |
| HTTP 504 | Backend lambat | Log aplikasi, query lambat | [Perjalanan sebuah permintaan](../linux-server/web-server/perjalanan-permintaan.md) |
| HTTP 403 pada file statis | Permission/MAC | `namei -l`, `ls -Z` | [SELinux, AppArmor, dan pengerasan server](../linux-server/firewall/mac-dan-pengerasan.md) |
| `Permission denied (publickey)` | SSH | `ssh -v`, mode `authorized_keys`, log server | [Mengamankan server SSH](../linux-server/ssh/mengamankan-ssh.md) |
| `ERROR 1045` MariaDB | Autentikasi database | Akun, host akun, password | [Layanan, koneksi, akun, dan transaksi](../linux-server/database/akun-dan-hak-akses.md) |
| Port terbuka padahal UFW menutup | Firewall | Aturan Docker, `ss -tln`, `nft list ruleset` | [Arsitektur firewall Linux](../linux-server/firewall/firewall-linux.md) |

## Windows

| Gejala | Lapis | Pemeriksaan pertama | Materi |
|---|---|---|---|
| *Access is denied* | ACL/token | `whoami /groups`, `icacls`, Effective Access | [Identitas, token, dan ACL](../windows/permissions/identitas-dan-acl.md) |
| *not recognized as an internal or external command* | PATH | `where nama`, `path` | [Menguasai Command Prompt](../windows/cmd/menguasai-cmd.md) |
| *running scripts is disabled on this system* | Execution policy | `Get-ExecutionPolicy -List` | [Skrip, kesalahan, dan execution policy](../windows/powershell/skrip-powershell.md) |
| `catch` tidak berjalan | PowerShell | `-ErrorAction Stop` | [Skrip, kesalahan, dan execution policy](../windows/powershell/skrip-powershell.md) |
| Layanan error 1053 | Layanan | Event 7009, log aplikasi | [Memantau proses dan layanan Windows](../windows/processes/proses-dan-layanan.md) |
| Layanan error 1069 | Akun layanan | Event 7038, password, hak logon | [Memantau proses dan layanan Windows](../windows/processes/proses-dan-layanan.md) |
| `No events were found` pada log Security | Hak baca | Ulangi di terminal elevated | [Membaca Windows Event Log](../windows/event-logs/membaca-event-log.md) |
| File sistem rusak | Component store | DISM lalu SFC | [Filesystem Windows dan perbandingan dengan Linux](../windows/fundamentals/filesystem-dan-perbandingan.md) |

## Windows Server

| Gejala | Lapis | Pemeriksaan pertama | Materi |
|---|---|---|---|
| IIS 503 | Application pool | `Get-WebAppPoolState`, event WAS | [Mengelola Windows Server](../windows-server/administration/mengelola-windows-server.md) |
| GPO tidak berlaku | Group Policy | `gpresult /h`, lokasi objek, filter | [Bekerja dengan Group Policy](../windows-server/group-policy/bekerja-dengan-gpo.md) |
| Gagal bergabung domain | DNS | `Resolve-DnsName -Type SRV`, DNS klien | [Struktur Active Directory](../windows-server/active-directory/struktur-ad.md) |
| Kerberos gagal | Waktu/SPN | `w32tm /query /status`, `klist` | [Kerberos, NTLM, dan pengamanan identitas](../windows-server/active-directory/autentikasi-dan-keamanan-ad.md) |

## Delapan gangguan server

Alur lengkap per kasus tersedia di [Delapan gejala dan alur pemeriksaannya](../linux-server/troubleshooting/delapan-kasus-server.md).
