---
description: "Padanan command Linux, Command Prompt, dan PowerShell menurut kebutuhan, beserta perbedaan mekanismenya."
---

# Perbandingan Command Linux, CMD, dan PowerShell

> [!IMPORTANT]
> Tujuan yang serupa tidak berarti mekanisme, parameter, dan output-nya sama. Bacalah kolom **Catatan** dan dokumentasi command sebelum memindahkan skrip antar-platform.

Versi yang dapat dicari dan disaring tersedia di [Pusat Perbandingan Command](/operating-system-security/perbandingan). Nama bertautan memiliki dokumentasi lengkap.

## Navigasi dan file

| Kebutuhan | Linux | CMD | PowerShell | Catatan |
|---|---|---|---|---|
| Melihat isi direktori | [`ls -la`](../command-reference/linux/ls.md) | [`dir /a`](../command-reference/cmd/dir.md) | [`Get-ChildItem -Force`](../command-reference/powershell/get-childitem.md) | Hanya PowerShell yang mengembalikan object |
| Direktori kerja | [`pwd`](../command-reference/linux/pwd.md) | [`cd`](../command-reference/cmd/cd.md) | `Get-Location` | `cd` tanpa argument: Linux pindah ke home, CMD menampilkan lokasi |
| Pindah direktori | [`cd /srv`](../command-reference/linux/cd.md) | [`cd /d D:\data`](../command-reference/cmd/cd.md) | `Set-Location D:\data` | CMD butuh `/d` untuk berganti drive |
| Membuat direktori | [`mkdir -p a/b`](../command-reference/linux/mkdir.md) | [`mkdir a\b`](../command-reference/cmd/mkdir.md) | `New-Item -ItemType Directory a\b` | CMD dan PowerShell otomatis membuat induknya |
| Menyalin file | [`cp a b`](../command-reference/linux/cp.md) | [`copy a b`](../command-reference/cmd/copy.md) | `Copy-Item a b` | `cp` menimpa tanpa bertanya |
| Menyalin folder | [`cp -a src dst`](../command-reference/linux/cp.md) | [`robocopy src dst /e`](../command-reference/cmd/robocopy.md) | `Copy-Item src dst -Recurse` | `robocopy` dapat melanjutkan dan mencatat |
| Memindahkan atau mengganti nama | [`mv a b`](../command-reference/linux/mv.md) | [`move a b`](../command-reference/cmd/move.md) | `Move-Item a b` | Untuk ganti nama saja: `ren`, `Rename-Item` |
| Menghapus file | [`rm a`](../command-reference/linux/rm.md) | [`del a`](../command-reference/cmd/del.md) | `Remove-Item a` | Ketiganya tidak memakai Recycle Bin |
| Menghapus folder | [`rm -r d`](../command-reference/linux/rm.md) | [`rmdir /s d`](../command-reference/cmd/rmdir.md) | `Remove-Item d -Recurse` | Lihat isinya lebih dulu; tambahkan `-WhatIf` di PowerShell |
| Mencari file | [`find . -name "*.log"`](../command-reference/linux/find.md) | [`where /r . *.log`](../command-reference/cmd/where.md) | [`Get-ChildItem -Recurse -Filter *.log`](../command-reference/powershell/get-childitem.md) | `find` di CMD mencari **teks**, bukan file |
| Struktur pohon | [`tree`](../command-reference/linux/tree.md) | [`tree /f`](../command-reference/cmd/tree.md) | [`tree /f`](../command-reference/cmd/tree.md) | Di PowerShell yang berjalan adalah `tree.com` |
| Metadata file | [`stat a`](../command-reference/linux/stat.md) | [`dir /q a`](../command-reference/cmd/dir.md) | [`Get-Item a`](../command-reference/powershell/get-item.md) | `Get-Item` memberi property lengkap lewat `Format-List *` |
| Atribut dan mode | [`chmod 640 a`](../command-reference/linux/chmod.md) | [`attrib +r a`](../command-reference/cmd/attrib.md) | `Set-ItemProperty a IsReadOnly $true` | Atribut read-only bukan permission |

## Teks dan data

| Kebutuhan | Linux | CMD | PowerShell | Catatan |
|---|---|---|---|---|
| Membaca file | [`cat a`](../command-reference/linux/cat.md) | [`type a`](../command-reference/cmd/type.md) | [`Get-Content a`](../command-reference/powershell/get-content.md) | `Get-Content` menghasilkan satu object per baris |
| Beberapa baris awal | [`head -n 5 a`](../command-reference/linux/head.md) | — | [`Get-Content a -TotalCount 5`](../command-reference/powershell/get-content.md) | CMD tidak punya padanan langsung |
| Mengikuti log | [`tail -f a`](../command-reference/linux/tail.md) | — | [`Get-Content a -Wait -Tail 10`](../command-reference/powershell/get-content.md) | Untuk file yang dirotasi pakai `tail -F` |
| Mencari teks | [`grep -n pola a`](../command-reference/linux/grep.md) | [`findstr /n pola a`](../command-reference/cmd/findstr.md) | `Select-String pola a` | Dialek regex ketiganya berbeda |
| Menghitung baris | [`wc -l a`](../command-reference/linux/wc.md) | [`find /c /v "" a`](../command-reference/cmd/find.md) | [`(Get-Content a).Count`](../command-reference/powershell/get-content.md) | `wc -l` menghitung karakter baris baru |
| Mengurutkan | [`sort a`](../command-reference/linux/sort.md) | `sort a` | [`Get-Content a \| Sort-Object`](../command-reference/powershell/get-content.md) | `sort` di CMD mengabaikan huruf besar/kecil |
| Baris unik | [`sort a \| uniq -c`](../command-reference/linux/sort.md) | — | [`Get-Content a \| Group-Object`](../command-reference/powershell/get-content.md) | Di CMD gunakan PowerShell |
| Mengolah kolom | [`awk '{print $1}' a`](../command-reference/linux/awk.md) | `for /f %i in (a) do @echo %i` | `Import-Csv a \| Select-Object kolom` | PowerShell memakai nama kolom |
| Membandingkan file | [`diff a b`](../command-reference/linux/diff.md) | `fc a b` | `Compare-Object (gc a) (gc b)` | `Compare-Object` tidak menjaga urutan |
| Hash file | [`sha256sum a`](../command-reference/linux/sha256sum.md) | `certutil -hashfile a SHA256` | [`Get-FileHash a`](../command-reference/powershell/get-filehash.md) | Nilai hash-nya sama persis |
| Mengolah JSON | [`jq .nama a.json`](../command-reference/linux/jq.md) | — | [`Get-Content a.json -Raw \| ConvertFrom-Json`](../command-reference/powershell/get-content.md) | Bandingkan juga [`convertto-json`](../command-reference/powershell/convertto-json.md) |

## Pengguna dan permission

| Kebutuhan | Linux | CMD | PowerShell | Catatan |
|---|---|---|---|---|
| Pengguna saat ini | [`whoami`](../command-reference/linux/whoami.md) | [`whoami`](../command-reference/cmd/whoami.md) | [`whoami`](../command-reference/cmd/whoami.md) | Windows menampilkan `KOMPUTER\akun` |
| Group saat ini | [`groups`](../command-reference/linux/groups.md) | [`whoami /groups`](../command-reference/cmd/whoami.md) | [`whoami /groups`](../command-reference/cmd/whoami.md) | Windows juga menampilkan SID |
| Daftar pengguna | [`getent passwd`](../command-reference/linux/getent.md) | `net user` | `Get-LocalUser` | Akun domain memakai `Get-ADUser` |
| Anggota group | [`getent group sudo`](../command-reference/linux/getent.md) | `net localgroup Administrators` | `Get-LocalGroupMember Administrators` | Group administratif Linux berbeda per distribusi |
| Melihat ACL | [`getfacl a`](../command-reference/linux/getfacl.md) | [`icacls a`](../command-reference/cmd/icacls.md) | [`Get-Acl a`](../command-reference/powershell/get-acl.md) | ACL Windows selalu ada, di Linux opsional |
| Mengubah ACL | [`setfacl -m u:citra:r a`](../command-reference/linux/setfacl.md) | [`icacls a /grant citra:R`](../command-reference/cmd/icacls.md) | `Set-Acl` | Windows mengenal *deny*, ACL POSIX tidak |
| Mengubah pemilik | [`chown siswa a`](../command-reference/linux/chown.md) | `takeown /f a` | `Set-Acl` | Butuh hak administratif |
| Hak administratif | [`sudo command`](../command-reference/linux/sudo.md) | `runas /user:admin cmd` | `Start-Process pwsh -Verb RunAs` | `sudo` mencatat setiap command |

## Proses dan layanan

| Kebutuhan | Linux | CMD | PowerShell | Catatan |
|---|---|---|---|---|
| Daftar proses | [`ps aux`](../command-reference/linux/ps.md) | [`tasklist`](../command-reference/cmd/tasklist.md) | [`Get-Process`](../command-reference/powershell/get-process.md) | CPU: `ps` memberi persen seumur hidup proses, `Get-Process` memberi detik |
| Pemantauan langsung | [`top`](../command-reference/linux/top.md) | — | `Get-Counter` | Di Windows gunakan Task Manager atau `resmon` |
| Menghentikan dengan sopan | [`kill PID`](../command-reference/linux/kill.md) | [`taskkill /pid PID`](../command-reference/cmd/taskkill.md) | [`(Get-Process -Id PID).CloseMainWindow()`](../command-reference/powershell/get-process.md) | Di Windows hanya berlaku untuk program berjendela |
| Menghentikan paksa | [`kill -9 PID`](../command-reference/linux/kill.md) | [`taskkill /f /pid PID`](../command-reference/cmd/taskkill.md) | `Stop-Process -Id PID -Force` | Data yang belum disimpan hilang |
| Status layanan | [`systemctl status nginx`](../command-reference/linux/systemctl.md) | [`sc query Spooler`](../command-reference/cmd/sc.md) | [`Get-Service Spooler`](../command-reference/powershell/get-service.md) | Di PowerShell 5.1 tulis `sc.exe`, karena `sc` alias `Set-Content` |
| Memulai ulang layanan | [`systemctl restart nginx`](../command-reference/linux/systemctl.md) | `net stop Spooler & net start Spooler` | `Restart-Service Spooler` | Butuh hak administratif |
| Tugas terjadwal | [`crontab -l`](../command-reference/linux/crontab.md) | [`schtasks /query`](../command-reference/cmd/schtasks.md) | `Get-ScheduledTask` | systemd timer: `systemctl list-timers` |
| Log sistem | [`journalctl -p err`](../command-reference/linux/journalctl.md) | `wevtutil qe System /c:10 /rd:true /f:text` | [`Get-WinEvent -LogName System -MaxEvents 10`](../command-reference/powershell/get-winevent.md) | Event Log dicari dengan ID dan provider |

## Jaringan

| Kebutuhan | Linux | CMD | PowerShell | Catatan |
|---|---|---|---|---|
| Alamat IP | [`ip addr`](../command-reference/linux/ip.md) | [`ipconfig /all`](../command-reference/cmd/ipconfig.md) | [`Get-NetIPConfiguration`](../command-reference/powershell/get-netipconfiguration.md) | `ifconfig` sudah usang |
| Uji jangkauan | [`ping -c 4 host`](../command-reference/linux/ping.md) | [`ping host`](../command-reference/cmd/ping.md) | `Test-Connection host` | Linux terus berjalan tanpa `-c` |
| Uji port | [`curl -v telnet://host:443`](../command-reference/linux/curl.md) | — | `Test-NetConnection host -Port 443` | `ping` tidak menguji port |
| Jalur paket | [`tracepath host`](../command-reference/linux/tracepath.md) | [`tracert host`](../command-reference/cmd/tracert.md) | `Test-NetConnection host -TraceRoute` | `tracert` memakai ICMP, `traceroute` Linux biasanya UDP |
| Query DNS | [`dig nama`](../command-reference/linux/dig.md) | [`nslookup nama`](../command-reference/cmd/nslookup.md) | `Resolve-DnsName nama` | `dig` dan `nslookup` melewati file hosts |
| Port terbuka | [`ss -tlnp`](../command-reference/linux/ss.md) | [`netstat -ano`](../command-reference/cmd/netstat.md) | [`Get-NetTCPConnection -State Listen`](../command-reference/powershell/get-nettcpconnection.md) | Nama proses butuh hak administratif |
| Tabel rute | [`ip route`](../command-reference/linux/ip.md) | [`route print`](../command-reference/cmd/route.md) | `Get-NetRoute` | — |
| Tabel ARP | [`ip neigh`](../command-reference/linux/ip.md) | [`arp -a`](../command-reference/cmd/arp.md) | `Get-NetNeighbor` | — |
| Mengunduh | [`curl -O URL`](../command-reference/linux/curl.md) | `curl.exe -O URL` | `Invoke-WebRequest URL -OutFile a` | Di PowerShell 5.1 `curl` adalah alias `Invoke-WebRequest` |
| Firewall | [`nft list ruleset`](../command-reference/linux/nft.md) | `netsh advfirewall show allprofiles` | `Get-NetFirewallProfile` | Lihat [`ufw`](../command-reference/linux/ufw.md) dan [`firewall-cmd`](../command-reference/linux/firewall-cmd.md) |

## Sistem dan storage

| Kebutuhan | Linux | CMD | PowerShell | Catatan |
|---|---|---|---|---|
| Informasi sistem | [`uname -a`](../command-reference/linux/uname.md) | [`systeminfo`](../command-reference/cmd/systeminfo.md) | [`Get-ComputerInfo`](../command-reference/powershell/get-computerinfo.md) | `uname` hanya kernel; distribusi ada di `/etc/os-release` |
| Nama komputer | [`hostname`](../command-reference/linux/hostname.md) | [`hostname`](../command-reference/cmd/hostname.md) | `$env:COMPUTERNAME` | — |
| Lama menyala | [`uptime`](../command-reference/linux/uptime.md) | [`systeminfo`](../command-reference/cmd/systeminfo.md) | `(Get-Date) - (gcim Win32_OperatingSystem).LastBootUpTime` | Fast Startup membuat angka Windows menyesatkan |
| Memori | [`free -h`](../command-reference/linux/free.md) | [`systeminfo`](../command-reference/cmd/systeminfo.md) | `Get-Counter '\Memory\Available MBytes'` | Baca `available`, bukan `free` |
| Ruang disk | [`df -h`](../command-reference/linux/df.md) | `fsutil volume diskfree C:` | `Get-Volume` | — |
| Ukuran folder | [`du -sh d`](../command-reference/linux/du.md) | [`dir /s d`](../command-reference/cmd/dir.md) | [`Get-ChildItem d -Recurse \| Measure-Object Length -Sum`](../command-reference/powershell/get-childitem.md) | `du` menghitung blok, dua lainnya ukuran file |
| Periksa filesystem | `fsck -n /dev/sdX1` | [`chkdsk C: /scan`](../command-reference/cmd/chkdsk.md) | `Repair-Volume C -Scan` | `fsck` hanya untuk filesystem yang tidak terpasang |
| Memasang program | [`apt install nama`](../command-reference/linux/apt.md) | `winget install nama` | `winget install nama` | Selalu periksa sumber dan penerbit |
| Bantuan | `man ls` | [`dir /?`](../command-reference/cmd/dir.md) | [`Get-Help Get-ChildItem`](../command-reference/powershell/get-help.md) | — |

## Tiga perbedaan yang paling sering menjebak

1. **Teks dan object.** Bash dan CMD mengalirkan teks, PowerShell mengalirkan object. Lihat [PowerShell dan pipeline object](../windows/powershell/pipeline-object.md).
2. **Nama sama, program berbeda.** `find`, `sort`, `curl`, dan `tree` ada di beberapa tempat dengan perilaku berbeda.
3. **Exit status.** Nilai bukan nol tidak selalu berarti gagal, misalnya `robocopy` dan `grep`.
