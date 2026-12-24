---
description: "Istilah sistem operasi dan keamanannya, dengan definisi, contoh, dan tautan materi."
---

# Glosarium Keamanan Sistem Operasi

Versi yang dapat dicari tersedia di [Glosarium interaktif](/operating-system-security/glosarium).

## Access token

**Definisi:** Object yang dibuat Windows saat login, berisi SID pengguna, group, dan privilege.

**Contoh:** Perubahan group baru terlihat setelah login ulang.

**Alias:** token akses

**Materi lengkap:** [Identitas, token, dan ACL](../windows/permissions/identitas-dan-acl.md)

## ACL

**Definisi:** Daftar izin yang menyebut siapa boleh melakukan apa pada sebuah objek.

**Contoh:** `getfacl` di Linux, `icacls` di Windows.

**Alias:** access control list

**Materi lengkap:** [Permission, ACL, dan bit khusus](../linux/permissions/model-permission.md)

## Active Directory

**Definisi:** Layanan direktori Microsoft yang memusatkan identitas, autentikasi, dan kebijakan.

**Contoh:** Domain `contoh.example` dengan dua domain controller.

**Alias:** AD DS

**Materi lengkap:** [Struktur Active Directory](../windows-server/active-directory/struktur-ad.md)

## AppArmor

**Definisi:** Modul MAC berbasis path yang membatasi apa yang boleh diakses sebuah program.

**Contoh:** Bawaan Ubuntu; periksa dengan `aa-status`.

**Materi lengkap:** [SELinux, AppArmor, dan pengerasan server](../linux-server/firewall/mac-dan-pengerasan.md)

## ASLR

**Definisi:** Pengacakan letak memori sebuah proses agar alamatnya sulit ditebak.

**Contoh:** `kernel.randomize_va_space = 2`.

**Alias:** address space layout randomization

**Materi lengkap:** [Isolasi proses dan perlindungan memori](../security/isolasi-dan-memori.md)

## Audit logging

**Definisi:** Pencatatan siapa melakukan apa dan kapan sehingga dapat ditelusuri.

**Contoh:** auditd di Linux, audit policy di Windows.

**Materi lengkap:** [Pengerasan, patch, integritas, dan respons insiden](../security/pengerasan-dan-operasi.md)

## Autentikasi

**Definisi:** Proses membuktikan identitas.

**Contoh:** Kunci SSH, Kerberos, MFA.

**Alias:** authentication

**Materi lengkap:** [Batas keamanan dan kontrol akses](../security/batas-dan-kontrol-akses.md)

## Autorisasi

**Definisi:** Keputusan tentang apa yang boleh dilakukan identitas yang sudah terbukti.

**Contoh:** Permission file, ACL, sudoers.

**Alias:** otorisasi, authorization

**Materi lengkap:** [Batas keamanan dan kontrol akses](../security/batas-dan-kontrol-akses.md)

## Baseline

**Definisi:** Konfigurasi minimum yang disepakati dan dapat diperiksa.

**Contoh:** CIS Benchmarks, Microsoft Security Baselines.

**Alias:** security baseline

**Materi lengkap:** [Pengerasan, patch, integritas, dan respons insiden](../security/pengerasan-dan-operasi.md)

## BitLocker

**Definisi:** Enkripsi volume bawaan Windows yang umumnya memakai TPM.

**Contoh:** Melindungi data saat laptop dicuri.

**Materi lengkap:** [UAC, Defender, Firewall, BitLocker, dan auditing](../windows/permissions/perlindungan-windows.md)

## Cgroup

**Definisi:** Fitur kernel Linux untuk membatasi dan menghitung sumber daya sekelompok proses.

**Contoh:** Dipakai systemd dan container.

**Alias:** control group

**Materi lengkap:** [systemd dan unit file](../linux/service-management/systemd-dan-unit.md)

## Container

**Definisi:** Sekumpulan proses terisolasi yang berbagi kernel dengan host.

**Contoh:** Docker, Podman.

**Materi lengkap:** [Isolasi proses dan perlindungan memori](../security/isolasi-dan-memori.md)

## Cron

**Definisi:** Penjadwal tugas berdasarkan waktu di Linux.

**Contoh:** `30 2 * * *` setiap pukul 02.30.

**Alias:** crontab

**Materi lengkap:** [Penjadwalan: cron dan systemd timer](../linux/service-management/penjadwalan.md)

## DAC

**Definisi:** Model akses yang izinnya ditentukan pemilik objek.

**Contoh:** `chmod` pada file milik Anda.

**Alias:** discretionary access control

**Materi lengkap:** [Batas keamanan dan kontrol akses](../security/batas-dan-kontrol-akses.md)

## DACL

**Definisi:** Bagian security descriptor yang mengatur siapa boleh atau ditolak mengakses objek.

**Contoh:** Dilihat dengan `icacls`.

**Materi lengkap:** [Identitas, token, dan ACL](../windows/permissions/identitas-dan-acl.md)

## Daemon

**Definisi:** Program yang berjalan di latar belakang untuk menyediakan layanan.

**Contoh:** `sshd`, `nginx`.

**Materi lengkap:** [systemd dan unit file](../linux/service-management/systemd-dan-unit.md)

## DEP

**Definisi:** Pencegahan eksekusi kode dari memori yang ditandai sebagai data.

**Contoh:** Bit NX pada prosesor.

**Alias:** NX, data execution prevention

**Materi lengkap:** [Isolasi proses dan perlindungan memori](../security/isolasi-dan-memori.md)

## Domain controller

**Definisi:** Server yang menyimpan direktori AD dan melayani autentikasi.

**Contoh:** DC01 dan DC02 saling mereplikasi.

**Alias:** DC

**Materi lengkap:** [Struktur Active Directory](../windows-server/active-directory/struktur-ad.md)

## Exit status

**Definisi:** Angka 0–255 yang dikembalikan program; 0 berarti berhasil.

**Contoh:** `echo $?`; di CMD `%ERRORLEVEL%`.

**Alias:** exit code

**Materi lengkap:** [Cara membaca dan menyusun command](../linux/essential-commands/cara-kerja-command.md)

## File descriptor

**Definisi:** Nomor yang dipakai proses untuk merujuk file atau stream terbuka.

**Contoh:** 0 stdin, 1 stdout, 2 stderr.

**Alias:** FD

**Materi lengkap:** [Stream, pengalihan, dan regex](../linux/text-processing/stream-dan-regex.md)

## Filesystem

**Definisi:** Cara data dan metadata ditata pada penyimpanan.

**Contoh:** ext4, XFS, NTFS.

**Materi lengkap:** [Inode, tautan, dan jenis filesystem](../linux/filesystem/inode-dan-tautan.md)

## GPO

**Definisi:** Kumpulan pengaturan yang diterapkan ke pengguna dan komputer di AD.

**Contoh:** Urutan LSDOU.

**Alias:** Group Policy Object

**Materi lengkap:** [Bekerja dengan Group Policy](../windows-server/group-policy/bekerja-dengan-gpo.md)

## Hard link

**Definisi:** Nama tambahan untuk inode yang sama.

**Contoh:** `ln asli tambahan`.

**Materi lengkap:** [Inode, tautan, dan jenis filesystem](../linux/filesystem/inode-dan-tautan.md)

## Hardening

**Definisi:** Mengurangi permukaan serangan dengan mematikan yang tidak perlu dan memperketat sisanya.

**Contoh:** Mematikan login password SSH.

**Alias:** pengerasan

**Materi lengkap:** [Pengerasan, patch, integritas, dan respons insiden](../security/pengerasan-dan-operasi.md)

## Inode

**Definisi:** Struktur yang menyimpan metadata dan lokasi data sebuah file, tanpa namanya.

**Contoh:** `ls -i`.

**Materi lengkap:** [Inode, tautan, dan jenis filesystem](../linux/filesystem/inode-dan-tautan.md)

## Integrity level

**Definisi:** Label kepercayaan proses dan objek di Windows: Low, Medium, High, System.

**Contoh:** Proses Low tidak dapat menulis ke objek Medium.

**Materi lengkap:** [UAC, Defender, Firewall, BitLocker, dan auditing](../windows/permissions/perlindungan-windows.md)

## Journald

**Definisi:** Layanan systemd yang mengumpulkan log terstruktur.

**Contoh:** `journalctl -u nginx`.

**Materi lengkap:** [systemd dan unit file](../linux/service-management/systemd-dan-unit.md)

## Kerberos

**Definisi:** Protokol autentikasi berbasis tiket yang dipakai Active Directory.

**Contoh:** `klist` menampilkan tiket Anda.

**Materi lengkap:** [Kerberos, NTLM, dan pengamanan identitas](../windows-server/active-directory/autentikasi-dan-keamanan-ad.md)

## Kernel

**Definisi:** Inti sistem operasi yang mengatur perangkat keras, memori, proses, dan izin.

**Contoh:** `uname -r`.

**Materi lengkap:** [Arsitektur Linux: kernel, shell, dan distribusi](../linux/fundamentals/arsitektur-linux.md)

## LDAP

**Definisi:** Protokol untuk membaca dan mengubah direktori.

**Contoh:** LDAPS memakai port 636.

**Materi lengkap:** [Struktur Active Directory](../windows-server/active-directory/struktur-ad.md)

## Least privilege

**Definisi:** Prinsip memberi hak hanya sebatas kebutuhan dan selama diperlukan.

**Contoh:** Akun aplikasi tanpa hak `DROP`.

**Alias:** hak minimum

**Materi lengkap:** [Batas keamanan dan kontrol akses](../security/batas-dan-kontrol-akses.md)

## Load average

**Definisi:** Rata-rata jumlah tugas yang berjalan atau menunggu selama 1, 5, dan 15 menit.

**Contoh:** Bandingkan dengan jumlah inti CPU.

**Materi lengkap:** [Membaca CPU, memori, dan disk](../linux/processes/membaca-resource.md)

## MAC

**Definisi:** Model akses yang ditegakkan kebijakan sistem di atas kehendak pemilik.

**Contoh:** SELinux, AppArmor.

**Alias:** mandatory access control

**Materi lengkap:** [Batas keamanan dan kontrol akses](../security/batas-dan-kontrol-akses.md)

## Mount

**Definisi:** Menempatkan filesystem pada sebuah direktori.

**Contoh:** `mount -o loop disk.img /mnt`.

**Materi lengkap:** [Lapisan storage](../linux/storage/lapisan-storage.md)

## Namespace

**Definisi:** Fitur kernel Linux yang memberi sekelompok proses pandangan sendiri terhadap sistem.

**Contoh:** PID, mount, network, user.

**Materi lengkap:** [Isolasi proses dan perlindungan memori](../security/isolasi-dan-memori.md)

## NTFS

**Definisi:** Filesystem utama Windows dengan ACL, journaling, dan alternate data stream.

**Contoh:** Disk `C:`.

**Materi lengkap:** [Filesystem Windows dan perbandingan dengan Linux](../windows/fundamentals/filesystem-dan-perbandingan.md)

## OU

**Definisi:** Wadah objek AD untuk menerapkan GPO dan mendelegasikan pengelolaan.

**Contoh:** OU Pegawai.

**Alias:** organizational unit

**Materi lengkap:** [Struktur Active Directory](../windows-server/active-directory/struktur-ad.md)

## Pipeline

**Definisi:** Rangkaian program yang output-nya menjadi input program berikutnya.

**Contoh:** Bash mengalirkan teks, PowerShell object.

**Alias:** pipe

**Materi lengkap:** [Stream, pengalihan, dan regex](../linux/text-processing/stream-dan-regex.md)

## Process Isolation

**Definisi:** Pemisahan ruang alamat sehingga sebuah proses tidak dapat membaca memori proses lain tanpa izin.

**Contoh:** Ditegakkan kernel dan MMU.

**Alias:** isolasi proses

**Materi lengkap:** [Isolasi proses dan perlindungan memori](../security/isolasi-dan-memori.md)

## RBAC

**Definisi:** Model akses yang memberi hak melalui peran.

**Contoh:** Group `GG_Keuangan`.

**Alias:** role-based access control

**Materi lengkap:** [Batas keamanan dan kontrol akses](../security/batas-dan-kontrol-akses.md)

## Registry

**Definisi:** Basis data konfigurasi hierarkis Windows.

**Contoh:** `HKLM`, `HKCU`.

**Materi lengkap:** [Arsitektur Windows](../windows/fundamentals/arsitektur-windows.md)

## Reverse proxy

**Definisi:** Server yang menerima permintaan klien lalu meneruskannya ke aplikasi.

**Contoh:** NGINX di depan aplikasi Python.

**Materi lengkap:** [Perjalanan sebuah permintaan](../linux-server/web-server/perjalanan-permintaan.md)

## RPO dan RTO

**Definisi:** RPO: data maksimum yang boleh hilang. RTO: waktu pemulihan maksimum.

**Contoh:** RPO 15 menit, RTO 1 jam.

**Alias:** recovery point objective, recovery time objective

**Materi lengkap:** [Kapasitas disk dan backup](../linux/storage/kapasitas-dan-backup.md)

## SACL

**Definisi:** Bagian security descriptor yang menentukan akses mana yang dicatat.

**Contoh:** Dibutuhkan untuk audit file.

**Materi lengkap:** [Identitas, token, dan ACL](../windows/permissions/identitas-dan-acl.md)

## Sandbox

**Definisi:** Lingkungan terbatas yang mengurangi dampak bila program disusupi.

**Contoh:** Browser, unit systemd dengan `ProtectSystem=`.

**Materi lengkap:** [Isolasi proses dan perlindungan memori](../security/isolasi-dan-memori.md)

## SELinux

**Definisi:** Modul MAC berbasis label, bawaan keluarga RHEL.

**Contoh:** `getenforce`.

**Materi lengkap:** [SELinux, AppArmor, dan pengerasan server](../linux-server/firewall/mac-dan-pengerasan.md)

## SGID

**Definisi:** Bit khusus; pada direktori membuat file baru mewarisi group direktori.

**Contoh:** `chmod g+s folder`.

**Alias:** setgid

**Materi lengkap:** [Permission, ACL, dan bit khusus](../linux/permissions/model-permission.md)

## Shell

**Definisi:** Program yang menafsirkan command dan menjalankannya.

**Contoh:** Bash, zsh, PowerShell.

**Materi lengkap:** [Arsitektur Linux: kernel, shell, dan distribusi](../linux/fundamentals/arsitektur-linux.md)

## SID

**Definisi:** Pengenal unik akun atau group di Windows.

**Contoh:** `S-1-5-32-544` = Administrators.

**Alias:** security identifier

**Materi lengkap:** [Identitas, token, dan ACL](../windows/permissions/identitas-dan-acl.md)

## Sinyal

**Definisi:** Pemberitahuan dari kernel atau proses lain kepada sebuah proses.

**Contoh:** SIGTERM, SIGKILL.

**Alias:** signal

**Materi lengkap:** [Siklus hidup proses dan sinyal](../linux/processes/siklus-hidup-proses.md)

## SUID

**Definisi:** Bit khusus yang membuat program berjalan dengan identitas pemilik filenya.

**Contoh:** `/usr/bin/passwd`.

**Alias:** setuid

**Materi lengkap:** [Permission, ACL, dan bit khusus](../linux/permissions/model-permission.md)

## Swap

**Definisi:** Ruang disk untuk menampung halaman memori yang jarang dipakai.

**Contoh:** Kolom `si` dan `so` pada `vmstat`.

**Materi lengkap:** [Membaca CPU, memori, dan disk](../linux/processes/membaca-resource.md)

## Symbolic link

**Definisi:** File kecil yang berisi path ke file lain.

**Contoh:** `ln -s target nama`.

**Alias:** symlink, soft link

**Materi lengkap:** [Inode, tautan, dan jenis filesystem](../linux/filesystem/inode-dan-tautan.md)

## Sysmon

**Definisi:** Layanan Sysinternals yang mencatat aktivitas proses, jaringan, dan file secara rinci.

**Contoh:** Event ID 1: proses baru.

**Materi lengkap:** [Membaca Windows Event Log](../windows/event-logs/membaca-event-log.md)

## System call

**Definisi:** Pintu resmi program untuk meminta layanan kernel.

**Contoh:** `openat`, `read`, `write`.

**Alias:** syscall

**Materi lengkap:** [Arsitektur Linux: kernel, shell, dan distribusi](../linux/fundamentals/arsitektur-linux.md)

## systemd

**Definisi:** Sistem init dan pengelola layanan pada sebagian besar distribusi.

**Contoh:** PID 1.

**Materi lengkap:** [systemd dan unit file](../linux/service-management/systemd-dan-unit.md)

## UAC

**Definisi:** Mekanisme Windows yang meminta persetujuan sebelum memakai token administrator penuh.

**Contoh:** Jendela *Do you want to allow...*.

**Alias:** user account control

**Materi lengkap:** [UAC, Defender, Firewall, BitLocker, dan auditing](../windows/permissions/perlindungan-windows.md)

## Umask

**Definisi:** Izin yang dicabut dari file dan direktori baru.

**Contoh:** `umask 027`.

**Materi lengkap:** [Permission, ACL, dan bit khusus](../linux/permissions/model-permission.md)

## Zombie

**Definisi:** Proses yang sudah berakhir tetapi statusnya belum diambil induknya.

**Contoh:** Status `Z` pada `ps`.

**Alias:** defunct

**Materi lengkap:** [Siklus hidup proses dan sinyal](../linux/processes/siklus-hidup-proses.md)
