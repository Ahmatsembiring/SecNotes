---
description: "Jalur belajar administrasi dan keamanan sistem operasi Linux serta Windows, dari command pertama sampai pengerasan server."
---

# Operating System Security & Command Line Mastery

Jalur ini mengajarkan cara kerja sistem operasi, command line, administrasi server, dan keamanannya. Mulai dari nol, tanpa menghafal: setiap topik bergerak dari konsep ke mekanisme, command, membaca output, praktik, dan evaluasi.

**Mulai di sini:** [Menyiapkan lingkungan](references/menyiapkan-lingkungan.md) → [Roadmap](ROADMAP.md) → [Linux Fundamentals](linux/fundamentals/INDEX.md).

## Linux

- [M01 · Linux Fundamentals](linux/fundamentals/INDEX.md) — Apa itu Linux, bagaimana kernel, shell, dan distribusi bekerja sama, serta apa yang terjadi sejak tombol daya ditekan.
- [M02 · Linux Filesystem](linux/filesystem/INDEX.md) — Peta direktori Linux, inode, tautan, mount point, dan cara membaca metadata sebuah file.
- [M03 · Essential Linux Commands](linux/essential-commands/INDEX.md) — Cara membaca sebuah command, membangun kebiasaan aman, dan memakai utilitas file sehari-hari.
- [M04 · Linux Text Processing](linux/text-processing/INDEX.md) — Menyaring, mengubah, dan merangkum teks: regex, pipeline, pengalihan, CSV, JSON, dan log.
- [M05 · Linux User and Permission](linux/permissions/INDEX.md) — Bagaimana Linux mengenali pengguna, memutuskan akses, dan cara merancang hak akses yang aman.
- [M06 · Process and Resource Management](linux/processes/INDEX.md) — Siklus hidup proses, sinyal, penjadwalan, memori, dan cara menemukan sumber kelambatan.
- [M07 · Linux Package Management](linux/package-management/INDEX.md) — Repository, dependency, tanda tangan paket, dan pembaruan keamanan di berbagai distribusi.
- [M08 · Linux Service Management](linux/service-management/INDEX.md) — systemd, unit file, target, journal, cron, dan timer: menjalankan program secara andal.
- [M09 · Linux Networking](linux/networking/INDEX.md) — Antarmuka, alamat, rute, DNS, port, dan metode troubleshooting koneksi lapis demi lapis.
- [M10 · Linux Storage and Filesystem Management](linux/storage/INDEX.md) — Disk, partisi, LVM, RAID, swap, mounting, dan backup, dengan latihan memakai image disk.
- [M11 · Bash Scripting](linux/bash-scripting/INDEX.md) — Dari variabel sampai skrip yang aman, dengan delapan proyek yang benar-benar dijalankan.

## Linux Server

- [M12 · Server Fundamentals](linux-server/fundamentals/INDEX.md) — Peran server, jenis penyediaannya, arsitektur client-server, ketersediaan tinggi, dan siklus hidup.
- [M13 · SSH and Remote Administration](linux-server/ssh/INDEX.md) — Cara SSH membuktikan identitas, konfigurasi aman, transfer file, dan pencatatannya.
- [M14 · Web Server Administration](linux-server/web-server/INDEX.md) — Apache dan NGINX: virtual host, TLS, reverse proxy, PHP-FPM, log, dan hubungannya dengan keamanan web.
- [M15 · Database Server Administration](linux-server/database/INDEX.md) — MySQL, MariaDB, dan PostgreSQL: layanan, akun, hak akses, transaksi, backup, dan restore.
- [M16 · Firewall and Server Security](linux-server/firewall/INDEX.md) — Firewall stateful, default deny, SELinux, AppArmor, dan pengerasan dengan validasi serta rollback.
- [M17 · Linux Server Monitoring and Troubleshooting](linux-server/monitoring/INDEX.md) — Metrik, health check, alert, verifikasi backup, dan metode mencari akar masalah berdasarkan bukti.
- [M17B · Troubleshooting Server](linux-server/troubleshooting/INDEX.md) — Delapan gejala umum server beserta alur pemeriksaan, akar masalah, dan validasinya.

## Windows

- [M18 · Windows Fundamentals](windows/fundamentals/INDEX.md) — Arsitektur Windows NT, registry, boot, filesystem, model keamanan, dan perbandingannya dengan Linux.
- [M19 · Windows Command Prompt](windows/cmd/INDEX.md) — Cara kerja cmd.exe, sintaks, batch dasar, dan kapan sebaiknya beralih ke PowerShell.
- [M20 · Windows PowerShell](windows/powershell/INDEX.md) — Object, pipeline, fungsi, penanganan kesalahan, execution policy, dan laporan administrasi.
- [M21 · Windows User, Permission and Security](windows/permissions/INDEX.md) — SID, access token, ACL, UAC, integrity level, Defender, firewall, BitLocker, dan auditing.
- [M22 · Windows Process and Service](windows/processes/INDEX.md) — Task Manager, Resource Monitor, Process Explorer, Process Monitor, dan pengelolaan layanan.
- [M22B · Windows Event Log](windows/event-logs/INDEX.md) — Struktur event, Event ID penting, Sysmon, dan cara membaca rangkaian kejadian.

## Windows Server

- [M23 · Windows Server](windows-server/administration/INDEX.md) — Role, feature, alat pengelolaan, IIS, DNS, DHCP, file server, RDS, pembaruan, dan pemulihan.
- [M23B · Group Policy](windows-server/group-policy/INDEX.md) — Menerapkan konfigurasi dan baseline keamanan secara terpusat, serta menelusuri kebijakan yang tidak berlaku.
- [M24 · Active Directory Fundamentals](windows-server/active-directory/INDEX.md) — Struktur AD DS, Kerberos, NTLM, LDAP, trust, delegasi, dan pengamanan identitas.

## Keamanan sistem operasi

- [OS25 · Operating System Security](security/INDEX.md) — Batas keamanan, kontrol akses, isolasi, pengerasan, integritas, dan respons insiden di Linux maupun Windows.

## Pusat latihan dan rujukan

- [Ensiklopedia Command](command-reference/INDEX.md)
- [Perbandingan Command](command-comparison/INDEX.md)
- [Cheat Sheet](cheat-sheets/INDEX.md)
- [Laboratorium Praktik](laboratories/INDEX.md)
- [Uji Pemahaman](assessments/INDEX.md)
- [Studi Kasus](case-studies/INDEX.md)
- [Referensi](references/INDEX.md)

## Batas cakupan

Materi bersifat administratif dan defensif. Tidak ada prosedur untuk menembus izin, mencuri kredensial, atau menguji sistem milik orang lain. Praktik hanya di lingkungan Anda sendiri.
